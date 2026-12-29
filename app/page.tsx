import { auth, signIn, signOut } from "@/auth";
import { db } from "@/lib/db";
import { loadData } from "@/lib/data";
import type { GmailStatus } from "@/lib/types";
import { syncOwner } from "@/lib/sync";
import App from "@/components/App";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function Home() {
  const session = await auth();
  if (!session) {
    return (
      <div id="app">
        <h1>Keuangan Rumah</h1>
        <p className="mute">Masuk dengan akun Google yang terdaftar.</p>
        <form action={async () => { "use server"; await signIn("google"); }}>
          <button className="btn pr">Masuk dengan Google</button>
        </form>
        <form action={async () => { "use server"; await signIn("github"); }}>
          <button className="btn" style={{ width: "100%", marginTop: 8 }}>Masuk dengan GitHub</button>
        </form>
      </div>
    );
  }
  const sync = await syncOwner().catch(() => null); // tarik email Jago baru

  // Peringatan token Gmail: hanya untuk pemilik mailbox (OWNER_EMAIL).
  // Di mode Testing, Google mencabut token setelah 7 hari (GMAIL_TOKEN_DAYS; isi 0 kalau app sudah Production).
  const owner = (session.user?.email ?? "").toLowerCase() === (process.env.OWNER_EMAIL ?? "").toLowerCase();
  let gmail: GmailStatus | null = null;
  if (owner) {
    const note = (sync as { note?: string } | null)?.note ?? "";
    const { data: tk } = await db.from("google_tokens").select("updated_at").eq("email", process.env.OWNER_EMAIL ?? "").maybeSingle();
    const limit = Number(process.env.GMAIL_TOKEN_DAYS ?? 7);
    const left = tk && limit > 0 ? limit - (Date.now() - new Date(tk.updated_at).getTime()) / 864e5 : null;
    gmail = {
      level: /refresh|login/i.test(note) ? "bad" : left !== null && left <= 1 ? "soon" : "ok",
      daysLeft: left === null ? null : Math.max(0, Math.ceil(left)),
    };
  }
  return (
    <App
      data={await loadData(session.user?.email)}
      gmail={gmail}
      reconnect={async () => { "use server"; await signIn("google"); }}
      userEmail={session.user?.email ?? ""}
      logout={async () => { "use server"; await signOut(); }}
    />
  );
}
