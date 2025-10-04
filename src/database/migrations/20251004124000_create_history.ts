import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable("history", (table) => {
    table
      .uuid("id")
      .primary()
      .defaultTo(knex.raw("(lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)),2) || '-' || substr('AB89',abs(random()) % 4 + 1,1) || substr(hex(randomblob(2)),2) || '-' || hex(randomblob(6))))")); 

    table
      .uuid("account_id")
      .notNullable()
      .references("id")
      .inTable("wallet_account")
      .onDelete("CASCADE");

    table
      .enum("type", ["send", "receive"])
      .notNullable();

    table
      .decimal("value", 15, 2)
      .notNullable();

    table
      .timestamp("created_at")
      .defaultTo(knex.fn.now())
      .notNullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable("history");
}
