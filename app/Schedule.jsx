"use client";
import { CalendarClock } from "lucide-react";
import { days, today } from "../lib/engine.mjs";
const full = ["Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba", "Yakshanba"];
const index = (date) => (new Date(date).getUTCDay() + 6) % 7;
const plus = (date, n) => new Date(Date.parse(date) + n * 86400000).toISOString().slice(0, 10);
const clock = () => new Date(Date.now() + 5 * 3600000).toISOString().slice(11, 16);
export function nextLesson(g) {
  for (let n = 0; n < 8; n++) {
    const date = plus(today() > g.start ? today() : g.start, n);
    if (g.days.includes(days[index(date)]) && (date > today() || g.time > clock())) return date;
  }
}
export function Schedule({ groups }) {
  if (!groups.length) return <p className="adm-panel">Yo‘llanma berilgach, dars jadvali shu yerda chiqadi.</p>;
  const soon = groups.map((g) => [nextLesson(g), g]).filter(([d]) => d).sort((a, b) => (a[0] + a[1].time).localeCompare(b[0] + b[1].time))[0];
  const when = soon && (soon[0] === today() ? "Bugun" : soon[0] === plus(today(), 1) ? "Ertaga" : full[index(soon[0])]);
  return (
    <section className="plan">
      {soon && (
        <div className="plan-next">
          <CalendarClock size={34} />
          <div>
            <small>Keyingi dars</small>
            <b>
              <span>{when}</span>, {soon[0].split("-").reverse().join(".")}
            </b>
            <span>{soon[1].name}</span>
          </div>
          <strong>{soon[1].time}</strong>
        </div>
      )}
      <ol>
        {days.map((d, i) => {
          const list = groups.filter((g) => g.days.includes(d)).sort((a, b) => a.time.localeCompare(b.time));
          return (
            <li key={d} className={(list.length ? "on" : "") + (index(today()) === i ? " now" : "")}>
              <b>{full[i]}</b>
              {list.length ? (
                list.map((g) => (
                  <p key={g.id}>
                    <strong>{g.time}</strong>
                    <span>{g.name}</span>
                    <small>{g.center}, {g.address}</small>
                    <small translate="no">{g.teacher}</small>
                  </p>
                ))
              ) : (
                <small>Dars yo‘q</small>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
