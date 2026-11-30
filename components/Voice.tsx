"use client";
import { useRef, useState } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function Voice({ onSubmit, onClose }: { onSubmit: (text: string) => void; onClose: () => void }) {
  const [text, setText] = useState("");
  const [live, setLive] = useState(false);
  const [err, setErr] = useState("");
  const rec = useRef<any>(null);

  function start() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return setErr("Browser ini belum mendukung rekam suara. Ketuk kolom teks lalu pakai ikon mikrofon di keyboard untuk mendikte.");
    const r = new SR();
    r.lang = "id-ID";
    r.interimResults = true;
    r.continuous = false;
    r.onresult = (e: any) => setText(Array.from(e.results).map((x: any) => x[0].transcript).join(" "));
    r.onerror = () => { setLive(false); setErr("Mikrofon tidak bisa dipakai. Izinkan akses mikrofon, atau ketik dan dikte lewat keyboard."); };
    r.onend = () => setLive(false);
    rec.current = r;
    setErr("");
    setLive(true);
    r.start();
  }

  return (
    <>
      <h3 style={{ marginTop: 0 }}>Catat lewat suara</h3>
      <button className={"mic" + (live ? " on" : "")} onClick={live ? () => rec.current?.stop() : start} aria-label={live ? "Berhenti merekam" : "Mulai bicara"}>
        <svg viewBox="0 0 24 24" width={30} height={30} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15a3 3 0 003-3V6a3 3 0 00-6 0v6a3 3 0 003 3zM6 12a6 6 0 0012 0M12 18v3" /></svg>
      </button>
      <p className="c mute" style={{ fontSize: 12 }}>{live ? "Mendengarkan… ketuk lagi untuk berhenti" : "Ketuk mikrofon lalu bicara"}</p>
      <label htmlFor="vt">Hasil ucapan (bisa diedit)</label>
      <textarea id="vt" placeholder="Contoh: beli kopi dua puluh lima ribu pakai GoPay" value={text} onChange={(e) => setText(e.target.value)} />
      {err && <p className="dn" style={{ margin: "6px 0 0", fontSize: 12 }}>{err}</p>}
      <div className="two">
        <button className="btn" onClick={onClose}>Batal</button>
        <button className="btn pr" disabled={!text.trim()} onClick={() => onSubmit(text.trim())}>Proses</button>
      </div>
    </>
  );
}
