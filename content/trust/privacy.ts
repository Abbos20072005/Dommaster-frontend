import type { TrustPageContent, TrustPageSet } from './types';

/**
 * /privacy: the privacy policy, edition 0.3 (BLD-606: Atmos only in 5.3, the AI assistant in 5.8
 * and 7.2; BLD-793: the trade of the customer in 2.8, 3.7 and 8.1). The point about the advertising partner (BLD-568) follows the new 5.8 as 5.9.
 */
const uz: TrustPageContent = {
  title: 'Maxfiylik siyosati — Buildex',
  description:
    "Buildex qanday ma'lumot oladi, nima uchun ishlatadi, kimga beradi va qancha saqlaydi. Rozilik va akkauntni o'chirish tartibi.",
  h1: 'Maxfiylik siyosati',
  blocks: [
    { type: 'meta', text: 'Tahrir raqami: 0.3. Kuchga kirish sanasi: 2026-yil 28-dekabr.' },
    {
      type: 'p',
      text: "Ushbu siyosat BUILDEX sayti va Buildex Go ilovalarida ma'lumotlaringiz nima uchun olinishi, qanday ishlatilishi, kimga berilishi va qancha saqlanishini tushuntiradi. Akkauntga kirish, buyurtma bajarilishi, ixtiyoriy Telegram kanali va reklama uchun ishlov berish maqsadlari alohida ko'rib chiqiladi."
    },

    { type: 'h2', text: "1. Ma'lumotlar uchun mas'ul tashkilot" },
    {
      type: 'p',
      text: "1.1. Ma'lumotlar bazasi mulkdori va ishlov berishni tashkil etuvchi operator — «ENERGOSNAB» MChJ, STIR 308542198, manzili: Toshkent shahri, Chilonzor tumani, Arnasoy ko'chasi, 10a-uy, O'zbekiston Respublikasi."
    },
    {
      type: 'p',
      text: "1.2. Ma'lumotlar bo'yicha murojaat telefoni: +998 77 240 09 09. Rasmiy elektron pochta: buildexuz@gmail.com. Elektron so'rov sahifasi: https://buildex.uz/privacy-request. Shaxsga doir ma'lumotlar bo'yicha mas'ul bo'linma yoki shaxs bilan bog'lanish: Shaxsga doir ma'lumotlarni himoya qilish bo'yicha mas'ul xodim — buildexuz@gmail.com, +998 77 240 09 09."
    },
    {
      type: 'p',
      text: '1.3. Siyosat https://buildex.uz/ va Buildex Go Android/iOS ilovalari foydalanuvchilariga, guest checkout xaridorlariga hamda B2B tashkilotlari bilan ishlaydigan jismoniy shaxs vakillariga taalluqli.'
    },

    { type: 'h2', text: "2. Qanday ma'lumotlar olinadi" },
    {
      type: 'p',
      text: "2.1. Kirish uchun: telefon raqami, kodni so'rash va tasdiqlash natijasi, rozilik qaydi. Telefon raqami akkauntning asosiy identifikatori sifatida ishlatiladi. Email va doimiy parol yangi telefon orqali kirish oqimining majburiy maydonlari emas."
    },
    {
      type: 'p',
      text: "2.2. Buyurtma uchun: oluvchi ismi, aloqa raqami, buyurtma tarkibi va miqdori, yetkazib berish manzili, tanlangan usul, to'lov holati, tovarni topshirish va qaytarish yozuvlari. Manzil faqat yetkazib berish yoki tegishli xizmat uchun kerak bo'lganda olinadi."
    },
    {
      type: 'p',
      text: "2.3. B2B uchun: tashkilot nomi va rekvizitlari, vakilning ismi, ish aloqa ma'lumotlari va zarur bo'lsa vakolatni tasdiqlashga oid ma'lumot. Oddiy chakana login uchun pasport, JShShIR, biometrik yoki genetik ma'lumot talab qilinmaydi."
    },
    {
      type: 'p',
      text: "2.4. Xavfsizlik va texnik ishlash uchun: sessiya identifikatori, qurilma yoki ilova turi, til, kirish hodisasi va zarur darajadagi tarmoq metama'lumotlari. Texnik identifikatorlar shaxs bilan bog'lash imkonini bersa, ular ham himoyalanishi kerak bo'lgan ma'lumot sifatida ko'rib chiqiladi."
    },
    {
      type: 'p',
      text: "2.5. Telegram ixtiyoriy bog'lansa: Telegram foydalanuvchi identifikatori, chat identifikatori, bog'lash holati va foydalanuvchi ulashgan ma'lumotlar. Akkauntni bog'lash uchun kerak bo'lmagan profil rasmi yoki boshqa ma'lumotlar majburiy yig'ilmaydi."
    },
    {
      type: 'p',
      text: "2.6. Qo'llab-quvvatlashga murojaatda: so'rov mazmuni, aloqa ma'lumotlari va muammoni hal qilish uchun yuborilgan materiallar. Suhbat yozib olinsa, bu haqda suhbat boshlanishida xabar beriladi."
    },
    {
      type: 'p',
      text: "2.7. Ma'lumotlar bevosita sizdan, Platformadagi harakatlaringizdan, to'lov va yetkazib berish hamkorlaridan tegishli maqsad doirasida olinadi. To'lov ma'lumotlariga qaysi tashkilot ishlov berishi to'lov oynasida ko'rsatiladi. Login OTPsi bank yoki karta to'lovini tasdiqlash kodi bilan bir xil vazifani bajarmaydi."
    },
    {
      type: 'p',
      text: '2.8. Kasb yoki faoliyat turi (ixtiyoriy): «Siz kimsiz?» savoliga yoki profilda bergan javobingiz, u qayerda va qachon tanlangani hamda o‘zgarishlar tarixi. Savolni o‘tkazib yuborsangiz, bu ham qayd etiladi, shunda savol qayta-qayta chiqmaydi. PRO hisob yoqilgan bo‘lsa, kasb «Prorab» deb belgilanadi.'
    },

    { type: 'h2', text: '3. Maqsadlar va huquqiy asoslar' },
    {
      type: 'p',
      text: "3.1. Telefon raqami siz so'ragan kirish kodini yuborish, akkauntni ochish yoki sizni mavjud akkauntga kiritish, kirishni himoyalash va xizmat xabarlarini yuborish uchun ishlatiladi. Rozilikka tayanilgan qism uchun rozilik kodni so'rashdan oldin olinadi; so'ralgan xizmat yoki shartnomani bajarish uchun zarur ishlov berish tegishli huquqiy asos bilan ajratiladi."
    },
    {
      type: 'p',
      text: "3.2. Buyurtma ma'lumotlari buyurtmani rasmiylashtirish, qoldiq va narxni tekshirish, to'lovni tasdiqlash, yig'ish, yetkazish, qaytarish va kafolat murojaatini ko'rib chiqish uchun ishlatiladi. Bu maqsadlarda ishlov berish tegishli shartnomani tuzish va bajarish hamda qonuniy majburiyatlarga bog'liq."
    },
    {
      type: 'p',
      text: '3.3. Hisob-kitob, fiskal, soliq va qonun talab qiladigan boshqa yozuvlar tegishli huquqiy majburiyatni bajarish uchun saqlanadi. Bu yozuvlarni saqlashning asosi reklama roziligi emas.'
    },
    {
      type: 'p',
      text: '3.4. Telegram orqali kod yoki buyurtma xabarlarini olish alohida tanlov va tegishli rozilik bilan yoqiladi. Kod olish va buyurtma xabarlari maqsadlari alohida tushuntiriladi.'
    },
    {
      type: 'p',
      text: '3.5. Reklama, aksiyalar va shaxsiy takliflar faqat tegishli alohida rozilik asosida yuboriladi. Bunday rozilik login yoki buyurtma uchun majburiy shart emas.'
    },
    {
      type: 'p',
      text: "3.6. Statistik tahlil imkon qadar shaxsni aniqlash imkonini bermaydigan ma'lumotlar bilan amalga oshiriladi. Akkauntga bog'langan yoki qayta bog'lash mumkin bo'lgan identifikatorlar o'z-o'zidan to'liq anonim ma'lumot hisoblanmaydi. Keraksiz reklama kuzatuvchilari texnik login uchun zarur ma'lumot sifatida qo'shilmaydi."
    },
    {
      type: 'p',
      text: '3.7. Kasb bosh sahifada sizga kerakli bo‘limlar, tovarlar va bannerlarni birinchi ko‘rsatish hamda statistika uchun ishlatiladi. «Prorab» tanlansa, PRO hisob yoqiladi. Katalog, qidiruv va narxlar kasbga bog‘liq emas. Kasbga mos reklama va takliflar faqat 3.5-banddagi alohida rozilik bo‘lsa yuboriladi. Analitika xizmatlariga (10.3-band) kasb ism va telefon raqamisiz uzatiladi. Kasbni ko‘rsatish kirish yoki buyurtma uchun shart emas, uni profilda istalgan vaqtda o‘zgartirish yoki olib tashlash mumkin.'
    },

    { type: 'h2', text: '4. Rozilikni berish va qaytarib olish' },
    {
      type: 'p',
      text: "4.1. Rozilik so'ralganda maqsad, hujjat havolasi va foydalanuvchining harakati ko'rsatiladi. Katakchalar oldindan belgilanmaydi. Bitta interfeys katakchasida bir necha aniq bayonot berilsa, ularning maqsadlari va hujjatlari ochiq ko'rsatiladi."
    },
    {
      type: 'p',
      text: "4.2. Rozilik dalili sifatida hujjat tahriri, foydalanuvchiga ko'rsatilgan bayonot, vaqt, kanal va tasdiqlash natijasi qayd etiladi. OTP muvaffaqiyati telefon kanaliga kirish imkoniyati haqidagi dalildir; u barcha shaxsiy ma'lumotlar maqsadlariga cheksiz rozilik bermaydi."
    },
    {
      type: 'p',
      text: "4.3. Rozilikni u berilgan shaklda yoki yozma, shu jumladan elektron shaklda qaytarib olishingiz mumkin. Telegram bog'lanishini uzish, reklama obunasini bekor qilish va akkauntni o'chirish uchun tegishli sozlama yoki 1.2-banddagi aloqa kanallari ishlatiladi."
    },
    {
      type: 'p',
      text: "4.4. Rozilikka tayanilgan ishlov berish to'xtatiladi va saqlash uchun asos qolmagan ma'lumot o'chiriladi. Mustaqil qonuniy asos bilan saqlanadigan ma'lumot bo'lsa, uning turi, maqsadi va muddati sizga tushuntiriladi. Zarur telefon ishlov berishidan voz kechish shu telefon orqali kirish xizmatini bajara olmasligimizga olib kelishi mumkin."
    },
    {
      type: 'p',
      text: '4.5. Voyaga yetmagan yoki qonuniy vakilning ishtiroki talab etiladigan shaxs uchun rozilik tegishli qonun talab qiladigan shaklda vakil tomonidan beriladi. Bunday holat oddiy OTP bilan avtomatik hal etilgan deb hisoblanmaydi.'
    },

    { type: 'h2', text: "5. Kimga ma'lumot berilishi mumkin" },
    {
      type: 'p',
      text: "5.1. BUILDEXning vakolatli xodimlari ma'lumotni faqat o'z vazifasi uchun zarur hajmda oladi. Buyurtmani yig'ish uchun kerak bo'lmagan shaxsiy ma'lumot boshqa xodimlarga umumiy tarzda ochilmaydi."
    },
    {
      type: 'p',
      text: "5.2. SMS provayderiga telefon raqami va yuboriladigan xizmat xabari berilishi mumkin. Provayder: Eskiz.uz (https://eskiz.uz), maxfiylik siyosati provayderning rasmiy saytida e'lon qilingan. Uning xabarlarni saqlash muddati va joylashuvi: provayder bilan shartnomada belgilangan, 90 kundan oshmaydigan muddat; ma'lumotlar O'zbekiston Respublikasi hududidagi serverlarda saqlanadi."
    },
    {
      type: 'p',
      text: "5.3. To'lov tashkiloti buyurtma to'lovi uchun zarur ma'lumotni oladi. Amaldagi tashkilot va uning siyosati: Atmos (https://atmos.uz/); uning maxfiylik siyosati o'z rasmiy saytida e'lon qilingan. Bank/karta tasdiqlash kodlari BUILDEXning akkauntga kirish jurnallariga qo'shilmaydi."
    },
    {
      type: 'p',
      text: "5.4. Yetkazib berish xizmatlari oluvchining aloqa va topshirish uchun zarur ma'lumotlarini oladi. Amaldagi hamkorlar: BUILDEXning o'z yetkazib berish xizmati hamda shartnoma asosida jalb qilingan kuryer hamkorlari; to'liq ro'yxat: https://buildex.uz/privacy/partners. Har bir hamkorning ishlov berish vazifasi, ma'lumot toifasi va aloqa kanali rasmiy ro'yxatda ko'rsatiladi."
    },
    {
      type: 'p',
      text: "5.5. Hosting, texnik xizmat, ERP/1C va boshqa amaldagi xizmat yetkazib beruvchilar bilan ma'lumotga kirish hamda himoya shartlari belgilanadi. Ularning rasmiy ro'yxati va ishlov berish hududi: hosting — O'zbekistondagi data-markaz (7.1-band); ERP/1C — BUILDEX ichki serverlari (O'zbekiston); to'liq ro'yxat va ishlov berish hududlari: https://buildex.uz/privacy/partners."
    },
    {
      type: 'p',
      text: "5.6. Vakolatli organlarga ma'lumot qonuniy talab va tegishli vakolat doirasida berilishi mumkin. Tijorat yoki reklama uchun ma'lumotga qo'shimcha ishlov berish alohida asos bo'lmasa amalga oshirilmaydi."
    },
    {
      type: 'p',
      text: "5.7. Uchinchi shaxsga berish haqida qonun talab qiladigan yozma xabarnoma tegishli tartib va muddatda yuboriladi. Amaldagi oluvchilar haqida axborot so'rash huquqingiz saqlanadi."
    },
    {
      type: 'p',
      text: "5.8. AI yordamchi. Sayt, ilova va Telegram'dagi AI yordamchiga yozgan savolingiz javob tayyorlash uchun Google LLC'ning Gemini API xizmatiga yuboriladi. Yuborishdan oldin telefon raqami, karta raqami, email va hujjat raqamlari avtomatik yashiriladi. Ism, manzil va buyurtma ma'lumotlari yordamchiga berilmaydi. Agar qidiruvga yoki AI yordamchiga rasm yuborsangiz, u tovarni aniqlash uchun Gemini API'ga yuboriladi: yuborishdan oldin rasmdagi qo'shimcha ma'lumotlar (joylashuv, qurilma) o'chiriladi va rasm kichraytiriladi. Rasmning o'zi BUILDEX serverlarida saqlanmaydi; so'rov natijasi (aniqlangan tovar turi va brend) 180 kun saqlanadi. Google bu ma'lumotlarni o'z mahsulotlarini yaxshilash uchun ishlatmaydi, suiiste'molni aniqlash uchun cheklangan muddat saqlaydi va xorijdagi serverlarida ishlashi mumkin. Suhbat matni BUILDEX serverlarida yashirilgan holda saqlanadi. Iltimos, yordamchiga shaxsiy ma'lumot yozmang, rasmga odamlarni, hujjatlarni va shaxsiy narsalarni tushirmang."
    },
    {
      type: 'p',
      text: "5.9. Reklama samaradorligini baholash uchun biz marketing hamkorimizga telefon raqami va ism (agar ko'rsatilgan bo'lsa), buyurtma ma'lumotlari (raqami, summasi, tarkibi) va reklama belgilarini beramiz. Bu ma'lumotlar faqat reklamani hisobga olish uchun ishlatiladi. Saytga qaysi manbadan kelinganini aniqlash uchun saqlash muddati 90 kun bo'lgan cookie fayli ishlatiladi."
    },

    { type: 'h2', text: '6. Telegramdagi ikki xil foydalanish' },
    {
      type: 'p',
      text: '6.1. Shaxsiy Telegram kanali. Siz «Telegram orqali kod olish» yoki «Telegramda buyurtma xabarlari» imkoniyatini tanlasangiz, mos maqsad uchun Telegramdagi shaxsiy chatdan foydalaniladi. Bot: @buildexorder_bot (https://t.me/buildexorder_bot). Telegram boshqa tashkilotning servisidir; uning maxfiylik siyosati: https://telegram.org/privacy.'
    },
    {
      type: 'p',
      text: "6.2. Ushbu kanalga oid bayonotda akkauntni bog'lash ma'lumotlari va xabar tarkibi ko'rsatiladi. Bog'lanishni uzsangiz, keyingi xabarlar ushbu kanal orqali yuborilmaydi. BUILDEXning saqlash tartibi Telegram yoki foydalanuvchi qurilmasidagi barcha nusxalarni boshqarish imkoniyati borligini anglatmaydi."
    },
    {
      type: 'p',
      text: "6.3. Xodimlar Telegram guruhi. Buyurtmalarni bajarishda xodimlar guruhi ishlatilsa, u mijozning shaxsiy bot kanalidan boshqa ishlov berish hisoblanadi. Ma'lumotlarni shu guruhga chiqarishga oid tartib: guruh ishlatiladi. Guruhga faqat buyurtma raqami, tarkibi, yetkazish tumani va vaqti hamda niqoblangan telefon raqami (+998 ** *** 12 34) chiqariladi. To'liq ism, telefon va manzil faqat buyurtma tizimida, buyurtmaga biriktirilgan operator va kuryerga ko'rsatiladi. Guruh a'zolari — faqat buyurtmani bajaruvchi vakolatli xodimlar. Guruhdagi xabarlar 30 kundan keyin o'chiriladi. Huquqiy asos — buyurtma shartnomasini bajarish."
    },
    {
      type: 'p',
      text: "6.4. Shaxsiy Telegram botiga bergan roziligingiz ism, to'liq telefon raqami yoki manzilni xodimlar guruhiga chiqarishga avtomatik rozilik bermaydi. Har bir foydalanish uchun tegishli asos va zarur axborot taqdim etilishi kerak."
    },
    {
      type: 'p',
      text: "6.5. Telegramning chet elda saqlash yoki ishlov berishiga taalluqli talablar alohida tekshiriladi. Ixtiyoriy kanalga rozilik ushbu talablarning hammasi bajarilganligi haqidagi da'vo o'rnini bosmaydi."
    },

    { type: 'h2', text: "7. Ma'lumotlarning joylashuvi" },
    {
      type: 'p',
      text: "7.1. BUILDEXning mijozlar bo'yicha asosiy ma'lumotlar bazasi O'zbekiston Respublikasi hududidagi serverlarda saqlanadi. Asosiy hosting tashkiloti: Airnet (Toshkent)."
    },
    {
      type: 'p',
      text: "7.2. Zaxira nusxa, monitoring, SMS, Telegram va boshqa tashqi xizmatlar asosiy serverdan boshqa joyda ma'lumot saqlashi yoki unga ishlov berishi mumkin. Ularning joylashuvi va huquqiy mexanizmi 5-bo'limdagi ro'yxatda aniq ko'rsatiladi: zaxira nusxalar va SMS — O'zbekiston hududida; Telegram — Telegram serverlarida (xorijda), faqat foydalanuvchining ixtiyoriy tanlovi bilan; monitoring — shaxsiy ma'lumotlarsiz texnik ko'rsatkichlar; AI yordamchi matnlari va rasmlari — Google LLC (AQSH va Google serverlari bor boshqa davlatlar), 5.8-bandga qarang. To'liq ro'yxat: https://buildex.uz/privacy/partners."
    },
    {
      type: 'p',
      text: "7.3. O'zbekiston hududida saqlanishi majburiy bo'lgan toifalar uchun tegishli talablar bajariladi. Boshqa ma'lumotga chet elda ishlov berish ham qonunda belgilangan shartlarga muvofiq tashkil etiladi. «Asosiy server O'zbekistonda» degan ma'lumot barcha tashqi servislar mahalliy ekanligini anglatmaydi."
    },
    {
      type: 'p',
      text: "7.4. Davlat reyestrida ro'yxatdan o'tkazish masalasi ishlov beriladigan ma'lumot toifalari va amaldagi talablar bo'yicha aniqlanadi. Tegishli baza uchun ro'yxatdan o'tish talab etilsa, uning rekvizitlari ko'rsatiladi. Ro'yxatdan o'tish holati yoki asoslangan tatbiq etilmaslik xulosasi: BUILDEX mijozlar ma'lumotlar bazasi Shaxsga doir ma'lumotlar bazalari davlat reyestrida ro'yxatdan o'tkaziladi; ro'yxat raqami va sanasi ro'yxatdan o'tgach shu bandda e'lon qilinadi."
    },

    { type: 'h2', text: '8. Saqlash muddatlari' },
    {
      type: 'p',
      text: "8.1. Ma'lumotlar belgilangan maqsad yoki mustaqil qonuniy majburiyat uchun zarur muddat davomida saqlanadi. Quyidagi muddatlar yakuniy siyosatga kiritiladi; tegishli muddat tugagach ma'lumot o'chiriladi yoki qayta shaxsga bog'lab bo'lmaydigan tarzda egasizlantiriladi."
    },
    {
      type: 'table',
      head: ["Ma'lumot", 'Saqlash tartibi va muddati'],
      rows: [
        [
          'Bir martalik kodni tekshirish siri',
          'Kod amal qiladigan qisqa davr; foydalanilgach yoki muddati tugagach bekor qilinadi. Aniq muddat: 2 daqiqa. Oddiy jurnalda ochiq kod saqlanmaydi.'
        ],
        [
          'SMS yoki Telegram yuborish jurnali',
          "Xabar identifikatori, kanal, vaqt va holat. OTP matnisiz. Muddat: 90 kun. Provayderdagi nusxalar muddati ham alohida ko'rsatiladi."
        ],
        [
          'Kirish va xavfsizlik hodisalari',
          "Zarur metama'lumotlar, cheklangan kirish. Muddat: 1 oy."
        ],
        [
          'Profil va saqlangan manzillar',
          "Akkaunt xizmatidan foydalanish uchun zarur davr; o'chirish so'rovi bajarilganda mustaqil saqlash asosi bo'lmagan qismi o'chiriladi."
        ],
        [
          'Kasb va uning o‘zgarishlar tarixi',
          'Akkauntdan foydalanish davri. Olib tashlangan kasb bosh sahifa va takliflarda ishlatilmaydi. Akkaunt o‘chirilganda tarixi bilan birga o‘chiriladi.'
        ],
        [
          'Rozilik va aksept dalillari',
          'Tegishli xizmat/shartnoma va dalilni saqlash uchun asoslangan davr. Akkaunt yopilgandan keyingi muddat: 3 yil.'
        ],
        [
          "Buyurtma to'lov va hisob hujjatlari",
          "Tegishli hujjat uchun qonun talab qiladigan muddat. Hujjat turi bo'yicha ro'yxat va muddat: birlamchi buxgalteriya, fiskal hujjatlar va hisob-fakturalar — kamida 5 yil (buxgalteriya va soliq qonunchiligi talabi bo'yicha)."
        ],
        [
          "Telegram bog'lanishi",
          "Tanlangan kanal faol bo'lgan davr; uzilgach foydalanish to'xtaydi. Bog'lanish yozuvini o'chirish muddati: uzilgandan keyin 30 kun."
        ],
        [
          'Reklama obunasi',
          "Rozilik faol bo'lgan davr. Bekor qilish dalili uchun minimal saqlash muddati: bekor qilingandan keyin 3 yil."
        ],
        [
          'Support yozuvlari va texnik nusxalar',
          "So'rov turi hamda zaruriyatga mos muddat: so'rov yopilgandan keyin 12 oy. Zaxira nusxadan chiqib ketish muddati: 35 kun."
        ]
      ]
    },
    {
      type: 'p',
      text: "8.2. Asosli nizo yoki qonuniy saqlash talabi bo'lsa, faqat tegishli ma'lumotlar kerakli davrga saqlanadi. Bunday asos boshqa ma'lumotlarni muddatsiz saqlashga ruxsat sifatida ishlatilmaydi."
    },
    {
      type: 'p',
      text: "8.3. Provayder yoki Telegram foydalanuvchisi saqlaydigan nusxaga BUILDEX bevosita egalik qilmasligi mumkin. Uchinchi tomon nusxalari bo'yicha amaliy imkoniyat va cheklovlar so'rovga javobda tushuntiriladi."
    },

    { type: 'h2', text: "9. Huquqlar va akkauntni o'chirish" },
    {
      type: 'p',
      text: "9.1. Siz ma'lumotlaringizga ishlov berilganligini, uning asosi, maqsadi, tarkibi, oluvchilari va saqlash muddatini bilish, noto'g'ri ma'lumotni tuzatish, tegishli hollarda ishlovni to'xtatish yoki ma'lumotni o'chirishni talab qilish huquqiga egasiz."
    },
    {
      type: 'p',
      text: "9.2. O'chirish so'rovi ilovada Profil → «Akkauntni o'chirish» orqali yoki ochiq veb-sahifa orqali yuboriladi: https://buildex.uz/account/delete. Muqobil kanal — 1.2-banddagi rasmiy aloqa vositalari. Guest checkout mijozlari ham o'z ma'lumotlariga oid so'rov yuborishi mumkin."
    },
    {
      type: 'p',
      text: "9.3. Begona shaxsning ma'lumotini o'chirishga yo'l qo'ymaslik uchun so'rovga vakolat tekshiriladi. Odatda telefon kodidan foydalaniladi; telefonga kirish yo'qolgan bo'lsa, holatga mos muqobil tekshiruv va yordam tartibi qo'llanadi."
    },
    {
      type: 'p',
      text: "9.4. So'rovni qabul qilish, bajarish va sizga javob berish tartibi: so'rov 1 ish kuni ichida ro'yxatga olinadi va 10 ish kuni ichida bajariladi; javob SMS, elektron pochta yoki so'rov kelgan kanal orqali yuboriladi. Qonun belgilagan majburiy muddatlar saqlanadi. Yakunlangach qaysi ma'lumot o'chirilgani, qaysisi qanday asos va muddat bilan qolganligi haqida axborot beriladi."
    },
    {
      type: 'p',
      text: "9.5. Akkauntdan foydalanish tugatiladi, faol sessiyalar bekor qilinadi, ixtiyoriy xabarlar to'xtatiladi va saqlash uchun asos qolmagan profil ma'lumotlari o'chiriladi. Faqat akkauntni vaqtincha bloklash ushbu so'rovning bajarilgani hisoblanmaydi."
    },
    {
      type: 'p',
      text: "9.6. Faol buyurtma yoki qaytarish mavjud bo'lsa, so'rov qabul qilinadi va shu jarayon uchun zarur ma'lumotning alohida ishlov berish asosi tushuntiriladi. Buxgalteriya yoki boshqa majburiy hujjatlar ichidagi ma'lumotning saqlanishi profilni cheklanmagan tarzda saqlashga ruxsat bermaydi."
    },
    {
      type: 'p',
      text: "9.7. Xizmat yetkazib beruvchilarga tegishli o'chirish yoki cheklash topshirig'i yuboriladi. Zaxira nusxalar amaldagi aylanish muddati bo'yicha tozalanadi; tiklash jarayonida avval o'chirilgan profil yoki reklama roziligi qayta faol holatga keltirilmaydi."
    },
    {
      type: 'p',
      text: "9.8. Shu raqam bilan keyinchalik yana ro'yxatdan o'tilsa, yangi akkaunt va tegishli yangi rozilik qaydlari yaratiladi. Eski profil, tarix yoki Telegram bog'lanishi avtomatik tiklanmaydi. Alohida qonuniy saqlanadigan buyurtma yozuvlari yangi akkauntga tekshiruvsiz ochilmaydi."
    },
    {
      type: 'p',
      text: "9.9. Huquqlaringiz buzilgan deb hisoblasangiz, shaxsga doir ma'lumotlar sohasidagi vakolatli organga yoki sudga murojaat qilishingiz mumkin. BUILDEXga avval murojaat qilish bunday huquqni cheklamaydi."
    },

    { type: 'h2', text: '10. Himoya va texnik vositalar' },
    {
      type: 'p',
      text: "10.1. BUILDEX ma'lumotga kirishni vazifaga qarab cheklaydi, uzatish va saqlash xavfsizligini ta'minlash uchun mos texnik hamda tashkiliy choralarni belgilaydi. Kirish OTPsi, sessiya tokenlari va boshqa maxfiy qiymatlar ochiq amaliy jurnallarga yoki xodimlar guruhlariga chiqarilmaydi."
    },
    {
      type: 'p',
      text: "10.2. Ma'lumotlar bazasi, zaxira nusxalari va tashqi servislar uchun alohida himoya va kirish qoidalari qo'llanadi. Xavfsizlik hodisasi yuz bersa, uning oqibatlari va zarur choralar amaldagi majburiyatlarga muvofiq ko'rib chiqiladi."
    },
    {
      type: 'p',
      text: "10.3. Sessiya va xavfsizlik uchun zarur cookie yoki mobil identifikatorlar Platformaning ishlashini ta'minlaydi. Qo'shimcha analitika/reklama vositalari va ularni boshqarish tartibi: Google Analytics 4, Firebase Analytics/Crashlytics, Meta Pixel. Analitika va reklama vositalari faqat cookie bannerida yoki ilovadagi Profil → «Maxfiylik» sozlamasida rozilik berilgandan keyin yoqiladi va istalgan vaqtda o'chirilishi mumkin."
    },

    { type: 'h2', text: '11. Siyosatning yangilanishi' },
    {
      type: 'p',
      text: "11.1. Siyosatning raqami va kuchga kirish sanasi ko'rsatiladi. Muhim o'zgarishlar foydalanuvchiga tushunarli tarzda bildiriladi; yangi maqsadga oid rozilik kerak bo'lsa, u shu maqsad boshlanishidan oldin olinadi."
    },
    {
      type: 'p',
      text: '11.2. Siyosatdagi yangi bayonot ilgari olinmagan rozilikni orqaga qarab yaratmaydi. Hujjatning qabul qilingan tahriri va rozilik dalili tegishli saqlash muddatiga muvofiq saqlanadi.'
    },
    {
      type: 'p',
      text: "11.3. Oferta va ushbu siyosat bir-birini to'ldiradi. Maxfiylik siyosati bilan tanishganlik barcha ixtiyoriy ishlov berish maqsadlariga rozilik yoki qonundagi majburiy huquqlardan voz kechish hisoblanmaydi."
    }
  ]
};

const ru: TrustPageContent = {
  title: 'Политика конфиденциальности — Buildex',
  description:
    'Какие данные собирает Buildex, зачем, кому передаёт и сколько хранит. Согласие и удаление аккаунта.',
  h1: 'Политика конфиденциальности',
  blocks: [
    {
      type: 'meta',
      text: 'Редакция: 0.3. Дата вступления в силу: 28 декабря 2026 года.'
    },
    {
      type: 'p',
      text: 'Настоящая Политика объясняет, для чего собираются ваши данные на сайте BUILDEX и в приложениях Buildex Go, как они используются, кому передаются и сколько хранятся. Цели обработки для входа в аккаунт, исполнения заказа, добровольного канала Telegram и рекламы рассматриваются отдельно.'
    },
    {
      type: 'h2',
      text: '1. Организация, ответственная за данные'
    },
    {
      type: 'p',
      text: '1.1. Собственник базы данных и оператор, организующий обработку, — ООО «ENERGOSNAB», ИНН 308542198, адрес: Республика Узбекистан, г. Ташкент, Чиланзарский район, ул. Арнасой, дом 10а.'
    },
    {
      type: 'p',
      text: '1.2. Телефон для обращений по вопросам данных: +998 77 240 09 09. Официальная электронная почта: buildexuz@gmail.com. Страница электронного запроса: https://buildex.uz/privacy-request. Контакт ответственного подразделения или лица по персональным данным: сотрудник, ответственный за защиту персональных данных, — buildexuz@gmail.com, +998 77 240 09 09.'
    },
    {
      type: 'p',
      text: '1.3. Политика распространяется на пользователей https://buildex.uz/ и приложений Buildex Go для Android/iOS, покупателей без регистрации (guest checkout), а также на физических лиц — представителей организаций, работающих по B2B.'
    },
    {
      type: 'h2',
      text: '2. Какие данные собираются'
    },
    {
      type: 'p',
      text: '2.1. Для входа: номер телефона, результат запроса и подтверждения кода, запись о согласии. Номер телефона используется как основной идентификатор аккаунта. Электронная почта и постоянный пароль не являются обязательными полями нового процесса входа по телефону.'
    },
    {
      type: 'p',
      text: '2.2. Для заказа: имя получателя, контактный номер, состав и количество заказа, адрес доставки, выбранный способ, статус оплаты, записи о передаче и возврате товара. Адрес собирается только когда он нужен для доставки или соответствующей услуги.'
    },
    {
      type: 'p',
      text: '2.3. Для B2B: наименование и реквизиты организации, имя представителя, рабочие контактные данные и, при необходимости, сведения о подтверждении полномочий. Для обычного розничного входа паспорт, ПИНФЛ, биометрические или генетические данные не требуются.'
    },
    {
      type: 'p',
      text: '2.4. Для безопасности и технической работы: идентификатор сессии, тип устройства или приложения, язык, событие входа и сетевые метаданные в необходимом объёме. Если технические идентификаторы позволяют связать их с человеком, они также рассматриваются как данные, требующие защиты.'
    },
    {
      type: 'p',
      text: '2.5. При добровольной привязке Telegram: идентификатор пользователя Telegram, идентификатор чата, статус привязки и данные, которыми поделился пользователь. Фото профиля и другие данные, не нужные для привязки аккаунта, не собираются в обязательном порядке.'
    },
    {
      type: 'p',
      text: '2.6. При обращении в поддержку: содержание запроса, контактные данные и материалы, присланные для решения проблемы. Если разговор записывается, об этом сообщается в начале разговора.'
    },
    {
      type: 'p',
      text: '2.7. Данные поступают напрямую от вас, из ваших действий на Платформе, а также от партнёров по оплате и доставке в пределах соответствующей цели. Какая организация обрабатывает платёжные данные, указывается в окне оплаты. OTP для входа не выполняет ту же функцию, что код подтверждения банковского или карточного платежа.'
    },
    {
      type: 'p',
      text: '2.8. Профессия или род занятий (по желанию): ваш ответ на вопрос «Кто вы?» или выбор в профиле, где и когда он сделан, а также история изменений. Если вы пропустите вопрос, это тоже отмечается, чтобы не задавать его снова и снова. Если включён PRO-аккаунт, профессия указывается как «Прораб».'
    },
    {
      type: 'h2',
      text: '3. Цели и правовые основания'
    },
    {
      type: 'p',
      text: '3.1. Номер телефона используется, чтобы отправить запрошенный вами код входа, открыть аккаунт или войти в существующий, защитить вход и отправлять служебные сообщения. Для части, основанной на согласии, согласие получается до запроса кода; обработка, необходимая для оказания запрошенной услуги или исполнения договора, выделяется с соответствующим правовым основанием.'
    },
    {
      type: 'p',
      text: '3.2. Данные заказа используются для оформления заказа, проверки остатков и цены, подтверждения оплаты, сборки, доставки, рассмотрения возврата и гарантийного обращения. Обработка для этих целей связана с заключением и исполнением договора и с требованиями закона.'
    },
    {
      type: 'p',
      text: '3.3. Расчётные, фискальные, налоговые и другие записи, которых требует закон, хранятся для исполнения соответствующей правовой обязанности. Основанием их хранения не является согласие на рекламу.'
    },
    {
      type: 'p',
      text: '3.4. Получение кодов или сообщений о заказах через Telegram включается отдельным выбором и соответствующим согласием. Цели получения кода и сообщений о заказах объясняются отдельно.'
    },
    {
      type: 'p',
      text: '3.5. Реклама, акции и персональные предложения отправляются только на основании отдельного согласия. Такое согласие не является обязательным условием для входа или заказа.'
    },
    {
      type: 'p',
      text: '3.6. Статистический анализ по возможности проводится на данных, не позволяющих установить личность. Идентификаторы, привязанные к аккаунту или поддающиеся повторной привязке, сами по себе не считаются полностью анонимными данными. Ненужные рекламные трекеры не добавляются под видом данных, необходимых для технического входа.'
    },
    {
      type: 'p',
      text: '3.7. Профессия используется, чтобы первыми показывать на главной странице нужные вам разделы, товары и баннеры, а также для статистики. При выборе «Прораб» включается PRO-аккаунт. Каталог, поиск и цены от профессии не зависят. Реклама и предложения с учётом профессии отправляются только при наличии отдельного согласия по п. 3.5. В сервисы аналитики (п. 10.3) профессия передаётся без имени и номера телефона. Указывать профессию для входа или заказа не обязательно, её можно в любое время изменить или удалить в профиле.'
    },
    {
      type: 'h2',
      text: '4. Предоставление и отзыв согласия'
    },
    {
      type: 'p',
      text: '4.1. При запросе согласия показываются цель, ссылка на документ и действие пользователя. Флажки заранее не отмечаются. Если в одном флажке интерфейса содержится несколько конкретных заявлений, их цели и документы показываются открыто.'
    },
    {
      type: 'p',
      text: '4.2. В качестве доказательства согласия фиксируются редакция документа, показанное пользователю заявление, время, канал и результат подтверждения. Успешный OTP доказывает доступ к телефонному каналу; он не даёт неограниченного согласия на все цели обработки персональных данных.'
    },
    {
      type: 'p',
      text: '4.3. Вы можете отозвать согласие в той форме, в которой оно было дано, или в письменной, в том числе электронной, форме. Для отвязки Telegram, отказа от рекламной подписки и удаления аккаунта используются соответствующая настройка или каналы связи из п. 1.2.'
    },
    {
      type: 'p',
      text: '4.4. Обработка, основанная на согласии, прекращается, а данные, для хранения которых не осталось оснований, удаляются. Если данные хранятся по самостоятельному законному основанию, вам объясняются их вид, цель и срок. Отказ от необходимой обработки телефона может привести к тому, что мы не сможем оказывать услугу входа по этому телефону.'
    },
    {
      type: 'p',
      text: '4.5. За несовершеннолетнего или лицо, для которого требуется участие законного представителя, согласие даёт представитель в форме, предусмотренной законом. Такая ситуация не считается автоматически решённой обычным OTP.'
    },
    {
      type: 'h2',
      text: '5. Кому могут передаваться данные'
    },
    {
      type: 'p',
      text: '5.1. Уполномоченные сотрудники BUILDEX получают данные только в объёме, необходимом для их обязанностей. Персональные данные, не нужные для сборки заказа, не открываются другим сотрудникам в общем порядке.'
    },
    {
      type: 'p',
      text: '5.2. SMS-провайдеру могут передаваться номер телефона и текст служебного сообщения. Провайдер: Eskiz.uz (https://eskiz.uz), его политика конфиденциальности опубликована на официальном сайте провайдера. Срок и место хранения сообщений у провайдера: срок, установленный договором с провайдером, не более 90 дней; данные хранятся на серверах на территории Республики Узбекистан.'
    },
    {
      type: 'p',
      text: '5.3. Платёжная организация получает данные, необходимые для оплаты заказа. Действующая организация и её политика: Atmos (https://atmos.uz/); её политика конфиденциальности опубликована на официальном сайте. Коды подтверждения банка/карты не попадают в журналы входа в аккаунт BUILDEX.'
    },
    {
      type: 'p',
      text: '5.4. Службы доставки получают контактные данные получателя и данные, необходимые для передачи. Действующие партнёры: собственная служба доставки BUILDEX и курьерские партнёры, привлечённые по договору; полный список: https://buildex.uz/privacy/partners. Функция обработки, категория данных и канал связи каждого партнёра указаны в официальном списке.'
    },
    {
      type: 'p',
      text: '5.5. С хостингом, технической поддержкой, ERP/1C и другими действующими поставщиками услуг устанавливаются условия доступа к данным и их защиты. Их официальный список и территория обработки: хостинг — дата-центр в Узбекистане (п. 7.1); ERP/1C — внутренние серверы BUILDEX (Узбекистан); полный список и территории обработки: https://buildex.uz/privacy/partners.'
    },
    {
      type: 'p',
      text: '5.6. Уполномоченным органам данные могут передаваться по законному требованию и в пределах их полномочий. Дополнительная обработка данных в коммерческих или рекламных целях без отдельного основания не проводится.'
    },
    {
      type: 'p',
      text: '5.7. Письменное уведомление о передаче третьему лицу, которого требует закон, направляется в соответствующем порядке и сроке. Ваше право запросить сведения о действующих получателях сохраняется.'
    },
    {
      type: 'p',
      text: '5.8. AI-помощник. Вопросы, которые вы пишете AI-помощнику на сайте, в приложении и в Telegram, передаются в сервис Gemini API компании Google LLC для подготовки ответа. Перед передачей номера телефонов, карт, email и документов автоматически скрываются; имя, адрес и данные заказа помощнику не передаются. Если вы отправляете фото в поиск или AI-помощнику, оно передаётся в Gemini API для распознавания товара: перед отправкой из фото удаляются служебные данные (геолокация, сведения об устройстве), а изображение уменьшается. Само фото на серверах BUILDEX не хранится; результат запроса (определённый тип товара и бренд) хранится 180 дней. Google не использует эти данные для улучшения своих продуктов, хранит их ограниченный срок для выявления злоупотреблений и может обрабатывать на своих серверах за рубежом. Текст переписки хранится на серверах BUILDEX в скрытом виде. Пожалуйста, не пишите помощнику личные данные и не снимайте людей, документы и личные вещи.'
    },
    {
      type: 'p',
      text: '5.9. Для оценки эффективности рекламы мы передаём нашему маркетинговому партнёру номер телефона и имя (если указаны), данные о заказе (номер, сумма, состав) и рекламные метки перехода. Эти данные используются только для учёта рекламы. Для определения источника перехода на сайте используется файл cookie сроком хранения 90 дней.'
    },
    {
      type: 'h2',
      text: '6. Два вида использования Telegram'
    },
    {
      type: 'p',
      text: '6.1. Личный канал Telegram. Если вы выбираете «Получать код через Telegram» или «Сообщения о заказах в Telegram», для соответствующей цели используется личный чат в Telegram. Бот: @buildexorder_bot (https://t.me/buildexorder_bot). Telegram — сервис другой организации; его политика конфиденциальности: https://telegram.org/privacy.'
    },
    {
      type: 'p',
      text: '6.2. В заявлении об этом канале показываются данные привязки аккаунта и содержание сообщений. Если вы отвяжете канал, дальнейшие сообщения через него не отправляются. Порядок хранения BUILDEX не означает, что у BUILDEX есть возможность управлять всеми копиями в Telegram или на устройстве пользователя.'
    },
    {
      type: 'p',
      text: '6.3. Группа сотрудников в Telegram. Если при исполнении заказов используется группа сотрудников, это считается обработкой, отдельной от личного канала клиента с ботом. Порядок вывода данных в группу: группа используется. В группу выводятся только номер заказа, его состав, район и время доставки, а также маскированный номер телефона (+998 ** *** 12 34). Полное имя, телефон и адрес показываются только в системе заказов — оператору и курьеру, закреплённым за заказом. Участники группы — только уполномоченные сотрудники, исполняющие заказы. Сообщения в группе удаляются через 30 дней. Правовое основание — исполнение договора по заказу.'
    },
    {
      type: 'p',
      text: '6.4. Согласие, данное личному боту Telegram, не является автоматическим согласием на вывод имени, полного номера телефона или адреса в группу сотрудников. Для каждого использования должно быть соответствующее основание и предоставлена необходимая информация.'
    },
    {
      type: 'p',
      text: '6.5. Требования, касающиеся хранения или обработки данных Telegram за рубежом, проверяются отдельно. Согласие на добровольный канал не заменяет утверждения о том, что все эти требования выполнены.'
    },
    {
      type: 'h2',
      text: '7. Местонахождение данных'
    },
    {
      type: 'p',
      text: '7.1. Основная база данных BUILDEX по клиентам хранится на серверах на территории Республики Узбекистан. Основная хостинговая организация: Airnet (Ташкент).'
    },
    {
      type: 'p',
      text: '7.2. Резервные копии, мониторинг, SMS, Telegram и другие внешние сервисы могут хранить или обрабатывать данные вне основного сервера. Их местонахождение и правовой механизм указаны в списке раздела 5: резервные копии и SMS — на территории Узбекистана; Telegram — на серверах Telegram (за рубежом), только по добровольному выбору пользователя; мониторинг — технические показатели без персональных данных; тексты и фото AI-помощника — Google LLC (США и другие страны, где у Google есть серверы), см. п. 5.8. Полный список: https://buildex.uz/privacy/partners.'
    },
    {
      type: 'p',
      text: '7.3. Для категорий, которые обязательно должны храниться на территории Узбекистана, соответствующие требования выполняются. Обработка других данных за рубежом также организуется на условиях, установленных законом. Утверждение «основной сервер в Узбекистане» не означает, что все внешние сервисы локальные.'
    },
    {
      type: 'p',
      text: '7.4. Вопрос регистрации в государственном реестре определяется по категориям обрабатываемых данных и действующим требованиям. Если для соответствующей базы требуется регистрация, указываются её реквизиты. Статус регистрации или обоснованное заключение о неприменимости: база данных клиентов BUILDEX регистрируется в Государственном реестре баз персональных данных; номер и дата регистрации будут опубликованы в этом пункте после регистрации.'
    },
    {
      type: 'h2',
      text: '8. Сроки хранения'
    },
    {
      type: 'p',
      text: '8.1. Данные хранятся в течение срока, необходимого для установленной цели или самостоятельной правовой обязанности. Ниже приведены сроки, включённые в итоговую политику; по истечении соответствующего срока данные удаляются или обезличиваются так, что их нельзя повторно связать с человеком.'
    },
    {
      type: 'table',
      head: ['Данные', 'Порядок и срок хранения'],
      rows: [
        [
          'Секрет проверки одноразового кода',
          'Короткий период действия кода; аннулируется после использования или истечения срока. Точный срок: 2 минуты. Код в открытом виде в обычном журнале не хранится.'
        ],
        [
          'Журнал отправки SMS или Telegram',
          'Идентификатор сообщения, канал, время и статус. Без текста OTP. Срок: 90 дней. Сроки хранения копий у провайдера указываются отдельно.'
        ],
        [
          'События входа и безопасности',
          'Необходимые метаданные, ограниченный доступ. Срок: 1 месяц.'
        ],
        [
          'Профиль и сохранённые адреса',
          'Период, необходимый для пользования аккаунтом; при исполнении запроса на удаление удаляется часть, для хранения которой нет самостоятельного основания.'
        ],
        [
          'Профессия и история её изменений',
          'Период пользования аккаунтом. Удалённая профессия не используется на главной странице и в предложениях. При удалении аккаунта удаляется вместе с историей.'
        ],
        [
          'Доказательства согласия и акцепта',
          'Обоснованный период для соответствующей услуги/договора и хранения доказательства. Срок после закрытия аккаунта: 3 года.'
        ],
        [
          'Платёжные и учётные документы по заказу',
          'Срок, требуемый законом для соответствующего документа. По видам документов: первичные бухгалтерские, фискальные документы и счета-фактуры — не менее 5 лет (по требованию бухгалтерского и налогового законодательства).'
        ],
        [
          'Привязка Telegram',
          'Период, пока выбранный канал активен; после отвязки использование прекращается. Срок удаления записи о привязке: 30 дней после отвязки.'
        ],
        [
          'Рекламная подписка',
          'Период, пока согласие активно. Минимальный срок хранения доказательства отказа: 3 года после отказа.'
        ],
        [
          'Записи поддержки и технические копии',
          'Срок, соответствующий виду запроса и необходимости: 12 месяцев после закрытия запроса. Срок выхода из резервной копии: 35 дней.'
        ]
      ]
    },
    {
      type: 'p',
      text: '8.2. При обоснованном споре или законном требовании о хранении сохраняются только соответствующие данные на необходимый период. Такое основание не используется как разрешение хранить другие данные бессрочно.'
    },
    {
      type: 'p',
      text: '8.3. BUILDEX может не владеть напрямую копиями, которые хранит провайдер или пользователь Telegram. Практические возможности и ограничения по копиям третьих сторон разъясняются в ответе на запрос.'
    },
    {
      type: 'h2',
      text: '9. Права и удаление аккаунта'
    },
    {
      type: 'p',
      text: '9.1. Вы вправе знать о факте обработки ваших данных, её основании, цели, составе данных, получателях и сроке хранения, требовать исправления неверных данных, а в соответствующих случаях — прекращения обработки или удаления данных.'
    },
    {
      type: 'p',
      text: '9.2. Запрос на удаление отправляется в приложении через Профиль → «Удалить аккаунт» или через открытую веб-страницу: https://buildex.uz/account/delete. Альтернативный канал — официальные средства связи из п. 1.2. Покупатели без регистрации (guest checkout) также могут отправить запрос о своих данных.'
    },
    {
      type: 'p',
      text: '9.3. Чтобы не допустить удаления данных другого человека, полномочия по запросу проверяются. Обычно используется код на телефон; если доступа к телефону нет, применяется альтернативная проверка и порядок помощи, соответствующие ситуации.'
    },
    {
      type: 'p',
      text: '9.4. Порядок приёма, исполнения запроса и ответа вам: запрос регистрируется в течение 1 рабочего дня и исполняется в течение 10 рабочих дней; ответ направляется по SMS, электронной почте или по каналу, через который поступил запрос. Обязательные сроки, установленные законом, сохраняются. После завершения сообщается, какие данные удалены, а какие оставлены, на каком основании и на какой срок.'
    },
    {
      type: 'p',
      text: '9.5. Пользование аккаунтом прекращается, активные сессии аннулируются, добровольные сообщения останавливаются, а данные профиля, для хранения которых не осталось оснований, удаляются. Одна лишь временная блокировка аккаунта не считается исполнением такого запроса.'
    },
    {
      type: 'p',
      text: '9.6. Если есть активный заказ или возврат, запрос принимается, и вам объясняется отдельное основание обработки данных, необходимых для этого процесса. Хранение данных внутри бухгалтерских или других обязательных документов не даёт права хранить профиль без ограничений.'
    },
    {
      type: 'p',
      text: '9.7. Поставщикам услуг направляется соответствующее поручение об удалении или ограничении. Резервные копии очищаются по действующему сроку ротации; при восстановлении ранее удалённый профиль или согласие на рекламу повторно не активируются.'
    },
    {
      type: 'p',
      text: '9.8. Если позднее вы снова зарегистрируетесь с тем же номером, создаются новый аккаунт и новые записи о согласии. Прежний профиль, история или привязка Telegram автоматически не восстанавливаются. Записи заказов, хранящиеся отдельно по закону, не открываются в новом аккаунте без проверки.'
    },
    {
      type: 'p',
      text: '9.9. Если вы считаете, что ваши права нарушены, вы можете обратиться в уполномоченный орган в сфере персональных данных или в суд. Предварительное обращение в BUILDEX этого права не ограничивает.'
    },
    {
      type: 'h2',
      text: '10. Защита и технические средства'
    },
    {
      type: 'p',
      text: '10.1. BUILDEX ограничивает доступ к данным в зависимости от обязанностей и определяет надлежащие технические и организационные меры для безопасной передачи и хранения. OTP для входа, токены сессий и другие секретные значения не выводятся в открытые прикладные журналы или группы сотрудников.'
    },
    {
      type: 'p',
      text: '10.2. Для базы данных, резервных копий и внешних сервисов применяются отдельные правила защиты и доступа. При инциденте безопасности его последствия и необходимые меры рассматриваются в соответствии с действующими обязанностями.'
    },
    {
      type: 'p',
      text: '10.3. Cookie или мобильные идентификаторы, необходимые для сессии и безопасности, обеспечивают работу Платформы. Дополнительные средства аналитики/рекламы и порядок управления ими: Google Analytics 4, Firebase Analytics/Crashlytics, Meta Pixel. Средства аналитики и рекламы включаются только после согласия в cookie-баннере или в настройке приложения Профиль → «Конфиденциальность» и могут быть отключены в любое время.'
    },
    {
      type: 'h2',
      text: '11. Обновление Политики'
    },
    {
      type: 'p',
      text: '11.1. Указываются номер и дата вступления в силу Политики. О существенных изменениях пользователю сообщается понятным образом; если требуется согласие на новую цель, оно получается до начала обработки для этой цели.'
    },
    {
      type: 'p',
      text: '11.2. Новое положение Политики не создаёт задним числом согласие, которое ранее не было получено. Принятая редакция документа и доказательство согласия хранятся в соответствии с установленным сроком хранения.'
    },
    {
      type: 'p',
      text: '11.3. Оферта и настоящая Политика дополняют друг друга. Ознакомление с Политикой конфиденциальности не считается согласием на все добровольные цели обработки или отказом от обязательных прав, предусмотренных законом.'
    }
  ]
};

export const privacyPage: TrustPageSet = { uz, ru };
