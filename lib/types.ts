export type Account = {
  id: string; name: string; type: string; sub: string; color: string;
  logo: string; logoRaw: string;
  market: boolean; symbol: string; qty: number; price: number; change: number; key: string; value: number;
};
export type Pocket = { name: string; bal: number; perDay: number; frac: number; warn: boolean };
export type Tx = { id: number; date: string; title: string; cat: string; acc: string; amount: number };
export type Home = { summary: boolean; txs: boolean; pockets: string[] };
export type Data = {
  accounts: Account[]; pockets: Pocket[]; txs: Tx[];
  timeFrac: number; daysLeft: number; start: string; end: string;
  isAdmin: boolean; home: Home; untracked: string[];
};
export type Prefill = { kind: "expense" | "income"; amount: number; title: string; category: string; accountId: string; date?: string };
export type GmailStatus = { level: "ok" | "soon" | "bad"; daysLeft: number | null };
export const INCOME_CATS = ["Gaji", "Investasi", "Lainnya"];
export const MANUAL_CATS = ["Makan", "Transportasi", "Belanja", "Tagihan", "Gaji", "Investasi", "Lainnya"];
