import { z } from "zod";
import { db } from "../database/connections";
import { randomUUID } from "crypto";

interface User {
  id: string;
  email: string;
  name?: string;
}

export const walletAccountController = {
  getAccountByUserId: {
    schema: {
      tags: ["wallet_account"],
      description: "Get wallet account by user ID",
      response: {
        200: z.object({
          id: z.string().uuid(),
          name: z.string(),
          balance: z.number(),
        }),
      },
    },
    handler: async (request, reply) => {
      await request.jwtVerify();
      const user = request.user as User;

      if (!user || !user.id) {
        return reply.status(401).send({ error: "User not authenticated" });
      }

      const account = await db("wallet_account")
        .innerJoin("users", "users.id", "wallet_account.user_id")
        .select("users.name", "wallet_account.id", "wallet_account.balance")
        .where("user_id", user.id)
        .first();

      if (!account) return reply.status(404).send({ error: "Account not found" });

      return account;
    },
  },

  transfer: {
    schema: {
      tags: ["wallet_account"],
      description: "Money transfer by user id",
      body: z.object({
        recipient: z.union([z.string().uuid(), z.string().email()]),
        value: z.number().positive(),
      }),
      response: {
        200: z.object({
          id: z.string().uuid(),
          user_id: z.string().uuid(),
          balance: z.number(),
        }),
      },
    },
    handler: async (request, reply) => {
      await request.jwtVerify();
      const user = request.user as User;

      if (!user || !user.id) {
        return reply.status(401).send({ error: "User not authenticated" });
      }

      const { recipient, value } = request.body as {
        recipient: string;
        value: number;
      };

      async function findUser(identifier: string) {
        if (identifier.includes("@")) {
          return db("users").where("email", identifier).first();
        }
        return db("users").where("id", identifier).first();
      }

      const validateRecipient = await findUser(recipient);
      if (!validateRecipient) {
        return reply.status(400).send({ error: "Recipient not found!" });
      }

      try {
        let senderAccount;

        await db.transaction(async (trx) => {
          senderAccount = await trx("wallet_account").where("user_id", user.id).first();
          const recipientAccount = await trx("wallet_account")
            .where("user_id", validateRecipient.id)
            .first();

          if (!senderAccount || !recipientAccount) {
            throw new Error("Wallet account not found!");
          }

          if (senderAccount.balance < value) {
            throw new Error("Insufficient funds");
          }

          await trx("wallet_account")
            .update({ balance: senderAccount.balance - value })
            .where("id", senderAccount.id);

          await trx("history").insert({
            id: randomUUID(),
            account_id: senderAccount.id,
            type: "send",
            value,
            created_at: new Date(),
          });

          await trx("wallet_account")
            .update({ balance: recipientAccount.balance + value })
            .where("id", recipientAccount.id);

          await trx("history").insert({
            id: randomUUID(),
            account_id: recipientAccount.id,
            type: "receive",
            value,
            created_at: new Date(),
          });
        });

        return reply.status(200).send({
          id: senderAccount!.id,
          user_id: user.id,
          balance: senderAccount!.balance - value,
        });
      } catch (err: any) {
        return reply.status(400).send({ error: err.message });
      }
    },
  },
};
