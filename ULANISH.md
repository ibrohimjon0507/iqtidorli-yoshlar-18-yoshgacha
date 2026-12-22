# Iqtidorga imkoniyat · ulash

## Tez yo‘l (Vercel, terminalsiz)

Har deployda `setup.mjs` bazadagi jadvallarni yaratadi, birinchi administratorni qo‘shadi va production botiga webhook ulaydi. Mavjud ma’lumot, admin yoki boshqa webhook almashtirilmaydi.

1. Vercel → Storage → Neon bazasi → Projects: loyiha ulanishida Production muhitini ham yoqing (prefiks `IQ`).
2. Settings → Environment Variables, Production: `IQ_SECRET` (32+ tasodifiy belgi), `IQ_TELEGRAM_BOT`, `IQ_TELEGRAM_TOKEN`, `IQ_ADMIN_PHONE` (+998…), `IQ_ADMIN_PASSWORD` (14–200 belgi).
3. Redeploy. Build logida `[setup]` qatorlarini tekshiring. Admin parolini almashtirish uchun `IQ_ADMIN_PASSWORD` ni yangilab, qayta deploy qiling. Kirib ko‘rgach uni o‘chirsa ham bo‘ladi.
4. Ariza qabulini ochish: `IQ_NOTICE`, `IQ_CONSENT_VERSION`, `IQ_INTAKE=approved`, so‘ng yana Redeploy.

Quyida qo‘lda ulash tartibi berilgan.

## 1. Sayt va baza

- GitHub’dan ishlatiladigan tarmoqni oling. PowerShell’da loyiha papkasiga kirib Node.js 24 bilan `npm ci` ni bajaring.
- [Neon](https://console.neon.tech/) orqali alohida loyiha oching. Bolalar ma’lumotlari uchun operator tasdiqlagan joylashuv va saqlash shartlariga mosligini tekshiring. Sinov va asosiy muhit bazalari, botlari hamda kalitlari alohida bo‘lsin.
- Neon SQL Editor’da aynan shu baza va branch’ni tanlang. Repozitoriydagi schema.sql fayli matnini to‘liq bajaring. Connect orqali pooling yoqilgan TLS ulanish satrini oling.
- [BotFather](https://t.me/BotFather) orqali /newbot yuboring. Nom va bot bilan tugaydigan username tanlang. Bu bot telefonni tasdiqlaydi va bir martalik kod beradi. Murabbiy bilan yozishmalar saytning o‘zida saqlanadi.
- [Vercel](https://vercel.com/dashboard) loyihasida Settings → Environment Variables ichiga quyidagilarni kiriting. Sozlamalarni faqat tanlangan muhitga bog‘lang. NEXT_PUBLIC_ prefiksini ishlatmang.

| Nomi | Qiymati |
|---|---|
| IQ_DATABASE_URL | Neon Connect’dan olingan to‘liq ulanish satri |
| IQ_SECRET | Parol menejerida yaratilgan kamida 32 belgili tasodifiy maxfiy kalit |
| IQ_TELEGRAM_BOT | Bot username’i, @ belgisiz |
| IQ_TELEGRAM_TOKEN | BotFather bergan token |

Yangi kod va sozlamalarni qayta deploy qiling. Telegramga barqaror HTTPS domenning /api/telegram yo‘li ochiq bo‘lishi kerak. Vercel login talab qiladigan preview manzili bunga yaramaydi. Butun sayt himoyasini o‘chirmang.

## 2. Bot va birinchi administrator

Quyidagi PowerShell kodini loyiha papkasida bajaring. So‘ralganda yuqoridagi qiymatlarni aynan takrorlang. Maxfiy qiymatlarni buyruqlar ichiga yozmang. Birinchi admin uchun ilgari boshqa rolga biriktirilmagan alohida raqam ishlating. staff.mjs mavjud profilni almashtira oladi.

```powershell
function Read-IqPrivateValue([string]$Prompt) {
  $secret = Read-Host $Prompt -AsSecureString
  return [System.Net.NetworkCredential]::new("", $secret).Password
}
try {
  $env:IQ_DATABASE_URL = Read-IqPrivateValue "IQ_DATABASE_URL"
  $env:IQ_SECRET = Read-IqPrivateValue "IQ_SECRET"
  $env:IQ_TELEGRAM_BOT = Read-Host "IQ_TELEGRAM_BOT"
  $env:IQ_TELEGRAM_TOKEN = Read-IqPrivateValue "IQ_TELEGRAM_TOKEN"
  $domain = Read-Host "Sayt manzili (https:// bilan)"
  node webhook.mjs $domain
  if ($LASTEXITCODE -ne 0) { throw "Bot ulanmadi" }
  $phone = Read-Host "Yangi admin telefoni (+998 va 9 raqam)"
  $pass = Read-IqPrivateValue "Admin paroli (14-200 ta ASCII belgi)"
  if ($pass -notmatch '^[ -~]{14,200}$') { throw "Parol formatini tekshiring" }
  @{phone=$phone;role="admin";pass=$pass} | ConvertTo-Json -Compress | node staff.mjs
  if ($LASTEXITCODE -ne 0) { throw "Admin yozilmadi" }
  Write-Host "Admin saqlandi"
} finally {
  Remove-Item Env:IQ_DATABASE_URL,Env:IQ_SECRET,Env:IQ_TELEGRAM_BOT,Env:IQ_TELEGRAM_TOKEN -ErrorAction SilentlyContinue
  Remove-Variable pass,phone -ErrorAction SilentlyContinue
}
```

Ish tugagach terminalni yoping. Bot va adminni qayta yaratish kundalik kirishda talab qilinmaydi.

## 3. Tekshiruv va qabul

1. /admin sahifasida telefonni yozing. Botni oching → Start → Raqamni tasdiqlash. Saytga qayting va 5 daqiqalik kod hamda parolni kiriting.
2. To‘garaklar bo‘limida guruhni yarating, mavzuni to‘g‘ri tanlang. Guruh va hududni faollashtiring. Xodimlar bo‘limidan murabbiy yaratib unga guruhni belgilang. Alohida homiy profilini ham shu yerdan berish mumkin. Har raqamga bitta rol beriladi. Oilaviy profil orqali ham homiylik qilish mumkin.
3. Qabulga ruxsat berilganda IQ_NOTICE ga tasdiqlangan operator va rozilik matnini, IQ_CONSENT_VERSION ga tahrir raqamini, IQ_INTAKE ga approved kiriting va qayta deploy qiling. Avval sinov muhitida sun’iy ariza bilan tekshiring.
4. Oddiy foydalanuvchi Kirish orqali Telegram kodi bilan kiradi. Maxsus profillar uchun parol variantini belgilang. Homiy taklifini o‘sha raqam bilan yuboring. Moliya xodimi shartnomani tasdiqlagach kurs hisobotlari chiqadi. Shartnoma boshlangan sanadan hisoblanadi. Oyda kamida besh ishtirokchi qayd etilganda davomat ko‘rinadi.
5. Faol yo‘llanmasi bor oiladan murabbiyga sinov xabari jo‘nating. Murabbiy individual natijalar bo‘limida bolani tanlab Yangilash tugmasini bosadi. Javob va musobaqa o‘rnini oilada tekshiring.

Kalitlarni chat, GitHub yoki ekran suratiga qo‘ymang. Zaxira, sessiyalar va foydalanish chegaralari README.md da keltirilgan.
