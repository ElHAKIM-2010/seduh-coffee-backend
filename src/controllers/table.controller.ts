import { Request, Response } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "../config/database";

interface TableRow extends RowDataPacket {
  id: number;
  number: string;
  capacity: number;
  status: "available" | "occupied" | "maintenance";
  created_at: Date;
  updated_at: Date;
}

function parseTableId(value: unknown): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function isValidStatus(value: unknown): value is TableRow["status"] {
  return value === "available" || value === "occupied" || value === "maintenance";
}

export async function getTables(req: Request, res: Response) {
  try {
    const onlyAvailable = req.query.available === "true";
    const sql = `SELECT * FROM tables${onlyAvailable ? " WHERE status = 'available'" : ""} ORDER BY number`;
    const [tables] = await db.query<TableRow[]>(sql);
    return res.json({ success: true, data: tables });
  } catch (error) {
    console.error("Get tables error:", error);
    return res.status(500).json({ success: false, message: "Gagal mengambil daftar meja" });
  }
}

export async function getTableById(req: Request, res: Response) {
  const id = parseTableId(req.params.id);
  if (id === null) {
    return res.status(400).json({ success: false, message: "ID meja tidak valid" });
  }
  try {
    const [tables] = await db.query<TableRow[]>("SELECT * FROM tables WHERE id = ?", [id]);
    if (tables.length === 0) {
      return res.status(404).json({ success: false, message: "Meja tidak ditemukan" });
    }
    return res.json({ success: true, data: tables[0] });
  } catch (error) {
    console.error("Get table detail error:", error);
    return res.status(500).json({ success: false, message: "Gagal mengambil detail meja" });
  }
}

export async function createTable(req: Request, res: Response) {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({ success: false, message: "Format data tidak valid" });
  }

  const { number, capacity, status } = req.body;

  if (
    typeof number !== "string" ||
    !number.trim() ||
    number.trim().length > 20 ||
    !Number.isInteger(Number(capacity)) ||
    Number(capacity) < 1 ||
    Number(capacity) > 50
  ) {
    return res.status(400).json({ success: false, message: "Nomor dan kapasitas meja tidak valid" });
  }

  const cleanStatus = status == null ? "available" : status;
  if (!isValidStatus(cleanStatus)) {
    return res.status(400).json({ success: false, message: "Status meja tidak valid" });
  }

  try {
    const [result] = await db.query<ResultSetHeader>(
      `INSERT INTO tables (number, capacity, status) VALUES (?, ?, ?)`,
      [number.trim(), Number(capacity), cleanStatus],
    );
    return res.status(201).json({ success: true, message: "Meja berhasil ditambahkan", id: result.insertId });
  } catch (error) {
    if ((error as { code?: string }).code === "ER_DUP_ENTRY") {
      return res.status(409).json({ success: false, message: "Nomor meja sudah ada" });
    }
    console.error("Create table error:", error);
    return res.status(500).json({ success: false, message: "Gagal menambahkan meja" });
  }
}

export async function updateTable(req: Request, res: Response) {
  const id = parseTableId(req.params.id);
  if (id === null) {
    return res.status(400).json({ success: false, message: "ID meja tidak valid" });
  }

  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({ success: false, message: "Format data tidak valid" });
  }

  const { number, capacity, status } = req.body;

  if (
    typeof number !== "string" ||
    !number.trim() ||
    number.trim().length > 20 ||
    !Number.isInteger(Number(capacity)) ||
    Number(capacity) < 1 ||
    Number(capacity) > 50
  ) {
    return res.status(400).json({ success: false, message: "Nomor dan kapasitas meja tidak valid" });
  }

  const cleanStatus = status == null ? "available" : status;
  if (!isValidStatus(cleanStatus)) {
    return res.status(400).json({ success: false, message: "Status meja tidak valid" });
  }

  try {
    const [result] = await db.query<ResultSetHeader>(
      `UPDATE tables SET number = ?, capacity = ?, status = ? WHERE id = ?`,
      [number.trim(), Number(capacity), cleanStatus, id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Meja tidak ditemukan" });
    }
    return res.json({ success: true, message: "Meja berhasil diperbarui" });
  } catch (error) {
    if ((error as { code?: string }).code === "ER_DUP_ENTRY") {
      return res.status(409).json({ success: false, message: "Nomor meja sudah ada" });
    }
    console.error("Update table error:", error);
    return res.status(500).json({ success: false, message: "Gagal memperbarui meja" });
  }
}

export async function deleteTable(req: Request, res: Response) {
  const id = parseTableId(req.params.id);
  if (id === null) {
    return res.status(400).json({ success: false, message: "ID meja tidak valid" });
  }
  try {
    const [result] = await db.query<ResultSetHeader>("DELETE FROM tables WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Meja tidak ditemukan" });
    }
    return res.json({ success: true, message: "Meja berhasil dihapus" });
  } catch (error) {
    console.error("Delete table error:", error);
    return res.status(500).json({ success: false, message: "Gagal menghapus meja" });
  }
}
