"use client";
import { useState } from "react";
import { ChevronLeft, CircleCheck, Dumbbell, HandHeart, Send, Users } from "lucide-react";
import { Password, loginId } from "./Access";
export const paths = {
  oila: ["Ota-ona", "Farzandim uchun to‘garak tanlayman", Users],
  homiy: ["Homiy", "Bolalar o‘qishini qo‘llab-quvvatlayman", HandHeart],
  ustoz: ["Trener-murabbiy", "To‘garakda dars beraman", Dumbbell],
};
export function Register({ s, kind, run, busy, go, link, otp, Otp, pin, Pin }) {
  const [data, save] = useState(null),
    [done, finish] = useState(false);
  const family = !s.register && s.open;
  if (!s.register && (!s.open || (kind && kind !== "oila")))
    return (
      <section className="box narrow signin iq-login">
        <h2>Ro‘yxatdan o‘tish hozir yopiq</h2>
        <p>Hisobingiz bo‘lsa, kabinetga kiring. To‘garaklarni hisobsiz ham ko‘rish mumkin.</p>
        {link("kirish", "Kabinetga kirish", "blue")}
        {link("togaraklar", "To‘garaklarni ko‘rish", "soft")}
      </section>
    );
  if (done)
    return (
      <section className="box narrow signin iq-login iq-done" role="status">
        <CircleCheck size={54} />
        <h2>So‘rovingiz yuborildi</h2>
        <p>
          Loyiha jamoasi sizni tasdiqlab, guruh biriktiradi. Shundan keyin
          telefon raqamingiz va parolingiz bilan kirasiz.
        </p>
        {link("", "Bosh sahifaga qaytish", "blue")}
      </section>
    );
  if (family) kind = "oila";
  if (!paths[kind])
    return (
      <section className="iq-doors">
        <h2>Ro‘yxatdan o‘tish</h2>
        <p>Siz kimsiz?</p>
        <div>
          {Object.entries(paths).map(([k, [name, text, Icon]]) => (
            <button type="button" key={k} onClick={() => go("royxat/" + k)}>
              <Icon size={30} />
              <b>{name}</b>
              <small>{text}</small>
            </button>
          ))}
        </div>
        <p className="iq-under">
          Bola kabinetini ota-onasi yoki loyiha jamoasi ochadi. Hisobingiz bormi?{" "}
          {link("kirish", "Kirish", "text")}
        </p>
      </section>
    );
  const submit = async (p) => {
    const result = await run("register", "", p);
    if (result === "pending") finish(true);
  };
  if (data && otp)
    return (
      <form
        className="box narrow signin iq-login"
        onSubmit={(e) => {
          e.preventDefault();
          submit({ ...data, pin });
        }}
      >
        <button type="button" className="text" onClick={() => Otp(false)}>
          <ChevronLeft size={17} /> Ma’lumotni o‘zgartirish
        </button>
        <h2>Raqamni tasdiqlang</h2>
        <p>
          Bu faqat bir marta kerak. Botda Start ni bosing, «Raqamni tasdiqlash»
          ni tanlang va kelgan kodni yozing. Keyin parol bilan kirasiz.
        </p>
        <a className="blue" target="_blank" rel="noreferrer" href={otp}>
          <Send size={18} /> Botni ochish
        </a>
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
        <button className="blue" disabled={busy}>Ro‘yxatdan o‘tish</button>
      </form>
    );
  return (
    <form
      className="box narrow signin iq-login"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const p = {
          kind,
          name: f.get("name"),
          phone: loginId(f.get("phone")),
          pass: f.get("pass"),
          about: f.get("about") || "",
          consent: f.has("consent"),
        };
        save(p);
        if (s.passwordLogin) await submit(p);
        else await run("send", "", { phone: p.phone });
      }}
    >
      <button type="button" className="text" onClick={() => go(family ? "kirish/oila" : "royxat")}>
        <ChevronLeft size={17} /> Orqaga
      </button>
      <h2>{paths[kind][0]}</h2>
      <p>
        {kind === "ustoz"
          ? "So‘rovingizni loyiha jamoasi ko‘rib chiqadi, keyin kabinet ochiladi."
          : "Bir daqiqada hisob oching."}
      </p>
      <label>
        Ism va familiya
        <input name="name" required minLength={3} maxLength={100} autoComplete="name" defaultValue={data?.name} />
      </label>
      <label>
        Telefon raqami
        <input name="phone" type="tel" required autoComplete="tel" placeholder="90 123 45 67" defaultValue={data?.phone} />
      </label>
      {kind === "ustoz" && (
        <label>
          Nimadan dars berasiz?
          <input name="about" required minLength={3} maxLength={200} placeholder="Masalan, robototexnika, 4 yil tajriba" defaultValue={data?.about} />
        </label>
      )}
      <Password label="Parol o‘ylang · kamida 8 belgi" min={8} fresh />
      <label className="iq-check">
        <input type="checkbox" name="consent" required defaultChecked={data?.consent} />
        <span>
          Ism va telefonim hisob ochish uchun ishlatilishiga roziman.{" "}
          {link("maxfiylik", "Maxfiylik")}
        </span>
      </label>
      <button className="blue" disabled={busy}>
        {s.passwordLogin ? "Ro‘yxatdan o‘tish" : "Davom etish"}
      </button>
    </form>
  );
}
