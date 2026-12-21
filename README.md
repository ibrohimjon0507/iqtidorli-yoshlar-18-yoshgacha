# Iqtidorga imkoniyat

Next.js, Node 24, PostgreSQL. `npm ci`, `npm test`, `npm run build`, `npm start`. Dasturlash uchun `npm run dev`. Har muhit uchun alohida baza va sirlar yarating. Haqiqiy telefon, parol va bolalar ma’lumotlarini GitHub, preview yoki chatga joylamang.

## Ishga tushirish

1. Tasdiqlangan PostgreSQL serverida ajratilgan bazaga `psql "$IQ_DATABASE_URL" -v ON_ERROR_STOP=1 -f schema.sql` buyrug‘ini bajaring. TLS ulanishidan foydalaning. Eski iq_trial jadvali o‘qilmaydi. Jadvalni qayta yaratish kerak emas. Server faqat kerakli jadvallar bo‘yicha huquq oladi.
2. Vercel Settings → Environment Variables ichida IQ_DATABASE_URL, IQ_SECRET (kamida 32 belgili tasodifiy sir), IQ_SMS_URL va IQ_SMS_TOKEN ni tegishli muhit uchun saqlang. SMS adapteri HTTPS POST, Bearer token va JSON shaklidagi phone (+998 bilan), message maydonlarini kutadi. 2xx provayder so‘rovni qabul qilganini bildirishi kerak. To‘g‘ridan to‘g‘ri mos kelmaydigan provayder uchun lib/auth.mjs dagi yuborish qismini moslang. SMS va xizmat xarajatlarini oldindan tekshiring.
3. Ishonchli terminalda IQ_DATABASE_URL sozlangan holda birinchi adminni `node staff.mjs < /secure/admin.json` bilan kiriting. Fayl faqat operator uchun o‘qiladigan bo‘lsin, repodan tashqarida saqlang va keyin o‘chiring. JSON tarkibi phone (+998 va 9 raqam), role (admin), pass (14–200 belgi). Parolni buyruq satriga kiritmang. Bir raqamga bitta rol. Xuddi shu vosita orqali yangi parol o‘rnatish mumkin. phone va remove (true) yuborilsa huquq bekor bo‘ladi. Oxirgi adminni o‘chirmang.
4. Qayta deploy qiling. /admin orqali SMS va parol bilan kiring. To‘garaklar → Guruh qo‘shish yoki tahrirlash. Mavzu rasm va yo‘nalishni belgilaydi. Yangi guruh uchun yopiq tugmasini bosib holatini faollashtiring. Hududlar bo‘limida tegishli viloyatni oching. Ochiq katalogni boshqa brauzerda tekshiring. Bog‘langan ariza yoki homiylik mavjud bo‘lsa guruhni tahrirlash cheklangan. Xodimlar bo‘limida vazifa va hudud yoki guruhlarni belgilang. Koordinator tumani yozilishi guruh va arizadagi yozuv bilan bir xil bo‘lishi kerak.
5. Tasdiqlangan operator, vakillik, saqlash muddati, murojaat manzili va rozilik matnini IQ_NOTICE, tahrir raqamini IQ_CONSENT_VERSION da belgilang. Avval alohida bazada sun’iy yozuvlar va SMS sinov xizmati bilan sinang. Ishchi muhitda tekshiruvlar yakunlanib operator qabulni boshlaganda IQ_INTAKE=approved qiymatini qo‘yib qayta deploy qiling. Maydonlar yetishmasa qabul yopiq. Ochiq sahifalar bazasiz mavzularni ko‘rsatadi.
6. Operator muddati o‘tgan iq_sessions, iq_otp va iq_limits yozuvlarini expires ustuni bo‘yicha tozalashni rejalashtiradi. Zaxira nusxa va tiklash, loglarni saqlash muddati va bazaga kirish nazoratini sozlaydi.

## Chegaralar

Ochiq rasmlar PHOTOS.md da berilgan. Ular haqiqiy xizmat markazlarini tasdiqlamaydi. Oldingi bosh rasm va yo‘nalishlar kollaji saqlangan. Katalogda har mavzu uchun bitta foto, bir xil mavzudagi guruhlar bir xil suratni ishlatadi.

Arizalar, katalog, hisoblar va amallar tarixi hozircha bitta tranzaksion JSONB yozuvida. Bu yirik yuklama uchun optimallashtirilmagan. Xodimlar va sessiyalar alohida jadvallarda. IQ_INTAKE yoqilishidan avval operator rozilikni, SMS yuboruvchisini, vakillik tekshiruvini, xavfsizlik va yuklama sinovlarini tasdiqlashi kerak. Haqiqiy provayder bilan end-to-end test, xizmat SMS navbati, bank hujjatlarini yopiq omborga yuklash, har oylik hisob, to‘liq audit, GIS, avtomatik zaxiralash, ayrim tarjimalar va TZ Q01–Q20 qabul sinovlari tugallanmagan. Moliya roli bankdagi to‘lovni qo‘lda qayd etadi. Platforma pul o‘tkazmaydi.
