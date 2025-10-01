import { z } from "zod";
import { randomUUID } from "crypto";
import argon2 from "argon2";
import { db } from "../database/connections";
import fastify from "fastify";

async function hashPassword(plain: string) {
  return await argon2.hash(plain, {
    type: argon2.argon2id,
    memoryCost: 2 ** 16,
    timeCost: 3,
    parallelism: 1,
  });
}

export const usersController = {
  login: {
    schema: {
      tags: ["users"],
      description: "Login user",
      body: z.object({
        email: z.string().email(),
        password: z.string(),
      }),
      response: {
        200: z.object({
          token: z.string(),
        }),
      },
    },
    handler: async (request, reply) => {
      const { email, password } = request.body as {
        email: string;
        password: string;
      };

      const existingUser = await db("users").where("email", email).first();

      if (
        !existingUser ||
        !(await argon2.verify(existingUser.password, password))
      ) {
        return reply.code(401).send({ error: "Credenciais inválidas" });
      }

      const token = await reply.jwtSign(
        { id: existingUser.id, email: existingUser.email },
        { expiresIn: "1h" }
      );

      return reply.send({ token });
    },
  },

  getAllUsers: {
    schema: {
      tags: ["users"],
      description: "List users",
      response: {
        200: z.array(
          z.object({
            id: z.string(),
            name: z.string(),
            email: z.string().email(),
          })
        ),
      },
    },
    handler: async () => {
      const users = await db("users").select("*");
      return users;
    },
  },

  createdUser: {
    schema: {
      tags: ["users"],
      description: "Create user",
      body: z.object({
        name: z.string(),
        email: z.string().email(),
        password: z.string(),
      }),
      response: {
        201: z.object({
          user: z.object({
            id: z.string(),
            name: z.string(),
            email: z.string().email(),
          }),
          wallet: z.object({
            id: z.string(),
            user_id: z.string(),
            balance: z.number(),
          }),
        }),
      },
    },
    handler: async (request, reply) => {
      const { name, email, password } = request.body as {
        name: string;
        email: string;
        password: string;
      };

      const existingUser = await db("users").where("email", email).first();
      if (existingUser)
        return reply.status(400).send({ error: "Email already exists" });

      const hashedPassword = await hashPassword(password);
      const userId = randomUUID();

      await db("users").insert({
        id: userId,
        name,
        email,
        password: hashedPassword,
      });

      const walletId = randomUUID();
      await db("wallet_account").insert({
        id: walletId,
        user_id: userId,
        balance: 100,
      });

      const wallet = await db("wallet_account").where("id", walletId).first();

      return reply.status(201).send({
        user: { id: userId, name, email },
        wallet,
      });
    },
  },
};
