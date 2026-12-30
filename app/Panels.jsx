"use client";
import { useState } from "react";
import {
  Baby, BookOpen, CalendarDays, ChartNoAxesCombined, ClipboardCheck, FileText,
  GraduationCap, HandHeart, House, KeyRound, CalendarClock, MessagesSquare, Trophy, Users,
} from "lucide-react";
import { active, closed, money, shut, today } from "../lib/engine.mjs";
import { counts, proof, pupil } from "../lib/reports.mjs";
import { KidAccess, OwnPassword } from "./Access";
import { Switch } from "./Admin";
import { Desk } from "./Control";
import { Conversation, Family, ProgressForm, Reports, Summary } from "./Dashboards";
import { Guide } from "./Guide";
import { Journal, MonthTable } from "./Journal";
import { ContestEditor, Contests, Pupils, Results } from "./Results";
import { PhotoStep } from "./Photo";
import { Schedule } from "./Schedule";
import { Shell } from "./Shell";
import { YouthHome, YouthRequests } from "./Youth";
const account = (s) => (s.demo ? [] : [["Hisobim", [["parol", "Parol", KeyRound]]]]);

export function CoachPanel({ s, run, busy, tab, Tab, request }) {
  const [group, G] = useState(""),
    [date, D] = useState(today),
    [person, P] = useState(""),
    [pad, desk] = useState(false);
  const options = s.groups.filter(
    (g) => s.apps.some((a) => a.group === g.id && active(a)) || s.assigned?.includes(g.id),
  );
  const g = options.find((x) => x.id === group) || options[0];
  if (!g) return <p className="adm-panel">Sizga hali guruh biriktirilmagan. Loyiha jamoasi biriktirgach, jurnal shu yerda ochiladi.</p>;
  const list = s.apps.filter((a) => a.group === g.id && active(a));
  const child = list.find((a) => a.id === person) || list[0];
  const back = list.flatMap((a) => a.roll.filter((x) => x.back && x.date > shut(a)).map((x) => [a, x]));
  const rows = list.map((a) => a.roll.find((x) => x.date === date)).filter(Boolean);
  const stats = counts(rows);
  const unread = list.filter((a) => (s.messages || []).filter((m) => m.id === a.id).at(-1)?.role === "oila").length;
  const person_ = child && (
    <select className="pick" translate="no" aria-label="Bola" value={child.id} onChange={(e) => P(e.target.value)}>
      {list.map((x) => (
        <option key={x.id} value={x.id}>{x.first} {x.last}</option>
      ))}
    </select>
  );
  const menu = [
    ["", [["umumiy", "Bugungi davomat", ClipboardCheck], ["jurnal", "Oylik jurnal", CalendarDays]]],
    ["Bolalar", [["baho", "O‘zlashtirish", ChartNoAxesCombined], ["musobaqa", "Musobaqalar", Trophy], ["aloqa", "Oila bilan aloqa", MessagesSquare]]],
    ...account(s),
  ];
  return (
    <Shell label="Trener bo‘limlari" menu={menu} tab={tab} Tab={Tab} waiting={{ umumiy: back.length, aloqa: unread }}
      notes={{
        jurnal: "Guruhning butun oydagi davomati.",
        baho: "Har bolaning darajasini belgilang. Ota-ona, homiy va super admin ko‘radi.",
        musobaqa: "Kim nechanchi o‘rin olganini kiriting.",
        aloqa: "Yozishmani faqat oila va guruh trenerlari ko‘radi.",
        parol: "",
      }}>
      {(now, go) => (
        <div className="dash">
          {options.length > 1 && now !== "parol" && (
            <select className="pick" aria-label="Guruh" value={g.id} onChange={(e) => G(e.target.value)}>
              {options.map((x) => (
                <option key={x.id} value={x.id}>{x.name}, {x.center}, {x.time}</option>
              ))}
            </select>
          )}
          {now === "umumiy" && (
            <>
              <Guide role="ustoz" />
              {back.length > 0 && (
                <div className="iq-note" role="status">
                  <b>Administrator qayta tekshirishni so‘radi:</b>
                  {back.map(([a, x]) => (
                    <button type="button" className="text" key={a.id + x.date} onClick={() => D(x.date)}>
                      <span translate="no">{a.first} {a.last}</span>, {x.date.split("-").reverse().join(".")}
                    </button>
                  ))}
                </div>
              )}
              <label className="adm-date">
                Dars sanasi
                <input type="date" max={today()} value={date} onChange={(e) => D(e.target.value || today())} />
              </label>
              <Journal key={g.id + date} {...{ g, list, date, run, busy }} write={(id) => { P(id); go("aloqa"); }} />
              <PhotoStep key={g.id + date + "photo"} {...{ s, g, list, date, run, busy, request }} />
              <details className="more-ways">
                <summary>Rasmsiz tasdiqlash: kod yoki PIN</summary>
              {date === today() && s.codes?.[g.id] && (
                <div className="iq-ways">
                  <div>
                    <b>Telefoni bor bolalar</b>
                    <p>Shu kodni o‘z kabinetida yozadi.</p>
                    <strong translate="no">{s.codes[g.id]}</strong>
                  </div>
                  <div>
                    <b>Telefoni yo‘q bolalar</b>
                    <p>Navbat bilan sizning telefoningizda PIN yozadi.</p>
                    <button type="button" className="lime" onClick={() => desk(!pad)}>
                      {pad ? "Oynani yopish" : "PIN oynasini ochish"}
                    </button>
                  </div>
                </div>
              )}
              {pad && date === today() && <Desk list={list} run={run} busy={busy} close={() => desk(false)} />}
              </details>
              <Summary values={[["Guruhda", list.length], ["Qatnashdi", stats.present], ["Kelmagan", stats.absent + stats.excused], ["Qayd etildi", rows.length]]} />
            </>
          )}
          {now === "jurnal" && (
            <>
              <label className="adm-date">
                Oy
                <input type="month" max={today().slice(0, 7)} value={date.slice(0, 7)} onChange={(e) => e.target.value && D(e.target.value === today().slice(0, 7) ? today() : e.target.value + "-01")} />
              </label>
              <MonthTable list={list} month={date.slice(0, 7)} />
            </>
          )}
          {now === "baho" && (
            <>
              <Pupils rows={list.map((a) => pupil(a))} onPick={(id) => { P(id); setTimeout(() => document.getElementById("baho")?.scrollIntoView({ behavior: "smooth" })); }} />
              {child && <ProgressForm key={child.id} a={child} picker={person_} run={run} busy={busy} />}
            </>
          )}
          {now === "musobaqa" && <ContestEditor {...{ g, list, s, run, busy }} />}
          {now === "aloqa" && child && (
            <>
              {person_}
              <Conversation key={child.id} {...{ s, a: child, run, busy }} />
            </>
          )}
          {now === "parol" && <OwnPassword s={s} run={run} busy={busy} />}
        </div>
      )}
    </Shell>
  );
}

export function SponsorPanel({ s, run, busy, tab, Tab, link, pledges }) {
  const all = (s.results || []).flatMap((g) => g.rows);
  const rates = all.filter((x) => x.rate != null);
  const paid = (s.reports || []).reduce((v, x) => v + x.paid, 0);
  const contests = (s.results || []).flatMap((g) => g.contests);
  const best = [...all].filter((x) => x.level).sort((a, b) => b.level - a.level || (b.rate || 0) - (a.rate || 0)).slice(0, 3);
  const menu = [
    ["", [["umumiy", "Umumiy ko‘rinish", House]]],
    ["Bolalar", [["bolalar", "O‘zlashtirish", Users], ["musobaqa", "Musobaqalar", Trophy]]],
    ["Homiylik", [["hisobot", "Hisobot", ChartNoAxesCombined], ["takliflar", "Takliflarim", HandHeart]]],
    ...account(s),
  ];
  return (
    <Shell label="Homiy bo‘limlari" menu={menu} tab={tab} Tab={Tab}
      notes={{
        bolalar: "Siz qo‘llab-quvvatlagan guruhlardagi bolalar. Faqat ko‘rish.",
        musobaqa: "Qaysi bola nechanchi o‘rin olgani. Faqat ko‘rish.",
        hisobot: "Oylar bo‘yicha davomat va to‘lovlar.",
        takliflar: "Yuborgan takliflaringiz va shartnomalar.",
        parol: "",
      }}>
      {(now, go) => (
        <>
          {now === "umumiy" && (
            <>
              <section className="adm-hero plain">
                <div>
                  <h3>{all.length ? all.length + " bolaning o‘qishiga yordam beryapsiz" : "Homiylikni boshlang"}</h3>
                  <p>{all.length ? "Ularning o‘sishi, davomati va yutuqlari shu yerda." : "Guruh tanlang va taklif yuboring. Shartnomadan keyin bolalarning natijalari shu yerda ko‘rinadi."}</p>
                  {all.length ? (
                    <button className="blue" onClick={() => go("bolalar")}>Bolalarni ko‘rish</button>
                  ) : (
                    link("hamkorlik", "Guruh tanlash", "blue")
                  )}
                </div>
              </section>
              <dl className="adm-strip">
                {[
                  ["Bolalar", all.length],
                  ["O‘rtacha davomat", rates.length ? Math.round(rates.reduce((v, x) => v + x.rate, 0) / rates.length) + "%" : "—"],
                  ["Musobaqalar", contests.length],
                  ["To‘langan mablag‘", money(paid)],
                ].map(([k, v]) => (
                  <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
              {best.length > 0 && (
                <>
                  <h3 className="adm-sub">Eng yaxshi o‘zlashtirayotganlar</h3>
                  <Pupils rows={best} />
                </>
              )}
              {contests.length > 0 && (
                <>
                  <h3 className="adm-sub">So‘nggi musobaqa</h3>
                  <Contests list={contests.slice(0, 1)} />
                </>
              )}
            </>
          )}
          {["bolalar", "musobaqa"].includes(now) && <Results s={s} part={now} />}
          {now === "hisobot" && <Reports s={s} sponsor />}
          {now === "takliflar" && (
            <>
              {link("hamkorlik", "Yangi guruh tanlash", "blue adm-add")}
              {pledges}
              {!s.pledges.length && <p className="adm-panel">Hali taklif yubormagansiz.</p>}
            </>
          )}
          {now === "parol" && <OwnPassword s={s} run={run} busy={busy} />}
        </>
      )}
    </Shell>
  );
}

const pending = (a) =>
  (a.roll || []).filter((x) => proof(a, x) === "wait").slice(-3).length;
function Share({ s, run, busy }) {
  const seen = new Set();
  const kids = s.apps.filter((a) => a.status !== closed && !seen.has(a.child) && seen.add(a.child));
  if (!kids.length) return null;
  return (
    <div className="adm-stack">
      {kids.map((a) => (
        <div className="adm-stack" key={a.child}>
        <div className="adm-panel adm-setting">
          <div>
            <h3>Homiyga ko‘rsatish: <span translate="no">{a.first}</span></h3>
            <p>
              {a.share
                ? "Homiy farzandingizning ismi, darajasi, davomati va musobaqadagi o‘rnini ko‘radi."
                : "Homiy natijani ismsiz ko‘radi."}{" "}
              Telefon, manzil va yozishmalar hech qachon ko‘rsatilmaydi.
            </p>
          </div>
          <Switch on={!!a.share} busy={busy} label={"Homiyga ko‘rsatish: " + a.first} onClick={() => run("share", a.id, { on: !a.share })} />
        </div>
        <div className="adm-panel adm-setting">
          <div>
            <h3>Guruh rasmi: <span translate="no">{a.first}</span></h3>
            <p>
              {a.photoOk
                ? "Farzandingiz dars oxiridagi guruh rasmiga tushadi."
                : "Trener farzandingizni rasmga olmaydi."}{" "}
              Rasmni faqat shu guruh ota-onalari, trener va super admin ko‘radi, 14 kundan keyin o‘chadi.
            </p>
          </div>
          <Switch on={!!a.photoOk} busy={busy} label={"Guruh rasmi: " + a.first} onClick={() => run("photoOk", a.id, { on: !a.photoOk })} />
        </div>
        </div>
      ))}
    </div>
  );
}
export function ParentPanel({ s, run, busy, tab, Tab, applications, extra, request, applyFor }) {
  const [id, pick] = useState("");
  const family = (part) => <Family {...{ s, run, busy, part, id, request }} setId={pick} />;
  const a = s.apps.find((x) => x.id === id) || s.apps[0];
  const unread = s.apps.filter((x) => (s.messages || []).filter((m) => m.id === x.id).at(-1)?.role === "ustoz").length;
  const offers = s.apps.filter((x) => x.status === "Joy taklif qilindi").length;
  const menu = [
    ["", [["umumiy", "Bugun", House]]],
    ["Farzandim", [["jadval", "Dars jadvali", CalendarClock], ["davomat", "Davomati", CalendarDays], ["natija", "Natijalari", GraduationCap], ["aloqa", "Murabbiy bilan aloqa", MessagesSquare], ["kabinet", "Farzand kabineti", Baby]]],
    ["To‘garaklar", [["arizalar", "Arizalarim", FileText], ["kurslar", "Mos kurslar", BookOpen]]],
    ...account(s),
  ];
  return (
    <Shell label="Ota-ona bo‘limlari" menu={menu} tab={tab} Tab={Tab} waiting={{ umumiy: s.apps.reduce((v, x) => v + pending(x), 0) + (s.youths || []).filter((y) => y.status === "wait").length, aloqa: unread, arizalar: offers }}
      notes={{
        jadval: "Qaysi kuni, soat nechada va qayerda.",
        davomat: "Davomatni faqat trener belgilaydi, siz ko‘rasiz.",
        natija: "Trener qo‘ygan daraja, maqsad va musobaqalardagi o‘rinlar.",
        aloqa: "Yozishmani faqat siz va guruh trenerlari ko‘radi.",
        kabinet: "Bolaning o‘z kirishi va homiyga ko‘rsatish ruxsati.",
        arizalar: "Arizalar, takliflar va murojaatlar.",
        kurslar: "Yoshi va tumaniga mos, bo‘sh joyi bor guruhlar.",
        parol: "",
      }}>
      {(now, go) => (
        <>
          {now === "umumiy" && (
            <>
              <YouthRequests s={s} run={run} busy={busy} applyFor={applyFor} />
              {!s.apps.length && !s.youths?.length && <Guide role="oila" />}
              {offers > 0 && (
                <button type="button" className="iq-note offer" onClick={() => go("arizalar")}>Joy taklif qilindi. Javob berish uchun oching.</button>
              )}
              {family("umumiy")}
            </>
          )}
          {now === "jadval" && <Schedule groups={mine(s)} />}
          {now === "davomat" && family("davomat")}
          {now === "natija" && family("natija")}
          {now === "aloqa" && (a ? family("aloqa") : <p className="adm-panel">Yo‘llanma berilgach, trener bilan yozisha olasiz.</p>)}
          {now === "kurslar" && family("kurslar")}
          {now === "kabinet" && (
            <>
              {!s.apps.length && <p className="adm-panel">Avval farzandingiz uchun ariza yuboring.</p>}
              <Share s={s} run={run} busy={busy} />
              <KidAccess s={s} run={run} busy={busy} />
            </>
          )}
          {now === "arizalar" && (
            <>
              {applications}
              {extra}
              {s.reports?.length > 0 && <Reports s={s} sponsor />}
            </>
          )}
          {now === "parol" && <OwnPassword s={s} run={run} busy={busy} />}
        </>
      )}
    </Shell>
  );
}

const mine = (s) => s.groups.filter((g) => s.apps.some((a) => a.group === g.id && active(a)));
export function KidPanel({ s, run, busy, tab, Tab, go }) {
  // Registered alone and has no club yet: test, choice, parent.
  const fresh = s.me && !s.apps.length;
  const family = (part) => <Family {...{ s, run, busy, part }} self />;
  const menu = [
    ["", fresh ? [["umumiy", "Boshlash", House]] : [["umumiy", "Bugun", House], ["jadval", "Dars jadvali", CalendarClock], ["davomat", "Davomatim", CalendarDays], ["natija", "Natijalarim", Trophy]]],
    ...account(s),
  ];
  return (
    <Shell label="O‘quvchi bo‘limlari" menu={menu} tab={tab} Tab={Tab}
      notes={{
        jadval: "Qaysi kuni, soat nechada va qayerda.",
        davomat: "Yashil kun — darsda bo‘lgansan.",
        natija: "Trener qo‘ygan daraja va musobaqadagi o‘rinlaring.",
        parol: "",
      }}>
      {(now) => (
        <>
          {fresh && now === "umumiy" && <YouthHome s={s} run={run} busy={busy} go={go} />}
          {!fresh && ["umumiy", "davomat", "natija"].includes(now) && family(now)}
          {now === "jadval" && <Schedule groups={mine(s)} />}
          {now === "parol" && <OwnPassword s={s} run={run} busy={busy} />}
        </>
      )}
    </Shell>
  );
}
