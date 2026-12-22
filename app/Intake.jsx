"use client";
import { useState } from "react";
import { draftNotice } from "../lib/consent.mjs";
import { RealSite } from "./Guide";
// Opens and closes applications without touching the hosting settings.
export function IntakeMode({ s, run, busy }) {
  const x = s.intake || {};
  const [edit, show] = useState(false),
    [data, set] = useState({ org: x.org || "", phone: x.phone || "", address: x.address || "" }),
    [text, write] = useState(x.notice || "");
  const field = (k) => (e) => set({ ...data, [k]: e.target.value });
  if (s.demo)
    return (
      <div className="adm-panel adm-setting">
        <div>
          <h3>Ariza qabuli va ro‘yxatdan o‘tish</h3>
          <p>Siz namunadasiz, bu yerdan haqiqiy sayt ochilmaydi. Haqiqiy panelga o‘ting.</p>
        </div>
        {s.acting && <RealSite run={run} busy={busy} />}
      </div>
    );
  const full = data.org.trim().length > 2 && data.phone.trim().length > 8 && data.address.trim().length > 4;
  const notice = text || (full ? draftNotice({ org: data.org.trim(), phone: data.phone.trim(), address: data.address.trim() }) : "");
  return (
    <div className="adm-panel">
      <div className="adm-setting">
        <div>
          <h3>Ariza qabuli</h3>
          <p>
            {s.open
              ? "Ochiq. Ota-onalar saytda ro‘yxatdan o‘tib, ariza beradi."
              : "Yopiq. Ochish uchun mas’ul tashkilot va rozilik matnini kiriting."}
          </p>
        </div>
        <span className="row">
          {!edit && <button className={s.open ? "soft" : "blue"} onClick={() => show(true)}>{s.open ? "Matnni o‘zgartirish" : "Ochish"}</button>}
          {s.open && x.open && (
            <button className="soft" disabled={busy} onClick={() => confirm("Ariza qabuli yopilsinmi? Kelgan arizalar saqlanadi.") && run("intake", "intake", { open: false })}>
              Yopish
            </button>
          )}
        </span>
      </div>
      {edit && (
        <form
          className="signin intake"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await run("intake", "intake", { open: true, ...data, notice, sure: new FormData(e.currentTarget).has("sure") })) show(false);
          }}
        >
          <label>Mas’ul tashkilot yoki shaxs<input required minLength={3} maxLength={150} value={data.org} onChange={field("org")} /></label>
          <label>Murojaat telefoni<input required minLength={9} maxLength={30} value={data.phone} onChange={field("phone")} /></label>
          <label>Manzil<input required minLength={5} maxLength={200} value={data.address} onChange={field("address")} /></label>
          {!notice && <p>Uchta maydonni to‘ldiring, rozilik matni o‘zi tuziladi.</p>}
          {notice && (
            <>
              <label>
                Ota-ona o‘qiydigan matn
                <textarea required minLength={100} maxLength={4000} rows={14} value={notice} onChange={(e) => write(e.target.value)} />
              </label>
              <label className="iq-check">
                <input type="checkbox" name="sure" required />
                <span>Matnni o‘qidim, to‘g‘riligiga va bolalar ma’lumotini saqlash qonunga mosligiga men javobgarman.</span>
              </label>
              <div className="row">
                <button className="blue" disabled={busy}>{s.open ? "Saqlash" : "Ariza qabulini ochish"}</button>
                <button type="button" className="soft" onClick={() => show(false)}>Bekor qilish</button>
              </div>
            </>
          )}
        </form>
      )}
    </div>
  );
}
