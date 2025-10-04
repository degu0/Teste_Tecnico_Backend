import z from "zod";
import { db } from "../database/connections";

interface User {
  id: string;
  email: string;
  name?: string;
}

const historySchema = z.object({
  id: z.string().uuid(),
  account_id: z.string().uuid(),
  name: z.string(),
  type: z.string(),
  value: z.number(),
  created_at: z.string(),
});

function formatDateTime(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
}

export const historyController = {
  getHistoriesByAccountId: {
    schema: {
      tags: ["history"],
      description: "Get all histories by account ID",
      response: {
        200: z.array(historySchema),
      },
    },
    handler: async (request, reply) => {
      await request.jwtVerify();
      const user = request.user as User;
      const userAccount  = await db("wallet_account").where("user_id", user.id).first();
      const histories = await db("history")
        .innerJoin("wallet_account", "wallet_account.id", "history.account_id")
        .innerJoin("users", "users.id", "wallet_account.user_id")
        .select(
          "history.id",
          "history.account_id",
          "history.type",
          "history.value",
          "history.created_at",
          "users.name"
        )
        .where("wallet_account.id", userAccount.id)
        .orderBy("history.created_at", "desc");

      if (!histories.length) {
        return reply.status(404).send({ error: "History not found" });
      }

      return histories.map((h) => ({
        ...h,
        created_at: formatDateTime(new Date(h.created_at)),
      }));
    },
  },
};
