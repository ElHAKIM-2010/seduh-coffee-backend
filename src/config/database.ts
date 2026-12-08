import dotenv from "dotenv";
import mysql, { RowDataPacket } from "mysql2/promise";

dotenv.config();

export const db = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "seduh_coffee",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export async function initializeDatabase() {
  console.log("Connecting to MySQL...");

  const connection = await db.getConnection();

  try {
    await connection.ping();
    console.log("MySQL connected successfully!");
  } finally {
    connection.release();
  }
}

async function getColumnDefinition(
  table: string,
  column: string,
): Promise<{ type: string; nullable: string; defaultValue: string | null } | null> {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT COLUMN_TYPE, IS_NULLABLE, COLUMN_DEFAULT
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = ?
       AND COLUMN_NAME = ?`,
    [table, column],
  );

  if (rows.length === 0) return null;

  return {
    type: String(rows[0].COLUMN_TYPE),
    nullable: String(rows[0].IS_NULLABLE),
    defaultValue:
      rows[0].COLUMN_DEFAULT === null ? null : String(rows[0].COLUMN_DEFAULT),
  };
}

/**
 * Menambahkan kolom alamat pengiriman dan memperluas enum tipe/status
 * pesanan pada database lama tanpa perlu menjalankan ulang schema.sql.
 */
async function ensureOrderDeliverySchema() {
  const [tables] = await db.query<RowDataPacket[]>(
    `SELECT TABLE_NAME
     FROM information_schema.TABLES
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'orders'`,
  );

  if (tables.length === 0) return;

  const additions: Array<[string, string]> = [
    ["recipient_name", "varchar(100) DEFAULT NULL"],
    ["recipient_phone", "varchar(30) DEFAULT NULL"],
    ["delivery_address", "text"],
  ];

  for (const [column, definition] of additions) {
    if ((await getColumnDefinition("orders", column)) === null) {
      await db.query(
        `ALTER TABLE orders ADD COLUMN \`${column}\` ${definition}`,
      );
    }
  }

  const orderType = await getColumnDefinition("orders", "order_type");

  if (orderType && !orderType.type.includes("'delivery'")) {
    await db.query(
      `ALTER TABLE orders
       MODIFY order_type enum('dine_in','takeaway','delivery') NOT NULL`,
    );
  }

  const orderStatus = await getColumnDefinition("orders", "order_status");

  if (orderStatus && !orderStatus.type.includes("'delivering'")) {
    await db.query(
      `ALTER TABLE orders
       MODIFY order_status
         enum('waiting','processing','packed','ready','delivering','completed','cancelled')
         DEFAULT 'waiting'`,
    );
  }
}

/**
 * Membuat tabel pendukung yang belum ada di database lama tanpa perlu
 * menjalankan ulang schema.sql secara manual.
 */
export async function ensureApplicationSchema() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS tables (
      id int NOT NULL AUTO_INCREMENT,
      number varchar(20) NOT NULL,
      capacity int NOT NULL DEFAULT 2,
      status enum('available','occupied','maintenance') DEFAULT 'available',
      created_at timestamp NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY number (number)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS order_idempotency (
      idempotency_key varchar(128) NOT NULL,
      user_id int NOT NULL,
      order_id int DEFAULT NULL,
      created_at timestamp NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (idempotency_key),
      KEY user_id (user_id),
      KEY order_id (order_id),
      CONSTRAINT order_idempotency_ibfk_1 FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE CASCADE,
      CONSTRAINT order_idempotency_ibfk_2 FOREIGN KEY (order_id)
        REFERENCES orders (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  `);

  await ensureOrderDeliverySchema();
}
