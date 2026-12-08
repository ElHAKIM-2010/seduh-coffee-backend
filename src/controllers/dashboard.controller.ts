import { Request, Response } from "express";
import { RowDataPacket } from "mysql2";
import { db } from "../config/database";

interface CountRow extends RowDataPacket {
  total: number;
}

interface SaleRow extends RowDataPacket {
  tgl: string;
  total: string | number;
}

function periodFilter(period?: string): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");

  switch (period) {
    case "today":
      return ` AND DATE(orders.created_at) = '${y}-${m}-${d}'`;
    case "week":
      return ` AND YEARWEEK(orders.created_at, 1) = YEARWEEK(CURDATE(), 1)`;
    case "month":
      return ` AND YEAR(orders.created_at) = ${y} AND MONTH(orders.created_at) = ${now.getMonth() + 1}`;
    case "year":
      return ` AND YEAR(orders.created_at) = ${y}`;
    default:
      return "";
  }
}

async function scalar(sql: string): Promise<number> {
  const [rows] = await db.query<CountRow[]>(sql);
  return Number(rows[0]?.total ?? 0);
}

export async function getDashboardStats(req: Request, res: Response) {
  try {
    const periodSql = periodFilter(req.query.period as string | undefined);

    const totalPendapatan = await scalar(
      `SELECT COALESCE(SUM(total_price), 0) AS total FROM orders WHERE payment_status = 'paid'${periodSql}`,
    );
    const totalPesanan = await scalar(`SELECT COUNT(*) AS total FROM orders${periodSql}`);
    const pesananMenunggu = await scalar(
      `SELECT COUNT(*) AS total FROM orders WHERE order_status = 'waiting'${periodSql}`,
    );
    const pesananDiproses = await scalar(
      `SELECT COUNT(*) AS total FROM orders WHERE order_status = 'processing'${periodSql}`,
    );
    const pesananSelesai = await scalar(
      `SELECT COUNT(*) AS total FROM orders WHERE order_status = 'completed'${periodSql}`,
    );
    const totalProduk = await scalar("SELECT COUNT(*) AS total FROM menus");
    const totalPelanggan = await scalar(
      "SELECT COUNT(*) AS total FROM users WHERE role = 'customer'",
    );

    return res.json({
      success: true,
      data: {
        totalPendapatan,
        totalPesanan,
        totalPelanggan,
        totalProduk,
        pesananMenunggu,
        pesananDiproses,
        pesananSelesai,
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return res.status(500).json({ success: false, message: "Gagal mengambil statistik dashboard" });
  }
}

export async function getDashboardSales(_req: Request, res: Response) {
  try {
    const [sales] = await db.query<SaleRow[]>(`
      SELECT
        DATE(created_at) AS tgl,
        COALESCE(SUM(total_price), 0) AS total
      FROM orders
      WHERE payment_status = 'paid'
        AND created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
      GROUP BY DATE(created_at)
      ORDER BY DATE(created_at) ASC
    `);

    return res.json({
      success: true,
      data: {
        labels: sales.map((row) => row.tgl),
        data: sales.map((row) => Number(row.total ?? 0)),
      },
    });
  } catch (error) {
    console.error("Dashboard sales error:", error);
    return res.status(500).json({ success: false, message: "Gagal mengambil data penjualan" });
  }
}
