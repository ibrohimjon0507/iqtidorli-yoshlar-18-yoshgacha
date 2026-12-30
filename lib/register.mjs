// Self-registration, available only while the administrator keeps it open.
import { applicant, choice, sweep } from "./youth.mjs";
import { digest, intake, limit, password, session, useOtp, staffReady } from "./auth.mjs";
export const kinds = ["oila", "yosh", "homiy", "ustoz"];
const refuse = (error) => ({ error });
export async function register(sql, p, ip) {
  const { kind, phone, pass, pin } = p;
  let young;
  if (kind === "yosh")
    try {
      young = applicant(p, phone);
    } catch (e) {
      return refuse(e.message);
    }
  const name = young ? young.first + " " + young.last : typeof p.name === "string" ? p.name.trim() : "";
  const about = typeof p.about === "string" ? p.about.trim() : "";
  if (!staffReady()) return refuse("Xizmat hali ulanmagan");
  if (!kinds.includes(kind)) return refuse("Kim ekaningizni tanlang");
  if (name.length < 3 || name.length > 125) return refuse("Ism va familiyani kiriting");
  if (typeof phone !== "string" || !/^\+998\d{9}$/.test(phone))
    return refuse("Telefon +998 va 9 raqam bo‘lsin");
  if (typeof pass !== "string" || pass.length < 8 || pass.length > 200)
    return refuse("Parol kamida 8 belgi bo‘lsin");
  if (kind === "ustoz" && (about.length < 3 || about.length > 200))
    return refuse("Nimadan dars berishingizni yozing");
  if (p.consent !== true) return refuse("Shartlarga rozilikni belgilang");
  if (
    !(await limit(sql, "ip:register" + ip, 60, 600)) ||
    !(await limit(sql, "register" + phone, 8, 900))
  )
    return refuse("Juda ko‘p urinish. Biroz kuting.");
  const hash = await password(pass);
  return sql.begin(async (t) => {
    const [row] = await t`select data from iq_records where id=1 for update`;
    const s = row?.data;
    // Applying needs an account, so open applications let families register too.
    if (!s || (!s.register && !(["oila", "yosh"].includes(kind) && (s.intake?.open || intake()))))
      return refuse("Ro‘yxatdan o‘tish hozir yopiq");
    // With the bot on, the phone is proven once; afterwards login is by password.
    const verified = s.login !== "password";
    if (verified) {
      if (!(await useOtp(t, phone, pin)))
        return refuse("Telegram kodi xato yoki eskirgan. Yangi kod oling.");
    } else if (
      s.apps.some((x) => x.phone === phone) ||
      [...s.pledges, ...s.tickets, ...s.centers].some((x) => x.owner === phone)
    )
      // Never hand existing family records to someone who only typed the number.
      return refuse("Bu raqam bo‘yicha yozuv bor. Loyiha jamoasiga murojaat qiling.");
    const profile = {
      role: young ? "bola" : kind, name, self: true, verified,
      consentAt: Date.now(),
      ...(kind === "ustoz" ? { pending: true, about, groups: [] } : {}),
    };
    const [made] =
      await t`insert into iq_staff(phone,hash,profile) values(${phone},${hash},${t.json(profile)}) on conflict do nothing returning *`;
    if (!made) return refuse("Bu raqam ro‘yxatdan o‘tgan. Kirish sahifasidan kiring.");
    await t`delete from iq_otp where phone=${phone}`;
    const id = digest(phone).slice(0, 18);
    await sweep(t, s);
    if (young) (s.youths ??= []).push({ id: phone, ...young, status: "wait", at: Date.now(), ...choice(s, p) });
    s.audit.push({ role: profile.role, actor: id, id, op: "register", at: Date.now() });
    await t`update iq_records set data=${t.json(s)} where id=1`;
    return profile.pending ? { pending: true } : session(t, phone, made);
  });
}
