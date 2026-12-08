import { Request, Response } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "../config/database";

interface MenuRow extends RowDataPacket {
  id: number;
  name: string;
  description: string | null;
  price: string | number;
  image_url: string | null;
  category: string | null;
  is_available: number;
  created_at: Date;
}

function parseMenuId(value: unknown): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

const MAX_PRICE = 9_999_999_999.99;

function isValidPrice(value: unknown): boolean {
  if (typeof value === "number") {
    return Number.isFinite(value) && value >= 0 && value <= MAX_PRICE;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();

    if (!/^(0|[1-9]\d*)(\.\d{1,2})?$/.test(trimmed)) {
      return false;
    }

    const price = Number(trimmed);
    return Number.isFinite(price) && price >= 0 && price <= MAX_PRICE;
  }

  return false;
}

export async function getMenus(_req: Request, res: Response) {
  try {
    const [menus] = await db.query<MenuRow[]>(
      "SELECT * FROM menus ORDER BY id DESC",
    );

    return res.json({
      success: true,
      data: menus,
    });
  } catch (error) {
    console.error("Get menus error:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal mengambil data menu",
    });
  }
}

export async function getMenuById(req: Request, res: Response) {
  const id = parseMenuId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      success: false,
      message: "ID menu tidak valid",
    });
  }

  try {
    const [menus] = await db.query<MenuRow[]>("SELECT * FROM menus WHERE id = ?", [
      id,
    ]);

    if (menus.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Menu tidak ditemukan",
      });
    }

    return res.json({
      success: true,
      data: menus[0],
    });
  } catch (error) {
    console.error("Get menu detail error:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal mengambil detail menu",
    });
  }
}

export async function createMenu(req: Request, res: Response) {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({
      success: false,
      message: "Format data tidak valid",
    });
  }

  const { name, description, price, image_url, category, is_available } = req.body;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.trim().length > 150 ||
    !isValidPrice(price) ||
    typeof category !== "string" ||
    !category.trim() ||
    category.trim().length > 100 ||
    (description != null && typeof description !== "string") ||
    (image_url != null && typeof image_url !== "string") ||
    (is_available != null &&
      ![0, 1, false, true].includes(is_available))
  ) {
    return res.status(400).json({
      success: false,
      message: "Nama, harga, dan kategori wajib diisi dengan benar",
    });
  }

  try {
    const [result] = await db.query<ResultSetHeader>(
      `INSERT INTO menus
      (name, description, price, image_url, category, is_available)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        description || null,
        Number(price),
        image_url || null,
        category.trim(),
        is_available == null ? 1 : Number(Boolean(is_available)),
      ],
    );

    return res.status(201).json({
      success: true,
      message: "Menu berhasil ditambahkan",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Create menu error:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal menambahkan menu",
    });
  }
}

export async function updateMenu(req: Request, res: Response) {
  const id = parseMenuId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      success: false,
      message: "ID menu tidak valid",
    });
  }

  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({
      success: false,
      message: "Format data tidak valid",
    });
  }

  const { name, description, price, image_url, category, is_available } = req.body;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.trim().length > 150 ||
    !isValidPrice(price) ||
    typeof category !== "string" ||
    !category.trim() ||
    category.trim().length > 100 ||
    (description != null && typeof description !== "string") ||
    (image_url != null && typeof image_url !== "string") ||
    (is_available != null &&
      ![0, 1, false, true].includes(is_available))
  ) {
    return res.status(400).json({
      success: false,
      message: "Data menu tidak valid",
    });
  }

  try {
    const [result] = await db.query<ResultSetHeader>(
      `UPDATE menus SET
        name = ?,
        description = ?,
        price = ?,
        image_url = ?,
        category = ?,
        is_available = ?
      WHERE id = ?`,
      [
        name.trim(),
        description || null,
        Number(price),
        image_url || null,
        category.trim(),
        is_available ? 1 : 0,
        id,
      ],
    );

    if (result.affectedRows === 0) {
      const [menus] = await db.query<MenuRow[]>("SELECT id FROM menus WHERE id = ?", [
        id,
      ]);

      if (menus.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Menu tidak ditemukan",
        });
      }
    }

    return res.json({
      success: true,
      message: "Menu berhasil diperbarui",
    });
  } catch (error) {
    console.error("Update menu error:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal memperbarui menu",
    });
  }
}

export async function deleteMenu(req: Request, res: Response) {
  const id = parseMenuId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      success: false,
      message: "ID menu tidak valid",
    });
  }

  try {
    const [result] = await db.query<ResultSetHeader>(
      "DELETE FROM menus WHERE id = ?",
      [id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Menu tidak ditemukan",
      });
    }

    return res.json({
      success: true,
      message: "Menu berhasil dihapus",
    });
  } catch (error) {
    console.error("Delete menu error:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal menghapus menu",
    });
  }
}
