"use client";
import { useState } from "react";
import { ChevronLeft, CircleCheck, Dumbbell, GraduationCap, HandHeart, Send, Users } from "lucide-react";
import { applicant } from "../lib/youth.mjs";
import { Password, loginId } from "./Access";
export const paths = {
  oila: ["Ota-ona", "Farzandim uchun to‘garak tanlayman", Users],
  yosh: ["18 yoshgacha", "O‘zim to‘garak tanlayman, ota-onam tasdiqlaydi", GraduationCap],
  homiy: ["Homiy", "Bolalar o‘qishini qo‘llab-quvvatlayman", HandHeart],
  ustoz: ["Trener-murabbiy", "To‘garakda dars beraman", Dumbbell],
};
export function Register({ s, kind, run, busy, go, link, otp, Otp, pin, Pin, extra }) {
  const [data, save] = useState(null),
    [done, finish] = useState(false),
    [error, fail] = useState("");
  if (!s.register && (!s.open || (kind && !["oila", "yosh"].includes(kind))))
    return (
      <section className="box narrow signin iq-login">
        <h2>Ro‘yxatdan o‘tish hozir yopiq</h2>
        <p>Hisobingiz bo‘lsa, kabinetga kiring. To‘garaklarni hisobsiz ham ko‘rish mumkin.</p>
        {link("kirish", "Kabinetga kirish", "blue")}
        {link("test", "Kasb testidan o‘tish", "soft")}
        {link("xarita", "To‘garaklar xaritasi", "soft")}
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
  if (!paths[kind])
    return (
      <section className="iq-doors">
        <h2>Ro‘yxatdan o‘tish</h2>
        <p>Siz kimsiz?</p>
        <div className="join">
          {["oila", "yosh"].map((k) => {
            const [name, text, Icon] = paths[k];
            return (
              <button type="button" key={k} onClick={() => go("royxat/" + k)}>
                <Icon size={38} />
                <b>{name}</b>
                <small>{text}</small>
              </button>
            );
          })}
        </div>
        {s.register && (
          <p className="join-more">
            Boshqa ishtirokchi: {link("royxat/ustoz", "Trener-murabbiy", "text")} {link("royxat/homiy", "Homiy", "text")}
          </p>
        )}
        <p className="iq-under">
          10 yoshgacha bo‘lgan bolani ota-onasi ro‘yxatdan o‘tkazadi. Hisobingiz bormi?{" "}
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
          ...(kind === "yosh"
            ? { first: f.get("first"), last: f.get("last"), birth: f.get("birth"), parent: loginId(f.get("parent")), ...extra }
            : {}),
          phone: loginId(f.get("phone")),
          pass: f.get("pass"),
          about: f.get("about") || "",
          consent: f.has("consent"),
        };
        save(p);
        fail("");
        if (kind === "yosh")
          try {
            applicant(p, p.phone);
          } catch (x) {
            return fail(x.message);
          }
        if (s.passwordLogin) await submit(p);
        else await run("send", "", { phone: p.phone });
      }}
    >
      <button type="button" className="text" onClick={() => go("royxat")}>
        <ChevronLeft size={17} /> Orqaga
      </button>
      <h2>{paths[kind][0]}</h2>
      <p>
        {kind === "ustoz"
          ? "So‘rovingizni loyiha jamoasi ko‘rib chiqadi, keyin kabinet ochiladi."
          : kind === "yosh"
            ? "Hisob oching, test ishlang va to‘garak tanlang. Arizani ota-onangiz tasdiqlaydi."
            : "Bir daqiqada hisob oching."}
      </p>
      {kind === "yosh" ? (
        <>
          <label>
            Isming
            <input name="first" required minLength={2} maxLength={60} autoComplete="given-name" defaultValue={data?.first} />
          </label>
          <label>
            Familiyang
            <input name="last" required minLength={2} maxLength={60} autoComplete="family-name" defaultValue={data?.last} />
          </label>
          <label>
            Tug‘ilgan sanang
            <input name="birth" type="date" required autoComplete="bday" defaultValue={data?.birth} />
          </label>
        </>
      ) : (
        <label>
          Ism va familiya
          <input name="name" required minLength={3} maxLength={100} autoComplete="name" defaultValue={data?.name} />
        </label>
      )}
      <label>
        {kind === "yosh" ? "O‘zingning telefoning" : "Telefon raqami"}
        <input name="phone" type="tel" required autoComplete="tel" placeholder="90 123 45 67" defaultValue={data?.phone} />
      </label>
      {kind === "yosh" && (
        <label>
          Ota yoki onangning telefoni
          <input name="parent" type="tel" required placeholder="90 765 43 21" defaultValue={data?.parent} />
          <small>Shu raqam egasi seni tasdiqlaydi. To‘g‘ri yoz.</small>
        </label>
      )}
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
          {kind === "yosh"
            ? "Ma’lumotim ota-onam tasdiqlashi uchun saqlanishiga roziman. 14 kunda tasdiqlanmasa, o‘chiriladi."
            : "Ism va telefonim hisob ochish uchun ishlatilishiga roziman."}{" "}
          {link("maxfiylik", "Maxfiylik")}
        </span>
      </label>
      {error && <p className="iq-warn" role="alert">{error}</p>}
      <button className="blue" disabled={busy}>
        {s.passwordLogin ? "Ro‘yxatdan o‘tish" : "Davom etish"}
      </button>
    </form>
  );
}
