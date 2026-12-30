// Short plain-language help shown at the top of each cabinet.
const steps = {
  oila: ["To‘garak tanlang va ariza yuboring.", "Taklif kelsa, «Qabul qilaman» tugmasini bosing.", "Davomatni kuzating, xato ko‘rsangiz xabar bering."],
  bola: ["Darsda trener ko‘rsatgan kodni yoz.", "Davomating taqvimda ko‘rinadi, yashil kun — darsda bo‘lgansan.", "Murabbiy yozgan maqsad va natijalar pastda."],
  ustoz: ["Har bir bolani belgilang: «Keldi», «Kelmadi» yoki «Sababli», keyin saqlang.", "Dars oxirida hammani bitta rasmga oling.", "Ota-ona farzandini rasmda ko‘rib tasdiqlaydi. Ungacha «Tasdiq kutilmoqda» deb turadi."],
  homiy: ["Yordam bermoqchi bo‘lgan guruhni tanlang.", "Taklif yuboring, moliya mas’uli shartnoma tuzadi.", "Davomat va natijalarni shu yerda kuzating."],
};
export const hints = {
  umumiy: "Loyihaning hozirgi holati bir qarashda.",
  togaraklar: "Yangi to‘garak qo‘shing, uni ochiq yoki yopiq qiling.",
  xodimlar: "Odamni qo‘shing, login va parol o‘zi yaratiladi.",
  nazorat: "To‘garakni tanlang, faqat o‘shaniki chiqadi. Belgini faqat trener qo‘yadi.",
  natijalar: "Har bolaning darajasi, davomati va musobaqadagi o‘rni.",
  arizalar: "Yangi arizalar tepada. Ustiga bosing, guruh tanlab joy taklif qiling.",
  tahlil: "Hudud, guruh va oy bo‘yicha hisobot.",
  hududlar: "Yoqilgan viloyat saytda ko‘rinadi.",
  hamkorlar: "Homiylar va hamkor markazlar ro‘yxati.",
  murojaatlar: "Foydalanuvchilar yozgan savollar.",
  kashfiyotlar: "Bolalar yutuqlarini saytda e’lon qiling.",
  sozlamalar: "Ariza qabuli, ro‘yxatdan o‘tish, kirish usuli va namuna.",
  tarix: "Kim, qachon, nima qilgani.",
};
export const actions = {
  apply: "Ariza yubordi", offer: "Joy taklif qildi", accept: "Taklifni qabul qildi",
  other: "Boshqa guruh so‘radi", cancel: "Arizani qaytardi", move: "Ko‘chirishni so‘radi",
  finish: "Arizani yakunladi", roll: "Davomat belgiladi", rollFix: "Davomatni tuzatdi", checkin: "Dars kodini kiritdi", checkpin: "Bola PIN-kodini qabul qildi", newPin: "Bolaga yangi PIN oldi", attest: "Davomat haqida xabar berdi", judge: "Davomat farqini ko‘rib chiqdi", participant: "Ishtirokchi qo‘shdi", resetPass: "Yangi parol berdi", vault: "Login va parollar sahifasini ochdi", enterAs: "Boshqa odam panelini ko‘rdi", demoKeys: "Namuna parollarini yangiladi", demoClear: "Namunani tozaladi", demoFill: "Namunani qayta to‘ldirdi", register: "Ro‘yxatdan o‘tdi", registration: "Ro‘yxatdan o‘tishni ochdi yoki yopdi", approvePerson: "Trenerni tasdiqladi", progress: "Bolani baholadi", contest: "Musobaqa natijasini kiritdi", dropContest: "Musobaqani o‘chirdi", photo: "Guruh rasmini qo‘ydi", dropPhoto: "Guruh rasmini o‘chirdi", photoOk: "Rasm ruxsatini o‘zgartirdi", intake: "Ariza qabulini ochdi yoki yopdi", reject: "Arizani rad etdi", share: "Homiyga ko‘rsatish ruxsatini o‘zgartirdi",
  bill: "Hisob yaratdi", confirm: "Hisobni tasdiqladi", dispute: "E’tiroz bildirdi",
  resolve: "Hisobni qayta hisobladi", pay: "To‘lovni kiritdi", pledge: "Homiylik taklif qildi",
  contract: "Shartnoma tuzdi", revoke: "Taklifni qaytardi", center: "Markaz qo‘shdi",
  approve: "Markazni tasdiqladi", ticket: "Murojaat yubordi", reply: "Murojaatga javob berdi",
  wish: "To‘garak tanladi", youthOk: "Farzandi hisobiga javob berdi",
  message: "Xabar yozdi", saveGroup: "To‘garakni saqladi", group: "To‘garakni ochdi yoki yopdi",
  area: "Hududni ochdi yoki yopdi", settings: "Muddatlarni o‘zgartirdi", signin: "Kirish usulini o‘zgartirdi",
  invite: "Foydalanuvchi qo‘shdi", removeStaff: "Kirish huquqini bekor qildi",
  child: "Farzand kabinetini ochdi", childOff: "Farzand kabinetini yopdi", password: "Parolini almashtirdi",
  saveDiscovery: "Yutuqni saqladi", hideDiscovery: "Yutuqni yashirdi",
};
export function Guide({ role }) {
  if (!steps[role]) return null;
  return (
    <ol className="iq-guide">
      {steps[role].map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ol>
  );
}
// From the sample panel straight to the panel that changes the real site.
export const RealSite = ({ run, busy }) => (
  <button
    className="blue"
    disabled={busy}
    onClick={async () => (await run("leaveAs", "", {})) && window.location.assign("/admin")}
  >
    Haqiqiy saytni boshqarish
  </button>
);
export function DemoBar({ s, run, busy }) {
  if (!s.demo) return null;
  return (
    <div className="iq-demo">
      <span>
        <b>NAMUNA</b> Barcha ism va raqamlar o‘ylab topilgan. O‘zgarishlar
        haqiqiy bazaga yozilmaydi.
      </span>
      {s.acting && s.user?.role === "admin" && <RealSite run={run} busy={busy} />}
      <button
        className="soft"
        disabled={busy}
        onClick={() => confirm("Namuna boshlang‘ich holatga qaytarilsinmi?") && run("demoReset", "demo", {})}
      >
        Boshidan boshlash
      </button>
    </div>
  );
}
