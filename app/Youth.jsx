"use client";
import { useState } from "react";
import { Check, Compass, Hourglass, MapPin, Share2, UserCheck, X } from "lucide-react";
import { age } from "../lib/engine.mjs";
import { fields } from "../lib/career.mjs";
import { childKey } from "../lib/youth.mjs";
import { topics } from "../lib/topics.mjs";
export const wishName = (s, k) => s.groups.find((g) => g.id === k)?.name || topics.find((t) => t.slug === k)?.name;
// The young person's first page: test, choice, then the parent.
export function YouthHome({ s, run, busy, go }) {
  const me = s.me;
  const [sent, mark] = useState("");
  const wishes = me.wishes.filter((k) => wishName(s, k));
  const ok = me.status === "ok";
  const share = async () => {
    const url = location.origin + "/kirish/oila";
    const text = "Men Iqtidorga imkoniyat saytida to‘garak tanladim. Iltimos, shu havoladan kirib tasdiqlang: " + url;
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        mark("Nusxalandi. Ota-onangizga yuboring.");
      }
    } catch (e) {
      if (e.name !== "AbortError") prompt("Nusxalang", text);
    }
  };
  const steps = [
    [Compass, "Kasb testidan o‘t", me.test.length > 0, me.test.length ? me.test.map((k) => fields[k][0]).join(", ") : "Qaysi yo‘nalish senga yaqinligini bil.", <button key="a" className={me.test.length ? "soft" : "blue"} onClick={() => go("test")}>{me.test.length ? "Qayta topshirish" : "Testni boshlash"}</button>],
    [MapPin, "To‘garak tanla", wishes.length > 0, wishes.length ? "" : "Xaritadan yoki ro‘yxatdan 5 tagacha tanlash mumkin.", <span className="row" key="b"><button className={wishes.length ? "soft" : "blue"} onClick={() => go("xarita")}>Xarita</button><button className="soft" onClick={() => go("togaraklar")}>Ro‘yxat</button></span>],
    [ok ? UserCheck : Hourglass, "Ota-onang tasdiqlasin", ok, ok ? "Tasdiqladi. Arizani ota-onang yuboradi." : "Ota-onang o‘z raqami bilan kirib, tasdiqlaydi. 14 kun ichida javob bo‘lmasa, hisob o‘chadi.", ok ? null : <button key="c" className="blue" onClick={share}><Share2 size={18} /> Ota-onamga yuborish</button>],
  ];
  return (
    <ol className="youth-steps">
      {steps.map(([Icon, title, done, text, action]) => (
        <li key={title} className={done ? "done" : ""}>
          <span>{done ? <Check /> : <Icon />}</span>
          <div>
            <h3>{title}</h3>
            {text && <p>{text}</p>}
            {Icon === MapPin && wishes.length > 0 && (
              <ul className="wishes">
                {wishes.map((k) => (
                  <li key={k}>
                    {wishName(s, k)}
                    <button type="button" disabled={busy} aria-label="Olib tashlash" onClick={() => run("wish", "wish", { test: me.test, wishes: me.wishes.filter((x) => x !== k) })}><X size={16} /></button>
                  </li>
                ))}
              </ul>
            )}
            {Icon !== MapPin && !ok && sent && title.startsWith("Ota") && <p role="status">{sent}</p>}
          </div>
          {action}
        </li>
      ))}
    </ol>
  );
}
// Parent: a request from a child who registered with this parent's number.
export function YouthRequests({ s, run, busy, applyFor }) {
  const [agree, set] = useState({});
  const list = (s.youths || []).filter((y) => !s.apps.some((a) => a.child === childKey(y)));
  return list.map((y) => {
    const wishes = y.wishes.filter((k) => wishName(s, k));
    return (
      <div className="adm-panel youth-ask" key={y.id}>
        <h3><span translate="no">{y.first} {y.last}</span>, {age(y.birth)} yosh</h3>
        {y.status === "wait" ? (
          <>
            <p>Shu ismli bola ro‘yxatdan o‘tib, sizni ota-onasi deb ko‘rsatdi. Farzandingiz bo‘lsa, tasdiqlang.</p>
            {y.test.length > 0 && <p><b>Test natijasi:</b> {y.test.map((k) => fields[k][0]).join(", ")}</p>}
            {wishes.length > 0 && <p><b>Tanlagan to‘garaklari:</b> {wishes.map((k) => wishName(s, k)).join(", ")}</p>}
            <label className="iq-check">
              <input type="checkbox" checked={!!agree[y.id]} onChange={(e) => set({ ...agree, [y.id]: e.target.checked })} />
              Bu mening farzandim, saytdan foydalanishiga va ma’lumoti saqlanishiga roziman
            </label>
            <div className="row">
              <button className="blue" disabled={busy || !agree[y.id]} onClick={() => run("youthOk", y.id, { on: true, consent: true })}>Tasdiqlash</button>
              <button className="soft" disabled={busy} onClick={() => confirm("Hisob o‘chiriladi. Davom etasizmi?") && run("youthOk", y.id, { on: false })}>Bu mening farzandim emas</button>
            </div>
          </>
        ) : (
          <>
            <p>{wishes.length ? "Farzandingiz tanlagan to‘garakka ariza bering. Ismi va sanasi o‘zi to‘ladi." : "Farzandingiz hali to‘garak tanlamagan. Uning uchun o‘zingiz ariza berishingiz mumkin."}</p>
            <div className="row">
              {(wishes.length ? wishes : [""]).map((k) => (
                <button key={k || "any"} className="blue" disabled={busy || !s.open} onClick={() => applyFor(y, k)}>{k ? wishName(s, k) : "Ariza berish"}</button>
              ))}
            </div>
            {!s.open && <small>Ariza qabuli hali ochilmagan.</small>}
          </>
        )}
      </div>
    );
  });
}
