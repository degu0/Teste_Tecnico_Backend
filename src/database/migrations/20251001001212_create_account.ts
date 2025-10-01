import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable("wallet_account", (table) => {
    table
      .uuid("id")
      .primary()
      .defaultTo(
        knex.raw(
          "(lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)),2) || '-' || substr('AB89',abs(random()) % 4 + 1,1) || substr(hex(randomblob(2)),2) || '-' || hex(randomblob(6))))"
        )
      );

    table.uuid("user_id").notNullable();
    table.decimal("balance", 15, 2).defaultTo(0);
    table.foreign("user_id").references("users.id").deferrable("deferred");
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable("walet_account");
}
