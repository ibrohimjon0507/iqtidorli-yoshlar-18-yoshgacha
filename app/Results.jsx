"use client";
import { useState } from "react";
import { Medal, Pencil, Plus, Trash2, TrendingDown, TrendingUp } from "lucide-react";
import { today } from "../lib/engine.mjs";
import { levels } from "../lib/reports.mjs";
import { Avatar } from "./Avatar";
const nice = (d) => d.split("-").reverse().join(".");
export function Level({ value }) {
  if (!value) return <small>Hali baholanmagan</small>;
  return (
    <span className="lvl" aria-label={value + " / 5"}>
      <span aria-hidden="true">{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= value ? "on" : ""} />)}</span>
      <b>{levels[value - 1]}</b>
    </span>
  );
}
// Sorted by mastery first, then attendance.
export function Pupils({ rows, onPick }) {
  if (!rows.length) return <p className="adm-panel">Guruhda hozircha ishtirokchi yo‘q.</p>;
  const list = [...rows].sort((a, b) => (b.level || 0) - (a.level || 0) || (b.rate ?? -1) - (a.rate ?? -1));
  return (
    <div className="pupils">
      {list.map((x) => {
        const [was, now] = x.trend.slice(-2);
        const move = x.trend.length > 1 ? now - was : 0;
        return (
          <article key={x.id}>
            <Avatar user={{ name: x.name }} size={44} />
            <div>
              <b translate={x.name ? "no" : undefined}>{x.name || "Ismi yopiq ishtirokchi"}</b>
              {x.result && <small translate="no">{x.result}</small>}
              {!x.name && <small>Ota-ona ism ko‘rsatishga hali ruxsat bermagan</small>}
            </div>
            <div className="pupil-level">
              <Level value={x.level} />
              {move > 0 && <em className="up"><TrendingUp size={16} /> O‘sdi</em>}
              {move < 0 && <em className="down"><TrendingDown size={16} /> Pasaydi</em>}
            </div>
            <div className="pupil-rate">
              <b>{x.rate == null ? "—" : x.rate + "%"}</b>
              <small>davomat</small>
            </div>
            {onPick && (
              <button type="button" className="soft" onClick={() => onPick(x.id)}>
                <Pencil size={16} /> Baholash
              </button>
            )}
          </article>
        );
      })}
    </div>
  );
}
export function Contests({ list, empty, tools }) {
  if (!list.length) return <p className="adm-panel">{empty}</p>;
  return (
    <div className="contests">
      {list.map((c) => (
        <article key={c.id} className="adm-panel">
          <header>
            <h3 translate="no">{c.name}</h3>
            <small>{nice(c.date)}</small>
          </header>
          <ol>
            {c.rows.map((x, i) => (
              <li key={i} className={x.place <= 3 ? "p" + x.place : ""}>
                <span>{x.place <= 3 ? <Medal size={20} /> : null}<b>{x.place}-o‘rin</b></span>
                <span translate={x.name ? "no" : undefined}>{x.name || "Ismi yopiq ishtirokchi"}</span>
              </li>
            ))}
          </ol>
          {tools?.(c)}
        </article>
      ))}
    </div>
  );
}
export function ContestEditor({ g, list, s, run, busy }) {
  const [edit, set] = useState(null);
  const name = (id) => {
    const a = s.apps.find((x) => x.id === id);
    return a && a.first + " " + a.last;
  };
  const mine = (s.contests || []).filter((c) => c.group === g.id);
  if (edit)
    return (
      <form
        className="adm-panel signin"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const places = list
            .filter((a) => f.get(a.id))
            .map((a) => ({ id: a.id, place: Number(f.get(a.id)) }));
          if (await run("contest", edit.id, { group: g.id, name: f.get("name"), date: f.get("date"), places })) set(null);
        }}
      >
        <h3>{edit.name ? "Musobaqani tahrirlash" : "Yangi musobaqa"}</h3>
        <label>
          Musobaqa nomi
          <input name="name" required maxLength={120} defaultValue={edit.name} />
        </label>
        <label>
          Sana
          <input name="date" type="date" required max={today()} defaultValue={edit.date || today()} />
        </label>
        <fieldset className="places">
          <legend>Kim nechanchi o‘rin oldi</legend>
          {list.map((a) => (
            <label key={a.id}>
              <span translate="no">{a.first} {a.last}</span>
              <input name={a.id} type="number" min={1} max={999} placeholder="—" defaultValue={edit.places?.find((x) => x.id === a.id)?.place} />
            </label>
          ))}
          <small>Qatnashmagan bolani bo‘sh qoldiring.</small>
        </fieldset>
        <div className="row">
          <button className="blue" disabled={busy}>Saqlash</button>
          <button type="button" className="soft" onClick={() => set(null)}>Bekor qilish</button>
        </div>
      </form>
    );
  return (
    <>
      <button className="blue adm-add" onClick={() => set({ id: "c-" + crypto.randomUUID() })}>
        <Plus size={19} /> Musobaqa qo‘shish
      </button>
      <Contests
        list={mine.map((c) => ({ ...c, rows: c.places.map((x) => ({ place: x.place, name: name(x.id) })) }))}
        empty="Musobaqa o‘tgach, natijani shu yerga kiriting. Ota-ona va homiy darhol ko‘radi."
        tools={(c) => (
          <div className="row">
            <button className="soft" onClick={() => set(mine.find((x) => x.id === c.id))}><Pencil size={16} /> Tahrirlash</button>
            <button className="soft" aria-label="O‘chirish" disabled={busy} onClick={() => confirm("Musobaqa natijasi o‘chirilsinmi?") && run("dropContest", c.id, {})}><Trash2 size={16} /></button>
          </div>
        )}
      />
    </>
  );
}
// Groups of results as prepared by the server for administrators and sponsors.
export function Results({ s, part }) {
  const [id, pick] = useState("");
  const list = s.results || [];
  const g = list.find((x) => x.id === id) || list[0];
  if (!g) return <p className="adm-panel">Natijalar shartnoma va davomat boshlangach ko‘rinadi.</p>;
  return (
    <>
      {list.length > 1 && (
        <select className="pick" aria-label="Guruh" value={g.id} onChange={(e) => pick(e.target.value)}>
          {list.map((x) => (
            <option key={x.id} value={x.id}>{x.name}</option>
          ))}
        </select>
      )}
      {part !== "musobaqa" && <Pupils rows={g.rows} />}
      {!part && <h3 className="adm-sub">Musobaqalar</h3>}
      {part !== "bolalar" && <Contests list={g.contests} empty="Hali musobaqa natijasi kiritilmagan." />}
    </>
  );
}
