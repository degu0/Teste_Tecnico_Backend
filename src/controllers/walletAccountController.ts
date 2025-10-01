import z from "zod";
import { db } from "../database/connections";

export const walletAccountController = {
  getAllAccounts: {
    schema: {
      tags: ["wallet_account"],
      description: "List all wallet accounts",
      response: {
        200: z.array(
          z.object({
            id: z.string(),
            user_id: z.string(),
            balance: z.number(),
          })
        ),
      },
    },
    handler: async (request, reply) => {
      const accounts = await db("wallet_account").select("*");
      return accounts;
    },
  },

  getAccountByUserId: {
    schema: {
      tags: ["wallet_account"],
      description: "Get wallet account by user ID",
      response: {
        200: z.object({
          id: z.string().uuid(),
          user_id: z.string().uuid(),
          balance: z.number(),
        }),
      },
    },
    handler: async (request, reply) => {
      const user = request.user as any;
      const account = await db("wallet_account")
        .where("user_id", user.id)
        .first();

      if (!account)
        return reply.status(404).send({ error: "Account not found" });
      return account;
    },
  },

  moneyTransfer: {
    schema: {
      tags: ["wallet_account"],
      description: "Money transfer by user id",
      body: z.object({
        sender: z.union([z.string().uuid(), z.string().email()]),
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
      const { sender, recipient, value } = request.body as {
        sender: string;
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

      const validateSender = await findUser(sender);
      if (!validateSender) {
        return reply.status(400).send({ error: "Sender not found!" });
      }

      if (validateSender.id === validateRecipient.id) {
        return reply
          .status(400)
          .send({ error: "Sender cannot send to yourself" });
      }

      const senderAccount = await db("wallet_account")
        .where("user_id", validateSender.id)
        .first();

      const recipientAccount = await db("wallet_account")
        .where("user_id", validateRecipient.id)
        .first();

      if (!senderAccount || !recipientAccount) {
        return reply.status(400).send({ error: "Wallet account not found!" });
      }

      if (senderAccount.balance < value) {
        return reply.status(400).send({ error: "Insufficient funds" });
      }

      await db("wallet_account")
        .update({ balance: senderAccount.balance - value })
        .where("id", senderAccount.id);

      const [updatedRecipient] = await db("wallet_account")
        .update({ balance: recipientAccount.balance + value })
        .where("id", recipientAccount.id)
        .returning(["id", "user_id", "balance"]);

      return reply.status(200).send(updatedRecipient);
    },
  },
};
