"use client";
import { useState } from "react";
import { draftNotice } from "../lib/consent.mjs";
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
          <h3>Ariza qabuli</h3>
          <p>Namunada doim ochiq. Haqiqiy saytda /admin → Sozlamalar orqali ochiladi.</p>
        </div>
      </div>
    );
  return (
    <div className="adm-panel">
      <div className="adm-setting">
        <div>
          <h3>Ariza qabuli</h3>
          <p>
            {s.open
              ? "Ochiq. Saytda «Ariza berish» tugmalari ishlayapti."
              : "Yopiq. Ochish uchun mas’ul tashkilot va rozilik matnini kiriting."}
          </p>
        </div>
        <span className="row">
          {!edit && <button className={s.open ? "soft" : "blue"} onClick={() => show(true)}>{s.open ? "Matnni o‘zgartirish" : "Ochishga tayyorlash"}</button>}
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
            if (await run("intake", "intake", { open: true, ...data, notice: text, sure: new FormData(e.currentTarget).has("sure") })) show(false);
          }}
        >
          <label>Mas’ul tashkilot yoki shaxs<input required minLength={3} maxLength={150} value={data.org} onChange={field("org")} /></label>
          <label>Murojaat telefoni<input required minLength={9} maxLength={30} value={data.phone} onChange={field("phone")} /></label>
          <label>Manzil<input required minLength={5} maxLength={200} value={data.address} onChange={field("address")} /></label>
          <button type="button" className="soft" disabled={!data.org || !data.phone || !data.address} onClick={() => write(draftNotice(data))}>
            Rozilik matnini tuzish
          </button>
          {text && (
            <>
              <label>
                Ota-ona o‘qiydigan matn
                <textarea required minLength={100} maxLength={4000} rows={14} value={text} onChange={(e) => write(e.target.value)} />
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
