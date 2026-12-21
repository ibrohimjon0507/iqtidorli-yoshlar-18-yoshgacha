# Iqtidorga imkoniyat · 0.1 sinov nashri

TZ 2.0 (18.12.2026) asosidagi mustaqil Next.js loyihasi. Ishchi ma’lumot kiritmang. Suratlar generatsiya qilingan. Guruh, manzil va ustozlar namunaviy. Rasmiy logotip, hududlar va aloqa ma’lumotlari tasdiqlanmagan.

## Ishga tushirish

Node 22 yoki 24. Papkada `npm ci`, `npm test`, `npm run dev`. http://localhost:3000 . Build uchun `npm run build` va `npm start`. Alohida Git ombori hamda alohida Vercel loyihasidan foydalaning. Production bazasini ulamang.

Alohida PostgreSQL sinov bazasining ulanish satrini .env.local ichidagi IQ_DATABASE_URL ga yozish mumkin. Birinchi so‘rov iq_trial jadvalini yaratadi. Sozlanmasa holat server jarayoni xotirasida turadi, qayta ishga tushishda yo‘qoladi. Bir nechta server instansiyasi uchun alohida PostgreSQL zarur. Demo cookie 24 soat. Sinov jadvalini tozalash server operatori zimmasida.

HTML nusxa mustaqil ishlaydi. Undagi yozuvlar brauzer oynasining sessionStorage xotirasida. Boshqa oynaga sinxronlanmaydi. XHTML yoki HTML preview cheklovi bo‘lsa faylni yuklab olib Chrome’da oching.

## Sinov yo‘li

1. To‘garaklar → Robototexnika → Joy so‘rash. Sinov telefonini qoldiring va ekrandagi olti raqamni kiriting. Sun’iy vakil, 12 yoshli namunaviy bola va mahallani kiriting. Kunlarni o‘zgartirmang. Rozilikni belgilang.
2. Oila kabinetida ariza raqamini ko‘ring. Shu oynada Koordinator roliga o‘ting va mos guruhdan joy taklif qiling. Oilaga qaytib qabul qiling. Yo‘llanmani brauzerning chop etish menyusi orqali PDFga saqlash mumkin.
3. Murabbiy → bugungi davomat. Markaz rahbari → hisobvaraq. Oila → tasdiq yoki e’tiroz. Koordinator → qayta hisoblash. Moliya → to‘lov, avval 140000 so‘ng 84000, ikki xil bank raqami. Respublika ofisi → hudud, XLSX.
4. Hamkorlik → taklif. Homiy → taklifni qaytarish yoki Moliya → shartnoma. Hududiy mas’ul markaz so‘rovini ko‘radi. Administrator hududlarni va muddatlarni o‘zgartiradi.

## Qabul chegarasi

Ushbu paketda rollar bitta sinov sessiyasi ichida almashtiriladi. Haqiqiy autentifikatsiya, serverda mustaqil rol va tuman izolyatsiyasi, xodimlar 2FA, SMS yetkazish va vakillik tekshiruvi yo‘q. Har bir sinov sessiyasi faqat o‘z sun’iy yozuvlari bilan ishlaydi. Huquqiy ruxsatgacha haqiqiy anketalarni qabul qilmang.

Hududlar ro‘yxati namuna, litsenziyali GIS qatlamlari berilmagan. Hisob va davomat bir sinov davri uchun. Bank hujjati fayli, yopiq ombor, mustaqil tekshiruv, ko‘p oylik ajratma, markazni to‘liq ishga tushirish, dars ko‘chirish, ko‘nikma, eskalatsiya, taqvim, reyestr, batafsil eksport va real xabarnomalar hali to‘liq joriy etilmagan. Tuzilma sinov uchun JSON holat modelidan foydalanadi. Ishchi relyatsion sxema, OpenAPI, haqiqiy monitoring, zaxira/tiklash, xavfsizlik auditi va 7000/100 yuklama sinovlari bajarilmagan. Q01–Q20 to‘liq qabul qilingan deb hisoblanmaydi.
