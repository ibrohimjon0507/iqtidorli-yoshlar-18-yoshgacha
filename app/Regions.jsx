"use client";
import { useState } from "react";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { free, regions } from "../lib/engine.mjs";
import { outlines } from "../lib/outlines.mjs";
// Clickable map of the country: choose a region, see its clubs beside it.
export function RegionMap({ s, groups, go }) {
  const [now, pick] = useState(null),
    [over, hover] = useState(null);
  const count = (r) => groups.filter((g) => g.r === r).length;
  const choose = (r) => pick(now === r ? null : r);
  const list = now === null ? [] : groups.filter((g) => g.r === now);
  const order = regions.map((name, r) => ({ name, r, n: count(r) })).sort((a, b) => b.n - a.n);
  return (
    <div className="uz-map">
      <div className="uz-land">
        <p>{now === null ? "Viloyatni bosing, to‘garaklari chiqadi" : <b>{regions[now]}</b>}</p>
        <svg viewBox="0 0 793 517" role="group" aria-label="O‘zbekiston viloyatlari xaritasi">
          {outlines.map(([, , d], r) => (
            <path
              key={r}
              d={d}
              role="button"
              tabIndex={0}
              aria-pressed={now === r}
              aria-label={regions[r] + ", " + count(r)}
              className={(count(r) ? "has" : "") + (now === r ? " on" : "") + (over === r ? " over" : "")}
              onClick={() => choose(r)}
              onKeyDown={(e) => ["Enter", " "].includes(e.key) && (e.preventDefault(), choose(r))}
              onMouseEnter={() => hover(r)}
              onMouseLeave={() => hover(null)}
            >
              <title>{regions[r]}</title>
            </path>
          ))}
          {outlines.map(([x, y], r) =>
            count(r) > 0 && (
              <g key={r} className={now === r ? "on" : ""} aria-hidden="true" onClick={() => choose(r)} onMouseEnter={() => hover(r)} onMouseLeave={() => hover(null)}>
                <circle cx={x} cy={y} r="13" />
                <text x={x} y={y + 5} textAnchor="middle">{count(r)}</text>
              </g>
            ),
          )}
        </svg>
        <ul className="uz-key">
          <li><i /> Guruh yo‘q</li>
          <li><i className="has" /> To‘garak bor</li>
          <li><i className="on" /> Tanlangan</li>
        </ul>
      </div>
      <div className="uz-side">
        <header>
          {now === null ? (
            <h3>Viloyatlar bo‘yicha</h3>
          ) : (
            <>
              <h3>{regions[now]}</h3>
              <button type="button" className="text" onClick={() => pick(null)}><ArrowLeft size={17} /> Orqaga</button>
            </>
          )}
        </header>
        <ul>
          {now === null &&
            order.map((x) => (
              <li key={x.r}>
                <button type="button" className={over === x.r ? "over" : ""} onClick={() => choose(x.r)} onMouseEnter={() => hover(x.r)} onMouseLeave={() => hover(null)}>
                  <span>{x.name}</span>
                  <b className={x.n ? "" : "none"}>{x.n}</b>
                </button>
              </li>
            ))}
          {list.map((g) => (
            <li key={g.id}>
              <button type="button" className="uz-club" onClick={() => go("guruh/" + g.id)}>
                <img src={"/topics/" + g.photo + ".jpg"} alt="" loading="lazy" />
                <span>
                  <strong>{g.name}</strong>
                  <small>{g.town}, {g.min}–{g.max} yosh</small>
                  <small>{free(s, g) ? free(s, g) + " bo‘sh joy" : "joy kutiladi"}</small>
                </span>
                <ArrowRight size={18} />
              </button>
            </li>
          ))}
          {now !== null && !list.length && (
            <li className="uz-none">
              <MapPin size={28} />
              <p>Bu viloyatda hozircha ochiq guruh yo‘q.</p>
              <button type="button" className="soft" onClick={() => go("togaraklar")}>To‘garak turlarini ko‘rish</button>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
