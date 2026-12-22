"use client";
import { useState } from "react";
import {
  MessagesSquare,
  Trophy,
  Send,
  CalendarDays,
  ChartNoAxesCombined,
  Users,
  Heart,
  Download,
} from "lucide-react";
import {
  age,
  enabled,
  today,
  days,
  regions,
  money,
  active,
} from "../lib/engine.mjs";
import { topics } from "../lib/topics.mjs";
import { Attest, CheckIn, Pin, ViewOnly } from "./Control";
import { Proof, weekday } from "./Journal";
import { Level } from "./Results";
import { Schedule } from "./Schedule";
import { counts, levels, marks, proof } from "../lib/reports.mjs";

export function Conversation({ s, a, run, busy }) {
  const [limit, L] = useState(5);
  const items = (s.messages || []).filter(
    (m) => m.id === a.id && m.group === a.group,
  );
  const parent = s.user.role === "oila";
  return (
    <section className="box talk">
      <div className="head">
        <h3>
          <MessagesSquare />{" "}
          {parent ? "Murabbiy bilan aloqa" : "Oila bilan aloqa"}
        </h3>
        <button
          className="soft"
          type="button"
          disabled={busy}
          onClick={() => run("read")}
        >
          Yangilash
        </button>
      </div>
      <small>
        Yozishmalarni oila va guruhga biriktirilgan murabbiylar ko‘radi.
      </small>
      {items.length > limit && (
        <button className="soft" onClick={() => L(limit + 15)}>
          Oldingi xabarlar
        </button>
      )}
      <div aria-live="polite">
        {items.slice(-limit).map((m, i) => (
          <div
            key={i}
            className={s.user.role === m.role ? "bubble mine" : "bubble"}
          >
            <small>
              {m.role === "oila" ? "Oila" : "Murabbiy"} ·{" "}
              {new Date(m.at).toLocaleString("ru-RU", {
                timeZone: "Asia/Tashkent",
                dateStyle: "short",
                timeStyle: "short",
              })}
            </small>
            <div translate="no">{m.body}</div>
          </div>
        ))}
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const f = e.currentTarget;
          const body = f.elements.body.value.trim();
          if (body && (await run("message", a.id, { body, group: a.group })))
            f.reset();
        }}
      >
        <textarea
          name="body"
          aria-label="Xabar"
          required
          maxLength={800}
          rows={2}
          disabled={busy}
          placeholder={
            parent ? "Murabbiyga savol yozing…" : "Oilaga xabar yozing…"
          }
        />
        <button disabled={busy} className="blue">
          <Send size={17} /> Yuborish
        </button>
      </form>
    </section>
  );
}
function Banner({ g, title, sub, eyebrow }) {
  return (
    <div className="iq-banner">
      <div>
        <small>{eyebrow}</small>
        <h3 translate="no">{title}</h3>
        <span>{sub}</span>
      </div>
      {g?.photo ? (
        <img alt="" src={"/topics/" + g.photo + ".jpg"} />
      ) : (
        <Trophy size={68} />
      )}
    </div>
  );
}
function Courses({ s, a }) {
  const years = a?.birth ? age(a.birth) : null;
  const options = s.groups
    .filter(
      (g) =>
        enabled(s, g) &&
        g.id !== a?.group &&
        g.remaining > 0 &&
        (!a ||
          (a.r === g.r &&
            a.town === g.town &&
            years >= g.min &&
            years <= g.max)),
    )
    .sort((x, y) => Number(y.d === a?.d) - Number(x.d === a?.d));
  return (
    <section>
      <div className="head">
        <h3>{a ? "Farzandingizga mos kurslar" : "Bo‘sh joyli kurslar"}</h3>
        <a className="soft" href="/togaraklar">
          Barcha kurslar ↗
        </a>
      </div>
      {a && (
        <p>
          {a.town} · {years} yosh · Bo‘sh joyli guruhlar
        </p>
      )}
      <div className="iq-courses">
        {options.slice(0, 6).map((g) => (
          <a key={g.id} href={"/guruh/" + g.id} className="iq-course">
            {g.photo && <img alt="" src={"/topics/" + g.photo + ".jpg"} />}
            <div>
              <small>
                {g.remaining} ta joy · {g.min}–{g.max} yosh
              </small>
              <h3>{g.name} ↗</h3>
              <span>
                {g.center} · {g.town}
              </span>
              <b>
                {g.days.join(" / ")} · {g.time}
              </b>
            </div>
          </a>
        ))}
      </div>
      {!options.length && (
        <p>
          Hozircha mos bo‘sh joy yo‘q. Katalogda kutish ro‘yxatiga yozilishingiz
          mumkin.
        </p>
      )}
    </section>
  );
}
function Trend({ x, month }) {
  const data = x.months
    .filter((v) => v.month <= month && v.total)
    .slice(0, 6)
    .reverse();
  if (!data.length) return null;
  return (
    <div className="iq-trend">
      <b>Davomat dinamikasi</b>
      {data.map((v) => (
        <div key={v.month}>
          <small>
            {v.month.slice(5)}.{v.month.slice(0, 4)}
          </small>
          <progress max="100" value={parseInt(v.rate)} />
          <b>{v.rate}</b>
        </div>
      ))}
    </div>
  );
}

export function Summary({ values }) {
  return (
    <div className="summaries">
      {values.map(([label, x]) => (
        <div key={label}>
          <small>{label}</small>
          <strong>{x}</strong>
        </div>
      ))}
    </div>
  );
}
function Progress({ a }) {
  return (
    <div>
      {a.progress
        ?.slice()
        .reverse()
        .map((x, i) => (
          <div className="lesson-note" key={i}>
            <small>{x.date.split("-").reverse().join(".")}, murabbiy qaydi</small>
            {x.level && <Level value={x.level} />}
            <p>
              <b>Ko‘nikma</b> {x.skill}
            </p>
            <p>
              <b>Maqsad</b> {x.goal}
            </p>
            {x.result && (
              <p>
                <b>Natija</b> {x.result}
              </p>
            )}
          </div>
        ))}
    </div>
  );
}
const monthNow = () => today().slice(0, 7);
function Month({ month, set }) {
  return (
    <label>
      Oy{" "}
      <input
        type="month"
        value={month}
        max={monthNow()}
        onChange={(e) => {
          if (e.target.value && e.target.value <= monthNow())
            set(e.target.value);
        }}
      />
    </label>
  );
}
export function Family({ s, run, busy, self, part, request, id: chosen, setId: choose }) {
  const [own, setOwn] = useState(""),
    [month, setMonth] = useState(monthNow);
  const id = chosen ?? own,
    setId = choose ?? setOwn;
  // Without a part (the child's own page) every section is shown.
  const on = (x) => !part || part === x;
  const a = s.apps.find((x) => x.id === id) || s.apps[0];
  if (!a)
    return (
      <>
        {(!part || ["umumiy", "kurslar"].includes(part)) && <Courses s={s} />}
        <div className="box">
          {self
            ? "Yo‘llanma berilgach, davomating shu yerda ko‘rinadi."
            : "Farzandingizga yo‘llanma berilgach, davomat shu yerda ko‘rinadi."}
        </div>
      </>
    );
  const g = s.groups.find((x) => x.id === a.group);
  const medals = [
    ...(s.contests || []).filter((c) => c.app === a.id),
    ...(a.progress || []).filter((n) => n.place).map((n) => ({ place: n.place, name: n.contest })).reverse(),
  ];
  const roll = [...(a.previous || []), a]
    .flatMap((x) => x.roll || [])
    .filter((x) => x.date.startsWith(month));
  const stats = counts(roll);
  const [y, m] = month.split("-").map(Number);
  const offset = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  return (
    <section className="dash">
      {on("davomat") && <div className="head">
        <h3>
          <CalendarDays />
          {self ? "Mening davomatim" : "Farzandimning davomati"}
        </h3>
        <Month month={month} set={setMonth} />
      </div>}
      {(s.apps.length > 1 || !part) && <div className="row">
        {s.apps.map((x) => (
          <button
            key={x.id}
            translate="no"
            aria-pressed={a.id === x.id}
            className={a.id === x.id ? "blue" : "soft"}
            onClick={() => setId(x.id)}
          >
            {x.first} {x.last} · {x.club}
          </button>
        ))}
      </div>}
      {on("umumiy") && g && (
        <Banner
          g={g}
          eyebrow={a.status}
          title={g.name}
          sub={g.teacher + " · " + g.days.join(" / ") + " · " + g.time}
        />
      )}
      {!self && on("umumiy") && active(a) && <Attest s={s} a={a} run={run} busy={busy} request={request} />}
      {self && on("umumiy") && active(a) && <CheckIn a={a} run={run} busy={busy} />}
      {on("umumiy") && active(a) && g && <Schedule groups={[g]} />}
      {on("umumiy") && active(a) && <Pin s={s} a={a} run={run} busy={busy} self={self} />}
      {on("umumiy") && active(a) && (
        <div className="iq-today">
          <span>Bugun</span>
          <b className={"mark" + marks.indexOf(a.roll.find((x) => x.date === today())?.mark)}>
            {a.roll.find((x) => x.date === today())?.mark ||
              (g?.days.includes(weekday(today()))
                ? "Davomat hali belgilanmagan"
                : "Dars kuni emas")}
          </b>
          {proof(a, a.roll.find((x) => x.date === today()) || {}) && <Proof value={proof(a, a.roll.find((x) => x.date === today()))} />}
        </div>
      )}
      {on("natija") && medals.length > 0 && (
        <div className="iq-medals">
          {medals.map((n, i) => (
            <div key={i}>
              <Trophy />
              <strong>{n.place}-o‘rin</strong>
              <span translate="no">{n.name}</span>
              {n.total && <small>{n.total} qatnashchi ichida</small>}
            </div>
          ))}
        </div>
      )}
      {on("davomat") && <>
      <Summary
        values={[
          ["Qatnashdi", stats.present],
          ["Kelmadi", stats.absent],
          ["Sababli", stats.excused],
          ["Davomat", stats.rate],
        ]}
      />
      <div className="dashsplit">
        <div className="box">
          <div className="monthgrid">
            {days.map((d) => (
              <b key={d}>{d}</b>
            ))}
            {Array.from({ length: offset }, (_, i) => (
              <span key={"offset" + i} />
            ))}
            {Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => {
              const date = month + "-" + String(i + 1).padStart(2, "0"),
                list = roll.filter((r) => r.date === date),
                mark = list.at(-1)?.mark;
              return (
                <span
                  key={date}
                  className={"day mark" + marks.indexOf(mark)}
                  title={list.map((x) => x.mark).join(", ")}
                  aria-label={date + " " + (mark || "")}
                >
                  {i + 1}
                </span>
              );
            })}
          </div>
          <div className="legend">
            {marks.map((x, i) => (
              <small className={"mark" + i} key={x}>
                {x}
              </small>
            ))}
          </div>
        </div>
        <div className="box">
          <span className="tag">{a.status}</span>
          <h3>{g?.name || a.club}</h3>
          {g && (
            <p>
              {g.center} · {g.teacher}
              <br />
              {g.days.join(" / ")} · {g.time}
              <br />
              {g.town}, {g.street}, {g.address}
            </p>
          )}
          {roll.length ? (
            roll
              .slice()
              .reverse()
              .map((x, i) => (
                <div className="line" key={i}>
                  <time>{x.date}</time>
                  <b>{x.mark}</b>
                </div>
              ))
          ) : (
            <p>Tanlangan oyda davomat qaydi yo‘q.</p>
          )}
        </div>
      </div>
      </>}
      {on("natija") && <Progress a={a} />}
      {part === "natija" && !a.progress?.length && !medals.length && (
        <p className="adm-panel">Trener baholagach, natijalar shu yerda ko‘rinadi.</p>
      )}
      {!self && on("aloqa") && g && active(a) && <Conversation key={a.id} {...{ s, a, busy, run }} />}
      {!self && on("kurslar") && <Courses s={s} a={a} />}
    </section>
  );
}

export function ProgressForm({ a, picker, run, busy }) {
  return (
    <div className="adm-panel" id="baho">
      <div className="head">
        <h3>Bolani baholash</h3>
        {picker}
      </div>
      <form
        className="signin"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          if (await run("progress", a.id, Object.fromEntries(new FormData(form)))) form.reset();
        }}
      >
        <fieldset className="lvl-pick">
          <legend>O‘zlashtirish darajasi</legend>
          {levels.map((x, i) => (
            <label key={x}>
              <input type="radio" name="level" value={i + 1} required />
              <span><b>{i + 1}</b> {x}</span>
            </label>
          ))}
        </fieldset>
        <label>
          Nimani o‘rgandi
          <input name="skill" maxLength={400} required />
        </label>
        <label>
          Keyingi maqsad
          <input name="goal" maxLength={400} required />
        </label>
        <label>
          Erishilgan natija (ixtiyoriy)
          <input name="result" maxLength={400} />
        </label>
        <button disabled={busy} className="blue">Bahoni saqlash</button>
      </form>
      <Progress a={a} />
    </div>
  );
}

export function Reports({ s, sponsor = false, xlsx }) {
  const [month, M] = useState(monthNow),
    [topic, T] = useState(""),
    [region, R] = useState(""),
    [group, G] = useState("");
  const items = (s.reports || [])
    .map((r) => ({
      ...r,
      g: s.groups.find((g) => g.id === r.id),
      m: r.months.find((m) => m.month === month),
    }))
    .filter((r) => r.g && (region === "" || r.g.r === +region));
  const course = (r) =>
    topics.find((t) => t.slug === r.g.photo)?.name || r.g.name;
  const available = items.filter((r) => !topic || course(r) === topic);
  const list = available.filter((r) => !group || r.id === group);
  const sum = (k) => list.reduce((v, x) => v + (x[k] || 0), 0),
    monthly = (k) => list.reduce((v, x) => v + (x.m?.[k] || 0), 0);
  const rate = monthly("total")
    ? Math.round((100 * monthly("present")) / monthly("total")) + "%"
    : "—";
  const rows = [
    [
      "Oy",
      "Viloyat",
      "Markaz",
      "Guruh",
      "Jami arizalar",
      "Faol",
      "Mashg‘ulot kunlari",
      "Qatnashdi",
      "Kelmadi",
      "Sababli",
      "Davomat",
      "Jami shartnoma",
      "Jami to‘lov",
    ],
    ...list.map((x) => [
      month,
      regions[x.g.r],
      x.g.center,
      x.g.name,
      x.applications,
      x.enrolled,
      x.m?.lessons || 0,
      x.m?.present || 0,
      x.m?.absent || 0,
      x.m?.excused || 0,
      x.m?.rate || "—",
      x.amount,
      x.paid,
    ]),
  ];
  return (
    <section className="dash">
      <div className="head">
        <h3>
          {sponsor ? <Heart /> : <ChartNoAxesCombined />}
          {sponsor ? "Homiyligim natijalari" : "Guruhlar tahlili"}
        </h3>
        {sponsor && <ViewOnly />}
        {!sponsor && (
          <button className="soft" onClick={() => xlsx("Guruhlar", rows)}>
            <Download size={18} /> XLSX
          </button>
        )}
      </div>
      <div className="row">
        <Month month={month} set={M} />
        {!sponsor && (
          <select
            value={region}
            aria-label="Hudud"
            onChange={(e) => {
              R(e.target.value);
              G("");
            }}
          >
            <option value="">Barcha hududlar</option>
            {regions.map((x, i) => (
              <option key={x} value={i}>
                {x}
              </option>
            ))}
          </select>
        )}
        {sponsor && (
          <select
            aria-label="Kurs"
            value={topic}
            onChange={(e) => {
              T(e.target.value);
              G("");
            }}
          >
            <option value="">Barcha kurslar</option>
            {[...new Set(items.map(course))].map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        )}
        <select
          value={group}
          aria-label="Guruh"
          onChange={(e) => G(e.target.value)}
        >
          <option value="">Barcha guruhlar</option>
          {available.map((x) => (
            <option key={x.id} value={x.id}>
              {x.g.name} · {x.g.center} · {x.g.time}
            </option>
          ))}
        </select>
      </div>
      {list.length > 0 && (
        <Banner
          g={list.length === 1 || topic ? list[0].g : null}
          eyebrow={sponsor ? "Homiylik natijalari" : "Tashkilot hisoboti"}
          title={group ? list[0].g.name : topic || "Barcha guruhlar"}
          sub={
            month +
            (list.some((x) => x.m)
              ? " · " +
                monthly("lessons") +
                " dars kuni (guruhlar bo‘yicha) · " +
                monthly("present") +
                " ta qatnashuv"
              : " · Oylik ma’lumot yetarli emas")
          }
        />
      )}
      <Summary
        values={[
          ["Guruhlar", list.length],
          ["Jami shartnoma", money(sum("amount"))],
          ["Tasdiqlangan to‘lov", money(sum("paid"))],
          ["Oylik davomat", rate],
        ]}
      />
      {!list.length ? (
        <p className="box">
          {sponsor
            ? "Shartnoma tasdiqlangach, qo‘llab-quvvatlagan guruhlaringiz shu yerda ko‘rinadi."
            : "Tanlov bo‘yicha guruh yo‘q."}
        </p>
      ) : (
        <>
          <p>
            {sponsor
              ? "Bu yerda guruhning umumiy raqamlari. Bolalarning natijasi «O‘zlashtirish» bo‘limida."
              : "Oy filtri davomatga tegishli. Shartnoma va to‘lovlar barcha davr uchun hisoblanadi."}
          </p>
          <div className="dashsplit">
            {list.map((x) => (
              <article key={x.id} className="box">
                <small>
                  {regions[x.g.r]} · {x.g.center}
                </small>
                <h3>{x.g.name}</h3>
                {!sponsor && (
                  <p>
                    {x.applications} ta ariza · {x.enrolled} ta faol yo‘llanma ·{" "}
                    {x.progress} ta arizada natija qaydi
                  </p>
                )}
                {x.m ? (
                  <>
                    <div className="line">
                      Davomat <b>{x.m.rate}</b>
                    </div>
                    <progress max="100" value={parseInt(x.m.rate) || 0} />
                    <p>
                      {x.m.lessons} dars kuni · {x.m.participants} ishtirokchi
                    </p>
                    <p>
                      Qatnashdi · {x.m.present} / {x.m.total}
                    </p>
                  </>
                ) : (
                  <p>Oylik hisobot uchun yetarli ma’lumot yo‘q.</p>
                )}
                <div className="line">
                  Shartnoma <b>{money(x.amount)}</b>
                </div>
                <div className="line">
                  To‘landi <b>{money(x.paid)}</b>
                </div>
                <Trend x={x} month={month} />
                {x.achievements.map((v, i) => (
                  <p className="lesson-note" key={i} translate="no">
                    {v.date} · {v.title}
                  </p>
                ))}
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
