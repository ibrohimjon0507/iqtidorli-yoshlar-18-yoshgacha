"use client";
import { useState } from "react";
import { Award, ArrowRight, Sparkles, Plus } from "lucide-react";
import { topics } from "../lib/topics.mjs";
import { today } from "../lib/engine.mjs";

function Cup() {
  return (
    <svg className="cup" viewBox="0 0 320 255" aria-hidden="true">
      <defs>
        <linearGradient id="gold">
          <stop stopColor="#ef8513" />
          <stop offset=".32" stopColor="#ffcd47" />
          <stop offset=".53" stopColor="#fff295" />
          <stop offset="1" stopColor="#ffa625" />
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="226" rx="94" ry="10" fill="#b7d2ff" />
      <g transform="rotate(8 154 128)">
        <path
          d="M110 66H54Q56 133 126 135M210 66H266Q264 133 194 135"
          stroke="#f8a322"
          strokeWidth="13"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M147 139H173V170Q173 185 195 191V201H125V191Q147 185 147 170Z"
          fill="url(#gold)"
        />
        <path d="M94 43H226Q226 155 160 155Q94 155 94 43" fill="url(#gold)" />
        <rect x="87" y="35" width="146" height="16" rx="8" fill="#ffb82e" />
        <path
          d="m160 65 10 20 22 3-16 16 4 23-20-11-20 11 4-23-16-16 22-3Z"
          fill="#fff"
        />
        <rect x="111" y="193" width="98" height="30" rx="7" fill="#185abd" />
        <rect x="137" y="202" width="46" height="11" rx="3" fill="#ffd75c" />
      </g>
      <path
        fill="#ff874b"
        d="m67 134 6 21 21 6-21 6-6 21-6-21-21-6 21-6zM267 10l5 17 17 5-17 5-5 17-5-17-17-5 17-5Z"
      />
      <path
        d="m94 26-15-12M266 169l13 11M33 102l-12 2"
        stroke="#185abd"
        strokeLinecap="round"
        strokeWidth="7"
      />
      <circle cx="238" cy="202" r="8" fill="#41ba8e" />
      <circle cx="38" cy="44" r="6" fill="#41ba8e" />
    </svg>
  );
}

export function Discoveries({ items = [], link }) {
  return (
    <>
      <section className="wins-hero">
        <div>
          <span className="label">
            <Sparkles size={18} />
            Ishtirokchilar yutuqlari
          </span>
          <h1>Bizning kashfiyotlarimiz</h1>
          <p>
            Bu yerda to‘garaklarda o‘z mahoratini namoyon etgan yoshlar va
            ularning yutuqlari bilan tanishasiz.
          </p>
          {!items.length &&
            link(
              "togaraklar",
              <>
                To‘garaklarni ko‘rish <ArrowRight size={18} />
              </>,
              "blue",
            )}
        </div>
        <Cup />
      </section>
      {items.length ? (
        <section className="grid wins">
          {items.map((x) => (
            <article key={x.id} className="card">
              <img alt="" loading="lazy" src={"/topics/" + x.topic + ".jpg"} />
              <div className="head">
                <span className="tag">
                  <Award size={16} />
                  {topics.find((t) => t.slug === x.topic)?.name}
                </span>
                <time dateTime={x.date}>
                  {x.date.split("-").reverse().join(".")}
                </time>
              </div>
              <div translate="no">
                <h3>{x.name}</h3>
                <b>{x.title}</b>
                <p>{x.story}</p>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <p className="wins-empty">Hozircha yutuqlar e’lon qilinmagan.</p>
      )}
    </>
  );
}

export function DiscoveryEditor({ items = [], run, busy, groups }) {
  const [current, set] = useState(null);
  return (
    <div className="signin">
      {current ? (
        <form
          key={current.id}
          className="box signin"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const p = Object.fromEntries(f);
            p.consent = f.has("consent");
            p.published = e.nativeEvent.submitter.value === "publish";
            if (await run("saveDiscovery", current.id, p)) set(null);
          }}
        >
          <h3>{current.name ? "Yutuqni tahrirlash" : "Yangi yutuq"}</h3>
          <label>
            Ishtirokchi yoki jamoaning ommaviy nomi
            <input
              required
              name="name"
              maxLength={80}
              defaultValue={current.name}
            />
          </label>
          <label>
            Mashg‘ulot
            <select required name="topic" defaultValue={current.topic || ""}>
              <option value="">Tanlang</option>
              {topics.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Guruh (ixtiyoriy)
            <select name="group" defaultValue={current.group || ""}>
              <option value="">Guruhga bog‘lanmagan</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} · {g.center} · {g.time}
                </option>
              ))}
            </select>
          </label>
          <label>
            Natija
            <input
              name="title"
              required
              maxLength={140}
              defaultValue={current.title}
            />
          </label>
          <label>
            Sana
            <input
              type="date"
              name="date"
              max={today()}
              defaultValue={current.date || today()}
              required
            />
          </label>
          <label>
            Yutuq haqida
            <textarea
              name="story"
              required
              maxLength={500}
              rows={4}
              defaultValue={current.story}
            />
          </label>
          <p>
            Faqat ommaga chiqarish mumkin bo‘lgan matnni kiriting. Telefon, aniq
            manzil va ariza raqamini yozmang.
          </p>
          <label>
            <input name="consent" type="checkbox" /> Natijani tekshirdim va
            e’lon qilishga rozilik olinganini tasdiqlayman.
          </label>
          <div className="row">
            <button disabled={busy} value="draft" className="soft">
              Qoralama saqlash
            </button>
            <button disabled={busy} value="publish" className="blue">
              E’lon qilish
            </button>
            <button className="text" type="button" onClick={() => set(null)}>
              Bekor qilish
            </button>
          </div>
        </form>
      ) : (
        <button
          className="blue"
          onClick={() => set({ id: crypto.randomUUID() })}
        >
          <Plus />
          Yutuq qo‘shish
        </button>
      )}
      {items.map((x) => (
        <div className="card" key={x.id}>
          <span className="tag">
            {x.published ? "E’lon qilingan" : "Qoralama"}
          </span>
          <h3 translate="no">
            {x.name} · {x.title}
          </h3>
          <div className="row">
            <button
              className="soft"
              disabled={busy || !!current}
              onClick={() => set(x)}
            >
              Tahrirlash
            </button>
            {x.published && (
              <button
                className="text"
                disabled={busy || !!current}
                onClick={() => run("hideDiscovery", x.id)}
              >
                Nashrdan olish
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
