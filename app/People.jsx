"use client";
import { useState } from "react";
import { Copy, KeyRound, Trash2, UserPlus } from "lucide-react";
import { enabled, free, regions, roles } from "../lib/engine.mjs";
import { loginId } from "./Access";
import { Avatar } from "./Avatar";
const jobs = {
  ustoz: "Trener-murabbiy",
  homiy: "Homiy / hamkor",
  oila: "Ota-ona",
  ish: "Koordinator",
  markaz: "Markaz rahbari",
  hudud: "Hududiy mas’ul",
  moliya: "Moliya mas’uli",
  panel: "Respublika ofisi",
  sayt: "Sayt admini",
};
const door = (role, demo) =>
  demo ? "demo" : ["oila", "bola", "ustoz", "homiy"].includes(role) ? role : "jamoa";
function Issued({ s }) {
  const [done, set] = useState("");
  if (!s.issued?.length) return null;
  return (
    <div className="box iq-issued" role="status">
      <h3>
        <KeyRound /> Tayyor! Endi yuboring
      </h3>
      <p>Nusxalab, egasiga yuboring. Keyin «Hamma login va parollar» sahifasidan ham topasiz.</p>
      {s.issued.map((x) => {
        const link = location.origin + "/kirish/" + door(x.role, s.demo);
        const message =
          `Iqtidorga imkoniyat\n${x.name}\nSayt: ${link}\nLogin: ${x.login}` +
          (x.pass ? `\nParol: ${x.pass}` : "");
        return (
          <div className="iq-key" key={x.login}>
            <div>
              <small>{roles[x.role]}</small>
              <b translate="no">{x.name}</b>
            </div>
            <div translate="no">
              <code>{x.login}</code>
              {x.pass && <code>{x.pass}</code>}
            </div>
            {x.pass ? (
              <button
                type="button"
                className="blue"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(message);
                    set(x.login);
                  } catch {
                    prompt("Nusxalang", message);
                  }
                }}
              >
                <Copy size={17} /> {done === x.login ? "Nusxalandi" : "Nusxalash"}
              </button>
            ) : (
              <small>Avval ochilgan, eski paroli ishlaydi</small>
            )}
          </div>
        );
      })}
    </div>
  );
}
function Person({ s, run, busy, close }) {
  const [role, set] = useState("ustoz");
  return (
    <form
      className="adm-panel signin"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        if (
          await run("invite", "staff", {
            role,
            name: f.get("name"),
            phone: loginId(f.get("phone")),
            r: Number(f.get("r")),
            town: f.get("town") || "",
            groups: f.getAll("groups"),
          })
        )
          close();
      }}
    >
      <h3>Trener, hamkor yoki xodim</h3>
      <label>
        Kim
        <select value={role} onChange={(e) => set(e.target.value)}>
          {Object.entries(jobs).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </label>
      <label>
        Ism va familiya
        <input name="name" required maxLength={100} />
      </label>
      <label>
        Telefon raqami
        <input name="phone" type="tel" required placeholder="90 123 45 67" />
      </label>
      {["ish", "hudud"].includes(role) && (
        <label>
          Hudud
          <select name="r">
            {regions.map((r, i) => (
              <option value={i} key={r}>{r}</option>
            ))}
          </select>
        </label>
      )}
      {role === "ish" && (
        <label>
          Tuman / shahar
          <input name="town" required maxLength={100} />
        </label>
      )}
      {["ustoz", "markaz"].includes(role) && (
        <fieldset>
          <legend>Qaysi guruhlar</legend>
          {!s.groups.length && "Avval guruh qo‘shing."}
          {s.groups.map((g) => (
            <label key={g.id}>
              <input type="checkbox" name="groups" value={g.id} defaultChecked={s.groups.length === 1} />
              {g.name} · {g.center} · {g.time}
            </label>
          ))}
        </fieldset>
      )}
      <button className="blue" disabled={busy}>Qo‘shish va login berish</button>
    </form>
  );
}
function Participant({ s, run, busy, close }) {
  const groups = s.groups.filter((g) => enabled(s, g) && free(s, g) > 0);
  if (!s.open)
    return (
      <p className="box">
        Ariza qabuli yopiq. Avval Sozlamalar → Ariza qabuli bo‘limidan oching.
      </p>
    );
  if (!groups.length) return <p className="box">Avval bo‘sh joyli faol guruh oching.</p>;
  return (
    <form
      className="adm-panel signin"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const p = Object.fromEntries(f);
        if (await run("participant", "staff", { ...p, phone: loginId(p.phone), consent: !!p.consent, share: !!p.share, photoOk: !!p.photoOk }))
          close();
      }}
    >
      <h3>Yangi ishtirokchi</h3>
      <label>
        Guruh
        <select name="group">
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name} · {g.time} · {g.min}–{g.max} yosh
            </option>
          ))}
        </select>
      </label>
      <label>
        Bolaning ismi
        <input name="first" required maxLength={60} />
      </label>
      <label>
        Familiyasi
        <input name="last" required maxLength={60} />
      </label>
      <label>
        Tug‘ilgan sana
        <input name="birth" type="date" required />
      </label>
      <label>
        Vakil
        <select name="who">
          {["Ona", "Ota", "Qonuniy vakil"].map((x) => (
            <option key={x} value={x}>{x}</option>
          ))}
        </select>
      </label>
      <label>
        Vakilning ismi va familiyasi
        <input name="guardian" required maxLength={100} />
      </label>
      <label>
        Vakilning telefoni
        <input name="phone" type="tel" required placeholder="90 123 45 67" />
      </label>
      <label className="iq-check">
        <input type="checkbox" name="consent" required />
        Ota-ona yoki vakil roziligi olingan
      </label>
      <label className="iq-check">
        <input type="checkbox" name="share" />
        Homiyga bolaning ismi va natijasini ko‘rsatishga ham rozi
      </label>
      <label className="iq-check">
        <input type="checkbox" name="photoOk" />
        Dars oxiridagi guruh rasmiga tushishiga ham rozi
      </label>
      <button className="blue" disabled={busy}>Qo‘shish va login berish</button>
    </form>
  );
}
export default function People({ s, run, busy }) {
  const [form, open] = useState(""),
    [role, only] = useState(""),
    [q, find] = useState(""),
    [more, show] = useState(30);
  const Form = { person: Person, kid: Participant }[form];
  const nameOf = (x) =>
    x.profile.name || x.profile.child?.split("|").slice(0, 2).join(" ") || roles[x.profile.role];
  const pending = (s.staff || []).filter((x) => x.profile.pending);
  const list = (s.staff || []).filter(
    (x) =>
      !x.profile.pending &&
      (!role || x.profile.role === role) &&
      (nameOf(x) + " " + x.phone).toLowerCase().includes(q.toLowerCase()),
  );
  const present = [...new Set((s.staff || []).map((x) => x.profile.role))];
  return (
    <>
      <div className="iq-quick adm-pair">
        <button className={form === "kid" ? "blue" : "soft"} onClick={() => open(form === "kid" ? "" : "kid")}>
          <UserPlus size={19} /> Ishtirokchi qo‘shish
        </button>
        <button className={form === "person" ? "blue" : "soft"} onClick={() => open(form === "person" ? "" : "person")}>
          <UserPlus size={19} /> Trener yoki hamkor qo‘shish
        </button>
      </div>
      <Issued s={s} />
      {pending.map((x) => (
        <form
          key={x.phone}
          className="adm-panel adm-pending"
          onSubmit={(e) => {
            e.preventDefault();
            run("approvePerson", "staff", { phone: x.phone, groups: new FormData(e.currentTarget).getAll("groups") });
          }}
        >
          <Avatar user={{ name: nameOf(x) }} size={48} />
          <div>
            <b translate="no">{nameOf(x)}</b>
            <small translate="no">{x.phone}</small>
            <p translate="no">{x.profile.about}</p>
            {!x.profile.verified && <small>Telefon raqami tasdiqlanmagan, qo‘ng‘iroq qilib tekshiring</small>}
          </div>
          <label>
            Guruh biriktiring
            <select name="groups" required defaultValue={s.groups.length === 1 ? s.groups[0].id : ""}>
              <option value="">Tanlang</option>
              {s.groups.map((g) => (
                <option key={g.id} value={g.id}>{g.name} · {g.time}</option>
              ))}
            </select>
          </label>
          <span className="row">
            <button className="blue" disabled={busy}>Tasdiqlash</button>
            <button
              type="button"
              className="soft"
              disabled={busy}
              onClick={() => confirm("So‘rov rad etilsinmi?") && run("removeStaff", "staff", { phone: x.phone })}
            >
              Rad etish
            </button>
          </span>
        </form>
      ))}
      {Form && <Form {...{ s, run, busy }} close={() => open("")} />}
      <div className="row iq-find">
        <input
          aria-label="Qidirish"
          placeholder="Ism yoki login"
          value={q}
          onChange={(e) => find(e.target.value)}
        />
        <select aria-label="Vazifa" value={role} onChange={(e) => only(e.target.value)}>
          <option value="">Hammasi</option>
          {present.map((r) => (
            <option key={r} value={r}>{roles[r]}</option>
          ))}
        </select>
      </div>
      <div className="adm-panel adm-list">
      {list.slice(0, more).map((x) => (
        <div className="iq-person" key={x.phone}>
          <Avatar user={{ name: nameOf(x) }} size={42} />
          <div>
            <b translate="no">{nameOf(x)}</b>
            <small>{roles[x.profile.role]}</small>
            <small translate="no">
              {x.profile.groups?.map((id) => s.groups.find((g) => g.id === id)?.name).filter(Boolean).join(", ")}
            </small>
          </div>
          <code translate="no">{x.phone}</code>
          {x.profile.role !== "admin" && (
            <span className="row">
              <button
                className="soft"
                disabled={busy}
                onClick={() =>
                  confirm("Yangi parol berilsinmi? Eskisi ishlamay qoladi.") &&
                  run("resetPass", "staff", { phone: x.phone }).then((ok) => ok && window.scrollTo({ top: 0, behavior: "smooth" }))
                }
              >
                <KeyRound size={17} /> Yangi parol
              </button>
              <button
                className="soft"
                disabled={busy}
                aria-label="Kirish huquqini bekor qilish"
                title="Kirish huquqini bekor qilish"
                onClick={() =>
                  confirm("Bu odam endi saytga kira olmaydi. Davom etasizmi?") &&
                  run("removeStaff", "staff", { phone: x.phone })
                }
              >
                <Trash2 size={17} />
              </button>
            </span>
          )}
        </div>
      ))}
      {!list.length && <p>Hech kim topilmadi.</p>}
      {list.length > more && (
        <button className="text" onClick={() => show(more + 50)}>Yana ko‘rsatish ({list.length - more})</button>
      )}
      </div>
    </>
  );
}
