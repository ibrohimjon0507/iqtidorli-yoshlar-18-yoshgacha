"use client";
import { useState } from "react";
import { BadgeCheck, ShieldAlert } from "lucide-react";
import { fixable, today } from "../lib/engine.mjs";
import { marks } from "../lib/reports.mjs";
const nice = (d) => d.split("-").reverse().join(".");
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
            <span className="row">
              <button className="soft" disabled={busy} onClick={() => run("judge", x.id, { date: x.date, mark: marks[0] })}>
                Kelgan
              </button>
              <button className="soft" disabled={busy} onClick={() => run("judge", x.id, { date: x.date, mark: marks[1] })}>
                Kelmagan
              </button>
            </span>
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
        So‘nggi 30 kun. Tasdiqlangan — bola dars kodini kiritgan yoki ota-ona
        «Ha» degan.
      </p>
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
// Parent: confirms or disputes what the coach entered during the last week.
export function Attest({ a, run, busy }) {
  const answer = (d) => a.checks?.find((x) => x.date === d && x.by === "oila");
  const rows = a.roll
    .filter((x) => fixable(x.date) && x.mark !== marks[3])
    .slice(-3)
    .reverse();
  if (!rows.length) return null;
  return (
    <div className="box">
      <h3>Davomat to‘g‘rimi?</h3>
      <p>Noto‘g‘ri bo‘lsa «Yo‘q» ni bosing, loyiha jamoasi tekshiradi.</p>
      {rows.map((x) => {
        const came = x.mark === marks[0];
        const said = answer(x.date);
        const agree = said && said.came === came;
        return (
          <div className="iq-person" key={x.date}>
            <div>
              <b>{nice(x.date)}</b>
              <small>Trener: {x.mark}</small>
            </div>
            {x.judged ? (
              <span className="tag">Tekshirilgan</span>
            ) : (
              <span className="row">
                {[
                  [true, "Ha"],
                  [false, "Yo‘q"],
                ].map(([v, label]) => (
                  <button
                    type="button"
                    key={label}
                    className={said && agree === v ? "blue" : "soft"}
                    aria-pressed={!!said && agree === v}
                    disabled={busy}
                    onClick={() => run("attest", a.id, { date: x.date, came: v ? came : !came })}
                  >
                    {label}
                  </button>
                ))}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
