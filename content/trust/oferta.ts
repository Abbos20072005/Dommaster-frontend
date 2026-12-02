import type { TrustPageContent, TrustPageSet } from './types';

/**
 * /oferta: the public offer, edition 0.1 (v0.3 of the document, 15.10.2026). Both texts are
 * copied as they are; the Russian one is the translation of BLD-606.
 */
const uz: TrustPageContent = {
  title: 'Ommaviy oferta — Buildex',
  description:
    "Buildex sayti va ilovasida akkauntdan foydalanish va tovar sotib olish shartlari: buyurtma, to'lov, yetkazib berish, qaytarish.",
  h1: 'Ommaviy oferta',
  blocks: [
    { type: 'meta', text: 'Tahrir raqami: 0.1. Kuchga kirish sanasi: 2026-yil 1-noyabr.' },
    {
      type: 'p',
      text: "Ushbu hujjat BUILDEX sayti va Buildex Go mobil ilovalarida akkauntdan foydalanish hamda BUILDEX'dan tovar sotib olish shartlarini belgilaydi. Kirish uchun bildirilgan rozilik akkauntdan foydalanishga taalluqli. Muayyan tovar bo'yicha oldi-sotdi majburiyati esa buyurtmani tasdiqlash orqali yuzaga keladi."
    },

    { type: 'h2', text: "1. Tomonlar va qo'llanilish doirasi" },
    {
      type: 'p',
      text: "1.1. Platforma egasi va tovar sotuvchisi — «ENERGOSNAB» MChJ, STIR 308542198, manzili: O'zbekiston Respublikasi, Toshkent shahri, Chilonzor tumani, Arnasoy ko'chasi, 10a-uy. Keyingi o'rinlarda — BUILDEX yoki Sotuvchi."
    },
    {
      type: 'p',
      text: '1.2. Platforma — https://buildex.uz/ sayti va Buildex Go Android/iOS mobil ilovalari. Foydalanuvchi — Platformadan foydalanadigan jismoniy shaxs yoki yuridik shaxsning vakili. Xaridor — buyurtma beradigan jismoniy yoki yuridik shaxs.'
    },
    {
      type: 'p',
      text: "1.3. Tovarlar ushbu ofertada Sotuvchi sifatida ko'rsatilgan BUILDEX tomonidan sotiladi. Boshqa shaxs sotuvchi bo'lgan xizmat joriy etilsa, uning nomi va tegishli shartlar buyurtmadan oldin alohida ko'rsatiladi."
    },
    {
      type: 'p',
      text: "1.4. Shaxsiy ehtiyojlari uchun tovar xarid qiladigan iste'molchilarning qonun bilan kafolatlangan huquqlari saqlanadi. Tadbirkorlik maqsadidagi B2B/PRO xaridlarga tegishli shartnoma va qonunchilik qo'llanadi."
    },
    {
      type: 'p',
      text: "1.5. Akkaunt ochish orqali pullik obuna, kredit yoki kelajakdagi xaridni amalga oshirish majburiyati yuzaga kelmaydi. Tovar va pullik xizmatlarning narxi ular tanlanganida alohida ko'rsatiladi."
    },

    { type: 'h2', text: '2. Oferta bilan tanishish va uni qabul qilish' },
    {
      type: 'p',
      text: "2.1. Foydalanuvchi oferta va Maxfiylik siyosatini telefon raqamini yuborish hamda buyurtma berishdan oldin ochib o'qishi mumkin. Matnlar ro'yxatdan o'tmagan tashrif buyuruvchi uchun ham ochiq bo'ladi."
    },
    {
      type: 'p',
      text: "2.2. Akkauntdan foydalanish shartlari foydalanuvchi tegishli rozilik katakchasini belgilab, telefon raqamiga yuborilgan bir martalik kodni muvaffaqiyatli tasdiqlaganida qabul qilinadi. Telefon raqamiga ishlov berish va kod yuborishga oid rozilik kodni so'rashdan oldin olinadi."
    },
    {
      type: 'p',
      text: "2.3. Rozilik katakchasi oldindan belgilanmaydi. Oferta matnini ochish, telefon raqamini faqat maydonga yozish yoki katalogni ko'rishning o'zi aksept deb hisoblanmaydi."
    },
    {
      type: 'p',
      text: "2.4. Muayyan buyurtmaga oid aksept Xaridor tovar, miqdor, yakuniy summa, to'lov va yetkazib berish shartlarini ko'rib, tegishli katakchani belgilab «Buyurtmani tasdiqlash» tugmasini bosganida hamda ushbu elektron xabar Sotuvchi tizimiga kelib tushganida amalga oshiriladi. Oldi-sotdi shartnomasi shu paytda tuziladi."
    },
    {
      type: 'p',
      text: "2.5. Xaridor tasdiqlashdan oldin buyurtma ma'lumotlarini o'zgartirishi yoki rasmiylashtirishni to'xtatishi mumkin. Aksept xabari Sotuvchiga kelib tushishidan oldin yoki u bilan bir vaqtda qaytarib olish xabari kelib tushsa, aksept qaytarib olingan hisoblanadi. Shartnoma tuzilgach bekor qilish ushbu ofertaning 8-bo'limiga muvofiq amalga oshiriladi."
    },
    {
      type: 'p',
      text: "2.6. Sotuvchi qabul qilingan hujjat tahriri, rozilik vaqti, kanal va tasdiqlash natijasini qayd etadi. Buyurtma shartlari va uni tasdiqlash haqidagi ma'lumot Xaridorga elektron ko'rinishda taqdim etiladi. Oddiy kirish OTPsi o'z-o'zidan elektron raqamli imzo, yuridik shaxs vakolati yoki barcha kelajakdagi xaridlarga rozilik sifatida talqin qilinmaydi."
    },

    { type: 'h2', text: '3. Telefon raqami va bir martalik kod' },
    {
      type: 'p',
      text: "3.1. Telefon raqami akkauntning asosiy kirish identifikatoridir. Elektron pochta va doimiy parol yangi kirish oqimida talab qilinmaydi. Qo'shimcha aloqa ma'lumotlari zarur bo'lganda alohida so'raladi."
    },
    {
      type: 'p',
      text: "3.2. Foydalanuvchi o'zi foydalanishga vakolatli bo'lgan va nazorat qiladigan telefon raqamini kiritadi. Bir martalik kod — shu raqam yoki oldindan xavfsiz bog'langan tasdiqlash kanaliga kirish imkoniyatini tekshirish vositasidir."
    },
    {
      type: 'p',
      text: "3.3. Akkaunt mavjud bo'lmasa, kod muvaffaqiyatli tasdiqlangach yangi akkaunt yaratiladi. Mavjud bo'lsa, foydalanuvchi o'sha akkauntga kiradi. Telefon raqamining bir xil yozilishi uning turli shakllarda takroran akkaunt ochishiga olib kelmasligi kerak."
    },
    {
      type: 'p',
      text: "3.4. Kodning amal qilish vaqti va qayta yuborish imkoniyati tasdiqlash ekranida ko'rsatiladi. Ishlatilgan yoki muddati tugagan kod bilan kirib bo'lmaydi. Noto'g'ri urinishlar yoki suiiste'mol holatida kod so'rash vaqtincha cheklanishi mumkin."
    },
    {
      type: 'p',
      text: "3.5. Foydalanuvchi kirish kodini boshqa shaxslarga, jumladan o'zini BUILDEX xodimi deb tanishtirgan shaxsga bermasligi kerak. BUILDEX xodimlari akkauntga kirish OTPsini so'ramaydi. Tovarni topshirish uchun alohida kod ishlatilsa, xabarda uning vazifasi aniq ko'rsatiladi."
    },
    {
      type: 'p',
      text: "3.6. Telefon yoki SIM-karta yo'qolsa, raqam boshqa shaxsga o'tsa yoki ruxsatsiz kirish gumoni bo'lsa, foydalanuvchi qo'llab-quvvatlash xizmatiga murojaat qiladi. BUILDEX akkauntga kirishni tiklash yoki raqamni almashtirishdan oldin vaziyatga mos tekshiruv o'tkazadi. Begona raqamni yozishning o'zi oldingi buyurtmalarni ko'rish huquqini bermaydi."
    },
    {
      type: 'p',
      text: "3.7. Foydalanuvchi o'z qurilmasi va kod maxfiyligini asraydi. Bu talab BUILDEX'ning axborot xavfsizligi bo'yicha majburiyatlarini bekor qilmaydi va har qanday ruxsatsiz amal uchun javobgarlikni avtomatik ravishda foydalanuvchiga yuklamaydi."
    },

    { type: 'h2', text: '4. Telegram va xizmat xabarlari' },
    {
      type: 'p',
      text: "4.1. SMS asosiy tasdiqlash kanalidir. Telegram orqali zaxira kod olish yoki buyurtma xabarlariga obuna bo'lish ixtiyoriy. Ushbu kanal foydalanuvchiga tegishli rozilik va xavfsiz bog'lash jarayonidan keyin taklif etiladi."
    },
    {
      type: 'p',
      text: "4.2. Telegram tanlanganda foydalanuvchiga bot nomi, uzatiladigan ma'lumotlar, foydalanish maqsadi va uchinchi tomon servisi haqidagi axborot ko'rsatiladi. Ushbu kanalga rozilik umumiy login yoki xarid katakchasiga yashirin qo'shilmaydi."
    },
    {
      type: 'p',
      text: "4.3. Telegram akkauntini bog'lash buyurtma ma'lumotlarini xodimlarning Telegram guruhlariga yuborishga yoki reklamaga avtomatik rozilik hisoblanmaydi. Xodimlar foydalanadigan tashqi servislar orqali ma'lumot berish tartibi Maxfiylik siyosatida alohida yoritiladi."
    },
    {
      type: 'p',
      text: "4.4. Telegram bog'lanishini uzish akkauntni o'chirmaydi. Foydalanuvchi mavjud boshqa kirish kanalidan foydalanishi mumkin. Telegramning o'z xizmatlari uning alohida foydalanish va maxfiylik shartlariga bo'ysunadi."
    },
    {
      type: 'p',
      text: "4.5. Kirish kodi, buyurtma holati, to'lov, yetkazib berish va xavfsizlik xabarlari xizmat xabarlaridir. Reklama va aksiyalar haqidagi xabarlar alohida ixtiyoriy rozilik asosida yuboriladi; ulardan voz kechish xarid qilish imkoniyatini cheklamaydi."
    },

    { type: 'h2', text: "5. Ro'yxatdan o'tishsiz xarid va B2B" },
    {
      type: 'p',
      text: "5.1. Ro'yxatdan o'tish uchun alohida ekran talab qilinmaydigan xaridda ham buyurtma uchun zarur telefon, oluvchi va yetkazib berish ma'lumotlari so'raladi. Tasdiqlashdan oldin foydalanuvchiga buyurtma raqamga bog'langan texnik hisob yozuvida saqlanishi bildiriladi."
    },
    {
      type: 'p',
      text: "5.2. Telefon tasdiqlanmagan bo'lsa, bunday hisob yozuvi boshqa akkauntning buyurtma tarixi yoki shaxsiy ma'lumotlariga kirish huquqini bermaydi. Oldingi buyurtmalarga kirish va akkauntni boshqarish uchun telefon yoki muqobil xavfsiz kanal orqali tasdiqlash talab qilinadi."
    },
    {
      type: 'p',
      text: "5.3. Guest checkout'dagi rozilik reklama obunasi yoki Telegram bog'lanishini avtomatik yoqmaydi."
    },
    {
      type: 'p',
      text: "5.4. Yuridik shaxs vakili o'z vakolati doirasida harakat qiladi va tashkilot rekvizitlarini buyurtmani rasmiylashtirishda taqdim etadi. Telefon OTPsi tashkilot nomidan shartnoma tuzish vakolatini o'z-o'zidan tasdiqlamaydi."
    },
    {
      type: 'p',
      text: "5.5. PRO maqomi, individual narx, kechiktirilgan to'lov yoki maxsus yetkazib berish faqat alohida tasdiqlangan shartlar asosida beriladi. PRO belgisi o'z-o'zidan kredit limiti yaratmaydi. Alohida B2B shartnomasi bo'lsa, tegishli tijorat shartlari o'sha shartnomada belgilanadi."
    },

    { type: 'h2', text: "6. Tovar narxi va to'lov" },
    {
      type: 'p',
      text: "6.1. Tovar nomi, muhim xususiyatlari, o'lchov birligi, miqdori va narxi tovar sahifasi hamda buyurtma xulosasida ko'rsatiladi. Metr, dona, qop, kilogramm yoki boshqa birlikdagi narx Xaridorga tushunarli ko'rinishda beriladi."
    },
    {
      type: 'p',
      text: "6.2. Tasdiqlashdan oldin tovar summasi, chegirma, yetkazib berish, ko'tarish yoki boshqa tanlangan xizmatlar qiymati va jami to'lov UZSda ko'rsatiladi. Soliqlar hamda qo'shimcha to'lovlarning summaga kiritilgan yoki alohida hisoblanganligi tushuntiriladi."
    },
    {
      type: 'p',
      text: "6.3. Faqat shu buyurtma uchun mavjud to'lov usullari taklif etiladi. To'lov muddati va oldindan to'lash talabi buyurtma tasdiqlanishidan oldin ko'rsatiladi. Muddatli to'lov yoki moliyalashtirish taklif etilsa, u alohida shartlar asosida rasmiylashtiriladi."
    },
    {
      type: 'p',
      text: "6.4. Tasdiqlangan buyurtma narxi Xaridorning roziligisiz oshirilmaydi. Tovar mavjudligi yoki narxida xato aniqlansa, Sotuvchi muammoni tushuntiradi va qonuniy yechimni kelishadi. Boshqa tovar bilan almashtirish yoki qo'shimcha haq undirish uchun Xaridorning alohida roziligi olinadi."
    },
    {
      type: 'p',
      text: "6.5. Yetkazib berish imkonsiz bo'lsa yoki buyurtma qonuniy asosda bekor qilinsa, bajarilmagan qism uchun olingan pul qaytariladi. To'lovning muvaffaqiyatli holati to'lov tizimidan kelgan tasdiq bilan aniqlanadi; takroriy yechish aniqlansa, Sotuvchi uni tekshirish va bartaraf etish uchun murojaatni qabul qiladi."
    },
    {
      type: 'p',
      text: "6.6. Xaridorga tegishli chek va boshqa zarur savdo hujjatlari qonunchilikka muvofiq taqdim etiladi. To'lov rekvizitlari faqat rasmiy buyurtma yoki rasmiy aloqa kanali orqali beriladi."
    },

    { type: 'h2', text: '7. Yetkazib berish va qabul qilish' },
    {
      type: 'p',
      text: "7.1. Yetkazib berish hududi, narxi, kutilayotgan muddati yoki vaqt oralig'i va mavjud olib ketish nuqtasi buyurtmadan oldin ko'rsatiladi. Xaridor shu buyurtma uchun taklif etilgan usulni tanlaydi."
    },
    {
      type: 'p',
      text: "7.2. Og'ir yoki yirik yuklar uchun qavatga ko'tarish, tushirish, kirish sharoiti va tegishli qo'shimcha haq bo'lsa, oldindan kelishiladi. Oddiy yetkazib berish narxi ushbu xizmatlarning barchasini qamrab oladi deb avtomatik hisoblanmaydi."
    },
    {
      type: 'p',
      text: '7.3. Yetkazish muddati buzilishi xavfi aniqlansa, Sotuvchi Xaridorni xabardor qiladi va muqobil muddat yoki qonuniy bekor qilish tartibini taklif etadi. Bu xabar Xaridorning qonuniy talablarini bekor qilmaydi.'
    },
    {
      type: 'p',
      text: "7.4. Xaridor tovarni olayotganda imkon qadar miqdor, ko'rinadigan holat va butlikni tekshiradi; aniqlangan tafovutni qo'llab-quvvatlash xizmatiga bildiradi. Tovarni qabul qilganlik yashirin nuqson yoki kafolat bo'yicha huquqlardan voz kechish hisoblanmaydi."
    },
    {
      type: 'p',
      text: "7.5. Tovar topshirilganligi tegishli hujjat yoki elektron tasdiq bilan qayd etiladi. Tovar Xaridorga yoki u ko'rsatgan oluvchiga amalda topshirilguncha Sotuvchi o'z zimmasidagi yetkazib berish majburiyatlari uchun javob beradi."
    },

    { type: 'h2', text: '8. Bekor qilish, qaytarish va kafolat' },
    {
      type: 'p',
      text: "8.1. Buyurtmani o'zgartirish yoki bekor qilish uchun Xaridor buyurtma raqami bilan qo'llab-quvvatlash xizmatiga yoki mavjud shaxsiy kabinet funksiyasiga murojaat qiladi. So'rov buyurtmaning bajarilgan bosqichi va qonuniy huquqlar hisobga olingan holda ko'rib chiqiladi."
    },
    {
      type: 'p',
      text: "8.2. Iste'molchi maqbul sifatli nooziq-ovqat tovarini qonunda nazarda tutilgan shartlar bilan xarid qilgan kundan boshlab o'n kun ichida ayni shunday tovarga almashtirishni, bunday tovar sotuvda bo'lmasa pulini qaytarishni talab qilishi mumkin. Hukumat belgilagan almashtirilmaydigan tovarlar ro'yxati hisobga olinadi."
    },
    {
      type: 'p',
      text: "8.3. Nuqsonli, noto'g'ri yoki to'liq bo'lmagan tovar bo'yicha almashtirish, nuqsonni bartaraf etish, narxni kamaytirish yoki shartnomani bekor qilish talablari tegishli qonunchilik bo'yicha ko'rib chiqiladi. Maqbul sifatli tovar uchun istisno nuqsonli tovar bo'yicha qonuniy talablarni avtomatik bekor qilmaydi."
    },
    {
      type: 'p',
      text: "8.4. Kafolat muddati va undan foydalanish tartibi tovar hujjatida yoki tegishli sahifada ko'rsatiladi. Faqat chek yo'qolganligi sababli, xaridni tasdiqlovchi boshqa asoslar mavjud bo'lsa, qonuniy talab avtomatik rad etilmaydi."
    },
    {
      type: 'p',
      text: "8.5. Pul odatda to'langan usul bilan qaytariladi; boshqa usul qonun doirasida kelishiladi. Qaytarish bilan bog'liq pul o'tkazish xarajatlari Sotuvchi zimmasida bo'ladi. Tovarni ortga tashish xarajatlari qaytarish sababi va qonunchilikka muvofiq belgilanadi."
    },
    {
      type: 'p',
      text: "8.6. Qaytarish bo'yicha murojaat kanali: ushbu ofertaning 12-bo'limi. Qaytarish manzili: Toshkent shahri, Chilonzor tumani, Arnasoy ko'chasi, 10a-uy yoki buyurtmada ko'rsatilgan BUILDEX olib ketish nuqtasi; yirik tovarlar uchun Sotuvchi tomonidan olib ketish kelishiladi. Murojaatni ko'rib chiqish va pulni qaytarish operatsion muddati: murojaat 3 ish kuni ichida ko'rib chiqiladi, qaytarish to'g'risida qaror qabul qilingach pul 10 kalendar kuni ichida qaytariladi (bank yoki to'lov tizimi orqali o'tish vaqti bundan mustasno); qonundagi majburiy muddatlar ustun. Xaridorga qabul qilingan qaror, summa va qaytarish holati bildiriladi."
    },
    {
      type: 'p',
      text: "8.7. Qo'shimcha uzaytirilgan qaytarish dasturi bo'lsa, uning tovarlari, muddati va shartlari alohida e'lon qilinadi. Bunday dastur qonuniy minimumdan kam huquq bermasligi kerak."
    },

    { type: 'h2', text: "9. Ma'lumotlarga ishlov berish va akkauntni o'chirish" },
    {
      type: 'p',
      text: "9.1. Shaxsga doir ma'lumotlarning tarkibi, ishlov berish maqsadlari, huquqiy asoslari, oluvchilar, saqlash muddatlari va foydalanuvchi huquqlari alohida Maxfiylik siyosatida ko'rsatiladi. Keraksiz yoki alohida maqsadga taalluqli ma'lumotlar umumiy aksept asosida cheklanmagan tarzda yig'ilmaydi."
    },
    {
      type: 'p',
      text: "9.2. Foydalanuvchi rozilikka asoslangan ishlov berish uchun roziligini qaytarib olishi va akkauntni o'chirishni so'rashi mumkin. Ilovada profil orqali, veb-sahifa yoki qo'llab-quvvatlash xizmati orqali so'rov berish imkoniyati ta'minlanadi. Akkauntni o'chirish sahifasi: https://buildex.uz/account/delete."
    },
    {
      type: 'p',
      text: "9.3. O'chirishdan oldin so'rov bergan shaxsning akkauntga vakolati tekshiriladi. Faol buyurtma bo'lsa, uning bajarilishi, bekor qilinishi yoki qaytarilishi masalasi alohida tushuntiriladi. Faol buyurtmaning mavjudligi so'rovni qabul qilmaslik uchun avtomatik asos emas."
    },
    {
      type: 'p',
      text: "9.4. Akkauntga bog'langan saqlash uchun asos qolmagan ma'lumotlar o'chiriladi. Buyurtma, to'lov yoki hisob hujjatlarini saqlash uchun mustaqil qonuniy asos mavjud bo'lsa, faqat zarur ma'lumotlar tegishli muddat davomida cheklangan tartibda saqlanadi. Bunday ma'lumotlar ro'yxati va muddatlari Maxfiylik siyosatida ochiq ko'rsatiladi."
    },
    {
      type: 'p',
      text: "9.5. Akkauntni o'chirish qarz, bajarilmagan buyurtma, qaytarish yoki kafolat bo'yicha qonuniy talablarni o'z-o'zidan bekor qilmaydi. Qayta ro'yxatdan o'tish avvalgi roziliklar, reklama obunalari yoki yopilgan akkaunt tarixini avtomatik tiklamaydi."
    },

    { type: 'h2', text: '10. Xavfsizlik va javobgarlik' },
    {
      type: 'p',
      text: "10.1. Foydalanuvchi to'g'ri ma'lumot taqdim etadi, begona akkauntga kirish, kodlarni ommaviy so'rash, firibgarlik yoki Platforma faoliyatini buzishga qaratilgan harakatlarni amalga oshirmaydi."
    },
    {
      type: 'p',
      text: "10.2. Xavfsizlikka tahdid bo'lsa, BUILDEX zarur va mutanosib cheklovlarni qo'llashi mumkin. Cheklash oldindan to'langan buyurtma, pulni qaytarish, shaxsga doir ma'lumotlar yoki boshqa qonuniy talablarga murojaat qilish yo'lini to'smaydi."
    },
    {
      type: 'p',
      text: "10.3. Tomonlar o'z majburiyatlarini bajarmaganligi uchun qonunchilikka muvofiq javob beradi. Ushbu oferta Sotuvchining barcha javobgarligini chiqarib tashlash yoki iste'molchining qonuniy huquqlarini cheklash sifatida qo'llanmaydi."
    },
    {
      type: 'p',
      text: "10.4. Yengib bo'lmaydigan kuch holati qonunda belgilangan mezonlar bilan baholanadi. Oddiy qoldiq xatosi, narxdagi texnik xato yoki pudratchining odatiy kechikishi avtomatik ravishda bunday holat hisoblanmaydi."
    },

    { type: 'h2', text: '11. Tahrirlar va nizolar' },
    {
      type: 'p',
      text: "11.1. Yangi tahrirning raqami va kuchga kirish sanasi e'lon qilinadi. Muhim o'zgarish foydalanuvchiga tushunarli tarzda bildiriladi. Yangi maqsadga oid rozilik zarur bo'lsa, u alohida olinadi."
    },
    {
      type: 'p',
      text: "11.2. Yangi tahrir ilgari tasdiqlangan buyurtma narxi yoki shartlarini Xaridorning roziligisiz orqaga qarab o'zgartirmaydi. Qabul qilingan eski tahrir va buyurtma nusxalari tegishli saqlash tartibi bo'yicha saqlanadi."
    },
    {
      type: 'p',
      text: "11.3. Murojaatlar avval qo'llab-quvvatlash xizmatiga yuborilishi mumkin. Bu iste'molchining vakolatli organga yoki sudga bevosita murojaat qilish huquqini cheklamaydi. Nizolar O'zbekiston Respublikasining qonunchiligiga muvofiq hal qilinadi."
    },
    {
      type: 'p',
      text: "11.4. Bir bandning haqiqiy emasligi qolgan qonuniy bandlarni avtomatik bekor qilmaydi. Majburiy qonun normasi bilan ziddiyat bo'lsa, qonun normasi qo'llanadi."
    },

    { type: 'h2', text: '12. Rekvizitlar va murojaat kanallari' },
    { type: 'p', text: 'Sotuvchi va Platforma egasi: «ENERGOSNAB» MChJ.' },
    { type: 'p', text: 'STIR: 308542198.' },
    {
      type: 'p',
      text: "Pochta manzili: Toshkent shahri, Chilonzor tumani, Arnasoy ko'chasi, 10a-uy, O'zbekiston Respublikasi. Pochta indeksi: 10000."
    },
    { type: 'p', text: 'Sayt: https://buildex.uz/.' },
    { type: 'p', text: "Qo'llab-quvvatlash telefoni: +998 77 240 09 09." },
    {
      type: 'p',
      text: "Elektron pochta: buildexuz@gmail.com (shaxsga doir ma'lumotlar bo'yicha: buildexuz@gmail.com)."
    },
    { type: 'p', text: 'Maxfiylik siyosati sahifasi: https://buildex.uz/privacy.' },
    {
      type: 'p',
      text: "Yetkazish, to'lov va qaytarish shartlari sahifalari: https://buildex.uz/delivery, https://buildex.uz/payment, https://buildex.uz/returns."
    },
    { type: 'p', text: "Akkauntni o'chirish so'rovi sahifasi: https://buildex.uz/account/delete." },
    { type: 'p', text: 'Yuridik shaxslar uchun bank rekvizitlari:' },
    {
      type: 'kv',
      rows: [
        { key: 'Tashkilot', value: '"ENERGOSNAB" МЧЖ' },
        {
          key: 'Адрес',
          value: 'г.Ташкент,р.Чиланзарский, Kатта Чиланзар-1 МФЙ, ул.Арнасой, дом-10-A'
        },
        { key: 'ИНН', value: '308542198' },
        { key: 'р/с', value: '20208000705400780001' },
        { key: 'МФО', value: '01158' },
        { key: 'Bank', value: 'в АКБ "КапиталБанк" Ягона филиал г. Ташкент.' }
      ]
    },
    {
      type: 'p',
      text: "Litsenziya yoki ruxsat talab etiladigan faoliyat/tovar mavjud bo'lsa, tegishli ma'lumotlar rasmiy sahifada va xariddan oldin taqdim etiladi."
    }
  ]
};

const ru: TrustPageContent = {
  title: 'Публичная оферта — Buildex',
  description:
    'Условия использования аккаунта и покупки товаров на сайте и в приложении Buildex: заказ, оплата, доставка, возврат.',
  h1: 'Публичная оферта',
  blocks: [
    {
      type: 'meta',
      text: 'Редакция: 0.1. Дата вступления в силу: 1 ноября 2026 года.'
    },
    {
      type: 'p',
      text: 'Настоящий документ определяет условия использования аккаунта на сайте BUILDEX и в мобильных приложениях Buildex Go, а также условия покупки товаров у BUILDEX. Согласие, данное при входе, относится к использованию аккаунта. Обязательство купли-продажи конкретного товара возникает при подтверждении заказа.'
    },
    {
      type: 'h2',
      text: '1. Стороны и сфера применения'
    },
    {
      type: 'p',
      text: '1.1. Владелец Платформы и продавец товаров — ООО «ENERGOSNAB», ИНН 308542198, адрес: Республика Узбекистан, г. Ташкент, Чиланзарский район, ул. Арнасой, дом 10а. Далее — BUILDEX или Продавец.'
    },
    {
      type: 'p',
      text: '1.2. Платформа — сайт https://buildex.uz/ и мобильные приложения Buildex Go для Android/iOS. Пользователь — физическое лицо или представитель юридического лица, использующий Платформу. Покупатель — физическое или юридическое лицо, оформляющее заказ.'
    },
    {
      type: 'p',
      text: '1.3. Товары продаёт BUILDEX, указанный в настоящей оферте как Продавец. Если будет введена услуга, где продавцом выступает другое лицо, его наименование и соответствующие условия будут отдельно показаны до оформления заказа.'
    },
    {
      type: 'p',
      text: '1.4. Права потребителей, приобретающих товары для личных нужд, гарантированные законом, сохраняются. К покупкам B2B/PRO в предпринимательских целях применяются соответствующий договор и законодательство.'
    },
    {
      type: 'p',
      text: '1.5. Создание аккаунта не порождает обязательств по платной подписке, кредиту или будущим покупкам. Цена товаров и платных услуг показывается отдельно при их выборе.'
    },
    {
      type: 'h2',
      text: '2. Ознакомление с офертой и её принятие'
    },
    {
      type: 'p',
      text: '2.1. Пользователь может открыть и прочитать оферту и Политику конфиденциальности до отправки номера телефона и до оформления заказа. Тексты доступны и незарегистрированным посетителям.'
    },
    {
      type: 'p',
      text: '2.2. Условия использования аккаунта принимаются, когда пользователь отмечает соответствующий флажок согласия и успешно подтверждает одноразовый код, отправленный на номер телефона. Согласие на обработку номера телефона и отправку кода получается до запроса кода.'
    },
    {
      type: 'p',
      text: '2.3. Флажок согласия не отмечается заранее. Открытие текста оферты, ввод номера телефона в поле или просмотр каталога сами по себе акцептом не считаются.'
    },
    {
      type: 'p',
      text: '2.4. Акцепт в отношении конкретного заказа совершается, когда Покупатель, ознакомившись с товаром, количеством, итоговой суммой, условиями оплаты и доставки, отмечает соответствующий флажок, нажимает кнопку «Подтвердить заказ» и это электронное сообщение поступает в систему Продавца. Договор купли-продажи заключается в этот момент.'
    },
    {
      type: 'p',
      text: '2.5. До подтверждения Покупатель может изменить данные заказа или прекратить оформление. Если сообщение об отзыве поступает Продавцу раньше или одновременно с сообщением об акцепте, акцепт считается отозванным. Отмена после заключения договора производится в соответствии с разделом 8 настоящей оферты.'
    },
    {
      type: 'p',
      text: '2.6. Продавец фиксирует принятую редакцию документа, время согласия, канал и результат подтверждения. Условия заказа и информация о его подтверждении предоставляются Покупателю в электронном виде. Обычный OTP для входа сам по себе не рассматривается как электронная цифровая подпись, полномочие представителя юридического лица или согласие на все будущие покупки.'
    },
    {
      type: 'h2',
      text: '3. Номер телефона и одноразовый код'
    },
    {
      type: 'p',
      text: '3.1. Номер телефона — основной идентификатор для входа в аккаунт. Электронная почта и постоянный пароль в новом процессе входа не требуются. Дополнительные контактные данные запрашиваются отдельно, когда они необходимы.'
    },
    {
      type: 'p',
      text: '3.2. Пользователь вводит номер телефона, которым он вправе пользоваться и который контролирует. Одноразовый код — средство проверки доступа к этому номеру или к заранее безопасно привязанному каналу подтверждения.'
    },
    {
      type: 'p',
      text: '3.3. Если аккаунта нет, после успешного подтверждения кода создаётся новый аккаунт. Если аккаунт есть, пользователь входит в него. Разные варианты записи одного и того же номера не должны приводить к созданию повторных аккаунтов.'
    },
    {
      type: 'p',
      text: '3.4. Срок действия кода и возможность повторной отправки показываются на экране подтверждения. Войти с использованным или просроченным кодом нельзя. При неверных попытках или злоупотреблении запрос кода может быть временно ограничен.'
    },
    {
      type: 'p',
      text: '3.5. Пользователь не должен передавать код для входа другим лицам, в том числе лицу, представившемуся сотрудником BUILDEX. Сотрудники BUILDEX не запрашивают OTP для входа в аккаунт. Если для передачи товара используется отдельный код, его назначение прямо указывается в сообщении.'
    },
    {
      type: 'p',
      text: '3.6. При утере телефона или SIM-карты, переходе номера к другому лицу или подозрении на несанкционированный вход пользователь обращается в службу поддержки. До восстановления доступа к аккаунту или смены номера BUILDEX проводит проверку, соответствующую ситуации. Сам по себе ввод чужого номера не даёт права просматривать прежние заказы.'
    },
    {
      type: 'p',
      text: '3.7. Пользователь обеспечивает сохранность своего устройства и конфиденциальность кода. Это требование не отменяет обязанностей BUILDEX по информационной безопасности и не возлагает автоматически на пользователя ответственность за любые несанкционированные действия.'
    },
    {
      type: 'h2',
      text: '4. Telegram и служебные сообщения'
    },
    {
      type: 'p',
      text: '4.1. SMS — основной канал подтверждения. Получение резервного кода через Telegram или подписка на сообщения о заказах — по желанию пользователя. Этот канал предлагается после соответствующего согласия и процедуры безопасной привязки.'
    },
    {
      type: 'p',
      text: '4.2. При выборе Telegram пользователю показываются название бота, передаваемые данные, цель использования и сведения о стороннем сервисе. Согласие на этот канал не добавляется скрыто к общему флажку входа или покупки.'
    },
    {
      type: 'p',
      text: '4.3. Привязка аккаунта Telegram не является автоматическим согласием на передачу данных заказа в Telegram-группы сотрудников или на рекламу. Порядок передачи данных через внешние сервисы, используемые сотрудниками, отдельно описан в Политике конфиденциальности.'
    },
    {
      type: 'p',
      text: '4.4. Отвязка Telegram не удаляет аккаунт. Пользователь может пользоваться другим доступным каналом входа. Собственные сервисы Telegram регулируются его отдельными условиями использования и политикой конфиденциальности.'
    },
    {
      type: 'p',
      text: '4.5. Код для входа, статус заказа, сообщения об оплате, доставке и безопасности являются служебными сообщениями. Сообщения о рекламе и акциях отправляются на основании отдельного добровольного согласия; отказ от них не ограничивает возможность покупки.'
    },
    {
      type: 'h2',
      text: '5. Покупка без регистрации и B2B'
    },
    {
      type: 'p',
      text: '5.1. При покупке, для которой не требуется отдельный экран регистрации, всё равно запрашиваются необходимые для заказа телефон, данные получателя и доставки. До подтверждения пользователю сообщается, что заказ будет сохранён в технической учётной записи, привязанной к номеру.'
    },
    {
      type: 'p',
      text: '5.2. Если телефон не подтверждён, такая учётная запись не даёт доступа к истории заказов или персональным данным другого аккаунта. Для доступа к прежним заказам и управления аккаунтом требуется подтверждение по телефону или альтернативному безопасному каналу.'
    },
    {
      type: 'p',
      text: '5.3. Согласие при оформлении заказа без регистрации (guest checkout) не включает автоматически рекламную подписку или привязку Telegram.'
    },
    {
      type: 'p',
      text: '5.4. Представитель юридического лица действует в пределах своих полномочий и предоставляет реквизиты организации при оформлении заказа. OTP по телефону сам по себе не подтверждает полномочия заключать договор от имени организации.'
    },
    {
      type: 'p',
      text: '5.5. Статус PRO, индивидуальная цена, отсрочка платежа или особые условия доставки предоставляются только на отдельно согласованных условиях. Отметка PRO сама по себе не создаёт кредитного лимита. При наличии отдельного договора B2B соответствующие коммерческие условия определяются этим договором.'
    },
    {
      type: 'h2',
      text: '6. Цена товара и оплата'
    },
    {
      type: 'p',
      text: '6.1. Наименование товара, его существенные характеристики, единица измерения, количество и цена указываются на странице товара и в сводке заказа. Цена за метр, штуку, мешок, килограмм или иную единицу показывается в понятном Покупателю виде.'
    },
    {
      type: 'p',
      text: '6.2. До подтверждения в UZS показываются сумма за товары, скидка, стоимость доставки, подъёма или других выбранных услуг и итоговая сумма к оплате. Поясняется, включены ли налоги и дополнительные платежи в сумму или начисляются отдельно.'
    },
    {
      type: 'p',
      text: '6.3. Предлагаются только способы оплаты, доступные для данного заказа. Срок оплаты и требование предоплаты показываются до подтверждения заказа. Если предлагается оплата в рассрочку или финансирование, она оформляется на отдельных условиях.'
    },
    {
      type: 'p',
      text: '6.4. Цена подтверждённого заказа не повышается без согласия Покупателя. При обнаружении ошибки в наличии или цене товара Продавец объясняет проблему и согласовывает законное решение. Для замены на другой товар или взимания дополнительной платы получается отдельное согласие Покупателя.'
    },
    {
      type: 'p',
      text: '6.5. Если доставка невозможна или заказ отменён на законном основании, деньги за невыполненную часть возвращаются. Успешность оплаты определяется подтверждением платёжной системы; при обнаружении повторного списания Продавец принимает обращение для проверки и устранения.'
    },
    {
      type: 'p',
      text: '6.6. Чек и другие необходимые торговые документы предоставляются Покупателю в соответствии с законодательством. Платёжные реквизиты сообщаются только в официальном заказе или по официальному каналу связи.'
    },
    {
      type: 'h2',
      text: '7. Доставка и приёмка'
    },
    {
      type: 'p',
      text: '7.1. Зона доставки, стоимость, ожидаемый срок или временной интервал и доступные пункты самовывоза показываются до оформления заказа. Покупатель выбирает способ, предложенный для данного заказа.'
    },
    {
      type: 'p',
      text: '7.2. Для тяжёлых или крупногабаритных грузов подъём на этаж, разгрузка, условия заезда и соответствующая доплата, если она есть, согласовываются заранее. Не считается автоматически, что стоимость обычной доставки покрывает все эти услуги.'
    },
    {
      type: 'p',
      text: '7.3. Если выявлен риск нарушения срока доставки, Продавец уведомляет Покупателя и предлагает альтернативный срок или законный порядок отмены. Такое уведомление не отменяет законных требований Покупателя.'
    },
    {
      type: 'p',
      text: '7.4. При получении товара Покупатель по возможности проверяет количество, видимое состояние и комплектность; обнаруженные расхождения сообщает в службу поддержки. Приёмка товара не означает отказа от прав в отношении скрытых недостатков или гарантии.'
    },
    {
      type: 'p',
      text: '7.5. Передача товара фиксируется соответствующим документом или электронным подтверждением. До фактической передачи товара Покупателю или указанному им получателю Продавец отвечает за исполнение своих обязательств по доставке.'
    },
    {
      type: 'h2',
      text: '8. Отмена, возврат и гарантия'
    },
    {
      type: 'p',
      text: '8.1. Для изменения или отмены заказа Покупатель обращается в службу поддержки с номером заказа или использует доступную функцию личного кабинета. Запрос рассматривается с учётом выполненного этапа заказа и законных прав.'
    },
    {
      type: 'p',
      text: '8.2. Потребитель вправе в течение десяти дней со дня покупки непродовольственного товара надлежащего качества, на условиях, предусмотренных законом, потребовать его обмена на аналогичный товар, а при отсутствии такого товара в продаже — возврата денег. Учитывается утверждённый Правительством перечень товаров, не подлежащих обмену.'
    },
    {
      type: 'p',
      text: '8.3. Требования об обмене, устранении недостатков, уменьшении цены или расторжении договора в отношении товара с недостатками, неправильного или неполного товара рассматриваются в соответствии с законодательством. Исключения для товаров надлежащего качества не отменяют автоматически законных требований в отношении товаров с недостатками.'
    },
    {
      type: 'p',
      text: '8.4. Гарантийный срок и порядок его использования указываются в документации к товару или на соответствующей странице. Законное требование не отклоняется автоматически только из-за утери чека, если есть другие доказательства покупки.'
    },
    {
      type: 'p',
      text: '8.5. Деньги, как правило, возвращаются тем же способом, которым была произведена оплата; другой способ согласовывается в рамках закона. Расходы на перевод денег при возврате несёт Продавец. Расходы на обратную транспортировку товара определяются в зависимости от причины возврата и в соответствии с законодательством.'
    },
    {
      type: 'p',
      text: '8.6. Канал обращения по возврату: раздел 12 настоящей оферты. Адрес возврата: г. Ташкент, Чиланзарский район, ул. Арнасой, дом 10а, или пункт самовывоза BUILDEX, указанный в заказе; для крупногабаритных товаров вывоз силами Продавца согласовывается. Операционные сроки рассмотрения обращения и возврата денег: обращение рассматривается в течение 3 рабочих дней, после принятия решения о возврате деньги возвращаются в течение 10 календарных дней (без учёта времени прохождения через банк или платёжную систему); обязательные сроки, установленные законом, имеют приоритет. Покупателю сообщаются принятое решение, сумма и статус возврата.'
    },
    {
      type: 'p',
      text: '8.7. Если будет действовать дополнительная программа расширенного возврата, её товары, сроки и условия объявляются отдельно. Такая программа не может предоставлять меньше прав, чем законный минимум.'
    },
    {
      type: 'h2',
      text: '9. Обработка данных и удаление аккаунта'
    },
    {
      type: 'p',
      text: '9.1. Состав персональных данных, цели обработки, правовые основания, получатели, сроки хранения и права пользователя указаны в отдельной Политике конфиденциальности. Ненужные данные или данные для отдельных целей не собираются без ограничений на основании общего акцепта.'
    },
    {
      type: 'p',
      text: '9.2. Пользователь может отозвать согласие на обработку, основанную на согласии, и запросить удаление аккаунта. Запрос можно отправить в приложении через профиль, через веб-страницу или через службу поддержки. Страница удаления аккаунта: https://buildex.uz/account/delete.'
    },
    {
      type: 'p',
      text: '9.3. Перед удалением проверяются полномочия лица, отправившего запрос, в отношении аккаунта. Если есть активный заказ, вопрос о его исполнении, отмене или возврате разъясняется отдельно. Наличие активного заказа не является автоматическим основанием для отказа в приёме запроса.'
    },
    {
      type: 'p',
      text: '9.4. Данные, связанные с аккаунтом, для хранения которых не осталось оснований, удаляются. Если для хранения документов заказа, оплаты или учёта есть самостоятельное законное основание, только необходимые данные хранятся в ограниченном порядке в течение соответствующего срока. Перечень и сроки хранения таких данных открыто указаны в Политике конфиденциальности.'
    },
    {
      type: 'p',
      text: '9.5. Удаление аккаунта само по себе не прекращает законных требований по задолженности, невыполненному заказу, возврату или гарантии. Повторная регистрация не восстанавливает автоматически прежние согласия, рекламные подписки или историю закрытого аккаунта.'
    },
    {
      type: 'h2',
      text: '10. Безопасность и ответственность'
    },
    {
      type: 'p',
      text: '10.1. Пользователь предоставляет достоверные данные и не совершает действий, направленных на вход в чужой аккаунт, массовый запрос кодов, мошенничество или нарушение работы Платформы.'
    },
    {
      type: 'p',
      text: '10.2. При угрозе безопасности BUILDEX может применить необходимые и соразмерные ограничения. Ограничение не препятствует обращению по предоплаченному заказу, возврату денег, персональным данным или другим законным требованиям.'
    },
    {
      type: 'p',
      text: '10.3. Стороны несут ответственность за неисполнение своих обязательств в соответствии с законодательством. Настоящая оферта не применяется как исключение всей ответственности Продавца или ограничение законных прав потребителя.'
    },
    {
      type: 'p',
      text: '10.4. Обстоятельства непреодолимой силы оцениваются по критериям, установленным законом. Обычная ошибка в остатках, техническая ошибка в цене или обычная задержка подрядчика не считаются автоматически такими обстоятельствами.'
    },
    {
      type: 'h2',
      text: '11. Изменения и споры'
    },
    {
      type: 'p',
      text: '11.1. Номер и дата вступления в силу новой редакции публикуются. О существенных изменениях пользователю сообщается понятным образом. Если требуется согласие для новой цели, оно получается отдельно.'
    },
    {
      type: 'p',
      text: '11.2. Новая редакция не изменяет задним числом цену или условия ранее подтверждённого заказа без согласия Покупателя. Копии принятой прежней редакции и заказа хранятся в соответствующем порядке.'
    },
    {
      type: 'p',
      text: '11.3. Обращения могут сначала направляться в службу поддержки. Это не ограничивает право потребителя обратиться напрямую в уполномоченный орган или суд. Споры разрешаются в соответствии с законодательством Республики Узбекистан.'
    },
    {
      type: 'p',
      text: '11.4. Недействительность одного пункта не отменяет автоматически остальные законные пункты. При противоречии обязательной норме закона применяется норма закона.'
    },
    {
      type: 'h2',
      text: '12. Реквизиты и каналы обращения'
    },
    {
      type: 'p',
      text: 'Продавец и владелец Платформы: ООО «ENERGOSNAB».'
    },
    {
      type: 'p',
      text: 'ИНН: 308542198.'
    },
    {
      type: 'p',
      text: 'Почтовый адрес: Республика Узбекистан, г. Ташкент, Чиланзарский район, ул. Арнасой, дом 10а. Почтовый индекс: 10000.'
    },
    {
      type: 'p',
      text: 'Сайт: https://buildex.uz/.'
    },
    {
      type: 'p',
      text: 'Телефон службы поддержки: +998 77 240 09 09.'
    },
    {
      type: 'p',
      text: 'Электронная почта: buildexuz@gmail.com (по вопросам персональных данных: buildexuz@gmail.com).'
    },
    {
      type: 'p',
      text: 'Страница Политики конфиденциальности: https://buildex.uz/privacy.'
    },
    {
      type: 'p',
      text: 'Страницы условий доставки, оплаты и возврата: https://buildex.uz/delivery, https://buildex.uz/payment, https://buildex.uz/returns.'
    },
    {
      type: 'p',
      text: 'Страница запроса на удаление аккаунта: https://buildex.uz/account/delete.'
    },
    {
      type: 'p',
      text: 'Банковские реквизиты для юридических лиц:'
    },
    {
      type: 'kv',
      rows: [
        {
          key: 'Организация',
          value: 'ООО «ENERGOSNAB»'
        },
        {
          key: 'Адрес',
          value: 'г. Ташкент, Чиланзарский р-н, МФЙ Катта Чиланзар-1, ул. Арнасой, дом 10-A'
        },
        {
          key: 'ИНН',
          value: '308542198'
        },
        {
          key: 'Р/с',
          value: '20208000705400780001'
        },
        {
          key: 'МФО',
          value: '01158'
        },
        {
          key: 'Банк',
          value: 'АКБ «КапиталБанк», Ягона филиал, г. Ташкент'
        }
      ]
    },
    {
      type: 'p',
      text: 'Если деятельность или товар требуют лицензии или разрешения, соответствующие сведения предоставляются на официальной странице и до покупки.'
    }
  ]
};

export const ofertaPage: TrustPageSet = { uz, ru };
