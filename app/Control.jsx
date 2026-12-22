"use client";
import { useState } from "react";
import { BadgeCheck, Eye, KeyRound, ShieldAlert } from "lucide-react";
import { fixable, today } from "../lib/engine.mjs";
import { marks } from "../lib/reports.mjs";
import { MonthTable } from "./Journal";
const nice = (d) => d.split("-").reverse().join(".");
// Read-only journal: marks can be written only from the coach's cabinet.
function Watch({ s }) {
  const [group, pick] = useState(""),
    [month, set] = useState(today().slice(0, 7));
  const list = s.apps.filter((a) => a.group && a.roll?.length);
  const groups = s.groups.filter((g) => list.some((a) => a.group === g.id));
  const g = groups.find((x) => x.id === group) || groups[0];
  if (!g) return null;
  return (
    <section className="adm-watch">
      <div className="adm-tools">
        <select aria-label="Guruh" value={g.id} onChange={(e) => pick(e.target.value)}>
          {groups.map((x) => (
            <option key={x.id} value={x.id}>{x.name} · {x.time}</option>
          ))}
        </select>
        <input aria-label="Oy" type="month" max={today().slice(0, 7)} value={month} onChange={(e) => e.target.value && set(e.target.value)} />
        <ViewOnly />
      </div>
      <MonthTable list={list.filter((a) => a.group === g.id)} month={month} />
    </section>
  );
}
export const ViewOnly = () => (
  <span className="iq-view">
    <Eye size={17} /> Faqat ko‘rish
  </span>
);
// Administrator: how much of each coach's attendance is confirmed by others.
export function Control({ s, run, busy }) {
  const { groups = [], disputes = [] } = s.control || {};
  return (
    <>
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
      <div className="table">
        <table>
          <thead>
            <tr>
              <th>Trener</th>
              <th>«Keldi» belgisi</th>
              <th>Tasdiqlangan</th>
              <th>Farq</th>
              <th>Kech kiritilgan</th>
              <th>Tuzatilgan</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((x) => (
              <tr key={x.id}>
                <td>
                  <b translate="no">{x.teacher}</b>
                  <br />
                  <small>{x.name}</small>
                </td>
                <td>{x.present}</td>
                <td>
                  <b>{x.present ? Math.round((100 * x.confirmed) / x.present) + "%" : "—"}</b>
                </td>
                <td>{x.disputed}</td>
                <td>{x.late}</td>
                <td>{x.fixed}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!groups.length && <p className="empty">Hozircha davomat yo‘q.</p>}
      </div>
      <p>
        So‘nggi 30 kun. Tasdiqlangan — bola darsda ekanini kod yoki PIN bilan
        o‘zi tasdiqlagan.
      </p>
      <Watch s={s} />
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
// Parent: reads marks, and can only report that one looks wrong.
export function Attest({ a, run, busy }) {
  const rows = (a.roll || [])
    .filter((x) => fixable(x.date) && x.mark !== marks[3])
    .slice(-3)
    .reverse();
  if (!rows.length) return null;
  return (
    <div className="box">
      <div className="head">
        <h3>So‘nggi darslar</h3>
        <ViewOnly />
      </div>
      <p>Davomatni trener belgilaydi. Xato ko‘rsangiz, xabar bering, loyiha jamoasi tekshiradi.</p>
      {rows.map((x) => {
        const came = x.mark === marks[0];
        const said = a.checks?.find((c) => c.date === x.date && c.by === "oila");
        const reported = said && said.came !== came;
        return (
          <div className="iq-person" key={x.date}>
            <div>
              <b>{nice(x.date)}</b>
              <small>{x.mark}</small>
            </div>
            {x.judged ? (
              <span className="tag">Tekshirilgan</span>
            ) : reported ? (
              <span className="row">
                <span className="tag">Xabar yuborildi</span>
                <button type="button" className="text" disabled={busy} onClick={() => run("attest", a.id, { date: x.date, came })}>
                  Qaytarib olish
                </button>
              </span>
            ) : (
              <button
                type="button"
                className="soft"
                disabled={busy}
                onClick={() =>
                  confirm(came ? "Farzandingiz bu darsda bo‘lmaganmi?" : "Farzandingiz bu darsda bo‘lganmi?") &&
                  run("attest", a.id, { date: x.date, came: !came })
                }
              >
                Xato bor
              </button>
            )}
          </div>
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
