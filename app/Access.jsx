"use client";
import { useState } from "react";
import {
  Baby,
  ChevronLeft,
  Dumbbell,
  HandHeart,
  KeyRound,
  MonitorPlay,
  Lock,
  Send,
  ShieldCheck,
  Users,
} from "lucide-react";
import { closed, minPass, roles } from "../lib/engine.mjs";

export const kinds = {
  oila: ["Ota-ona", "Ariza, davomat va murabbiy bilan aloqa", Users],
  bola: ["Iqtidorli yosh", "O‘z davomati, natijalari va jadvali", Baby],
  ustoz: ["Trener-murabbiy", "Guruh jurnali, davomat va natijalar", Dumbbell],
  homiy: ["Homiy", "Homiylik va kurs hisobotlari", HandHeart],
  jamoa: ["Biz uchun", "Loyiha jamoasi va mas’ul xodimlar", ShieldCheck],
  demo: ["Namuna", "Taqdimot uchun tayyor kabinetlar", MonitorPlay],
};
// "90 123 45 67" and "998901234567" both become +998901234567.
export const loginId = (v) => {
  const t = v.trim().toLowerCase();
  if (/[a-z]/.test(t)) return t;
  const d = t.replace(/\D/g, "");
  return d.length === 9 ? "+998" + d : "+" + d;
};
export function Password({ label, min, name = "pass", fresh }) {
  const [show, set] = useState(false);
  return (
    <>
      <label>
        {label}
        <input
          required
          name={name}
          type={show ? "text" : "password"}
          minLength={min}
          maxLength={200}
          autoComplete={fresh ? "new-password" : "current-password"}
        />
      </label>
      <button type="button" className="text" onClick={() => set(!show)}>
        {show ? "Parolni yashirish" : "Parolni ko‘rsatish"}
      </button>
    </>
  );
}
export function Login({ s, kind, admin, busy, run, go, link, tel, Tel, otp, Otp, pin, Pin }) {
  const [viaBot, bot] = useState(false);
  if (!s.ready)
    return (
      <div className="box narrow signin iq-login">
        <h2>Kabinetga kirish</h2>
        <p>
          Kirish xizmati hali ulanmagan. Hozircha shaxsiy ma’lumot qabul
          qilinmaydi.
        </p>
        {link("togaraklar", "Mashg‘ulotlarni ko‘rish", "blue")}
      </div>
    );
  if (!admin && !kinds[kind])
    return (
      <section className="iq-doors">
        <h2>Kabinetga kirish</h2>
        <p>Kim sifatida kirasiz?</p>
        <div>
          {Object.entries(kinds).map(([k, [name, text, Icon]]) => (
            <button type="button" key={k} onClick={() => go("kirish/" + k)}>
              <Icon size={30} />
              <b>{name}</b>
              <small>{text}</small>
            </button>
          ))}
        </div>
        {(s.register || s.open) && (
          <p className="iq-under">
            Hisobingiz yo‘qmi? {link("royxat", "Ro‘yxatdan o‘tish", "text")}
          </p>
        )}
      </section>
    );
  const kid = ["bola", "demo"].includes(kind) && !admin;
  const family = kind === "oila" && !admin;
  const team = admin || kind === "jamoa";
  const password = kid || ((!team || s.passwordLogin) && !viaBot);
  return (
    <form
      key={password ? "password" : "bot"}
      className="box narrow signin iq-login"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        if (password)
          run("enter", "", { login: loginId(f.get("login")), pass: f.get("pass") });
        else run(otp ? "verify" : "send", "", { phone: tel, pin, pass: f.get("pass") });
      }}
    >
      {!admin && (
        <button type="button" className="text" onClick={() => go("kirish")}>
          <ChevronLeft size={17} /> Boshqa kabinet
        </button>
      )}
      <span className="tag">
        <Lock size={18} />
        Himoyalangan kirish
      </span>
      <h2>{admin ? "Admin panel" : kinds[kind][0]}</h2>
      <p>{admin ? "Saytni boshqarish uchun." : kinds[kind][1]}</p>
      {password ? (
        <>
          <label>
            {kid ? "Login" : "Login (telefon raqami)"}
            <input
              name="login"
              required
              autoComplete="username"
              autoCapitalize="none"
              maxLength={40}
              placeholder={kind === "demo" ? "trener-demo" : kid ? "ali-1234" : "+998"}
            />
          </label>
          <Password label="Parol" />
          <button className="blue" disabled={busy}>
            Kirish
          </button>
          {(s.register || (s.open && family)) && ["oila", "ustoz", "homiy"].includes(kind) && (
            <p>Hisobingiz yo‘qmi? {link("royxat/" + kind, "Ro‘yxatdan o‘tish", "text")}</p>
          )}
          {kind === "bola" && (
            <p>
              Loginni ota-onang ochib beradi yoki o‘zing hisob ochasan.{" "}
              {(s.register || s.open) && link("royxat/yosh", "Ro‘yxatdan o‘tish", "text")}
            </p>
          )}
          {family && (
            <button type="button" className="text" onClick={() => bot(true)}>
              Parolim yo‘q yoki esimda emas · Telegram orqali
            </button>
          )}
        </>
      ) : (
        <>
          {!s.open && <p>Hozir faqat ro‘yxatdagi foydalanuvchilar uchun kirish ochiq.</p>}
          <label>
            Telefon raqami
            <input
              type="tel"
              pattern="[+]998[0-9]{9}"
              autoComplete="tel"
              placeholder="+998"
              required
              value={tel}
              readOnly={!!otp}
              onChange={(e) => Tel(e.target.value.replace(/[^0-9+]/g, ""))}
            />
          </label>
          {otp && (
            <>
              <a className="blue" target="_blank" rel="noreferrer" href={otp}>
                <Send size={18} />
                Botni ochish
              </a>
              <p>
                Botda Start tugmasini bosing. O‘z raqamingizni tasdiqlang va
                kelgan olti xonali kodni shu yerga kiriting.
              </p>
              <label>
                Telegram kodi
                <input
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  autoComplete="one-time-code"
                  value={pin}
                  onChange={(e) => Pin(e.target.value)}
                />
              </label>
              {!family && <Password label="Kabinet paroli" />}
              <button type="button" className="text" onClick={() => Otp(false)}>
                Raqamni o‘zgartirish yoki qayta yuborish
              </button>
            </>
          )}
          <button className="blue" disabled={busy}>
            {otp ? "Tasdiqlash" : "Telegram orqali kirish"}
          </button>
          {(!team || s.passwordLogin) && (
            <button type="button" className="text" onClick={() => bot(false)}>
              Parol bilan kirish
            </button>
          )}
        </>
      )}
    </form>
  );
}
const suggest = (first) =>
  ((first || "").toLowerCase().replace(/[^a-z]/g, "").slice(0, 12) || "bola")
    .padEnd(3, "a") +
  "-" +
  (1000 + (crypto.getRandomValues(new Uint16Array(1))[0] % 9000));
export function KidAccess({ s, run, busy }) {
  const [edit, set] = useState("");
  const seen = new Set();
  // One cabinet per child, even with several applications.
  const list = s.apps.filter((a) => {
    if (a.status === closed || seen.has(a.child)) return false;
    return seen.add(a.child);
  });
  if (!list.length) return null;
  return (
    <section className="box">
      <h3>
        <Baby /> Farzandim kabineti
      </h3>
      <p>
        Farzandingiz o‘z davomati, natijalari va jadvalini ko‘radi. Telefon,
        manzil, to‘lov va yozishmalar unga ko‘rinmaydi.
      </p>
      {list.map((a) => {
        const login = s.kids?.[a.child];
        return (
          <div key={a.child}>
            <div className="line">
              <span translate="no">
                {a.first} {a.last}
                {login && " · " + login}
              </span>
              <span className="row" hidden={s.demo}>
                <button className="soft" onClick={() => set(edit === a.id ? "" : a.id)}>
                  {login ? "Parolni almashtirish" : "Kabinet ochish"}
                </button>
                {login && (
                  <button
                    className="soft"
                    disabled={busy}
                    onClick={() =>
                      confirm("Farzand kabineti yopilsinmi?") && run("childOff", a.id, {})
                    }
                  >
                    Yopish
                  </button>
                )}
              </span>
            </div>
            {edit === a.id && (
              <form
                className="signin"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  if (
                    await run("child", a.id, {
                      login: login || f.get("login").trim().toLowerCase(),
                      pass: f.get("pass"),
                    })
                  )
                    set("");
                }}
              >
                {!login && (
                  <label>
                    Login
                    <input
                      name="login"
                      required
                      pattern="[a-z][a-z0-9\-]{3,29}"
                      title="4–30 belgi: a-z, raqam va chiziqcha"
                      autoCapitalize="none"
                      autoComplete="off"
                      defaultValue={suggest(a.first)}
                    />
                  </label>
                )}
                <Password label="Yangi parol · kamida 8 belgi" min={8} fresh />
                <button className="blue" disabled={busy}>
                  Saqlash
                </button>
              </form>
            )}
          </div>
        );
      })}
    </section>
  );
}
export function OwnPassword({ s, run, busy }) {
  const role = s.user?.role;
  if (!role || role === "admin" || s.demo) return null;
  const ask = s.user.password && role !== "oila";
  return (
    <details className="box">
      <summary>
        <KeyRound size={18} /> {s.user.password ? "Parolni almashtirish" : "Parol o‘rnatish"}
      </summary>
      <form
        className="signin"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget,
            f = new FormData(form);
          if (await run("password", "password", { old: f.get("old") || "", pass: f.get("pass") }))
            form.reset();
        }}
      >
        {ask && <Password label="Joriy parol" name="old" />}
        <Password
          label={"Yangi parol · kamida " + minPass(role) + " belgi"}
          min={minPass(role)}
          fresh
        />
        <button className="blue" disabled={busy}>
          Saqlash
        </button>
      </form>
    </details>
  );
}
export function SignInMode({ s, run, busy }) {
  const off = s.passwordLogin;
  if (s.demo) return null;
  return (
    <div className="adm-panel adm-setting">
      <div>
      <h3>Admin uchun Telegram kodi</h3>
      <p>
        {off
          ? "Admin va jamoa ham telefon raqami va parol bilan kiradi. Taqdimotdan keyin botni qayta yoqish tavsiya etiladi."
          : "Admin va jamoa Telegram kodi va parol bilan, qolganlar login va parol bilan kiradi."}
      </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={!off}
        aria-label="Telegram bot kodi"
        className="adm-switch"
        disabled={busy}
        onClick={() =>
          (off ||
            confirm(
              "Bot o‘chirilsa, admin ham faqat telefon va parol bilan kiradi. Parolni bilgan har kim kabinetga kira oladi. Davom etasizmi?",
            )) &&
          run("signin", "signin", { bot: !!off })
        }
      >
        <i />
      </button>
    </div>
  );
}
