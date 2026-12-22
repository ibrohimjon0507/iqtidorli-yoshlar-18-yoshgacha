"use client";
import { useState } from "react";
import { BadgeCheck, Eye, KeyRound, ShieldAlert } from "lucide-react";
import { fixable, today } from "../lib/engine.mjs";
import { marks, proof } from "../lib/reports.mjs";
import { MonthTable, Proof } from "./Journal";
import { LessonPhoto } from "./Photo";
const nice = (d) => d.split("-").reverse().join(".");
export const ViewOnly = () => (
  <span className="iq-view">
    <Eye size={17} /> Faqat ko‘rish
  </span>
);
// Administrator: how much of each coach's attendance is confirmed by others.
export function Control({ s, run, busy, request }) {
  const [id, pick] = useState(""),
    [month, set] = useState(today().slice(0, 7));
  const all = s.control || { groups: [], disputes: [] };
  const g = s.groups.find((x) => x.id === id);
  const kids = s.apps.filter((a) => a.group === id && a.roll?.length);
  const rows = all.groups.filter((x) => !id || x.id === id);
  const disputes = all.disputes.filter((x) => !id || x.group === id);
  const photos = (s.photos || []).filter((x) => x.group === id).sort((a, b) => b.date.localeCompare(a.date));
  const sum = (k) => rows.reduce((v, x) => v + x[k], 0);
  return (
    <>
      <div className="club-pick">
        <label>
          To‘garak
          <select value={id} onChange={(e) => pick(e.target.value)}>
            <option value="">Hamma to‘garaklar</option>
            {s.groups.map((x) => (
              <option key={x.id} value={x.id}>{x.name + " · " + x.teacher}</option>
            ))}
          </select>
        </label>
        {g && (
          <label>
            Oy
            <input type="month" max={today().slice(0, 7)} value={month} onChange={(e) => e.target.value && set(e.target.value)} />
          </label>
        )}
        <ViewOnly />
      </div>
      {g && (
        <div className="club-now">
          <img src={"/topics/" + g.photo + ".jpg"} alt="" />
          <div>
            <h3>{g.name}</h3>
            <p><span translate="no">{g.teacher}</span>, {g.days.join(", ")}, {g.time}</p>
          </div>
        </div>
      )}
      <dl className="adm-strip">
        {[["«Keldi» belgisi", sum("present")], ["Tasdiqlangan", sum("confirmed")], ["Tasdiq kutilmoqda", sum("waiting")], ["Farq", sum("disputed")]].map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      {g && (kids.length ? <MonthTable list={kids} month={month} /> : <p className="adm-panel">Bu to‘garakda hali davomat yo‘q.</p>)}
      <div className="adm-panel">
        <h3>
          <ShieldAlert /> Tekshirish kerak
        </h3>
        {!disputes.length && <p>Farq yo‘q. Trener va oila ma’lumoti mos.</p>}
        {disputes.map((x) => (
          <div className="iq-person" key={x.id + x.date}>
            <div>
              <b translate="no">{x.name}</b>
              <small>
                {x.club} · {nice(x.date)}
              </small>
              <small>Trener: {x.mark}</small>
              <small>{x.says}</small>
            </div>
            {x.back ? (
              <span className="tag">Trener qayta tekshiryapti</span>
            ) : (
              <button className="soft" disabled={busy} onClick={() => run("judge", x.id, { date: x.date, action: "return" })}>
                Trenerga qaytarish
              </button>
            )}
            <button className="soft" disabled={busy} onClick={() => run("judge", x.id, { date: x.date, action: "close" })}>
              Yopish
            </button>
          </div>
        ))}
      </div>
      {g && photos.length > 0 && (
        <section>
          <h3 className="adm-sub">Dars rasmlari</h3>
          <div className="photo-grid">
            {photos.slice(0, 6).map((x) => (
              <figure key={x.id}>
                <LessonPhoto x={x} request={request} />
                <figcaption>{nice(x.date)}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
      {!g && (
        <div className="table">
          <table>
            <thead>
              <tr>
                <th>To‘garak</th><th>«Keldi»</th><th>Tasdiqlangan</th><th>Kutilmoqda</th><th>Farq</th><th>Kech</th><th>Tuzatilgan</th><th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((x) => (
                <tr key={x.id}>
                  <td><b>{x.name}</b><br /><small translate="no">{x.teacher}</small></td>
                  <td>{x.present}</td>
                  <td><b>{x.present ? Math.round((100 * x.confirmed) / x.present) + "%" : "—"}</b></td>
                  <td>{x.waiting}</td><td>{x.disputed}</td><td>{x.late}</td><td>{x.fixed}</td>
                  <td><button className="soft" onClick={() => { pick(x.id); document.querySelector(".adm")?.scrollIntoView(); }}>Ko‘rish</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <p className="empty">Hozircha davomat yo‘q.</p>}
        </div>
      )}
      <p>So‘nggi 30 kun. Tasdiqlangan: ota-ona guruh rasmini ko‘rib «Ha» degan yoki bola kod/PIN yozgan.</p>
    </>
  );
}
// Child: proves being in class with the code on the coach's screen.
export function CheckIn({ a, run, busy }) {
  const [code, set] = useState("");
  const done = a.checks?.some((x) => x.date === today() && x.by === "bola");
  return (
    <form
      className="box iq-checkin"
      onSubmit={async (e) => {
        e.preventDefault();
        await run("checkin", a.id, { code });
        set("");
      }}
    >
      {done ? (
        <h3>
          <BadgeCheck /> Bugun darsda ekaning tasdiqlandi
        </h3>
      ) : (
        <>
          <h3>Darsdamisan?</h3>
          <p>Trener ko‘rsatgan 4 raqamli kodni yoz.</p>
          <div className="row">
            <input
              aria-label="Dars kodi"
              inputMode="numeric"
              autoComplete="off"
              pattern="[0-9]{4}"
              maxLength={4}
              required
              value={code}
              onChange={(e) => set(e.target.value.replace(/\D/g, ""))}
            />
            <button className="blue" disabled={busy}>Darsdaman</button>
          </div>
        </>
      )}
    </form>
  );
}
// Parent: looks at the group picture and confirms the coach's mark.
export function Attest({ s, a, run, busy, request }) {
  const rows = (a.roll || [])
    .filter((x) => fixable(x.date) && x.mark !== marks[3])
    .slice(-3)
    .reverse();
  if (!rows.length) return null;
  return (
    <div className="box attest">
      <h3>Davomatni tasdiqlang</h3>
      <p>Trener belgilagan, siz tasdiqlaysiz. Farzandingizni guruh rasmidan toping.</p>
      {rows.map((x) => {
        const came = x.mark === marks[0];
        const said = a.checks?.find((c) => c.date === x.date && c.by === "oila");
        const state = proof(a, x);
        const photo = (s.photos || []).find((y) => y.group === a.group && y.date === x.date);
        const send = (v) => run("attest", a.id, { date: x.date, came: v });
        return (
          <article key={x.date}>
            <header>
              <b>{nice(x.date)}</b>
              <span>Trener: {x.mark}</span>
              {state && <Proof value={state} />}
            </header>
            {came && photo && state === "wait" && <LessonPhoto x={photo} request={request} />}
            {x.judged ? null : !came ? (
              said?.came ? (
                <p><span className="tag">Xabar yuborildi</span> <button type="button" className="text" disabled={busy} onClick={() => send(false)}>Qaytarib olish</button></p>
              ) : (
                <button type="button" className="text" disabled={busy} onClick={() => confirm("Farzandingiz bu darsda bo‘lganmi?") && send(true)}>Farzandim darsda bo‘lgan, xato bor</button>
              )
            ) : said ? (
              <button type="button" className="text" disabled={busy} onClick={() => send(!said.came)}>{said.came ? "Javobni «Yo‘q» ga o‘zgartirish" : "Javobni «Ha» ga o‘zgartirish"}</button>
            ) : state === "wait" ? (
              <div className="row">
                <button type="button" className="blue" disabled={busy} onClick={() => send(true)}>Ha, darsda bo‘lgan</button>
                <button type="button" className="soft" disabled={busy} onClick={() => send(false)}>Yo‘q, bo‘lmagan</button>
              </div>
            ) : (
              <button type="button" className="text" disabled={busy} onClick={() => confirm("Farzandingiz bu darsda bo‘lmaganmi?") && send(false)}>Xato bor</button>
            )}
          </article>
        );
      })}
    </div>
  );
}
export function Pin({ s, a, run, busy, self }) {
  const pin = s.pins?.[a.id];
  if (!pin) return null;
  return (
    <div className="box iq-pin">
      <div>
        <h3>
          <KeyRound size={20} /> {self ? "Mening PIN-kodim" : "Farzandimning PIN-kodi"}
        </h3>
        <p>
          {self
            ? "Telefoning yoningda bo‘lmasa, shu raqamni trener telefonida yoz. Hech kimga aytma."
            : "Bolada telefon bo‘lmasa, darsda shu raqamni trener telefonida o‘zi yozadi. Faqat farzandingizga ayting."}
        </p>
      </div>
      <strong translate="no">{pin}</strong>
      {!self && (
        <button type="button" className="text" disabled={busy} onClick={() => confirm("Yangi PIN berilsinmi? Eskisi ishlamay qoladi.") && run("newPin", a.id, {})}>
          Yangi PIN
        </button>
      )}
    </div>
  );
}
// Children without a phone confirm themselves one by one on the coach's phone.
export function Desk({ list, run, busy, close }) {
  const [child, choose] = useState(null),
    [pin, set] = useState(""),
    [wrong, fail] = useState(false);
  const left = list.filter((a) => a.start <= today() && !a.checks?.some((x) => x.date === today() && x.by === "bola"));
  const send = async (value) => {
    const ok = await run("checkpin", child.id, { pin: value });
    set("");
    fail(!ok);
    if (ok) choose(null);
  };
  const press = (n) => {
    if (busy) return;
    fail(false);
    const next = (pin + n).slice(0, 4);
    set(next);
    if (next.length === 4) send(next);
  };
  return (
    <section className="iq-desk">
      <button type="button" className="text" onClick={child ? () => { choose(null); set(""); fail(false); } : close}>
        {child ? "Boshqa ism" : "Yopish"}
      </button>
      {!child ? (
        <>
          <h3>{left.length ? "Ismingni tanla" : "Hamma tasdiqladi"}</h3>
          <div className="iq-names">
            {left.map((a) => (
              <button type="button" key={a.id} translate="no" onClick={() => choose(a)}>
                {a.first} {a.last}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <h3 translate="no">{child.first}</h3>
          <p>PIN-kodingni yoz</p>
          <p className="iq-dots" aria-live="polite">
            {wrong ? "PIN xato, qayta yoz" : [0, 1, 2, 3].map((i) => <i key={i} className={i < pin.length ? "on" : ""} />)}
          </p>
          <div className="iq-keys">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0"].map((n, i) =>
              n ? (
                <button type="button" key={n} disabled={busy} onClick={() => press(n)}>{n}</button>
              ) : (
                <span key={i} />
              ),
            )}
            <button type="button" aria-label="O‘chirish" onClick={() => set(pin.slice(0, -1))}>⌫</button>
          </div>
        </>
      )}
    </section>
  );
}
