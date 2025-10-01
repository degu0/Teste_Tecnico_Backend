import path from "path"

const dbPath = path.resolve(__dirname, "./database/db.sqlite")

export default {
    development: {
        client: 'sqlite3', 
        connection: {
            filename: dbPath
        },
        useNullAsDefault: true,
        migrations: {
            directory: './database/migrations'
        }
    }
}