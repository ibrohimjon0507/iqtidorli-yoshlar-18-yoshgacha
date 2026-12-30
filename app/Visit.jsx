"use client";
import { ArrowLeft, Baby, Compass, Dumbbell, Eye, Globe, HandHeart, ShieldCheck, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { roles } from "../lib/engine.mjs";
import { topics } from "../lib/topics.mjs";
const order = ["admin", "sayt", "ustoz", "homiy", "oila", "bola"];
const rank = (r) => (order.includes(r) ? order.indexOf(r) : order.length);
export function VisitBar({ s, run, busy }) {
  const v = s.acting;
  if (!v) return null;
  const groups = {};
  for (const x of [...v.people].sort((a, b) => rank(a.role) - rank(b.role))) (groups[x.role] ??= []).push(x);
  return (
    <div className="visit" role="status">
      <Eye size={20} />
      <span>
        <b translate="no">{v.name}</b>
        <small>{v.readonly ? "Ko‘rish rejimi, o‘zgartirib bo‘lmaydi" : "Shu odam sifatida ko‘ryapsiz"}</small>
      </span>
      <select
        aria-label="Boshqa odamga o‘tish"
        disabled={busy}
        value={v.login}
        onChange={(e) => run("enterAs", "visit", { login: e.target.value })}
      >
        {!v.people.some((x) => x.login === v.login) && <option value={v.login}>{v.name}</option>}
        {Object.entries(groups).map(([r, list]) => (
          <optgroup key={r} label={roles[r]}>
            {list.map((x) => (
              <option key={x.login} value={x.login}>{roles[r] + " · " + x.name + (x.club ? " (" + x.club + ")" : "")}</option>
            ))}
          </optgroup>
        ))}
      </select>
      <button disabled={busy} onClick={() => run("leaveAs", "visit", {})}>
        <ArrowLeft size={18} /> Qaytish
      </button>
    </div>
  );
}
const shows = [
  ["superadmin-demo", "Super admin", "Hammasini boshqaradi va kuzatadi", ShieldCheck],
  ["sayt-demo", "Sayt admini", "To‘garaklar, hududlar, yutuqlar", Globe],
  ["trener-demo", "Trener", "Davomat, baholash, musobaqalar", Dumbbell],
  ["homiy-demo", "Homiy", "Bolalarning o‘sishi va o‘rinlari", HandHeart],
  ["madina-oila", "Ota-ona", "Farzandining davomati va natijalari", Users],
  ["madina-demo", "Iqtidorli yosh", "O‘z darslari va yutuqlari", Baby],
  ["yosh-demo", "Yangi yosh", "O‘zi ro‘yxatdan o‘tgan, to‘garak tanlayapti", Compass],
];
function Courses({ request, run, busy }) {
  const [people, set] = useState([]),
    [slug, pick] = useState("");
  useEffect(() => {
    request({ op: "demoPeople" }).then((r) => set(r.people), () => {});
  }, []);
  const list = topics.filter((t) => people.some((x) => x.topic === t.slug));
  if (!list.length) return null;
  const now = people.filter((x) => x.topic === slug);
  const enter = (x) => (
    <button key={x.login} disabled={busy} onClick={() => run("enterAs", "visit", { login: x.login })}>
      <span translate="no">{x.name}</span>
      <small>{roles[x.role]}</small>
    </button>
  );
  return (
    <section className="by-course">
      <h3>Kurslar bo‘yicha</h3>
      <p>Kursni tanlang, murabbiy, o‘quvchi yoki ota-ona paneliga kiring.</p>
      <div className="by-list">
        {list.map((t) => (
          <button key={t.slug} aria-pressed={slug === t.slug} onClick={() => pick(slug === t.slug ? "" : t.slug)}>
            <img src={"/topics/" + t.slug + ".jpg"} alt="" loading="lazy" />
            <b>{t.name}</b>
          </button>
        ))}
      </div>
      {slug && (
        <div className="by-people">
          {[["Murabbiy", "ustoz"], ["O‘quvchilar", "bola"], ["Ota-onalar", "oila"]].map(([title, role]) => (
            <div key={role}>
              <h4>{title}</h4>
              {now.filter((x) => x.role === role).map(enter)}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
export function DemoSwitch({ s, run, busy }) {
  return (
    <div className="adm-panel adm-setting">
      <div>
        <h3>Namuna ma’lumotlari</h3>
        <p>
          {s.demoOff
            ? "Tozalangan. Xohlasangiz, 19 kurs, o‘quvchilar va davomatni qayta to‘ldiring."
            : "19 kurs, 95 o‘quvchi, murabbiylar, ota-onalar va davomat. Bittada tozalanadi. Haqiqiy ma’lumotlarga tegilmaydi."}
        </p>
      </div>
      <button
        className={s.demoOff ? "blue" : "soft"}
        disabled={busy}
        onClick={() =>
          s.demoOff
            ? run("demoFill", "demo", {})
            : confirm("Hamma namuna odam, guruh va davomat o‘chirilsinmi? Haqiqiy ma’lumotlar qoladi.") && run("demoClear", "demo", {})
        }
      >
        {s.demoOff ? "Qayta to‘ldirish" : "Namunani tozalash"}
      </button>
    </div>
  );
}
export function Showcase({ s, run, busy, request }) {
  if (s.user?.role !== "admin") return null;
  if (s.demoOff)
    return (
      <section className="iq-doors showcase">
        <h2>Taqdimot</h2>
        <DemoSwitch s={s} run={run} busy={busy} />
      </section>
    );
  return (
    <section className="iq-doors showcase">
      <h2>Taqdimot</h2>
      <p>Bir bosishda istalgan panelga kiring. Ma’lumotlar namuna, bemalol bosib ko‘rsating.</p>
      <div>
        {shows
          .filter(([login]) => login !== "superadmin-demo" || !s.demo)
          .map(([login, name, text, Icon]) => (
            <button key={login} disabled={busy} onClick={() => run("enterAs", "visit", { login })}>
              <Icon size={30} />
              <b>{name}</b>
              <small>{text}</small>
            </button>
          ))}
      </div>
      <Courses request={request} run={run} busy={busy} />
    </section>
  );
}
