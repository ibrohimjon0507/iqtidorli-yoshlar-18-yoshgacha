"use client";
import { ArrowLeft, Baby, Dumbbell, Eye, Globe, HandHeart, ShieldCheck, Users } from "lucide-react";
import { roles } from "../lib/engine.mjs";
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
              <option key={x.login} value={x.login}>{roles[r] + " · " + x.name}</option>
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
];
export function Showcase({ s, run, busy }) {
  if (s.user?.role !== "admin") return null;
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
    </section>
  );
}
