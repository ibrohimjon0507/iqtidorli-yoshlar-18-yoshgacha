"use client";
import { useState } from "react";
import {
  BadgeCheck, ChartNoAxesCombined, ChevronRight, Download, FileText, GraduationCap,
  HandHeart, History, House, MapPinned, Medal, MessageSquare, Pencil, Plus, Settings,
  Trophy, UserPlus, Users,
} from "lucide-react";
import { active, age, enabled, free, money, regions, roles } from "../lib/engine.mjs";
import { topics } from "../lib/topics.mjs";
import { Avatar } from "./Avatar";
import { CatalogEditor } from "./CatalogEditor";
import { Control } from "./Control";
import { Reports } from "./Dashboards";
import { DiscoveryEditor } from "./Discoveries";
import { actions, hints } from "./Guide";
import People from "./People";
import { SignInMode } from "./Access";
import { DemoSwitch } from "./Visit";
import { IntakeMode } from "./Intake";
import { Results } from "./Results";
import { Shell } from "./Shell";

const menu = [
  ["", [["umumiy", "Umumiy ko‘rinish", House]]],
  ["Ta’lim", [
    ["togaraklar", "To‘garaklar", GraduationCap],
    ["nazorat", "Davomat", BadgeCheck],
    ["natijalar", "O‘zlashtirish", Medal],
    ["arizalar", "Arizalar", FileText],
  ]],
  ["Odamlar", [
    ["xodimlar", "Foydalanuvchilar", Users],
    ["hamkorlar", "Hamkorlar", HandHeart],
    ["murojaatlar", "Murojaatlar", MessageSquare],
  ]],
  ["Loyiha", [
    ["tahlil", "Statistika", ChartNoAxesCombined],
    ["hududlar", "Hududlar", MapPinned],
    ["kashfiyotlar", "Yutuqlar", Trophy],
  ]],
  ["Tizim", [
    ["sozlamalar", "Sozlamalar", Settings],
    ["tarix", "Amallar tarixi", History],
  ]],
];
// The site administrator looks after public content and sees no personal data.
const siteMenu = [
  ["", [["umumiy", "Umumiy ko‘rinish", House]]],
  ["Sayt", [
    ["togaraklar", "To‘garaklar", GraduationCap],
    ["hududlar", "Hududlar", MapPinned],
    ["kashfiyotlar", "Yutuqlar", Trophy],
  ]],
];
const monthName = ["Yan", "Fev", "Mar", "Apr", "May", "Iyn", "Iyl", "Avg", "Sen", "Okt", "Noy", "Dek"];

export function Switch({ on, busy, label, onClick }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={busy} className="adm-switch" onClick={onClick}>
      <i />
    </button>
  );
}
export function RegisterMode({ s, run, busy }) {
  if (s.demo) return null;
  return (
    <div className="adm-panel adm-setting">
      <div>
        <h3>Ro‘yxatdan o‘tish</h3>
        <p>
          {s.register
            ? "Ochiq. Ota-ona va homiy o‘zi hisob ochadi, trenerni siz tasdiqlaysiz."
            : s.open
              ? "Ota-onalar ro‘yxatdan o‘ta oladi. Homiy va trenerga ham ochish uchun yoqing."
              : "Yopiq. Yangi odamlarni faqat siz qo‘shasiz."}
        </p>
      </div>
      <Switch
        on={!!s.register}
        busy={busy}
        label="Ro‘yxatdan o‘tish"
        onClick={() =>
          (s.register || confirm("Saytga kirgan har kim ro‘yxatdan o‘ta oladi. Ochilsinmi?")) &&
          run("registration", "registration", { open: !s.register })
        }
      />
    </div>
  );
}
function Attendance({ s }) {
  const sums = {};
  for (const r of s.reports || [])
    for (const m of r.months) {
      const x = (sums[m.month] ??= { present: 0, total: 0 });
      x.present += m.present;
      x.total += m.total;
    }
  const list = Object.entries(sums).filter(([, x]) => x.total).sort().slice(-6);
  return (
    <section className="adm-panel">
      <h3>Oylik davomat</h3>
      {!list.length ? (
        <p>Trenerlar davomat kiritgach, shu yerda oylar taqqoslanadi.</p>
      ) : (
        <div className="adm-bars" role="img" aria-label={list.map(([m, x]) => m + ": " + Math.round((100 * x.present) / x.total) + "%").join(", ")}>
          {list.map(([m, x]) => {
            const v = Math.round((100 * x.present) / x.total);
            return (
              <div key={m} tabIndex={0}>
                <b>{v}%</b>
                <span><i style={{ height: v + "%" }} /></span>
                <small>{monthName[+m.slice(5) - 1]}</small>
                <em>{x.present} / {x.total} ta qatnashuv</em>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
function SiteHome({ s, go }) {
  const open = s.groups.filter((g) => !s.disabled.includes(g.id) && s.active.includes(g.r)).length;
  const drafts = (s.discoveries || []).filter((x) => !x.published).length;
  return (
    <>
      <section className="adm-hero plain">
        <div>
          <h3>Sayt mazmuni sizning qo‘lingizda</h3>
          <p>To‘garaklarni qo‘shing, hududlarni oching va bolalar yutuqlarini e’lon qiling.</p>
          <a className="blue" href="/" target="_blank" rel="noreferrer">Saytni ko‘rish</a>
        </div>
      </section>
      <dl className="adm-strip">
        {[["Ochiq to‘garaklar", open], ["Yopiq to‘garaklar", s.groups.length - open], ["Ochiq hududlar", s.active.length], ["Qoralama yutuqlar", drafts]].map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <button className="soft" onClick={() => go("togaraklar")}>To‘garaklarga o‘tish</button>
    </>
  );
}
function Overview({ s, Tab, stamp, waiting }) {
  const kids = s.apps.filter(active).length;
  const open = s.groups.filter((g) => !s.disabled.includes(g.id) && s.active.includes(g.r));
  const now = new Date(Date.now() + 5 * 3600000);
  const month = now.toISOString().slice(0, 7);
  const m = (s.reports || []).flatMap((r) => r.months.filter((x) => x.month === month));
  const total = m.reduce((v, x) => v + x.total, 0);
  const rate = total ? Math.round((100 * m.reduce((v, x) => v + x.present, 0)) / total) + "%" : "—";
  const paid = s.payments.reduce((v, x) => v + x.amount, 0);
  const h = now.getUTCHours();
  const hello = h < 11 ? "Xayrli tong" : h < 18 ? "Xayrli kun" : "Xayrli kech";
  const first = s.user?.name?.split(" ")[0];
  const todo = [
    [waiting.arizalar, "arizalar", "Ariza ko‘rib chiqilmagan"],
    [waiting.xodimlar, "xodimlar", "Trener tasdig‘ingizni kutmoqda"],
    [waiting.nazorat, "nazorat", "Davomatda farq bor"],
    [waiting.murojaatlar, "murojaatlar", "Murojaatga javob berilmagan"],
    [s.groups.length ? 0 : 1, "togaraklar", "Birinchi to‘garakni qo‘shing"],
    [s.groups.length && !open.length ? 1 : 0, "hududlar", "To‘garak bor, lekin hudud yoki guruh yopiq"],
  ].filter(([n]) => n > 0);
  const photo = open[0]?.photo || s.groups[0]?.photo || "robotics";
  return (
    <>
      <section className="adm-hero">
        <div>
          <h3>
            {hello}
            {first && ", "}
            {first && <span translate="no">{first}</span>}
          </h3>
          <p>
            {todo.length
              ? "Bugun e’tiboringiz kerak bo‘lgan ishlar:"
              : "Hamma ish joyida, kutayotgan vazifa yo‘q."}
          </p>
          <ul>
            {todo.map(([n, k, text]) => (
              <li key={k}>
                <button type="button" onClick={() => Tab(k)}>
                  <b>{n}</b>
                  <span>{text}</span>
                  <ChevronRight size={18} />
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="adm-photo" aria-hidden="true">
          <img src={"/topics/" + photo + ".jpg"} alt="" />
          <svg viewBox="0 0 100 100"><path d="M50 0l9 27 23-17-10 27 28 2-24 14 21 19-28-3 6 28-20-20-13 26-5-28-24 15 14-25-27-6 26-12-19-21 28 6z" /></svg>
        </div>
      </section>
      <dl className="adm-strip">
        {[
          ["Ishtirokchilar", kids],
          ["Ochiq to‘garaklar", open.length],
          ["Shu oy davomati", rate],
          ["To‘langan mablag‘", money(paid)],
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="adm-two">
        <Attendance s={s} />
        <section className="adm-panel">
          <h3>So‘nggi amallar</h3>
          <Timeline s={s} stamp={stamp} limit={6} />
        </section>
      </div>
    </>
  );
}
function Timeline({ s, stamp, limit = 200 }) {
  const list = [...s.audit].reverse().slice(0, limit);
  if (!list.length) return <p>Hozircha amallar yo‘q.</p>;
  return (
    <ol className="adm-time">
      {list.map((x, i) => (
        <li key={i}>
          <span>
            <b>{roles[x.role]}</b>
            <span>{actions[x.op] || x.op}</span>
          </span>
          <time>{stamp(x.at)}</time>
        </li>
      ))}
    </ol>
  );
}
function Clubs({ s, run, busy }) {
  const [edit, set] = useState(null),
    [preset, choose] = useState("");
  const ready = topics.filter((t) => !s.groups.some((g) => g.photo === t.slug));
  if (edit !== null)
    return <CatalogEditor key={edit + preset} start={edit} preset={preset} close={() => set(null)} groups={s.groups} run={run} busy={busy} />;
  return (
    <>
      <button className="blue adm-add" onClick={() => { choose(""); set(""); }}>
        <Plus size={19} /> To‘garak qo‘shish
      </button>
      {!s.groups.length && (
        <div className="adm-panel">
          <h3>Hali to‘garak yo‘q</h3>
          <p>Birinchi to‘garakni qo‘shing. U avval yopiq saqlanadi, tayyor bo‘lgach yoqasiz.</p>
        </div>
      )}
      <div className="adm-clubs">
        {s.groups.map((g) => {
          const on = !s.disabled.includes(g.id);
          const taken = g.enrolled ?? 0;
          return (
            <article key={g.id}>
              <img src={"/topics/" + g.photo + ".jpg"} alt="" />
              <div>
                <h3>{g.name}</h3>
                <p>{g.center}</p>
                <dl>
                  <div><dt>Trener</dt><dd translate="no">{g.teacher}</dd></div>
                  <div><dt>Dars</dt><dd>{g.days.join(", ")}, {g.time}</dd></div>
                  <div><dt>Yosh</dt><dd>{g.min}–{g.max}</dd></div>
                  <div><dt>Hudud</dt><dd>{regions[g.r]}</dd></div>
                </dl>
                <label className="adm-fill">
                  <span>{taken} bola, {free(s, g)} bo‘sh joy</span>
                  <progress max={g.cap} value={taken} />
                </label>
                {on && !s.active.includes(g.r) && <p className="iq-note">Hudud yopiq, saytda ko‘rinmaydi.</p>}
                <footer>
                  <Switch on={on} busy={busy} label={g.name} onClick={() => run("group", g.id, {})} />
                  <span>{on ? "Ochiq" : "Yopiq"}</span>
                  <button className="soft" onClick={() => set(g.id)}><Pencil size={16} /> Tahrirlash</button>
                </footer>
              </div>
            </article>
          );
        })}
      </div>
      {ready.length > 0 && (
        <section className="adm-ready">
          <h3>Tayyor to‘garaklar</h3>
          <p>Nomi, rasmi va yo‘nalishi tayyor. Guruh ochilmaguncha saytda «Guruh hali ochilmagan» deb turadi.</p>
          <ul>
            {ready.map((t) => (
              <li key={t.slug}>
                <img src={"/topics/" + t.slug + ".jpg"} alt="" loading="lazy" />
                <span>
                  <b>{t.name}</b>
                  <small>Guruh hali ochilmagan</small>
                </span>
                <button className="soft" onClick={() => { choose(t.slug); set(""); scrollTo({ top: 0 }); }}>
                  Guruh ochish
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
const fresh = ["Yuborildi", "Joy kutilmoqda", "Hudud kutilmoqda"];
const asked = ["Yakunlash so‘raldi", "Ko‘chirish so‘raldi"];
function Request({ x, s, run, busy, stamp }) {
  const years = x.birth && age(x.birth);
  const fits = s.groups.filter((g) => enabled(s, g) && g.r === x.r && g.d === x.d && years >= g.min && years <= g.max);
  const [group, pick] = useState(fits.some((g) => g.id === x.group) ? x.group : fits.find((g) => free(s, g))?.id || "");
  return (
    <div className="request">
      <dl>
        {[
          ["Yoshi", years && years + " yosh"],
          ["Vakil", x.guardian && <span translate="no">{x.guardian}</span>],
          ["Telefon", x.phone && <a href={"tel:" + x.phone}>{x.phone}</a>],
          ["Manzil", x.town && x.town + ", " + x.street],
          ["Qulay vaqt", x.days && x.days.join(", ") + "; " + (x.slots?.join(", ") || "—")],
          ["Izoh", x.note && <span translate="no">{x.note}</span>],
          ["Sabab", x.reason && <span translate="no">{x.reason}</span>],
        ].filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      {x.history && <ol>{x.history.map(([t, h], i) => <li key={i}><time>{stamp(t)}</time> <span>{h}</span></li>)}</ol>}
      {fresh.includes(x.status) && (
        <div className="request-act">
          {fits.length ? (
            <label>
              Guruh
              <select value={group} onChange={(e) => pick(e.target.value)}>
                <option value="">Tanlang</option>
                {fits.map((g) => (
                  <option key={g.id} value={g.id} disabled={!free(s, g)}>{g.name + " · " + g.town + " · " + g.days.join(", ") + " " + g.time + " · " + free(s, g) + " joy"}</option>
                ))}
              </select>
            </label>
          ) : (
            <p className="iq-note">Yoshi, yo‘nalishi va viloyatiga mos ochiq guruh yo‘q. Avval guruh yoki hududni oching.</p>
          )}
          <button className="blue" disabled={busy || !group} onClick={() => run("offer", x.id, { group })}>Joy taklif qilish</button>
          <button
            className="soft"
            disabled={busy}
            onClick={() => {
              const reason = prompt("Rad etish sababi (ota-ona ko‘radi)");
              if (reason?.trim()) run("reject", x.id, { reason });
            }}
          >
            Rad etish
          </button>
        </div>
      )}
      {x.status === "Joy taklif qilindi" && <p>Ota-ona javobi kutilmoqda. Muddat: {stamp(x.until)}</p>}
      {asked.includes(x.status) && <button className="blue" disabled={busy} onClick={() => run("finish", x.id, {})}>So‘rovni bajarish</button>}
    </div>
  );
}
function Requests({ s, xlsx, run, busy, stamp }) {
  const [opened, unfold] = useState("");
  const [q, find] = useState(""),
    [status, only] = useState(""),
    [more, show] = useState(30);
  const statuses = [...new Set(s.apps.map((x) => x.status))];
  const weight = (x) => (fresh.includes(x.status) ? 0 : asked.includes(x.status) ? 1 : x.status === "Joy taklif qilindi" ? 2 : active(x) ? 3 : 4);
  const list = s.apps.filter(
    (x) =>
      (!status || x.status === status) &&
      (x.id + " " + x.first + " " + x.last + " " + x.club).toLowerCase().includes(q.toLowerCase()),
  ).sort((a, b) => weight(a) - weight(b));
  return (
    <>
      <div className="adm-tools">
        <input aria-label="Qidirish" placeholder="Ism, raqam yoki to‘garak" value={q} onChange={(e) => find(e.target.value)} />
        <button
          className="soft"
          onClick={() =>
            xlsx("Arizalar", [
              ["Raqam", "Ism", "Familiya", "To‘garak", "Hudud", "Holat"],
              ...list.map((x) => [x.id, x.first, x.last, x.club, regions[x.r], x.status]),
            ])
          }
        >
          <Download size={18} /> XLSX
        </button>
      </div>
      <div className="adm-chips">
        <button aria-pressed={!status} onClick={() => only("")}>Hammasi <b>{s.apps.length}</b></button>
        {statuses.map((x) => (
          <button key={x} aria-pressed={status === x} onClick={() => only(x)}>
            <span>{x}</span> <b>{s.apps.filter((a) => a.status === x).length}</b>
          </button>
        ))}
      </div>
      <div className="adm-panel requests">
        {list.slice(0, more).map((x) => (
          <div key={x.id} className={opened === x.id ? "on" : ""}>
            <button type="button" aria-expanded={opened === x.id} onClick={() => unfold(opened === x.id ? "" : x.id)}>
              <Avatar user={{ name: x.first + " " + x.last }} size={42} />
              <span><b translate="no">{x.first} {x.last}</b><small>{x.club}</small></span>
              <small>{regions[x.r]}</small>
              <span className={"tag" + (fresh.includes(x.status) ? " hot" : "")}>{x.status}</span>
              <ChevronRight size={18} />
            </button>
            {opened === x.id && <Request {...{ x, s, run, busy, stamp }} />}
          </div>
        ))}
        {list.length > more && <button className="text" onClick={() => show(more + 50)}>Yana ko‘rsatish ({list.length - more})</button>}
        {!list.length && <p className="empty">Hozircha yozuvlar yo‘q.</p>}
      </div>
    </>
  );
}
export function Admin({ s, run, busy, open, xlsx, stamp, tab, Tab, site, link, request }) {
  const group = (id) => s.groups.find((g) => g.id === id);
  const waiting = {
    xodimlar: s.staff?.filter((x) => x.profile.pending).length || 0,
    nazorat: s.control?.disputes.length || 0,
    murojaatlar: s.tickets.filter((x) => !x.reply).length,
    arizalar: s.apps.filter((x) => fresh.includes(x.status)).length,
  };
  const pane = {
    umumiy: (go) => site ? <SiteHome s={s} go={go} /> : <Overview s={s} Tab={go} stamp={stamp} waiting={waiting} />,
    togaraklar: () => <Clubs s={s} run={run} busy={busy} />,
    natijalar: () => <Results s={s} />,
    nazorat: () => <Control s={s} run={run} busy={busy} request={request} />,
    arizalar: () => <Requests s={s} xlsx={xlsx} run={run} busy={busy} stamp={stamp} />,
    xodimlar: () => (
      <>
        <p className="adm-vault">{link("riz", "Istalgan panelga kirish va parollar", "soft")}</p>
        <People s={s} run={run} busy={busy} />
      </>
    ),
    tahlil: () => <Reports s={s} xlsx={xlsx} />,
    kashfiyotlar: () => <DiscoveryEditor groups={s.groups} items={s.discoveries} run={run} busy={busy} />,
    hududlar: () => (
      <div className="adm-regions">
        {regions.map((r, i) => {
          const n = s.groups.filter((g) => g.r === i).length;
          return (
            <div key={r} className={s.active.includes(i) ? "on" : ""}>
              <span>
                <b>{r}</b>
                <small>{n ? n + " ta guruh" : "Guruh yo‘q"}</small>
              </span>
              <Switch on={s.active.includes(i)} busy={busy} label={r} onClick={() => run("area", String(i), { r: i })} />
            </div>
          );
        })}
      </div>
    ),
    hamkorlar: () => (
      <div className="adm-two">
        <section className="adm-panel">
          <h3>Homiylik takliflari</h3>
          {!s.pledges.length && <p>Homiylar taklif yuborsa, shu yerda ko‘rinadi.</p>}
          {s.pledges.map((x) => (
            <div className="adm-row" key={x.id}>
              <span><b translate="no">{x.name}</b><small>{group(x.group)?.name}</small></span>
              <span>
                <b>{money(x.amount)} × {x.months} oy</b>
                <small>{x.contract ? "Shartnoma bor" : "Kelishilmoqda"}</small>
              </span>
            </div>
          ))}
        </section>
        <section className="adm-panel">
          <h3>Hamkor markazlar</h3>
          {!s.centers.length && <p>Yangi markazlar yo‘q.</p>}
          {s.centers.map((x) => (
            <div className="adm-row" key={x.id}>
              <span><b translate="no">{x.name}</b><small translate="no">{x.address}</small></span>
              <span className="tag">{x.checked ? "Tekshirildi" : "Tekshiruvda"}</span>
            </div>
          ))}
        </section>
      </div>
    ),
    murojaatlar: () => (
      <section className="adm-panel">
        {!s.tickets.length && <p>Hozircha murojaatlar yo‘q.</p>}
        {s.tickets.map((x) => (
          <div className="adm-row" key={x.id}>
            <span>
              <small>{x.kind}</small>
              <b translate="no">{x.body}</b>
              {x.reply && <span translate="no">{x.reply}</span>}
            </span>
            {x.reply ? <span className="tag">Javob berildi</span> : open("reply", "Javob yozish", x)}
          </div>
        ))}
      </section>
    ),
    sozlamalar: () => (
      <div className="adm-stack">
        <IntakeMode s={s} run={run} busy={busy} />
        <RegisterMode s={s} run={run} busy={busy} />
        <SignInMode s={s} busy={busy} run={run} />
        <DemoSwitch s={s} busy={busy} run={run} />
        <div className="adm-panel adm-setting">
          <div>
            <h3>Muddatlar</h3>
            <p>Joy taklifi {s.hours} soat amal qiladi, eslatma {s.remind} kunda yuboriladi.</p>
          </div>
          {open("settings", "O‘zgartirish", s)}
        </div>
      </div>
    ),
    tarix: () => <section className="adm-panel"><Timeline s={s} stamp={stamp} /></section>,
  };
  return (
    <Shell label="Admin bo‘limlari" menu={site ? siteMenu : menu} tab={tab} Tab={Tab} waiting={waiting}>
      {(now, go) => pane[now](go)}
    </Shell>
  );
}
