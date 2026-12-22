"use client";
import { useState } from "react";
import { Check, CheckCheck, X } from "lucide-react";
import { days, fixable, shut, today } from "../lib/engine.mjs";
import { counts, marks } from "../lib/reports.mjs";

const [CAME, MISSED, EXCUSED, NONE] = marks;
const choices = [
  [CAME, "Keldi"],
  [MISSED, "Kelmadi"],
  [EXCUSED, "Sababli"],
];
const signs = { [CAME]: "✓", [MISSED]: "✕", [EXCUSED]: "S", [NONE]: "–" };
export const weekday = (date) => days[(new Date(date).getUTCDay() + 6) % 7];
const nice = (date) => date.split("-").reverse().join(".");
// Two lessons in a row without the child, cancelled lessons aside.
const missing = (a) => {
  const last = a.roll.filter((x) => x.mark !== NONE).slice(-2);
  return last.length === 2 && last.every((x) => x.mark !== CAME);
};
export function Journal({ g, list, date, run, busy, write }) {
  const [mine, set] = useState({});
  const row = (a) => a.roll.find((x) => x.date === date);
  const saved = (a) => row(a)?.mark;
  const locked = (a) =>
    date <= shut(a) ||
    date < a.start ||
    (saved(a) &&
      ((!fixable(date) && !row(a).back) || row(a).judged));
  const here = (a) => a.checks?.some((x) => x.date === date && x.by === "bola");
  // Children who entered the lesson code are marked present automatically.
  const picks = {
    ...Object.fromEntries(
      list.filter((a) => here(a) && !saved(a) && !locked(a)).map((a) => [a.id, CAME]),
    ),
    ...mine,
  };
  const pick = (a, mark) => {
    const next = { ...picks };
    if (mark === saved(a) || mark === picks[a.id]) delete next[a.id];
    else next[a.id] = mark;
    set(next);
  };
  const all = (mark) =>
    set({
      ...picks,
      ...Object.fromEntries(
        list.filter((a) => !locked(a) && !saved(a)).map((a) => [a.id, mark]),
      ),
    });
  const changed = Object.keys(picks).length;
  const left = list.filter((a) => !locked(a) && !saved(a) && !picks[a.id]).length;
  const empty = list.some((a) => !locked(a) && !saved(a));
  return (
    <div className="box iq-journal">
      <div className="head">
        <h3>
          {date === today() ? "Bugungi davomat" : "Davomat"} · {nice(date)}
        </h3>
        {empty && (
          <div className="row">
            <button type="button" className="soft" onClick={() => all(CAME)}>
              <CheckCheck size={18} /> Hammasi keldi
            </button>
            <button type="button" className="soft" onClick={() => all(NONE)}>
              Dars bo‘lmadi
            </button>
          </div>
        )}
      </div>
      {!g.days.includes(weekday(date)) && (
        <p className="iq-note">
          Bu kun jadvalda yo‘q. Dars kunlari: {g.days.join(" / ")}
        </p>
      )}
      {!list.length && <p>Guruhda hozircha faol ishtirokchilar yo‘q.</p>}
      {list.map((a) => {
        const now = picks[a.id] || saved(a);
        return (
          <div className="iq-pupil" key={a.id}>
            <div>
              <b translate="no">
                {a.first} {a.last}
              </b>
              {row(a)?.proof && <Proof value={row(a).proof} />}
              {here(a) && <small className="iq-ok">✓ O‘zi tasdiqladi</small>}
              {row(a)?.back && <small className="iq-warn">Qayta tekshiring</small>}
              {missing(a) && (
                <button type="button" className="iq-warn" onClick={() => write(a.id)}>
                  Ketma-ket 2 dars yo‘q · Oilaga yozish
                </button>
              )}
            </div>
            {locked(a) ? (
              <span className={"tag mark" + marks.indexOf(saved(a))}>
                {saved(a) || "Qayd yopiq"}
              </span>
            ) : (
              <div className="iq-marks" role="group" aria-label={a.first + " " + a.last}>
                {choices.map(([mark, label]) => (
                  <button
                    type="button"
                    key={mark}
                    aria-pressed={now === mark}
                    className={now === mark ? "mark" + marks.indexOf(mark) : ""}
                    onClick={() => pick(a, mark)}
                  >
                    {label}
                  </button>
                ))}
                {now === NONE && <span className="tag mark3">Dars bo‘lmadi</span>}
              </div>
            )}
          </div>
        );
      })}
      <div className={changed ? "iq-save on" : "iq-save"}>
        <span>
          {changed
            ? left
              ? "Belgilanmagan bolalar: " + left
              : "Hammasi belgilandi, endi saqlang"
            : empty
              ? "Har bir bolani belgilang"
              : "Davomat saqlangan. Xatoni 7 kun ichida tuzatish mumkin."}
        </span>
        <span className="row">
          {changed > 0 && (
            <button type="button" className="soft" onClick={() => set({})}>
              <X size={17} /> Tozalash
            </button>
          )}
          <button
            type="button"
            className="blue"
            disabled={busy || !changed}
            onClick={async () => {
              const entries = Object.entries(picks).map(([id, mark]) => ({ id, mark }));
              if (await run("journal", g.id, { date, entries })) set({});
            }}
          >
            <Check size={17} /> Saqlash
          </button>
        </span>
      </div>
    </div>
  );
}
const words = { yes: "Tasdiqlandi", checked: "Tekshirildi", wait: "Tasdiq kutilmoqda", no: "Farq bor", none: "Tasdiqlanmagan" };
export const Proof = ({ value }) => <span className={"proof " + value}>{words[value]}</span>;
export function MonthTable({ list, month }) {
  const dates = [
    ...new Set(
      list.flatMap((a) => a.roll.map((x) => x.date)).filter((d) => d.startsWith(month)),
    ),
  ].sort();
  if (!dates.length) return null;
  return (
    <div className="box">
      <h3>Oylik jurnal · {month.split("-").reverse().join(".")}</h3>
      <div className="table iq-month">
        <table>
          <thead>
            <tr>
              <th>Ishtirokchi</th>
              {dates.map((d) => (
                <th key={d}>{d.slice(8)}</th>
              ))}
              <th>%</th>
            </tr>
          </thead>
          <tbody>
            {list.map((a) => {
              const roll = a.roll.filter((x) => x.date.startsWith(month));
              return (
                <tr key={a.id}>
                  <td translate="no">
                    {a.first} {a.last}
                  </td>
                  {dates.map((d) => {
                    const x = roll.find((y) => y.date === d),
                      mark = x?.mark;
                    return (
                      <td key={d} title={x?.proof ? words[x.proof] : mark}>
                        <span className={"mark" + marks.indexOf(mark) + (x?.proof ? " p-" + x.proof : "")}>{signs[mark] || ""}</span>
                      </td>
                    );
                  })}
                  <td>
                    <b>{counts(roll).rate}</b>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <small>✓ keldi, ✕ kelmadi, S sababli, – dars bo‘lmadi. Nuqtali hoshiya: tasdiq kutilmoqda, qizil hoshiya: farq bor.</small>
    </div>
  );
}
