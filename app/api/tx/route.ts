import { auth } from "@/auth";
import { db } from "@/lib/db";

// Transaksi manual untuk akun non-pasar (tunai, e-wallet). Akun Jago hanya dari email.
export async function POST(req: Request) {
  if (!(await auth())) return new Response("unauthorized", { status: 401 });
  const b = await req.json();
  const amount = Math.round(Number(b.amount));
  if (!(amount > 0) || !["expense", "income"].includes(b.kind) || b.accountId === "jago") return new Response("bad request", { status: 400 });
  const { data: a } = await db.from("accounts").select("balance,source").eq("id", b.accountId).single();
  if (!a || a.source) return new Response("bad account", { status: 400 });
  const category = String(b.category || "Lainnya");
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" });
  const d = String(b.date ?? "");
  const when = /^\d{4}-\d{2}-\d{2}$/.test(d) && d < today ? new Date(`${d}T12:00:00+07:00`).toISOString() : new Date().toISOString();
  await db.from("transactions").insert({ kind: b.kind, amount, account_id: b.accountId, category, title: String(b.title || category), occurred_at: when });
  await db.from("accounts").update({ balance: Number(a.balance) + (b.kind === "income" ? amount : -amount) }).eq("id", b.accountId);
  return Response.json({ ok: true });
}
