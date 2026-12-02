// Exact Madinah Mushaf starting page for all 114 Surahs
export const SURAH_PAGES = {
  1:1,2:2,3:50,4:77,5:106,6:128,7:151,8:177,9:187,10:208,
  11:221,12:235,13:249,14:255,15:262,16:267,17:282,18:293,19:305,20:312,
  21:322,22:332,23:342,24:350,25:359,26:367,27:377,28:385,29:396,30:404,
  31:411,32:415,33:418,34:428,35:434,36:440,37:446,38:453,39:458,40:467,
  41:477,42:483,43:489,44:496,45:499,46:502,47:507,48:511,49:515,50:518,
  51:520,52:523,53:526,54:528,55:531,56:534,57:537,58:542,59:545,60:549,
  61:551,62:553,63:554,64:556,65:558,66:560,67:562,68:564,69:566,70:568,
  71:570,72:572,73:574,74:575,75:577,76:578,77:580,78:582,79:583,80:585,
  81:586,82:587,83:587,84:589,85:590,86:591,87:591,88:592,89:593,90:594,
  91:595,92:595,93:596,94:596,95:597,96:597,97:598,98:598,99:599,100:599,
  101:600,102:600,103:601,104:601,105:601,106:602,107:602,108:602,109:603,110:603,
  111:603,112:604,113:604,114:604
};

// All 30 Juz (Pora) metadata with exact Madinah Mushaf starting page & traditional name
export const JUZS_META = [
  { juz: 1, name: "Alif Lam Mim", surah: 1, ayah: 1, page: 1, endPage: 21 },
  { juz: 2, name: "Sayaqul", surah: 2, ayah: 142, page: 22, endPage: 41 },
  { juz: 3, name: "Tilkar Rusul", surah: 2, ayah: 253, page: 42, endPage: 61 },
  { juz: 4, name: "Lan Tanalu", surah: 3, ayah: 93, page: 62, endPage: 81 },
  { juz: 5, name: "Val Muhsanat", surah: 4, ayah: 24, page: 82, endPage: 101 },
  { juz: 6, name: "La Yuhibbulloh", surah: 4, ayah: 148, page: 102, endPage: 120 },
  { juz: 7, name: "Va Iza Sami'u", surah: 5, ayah: 82, page: 121, endPage: 141 },
  { juz: 8, name: "Valav Annana", surah: 6, ayah: 111, page: 142, endPage: 161 },
  { juz: 9, name: "Qalal Mala'u", surah: 7, ayah: 88, page: 162, endPage: 181 },
  { juz: 10, name: "Va'lamu", surah: 8, ayah: 41, page: 182, endPage: 200 },
  { juz: 11, name: "Ya'tazirun", surah: 9, ayah: 93, page: 201, endPage: 221 },
  { juz: 12, name: "Va Ma Min Dabbah", surah: 11, ayah: 6, page: 222, endPage: 241 },
  { juz: 13, name: "Va Ma Ubarri'u", surah: 12, ayah: 53, page: 242, endPage: 261 },
  { juz: 14, name: "Rubama", surah: 15, ayah: 1, page: 262, endPage: 281 },
  { juz: 15, name: "Subhanallazi", surah: 17, ayah: 1, page: 282, endPage: 301 },
  { juz: 16, name: "Qala Alam", surah: 18, ayah: 75, page: 302, endPage: 321 },
  { juz: 17, name: "Iqtaraba", surah: 21, ayah: 1, page: 322, endPage: 341 },
  { juz: 18, name: "Qad Aflaha", surah: 23, ayah: 1, page: 342, endPage: 361 },
  { juz: 19, name: "Va Qalallazina", surah: 25, ayah: 21, page: 362, endPage: 381 },
  { juz: 20, name: "Amman Khalaqa", surah: 27, ayah: 56, page: 382, endPage: 401 },
  { juz: 21, name: "Utlu Ma Uhiya", surah: 29, ayah: 46, page: 402, endPage: 421 },
  { juz: 22, name: "Va Man Yaqnut", surah: 33, ayah: 31, page: 422, endPage: 441 },
  { juz: 23, name: "Va Mali", surah: 36, ayah: 28, page: 442, endPage: 461 },
  { juz: 24, name: "Faman Azlamu", surah: 39, ayah: 32, page: 462, endPage: 481 },
  { juz: 25, name: "Ilayhi Yuraddu", surah: 41, ayah: 47, page: 482, endPage: 501 },
  { juz: 26, name: "Ha Mim", surah: 46, ayah: 1, page: 502, endPage: 521 },
  { juz: 27, name: "Qala Fama Khatbukum", surah: 51, ayah: 31, page: 522, endPage: 541 },
  { juz: 28, name: "Qad Sami'alloh", surah: 58, ayah: 1, page: 542, endPage: 561 },
  { juz: 29, name: "Tabarakallazi", surah: 67, ayah: 1, page: 562, endPage: 581 },
  { juz: 30, name: "Amma", surah: 78, ayah: 1, page: 582, endPage: 604 }
];

// Evolving Motivational World Stages (Sahro -> Maysa -> Gullar -> Anhor -> Ayvon -> Qasrlar -> Jannat Shahri -> Xatm Toji)
export const WORLD_STAGES = [
  { level: 0, minPoras: 0, title: "Sahro", icon: "🏜️", desc: "Ilk porani o'qing — sahro yashil maysaga aylanadi!" },
  { level: 1, minPoras: 1, title: "Yashil maysazor", icon: "🌱", desc: "Sahro jonlandi! 3 porada rang-barang gullar ochiladi." },
  { level: 2, minPoras: 3, title: "Gullar vodiysi", icon: "🌸", desc: "Ajoyib! 6 porada daraxtlar va musaffo anhor paydo bo'ladi." },
  { level: 3, minPoras: 6, title: "Bog' va anhor", icon: "🌳", desc: "Barakalla! 10 porada go'zal marmar ayvon qad rostlaydi." },
  { level: 4, minPoras: 10, title: "Gumbazli ayvon", icon: "🕌", desc: "Yarim yo'lga yaqinsiz! 15 porada nurli qasrlar ko'tariladi." },
  { level: 5, minPoras: 15, title: "Nurli qasrlar", icon: "🏰", desc: "MashaAlloh! 22 porada oltin minoralar va yulduzli shahar ochiladi." },
  { level: 6, minPoras: 22, title: "Jannat shahri", icon: "✨", desc: "Xatmga juda oz qoldi! 30 porada Xatm Tojini qo'lga kiriting." },
  { level: 7, minPoras: 30, title: "Xatm Toji · Jannat bog'i", icon: "👑", desc: "Alloh qabul qilsin! To'liq Xatm qilib nurli bog'larga yetdingiz!" }
];

export function getWorldStage(totalPoras) {
  const n = Number(totalPoras || 0);
  let stage = WORLD_STAGES[0];
  for (const s of WORLD_STAGES) {
    if (n >= s.minPoras) stage = s;
  }
  const next = WORLD_STAGES.find((s) => s.minPoras > n) || null;
  return { ...stage, nextStage: next };
}

// All 114 Surahs metadata with Uzbek names, Arabic names, ayah counts, starting juz, page, and revelation type
const RAW_SURAHS = [
  { number: 1, name: "Fotiha", arabic: "سُورَةُ الْفَاتِحَةِ", meaning: "Ochuvchi", ayahs: 7, juz: 1, type: "Makkiy", fazilat: "Qur'onning onasi (Ummul Kitob). Har bir rakat namozda o'qiladigan eng ulug' sura." },
  { number: 2, name: "Baqara", arabic: "سُورَةُ الْبَقَرَةِ", meaning: "Sigir", ayahs: 286, juz: 1, type: "Madaniy", fazilat: "Baqara surasi o'qilgan uydan shayton qochadi. Unda Oyatul Kursi (255-oyat) bor." },
  { number: 3, name: "Oli Imron", arabic: "سُورَةُ آلِ عِمْرَانَ", meaning: "Imron oilasi", ayahs: 200, juz: 3, type: "Madaniy", fazilat: "Qiyomat kuni Baqara va Oli Imron suralari o'z sohiblariga shafoatchi bo'lib keladi." },
  { number: 4, name: "Niso", arabic: "سُورَةُ النِّسَاءِ", meaning: "Ayollar", ayahs: 176, juz: 4, type: "Madaniy" },
  { number: 5, name: "Moida", arabic: "سُورَةُ الْمَائِدَةِ", meaning: "Dasturxon", ayahs: 120, juz: 6, type: "Madaniy" },
  { number: 6, name: "An'om", arabic: "سُورَةُ الأَنْعَامِ", meaning: "Chorva mollari", ayahs: 165, juz: 7, type: "Makkiy" },
  { number: 7, name: "A'rof", arabic: "سُورَةُ الأَعْرَافِ", meaning: "To'siq", ayahs: 206, juz: 8, type: "Makkiy" },
  { number: 8, name: "Anfol", arabic: "سُورَةُ الأَنْفَالِ", meaning: "O'ljalar", ayahs: 75, juz: 9, type: "Madaniy" },
  { number: 9, name: "Tavba", arabic: "سُورَةُ التَّوْبَةِ", meaning: "Tavba", ayahs: 129, juz: 10, type: "Madaniy" },
  { number: 10, name: "Yunus", arabic: "سُورَةُ يُونُسَ", meaning: "Yunus alayhissalom", ayahs: 109, juz: 11, type: "Makkiy" },
  { number: 11, name: "Hud", arabic: "سُورَةُ هُودٍ", meaning: "Hud alayhissalom", ayahs: 123, juz: 11, type: "Makkiy" },
  { number: 12, name: "Yusuf", arabic: "سُورَةُ يُوسُفَ", meaning: "Yusuf alayhissalom", ayahs: 111, juz: 12, type: "Makkiy" },
  { number: 13, name: "Ra'd", arabic: "سُورَةُ الرَّعْدِ", meaning: "Momaqaldiroq", ayahs: 43, juz: 13, type: "Madaniy" },
  { number: 14, name: "Ibrohim", arabic: "سُورَةُ إِبْرَاهِيمَ", meaning: "Ibrohim alayhissalom", ayahs: 52, juz: 13, type: "Makkiy" },
  { number: 15, name: "Hijr", arabic: "سُورَةُ الْحِجْرِ", meaning: "Hijr vodiysi", ayahs: 99, juz: 14, type: "Makkiy" },
  { number: 16, name: "Nahl", arabic: "سُورَةُ النَّحْلِ", meaning: "Asalari", ayahs: 128, juz: 14, type: "Makkiy" },
  { number: 17, name: "Isro", arabic: "سُورَةُ الإِسْرَاءِ", meaning: "Tungi sayr", ayahs: 111, juz: 15, type: "Makkiy" },
  { number: 18, name: "Kahf", arabic: "سُورَةُ الْكَهْفِ", meaning: "G'or", ayahs: 110, juz: 15, type: "Makkiy", fazilat: "Juma kuni Kahf surasini o'qigan kishi uchun kelasi jumagacha nur porlab turadi." },
  { number: 19, name: "Maryam", arabic: "سُورَةُ مَرْيَمَ", meaning: "Maryam onamiz", ayahs: 98, juz: 16, type: "Makkiy" },
  { number: 20, name: "Toha", arabic: "سُورَةُ طه", meaning: "Toha", ayahs: 135, juz: 16, type: "Makkiy" },
  { number: 21, name: "Anbiyo", arabic: "سُورَةُ الأَنْبِيَاءِ", meaning: "Payg'ambarlar", ayahs: 112, juz: 17, type: "Makkiy" },
  { number: 22, name: "Haj", arabic: "سُورَةُ الْحَجِّ", meaning: "Haj", ayahs: 78, juz: 17, type: "Madaniy" },
  { number: 23, name: "Mu'minun", arabic: "سُورَةُ الْمُؤْمِنُونَ", meaning: "Mo'minlar", ayahs: 118, juz: 18, type: "Makkiy" },
  { number: 24, name: "Nur", arabic: "سُورَةُ النُّورِ", meaning: "Nur", ayahs: 64, juz: 18, type: "Madaniy" },
  { number: 25, name: "Furqon", arabic: "سُورَةُ الْفُرْقَانِ", meaning: "Ajratuvchi", ayahs: 77, juz: 18, type: "Makkiy" },
  { number: 26, name: "Shuaro", arabic: "سُورَةُ الشُّعَرَاءِ", meaning: "Shoirlar", ayahs: 227, juz: 19, type: "Makkiy" },
  { number: 27, name: "Naml", arabic: "سُورَةُ النَّمْلِ", meaning: "Chumoli", ayahs: 93, juz: 19, type: "Makkiy" },
  { number: 28, name: "Qasas", arabic: "سُورَةُ الْقَصَصِ", meaning: "Qissa", ayahs: 88, juz: 20, type: "Makkiy" },
  { number: 29, name: "Ankabut", arabic: "سُورَةُ الْعَنْكَبُوتِ", meaning: "O'rgimchak", ayahs: 69, juz: 20, type: "Makkiy" },
  { number: 30, name: "Rum", arabic: "سُورَةُ الرُّومِ", meaning: "Rumliklar", ayahs: 60, juz: 21, type: "Makkiy" },
  { number: 31, name: "Luqmon", arabic: "سُورَةُ لُقْمَانَ", meaning: "Luqmoni Hakim", ayahs: 34, juz: 21, type: "Makkiy" },
  { number: 32, name: "Sajda", arabic: "سُورَةُ السَّجْدَةِ", meaning: "Sajda", ayahs: 30, juz: 21, type: "Makkiy" },
  { number: 33, name: "Ahzob", arabic: "سُورَةُ الأَحْزَابِ", meaning: "Firqalar", ayahs: 73, juz: 21, type: "Madaniy" },
  { number: 34, name: "Saba'", arabic: "سُورَةُ سَبَإٍ", meaning: "Saba'", ayahs: 54, juz: 22, type: "Makkiy" },
  { number: 35, name: "Fotir", arabic: "سُورَةُ فَاطِرٍ", meaning: "Yaratuvchi", ayahs: 45, juz: 22, type: "Makkiy" },
  { number: 36, name: "Yosin", arabic: "سُورَةُ يس", meaning: "Yosin", ayahs: 83, juz: 22, type: "Makkiy", fazilat: "Qur'onning qalbi — Yosin surasidir." },
  { number: 37, name: "Soffat", arabic: "سُورَةُ الصَّافَّاتِ", meaning: "Saf tortuvchilar", ayahs: 182, juz: 23, type: "Makkiy" },
  { number: 38, name: "Sod", arabic: "سُورَةُ ص", meaning: "Sod", ayahs: 88, juz: 23, type: "Makkiy" },
  { number: 39, name: "Zumar", arabic: "سُورَةُ الزُّمَرِ", meaning: "Guruhlar", ayahs: 75, juz: 23, type: "Makkiy" },
  { number: 40, name: "G'ofir", arabic: "سُورَةُ غَافِرٍ", meaning: "Mag'firat qiluvchi", ayahs: 85, juz: 24, type: "Makkiy" },
  { number: 41, name: "Fussilat", arabic: "سُورَةُ فُصِّلَتْ", meaning: "Mufassal", ayahs: 54, juz: 24, type: "Makkiy" },
  { number: 42, name: "Sho'ro", arabic: "سُورَةُ الشُّورَى", meaning: "Maslahat", ayahs: 53, juz: 25, type: "Makkiy" },
  { number: 43, name: "Zuxruf", arabic: "سُورَةُ الزُّخْرُفِ", meaning: "Zeb-ziynat", ayahs: 89, juz: 25, type: "Makkiy" },
  { number: 44, name: "Duxon", arabic: "سُورَةُ الدُّخَانِ", meaning: "Tutun", ayahs: 59, juz: 25, type: "Makkiy" },
  { number: 45, name: "Josiya", arabic: "سُورَةُ الْجَاثِيَةِ", meaning: "Tiz cho'kuvchilar", ayahs: 37, juz: 25, type: "Makkiy" },
  { number: 46, name: "Ahqof", arabic: "سُورَةُ الأَحْقَافِ", meaning: "Qum tepaliklar", ayahs: 35, juz: 26, type: "Makkiy" },
  { number: 47, name: "Muhammad", arabic: "سُورَةُ مُحَمَّدٍ", meaning: "Muhammad ﷺ", ayahs: 38, juz: 26, type: "Madaniy" },
  { number: 48, name: "Fath", arabic: "سُورَةُ الْفَتْحِ", meaning: "G'alaba", ayahs: 29, juz: 26, type: "Madaniy" },
  { number: 49, name: "Hujurot", arabic: "سُورَةُ الْحُجُرَاتِ", meaning: "Hujralar", ayahs: 18, juz: 26, type: "Madaniy" },
  { number: 50, name: "Qof", arabic: "سُورَةُ ق", meaning: "Qof", ayahs: 45, juz: 26, type: "Makkiy" },
  { number: 51, name: "Zoriyot", arabic: "سُورَةُ الذَّارِيَاتِ", meaning: "Shamollar", ayahs: 60, juz: 26, type: "Makkiy" },
  { number: 52, name: "Tur", arabic: "سُورَةُ الطُّورِ", meaning: "Tur tog'i", ayahs: 49, juz: 27, type: "Makkiy" },
  { number: 53, name: "Najm", arabic: "سُورَةُ النَّجْمِ", meaning: "Yulduz", ayahs: 62, juz: 27, type: "Makkiy" },
  { number: 54, name: "Qamar", arabic: "سُورَةُ الْقَمَرِ", meaning: "Oy", ayahs: 55, juz: 27, type: "Makkiy" },
  { number: 55, name: "Rahmon", arabic: "سُورَةُ الرَّحْمَٰنِ", meaning: "Mehribon", ayahs: 78, juz: 27, type: "Madaniy" },
  { number: 56, name: "Voqea", arabic: "سُورَةُ الْوَاقِعَةِ", meaning: "Voqea", ayahs: 96, juz: 27, type: "Makkiy" },
  { number: 57, name: "Hadid", arabic: "سُورَةُ الْحَدِيدِ", meaning: "Temir", ayahs: 29, juz: 27, type: "Madaniy" },
  { number: 58, name: "Mujodala", arabic: "سُورَةُ الْمُجَادَلَةِ", meaning: "Munozara", ayahs: 22, juz: 28, type: "Madaniy" },
  { number: 59, name: "Hashr", arabic: "سُورَةُ الْحَشْرِ", meaning: "Surgun", ayahs: 24, juz: 28, type: "Madaniy" },
  { number: 60, name: "Mumtahana", arabic: "سُورَةُ الْمُمْتَحَنَةِ", meaning: "Imtihon qilinuvchi", ayahs: 13, juz: 28, type: "Madaniy" },
  { number: 61, name: "Sof", arabic: "سُورَةُ الصَّفِّ", meaning: "Saf", ayahs: 14, juz: 28, type: "Madaniy" },
  { number: 62, name: "Juma", arabic: "سُورَةُ الْجُمُعَةِ", meaning: "Juma", ayahs: 11, juz: 28, type: "Madaniy" },
  { number: 63, name: "Munofiqun", arabic: "سُورَةُ الْمُنَافِقُونَ", meaning: "Munofiqlar", ayahs: 11, juz: 28, type: "Madaniy" },
  { number: 64, name: "Tag'obun", arabic: "سُورَةُ التَّغَابُنِ", meaning: "Aldanish", ayahs: 18, juz: 28, type: "Madaniy" },
  { number: 65, name: "Taloq", arabic: "سُورَةُ الطَّلَاقِ", meaning: "Taloq", ayahs: 12, juz: 28, type: "Madaniy" },
  { number: 66, name: "Tahrim", arabic: "سُورَةُ التَّحْرِيمِ", meaning: "Harom qilish", ayahs: 12, juz: 28, type: "Madaniy" },
  { number: 67, name: "Mulk", arabic: "سُورَةُ الْمُلْكِ", meaning: "Podshohlik", ayahs: 30, juz: 29, type: "Makkiy", fazilat: "Qabr azobidan saqlovchi va shafoat etuvchi muborak sura." },
  { number: 68, name: "Qalam", arabic: "سُورَةُ الْقَلَمِ", meaning: "Qalam", ayahs: 52, juz: 29, type: "Makkiy" },
  { number: 69, name: "Haqqo", arabic: "سُورَةُ الْحَاقَّةِ", meaning: "Aniq ro'y beruvchi", ayahs: 52, juz: 29, type: "Makkiy" },
  { number: 70, name: "Maorij", arabic: "سُورَةُ الْمَعَارِجِ", meaning: "Pog'onalar", ayahs: 44, juz: 29, type: "Makkiy" },
  { number: 71, name: "Nuh", arabic: "سُورَةُ نُوحٍ", meaning: "Nuh alayhissalom", ayahs: 28, juz: 29, type: "Makkiy" },
  { number: 72, name: "Jin", arabic: "سُورَةُ الْجِنِّ", meaning: "Jinlar", ayahs: 28, juz: 29, type: "Makkiy" },
  { number: 73, name: "Muzzammil", arabic: "سُورَةُ الْمُزَّمِّلِ", meaning: "O'ranib oluvchi", ayahs: 20, juz: 29, type: "Makkiy" },
  { number: 74, name: "Muddassir", arabic: "سُورَةُ الْمُدَّثِّرِ", meaning: "Burkanib oluvchi", ayahs: 56, juz: 29, type: "Makkiy" },
  { number: 75, name: "Qiyoma", arabic: "سُورَةُ الْقِيَامَةِ", meaning: "Qiyomat", ayahs: 40, juz: 29, type: "Makkiy" },
  { number: 76, name: "Inson", arabic: "سُورَةُ الإِنْسَانِ", meaning: "Inson", ayahs: 31, juz: 29, type: "Madaniy" },
  { number: 77, name: "Mursalat", arabic: "سُورَةُ الْمُرْسَلَاتِ", meaning: "Shamollar", ayahs: 50, juz: 29, type: "Makkiy" },
  { number: 78, name: "Naba'", arabic: "سُورَةُ النَّبَإِ", meaning: "Ulug' xabar", ayahs: 40, juz: 30, type: "Makkiy" },
  { number: 79, name: "Noziot", arabic: "سُورَةُ النَّازِعَاتِ", meaning: "Jon oluvchilar", ayahs: 46, juz: 30, type: "Makkiy" },
  { number: 80, name: "Abasa", arabic: "سُورَةُ عَبَسَ", meaning: "Qosh chimirdi", ayahs: 42, juz: 30, type: "Makkiy" },
  { number: 81, name: "Takvir", arabic: "سُورَةُ التَّكْوِيرِ", meaning: "O'ralish", ayahs: 29, juz: 30, type: "Makkiy" },
  { number: 82, name: "Infitor", arabic: "سُورَةُ الإِنْفِطَارِ", meaning: "Yorilish", ayahs: 19, juz: 30, type: "Makkiy" },
  { number: 83, name: "Mutoffifun", arabic: "سُورَةُ الْمُطَفِّفِينَ", meaning: "Tarozidan uruvchilar", ayahs: 36, juz: 30, type: "Makkiy" },
  { number: 84, name: "Inshiqoq", arabic: "سُورَةُ الإِنْشِقَاقِ", meaning: "Yorilish", ayahs: 25, juz: 30, type: "Makkiy" },
  { number: 85, name: "Buruj", arabic: "سُورَةُ الْبُرُوجِ", meaning: "Burjlar", ayahs: 22, juz: 30, type: "Makkiy" },
  { number: 86, name: "Toriq", arabic: "سُورَةُ الطَّارِقِ", meaning: "Tungi yulduz", ayahs: 17, juz: 30, type: "Makkiy" },
  { number: 87, name: "A'lo", arabic: "سُورَةُ الأَعْلَى", meaning: "Eng oliy", ayahs: 19, juz: 30, type: "Makkiy" },
  { number: 88, name: "G'oshiya", arabic: "سُورَةُ الْغَاشِيَةِ", meaning: "O'rab oluvchi", ayahs: 26, juz: 30, type: "Makkiy" },
  { number: 89, name: "Fajr", arabic: "سُورَةُ الْفَجْرِ", meaning: "Tong", ayahs: 30, juz: 30, type: "Makkiy" },
  { number: 90, name: "Balad", arabic: "سُورَةُ الْبَلَدِ", meaning: "Shahar", ayahs: 20, juz: 30, type: "Makkiy" },
  { number: 91, name: "Shams", arabic: "سُورَةُ الشَّمْسِ", meaning: "Quyosh", ayahs: 15, juz: 30, type: "Makkiy" },
  { number: 92, name: "Layl", arabic: "سُورَةُ اللَّيْلِ", meaning: "Kecha", ayahs: 21, juz: 30, type: "Makkiy" },
  { number: 93, name: "Zuho", arabic: "سُورَةُ الضُّحَى", meaning: "Choshgoh", ayahs: 11, juz: 30, type: "Makkiy" },
  { number: 94, name: "Sharh", arabic: "سُورَةُ الشَّرْحِ", meaning: "Keng qilish", ayahs: 8, juz: 30, type: "Makkiy" },
  { number: 95, name: "Tiyn", arabic: "سُورَةُ التِّينِ", meaning: "Anjir", ayahs: 8, juz: 30, type: "Makkiy" },
  { number: 96, name: "Alaq", arabic: "سُورَةُ الْعَلَقِ", meaning: "Laxta qon", ayahs: 19, juz: 30, type: "Makkiy" },
  { number: 97, name: "Qadr", arabic: "سُورَةُ الْقَدْرِ", meaning: "Qadr kechasi", ayahs: 5, juz: 30, type: "Makkiy" },
  { number: 98, name: "Bayyina", arabic: "سُورَةُ الْبَيِّنَةِ", meaning: "Aniq hujjat", ayahs: 8, juz: 30, type: "Madaniy" },
  { number: 99, name: "Zalzala", arabic: "سُورَةُ الزَّلْزَلَةِ", meaning: "Zilzila", ayahs: 8, juz: 30, type: "Madaniy" },
  { number: 100, name: "Odiyot", arabic: "سُورَةُ الْعَادِيَاتِ", meaning: "Chopuvchi otlar", ayahs: 11, juz: 30, type: "Makkiy" },
  { number: 101, name: "Qoria", arabic: "سُورَةُ الْقَارِعَةِ", meaning: "Qattiq qoquvchi", ayahs: 11, juz: 30, type: "Makkiy" },
  { number: 102, name: "Takosur", arabic: "سُورَةُ التَّكَاثُرِ", meaning: "Ko'paytirish", ayahs: 8, juz: 30, type: "Makkiy" },
  { number: 103, name: "Asr", arabic: "سُورَةُ الْعَصْرِ", meaning: "Asr vaqti", ayahs: 3, juz: 30, type: "Makkiy" },
  { number: 104, name: "Humaza", arabic: "سُورَةُ الْهُمَزَةِ", meaning: "G'iybatchi", ayahs: 9, juz: 30, type: "Makkiy" },
  { number: 105, name: "Fil", arabic: "سُورَةُ الْفِيلِ", meaning: "Fil", ayahs: 5, juz: 30, type: "Makkiy" },
  { number: 106, name: "Quraysh", arabic: "سُورَةُ قُرَيْشٍ", meaning: "Quraysh", ayahs: 4, juz: 30, type: "Makkiy" },
  { number: 107, name: "Mo'un", arabic: "سُورَةُ الْمَاعُونِ", meaning: "Idish-tovoq", ayahs: 7, juz: 30, type: "Makkiy" },
  { number: 108, name: "Kavsar", arabic: "سُورَةُ الْكَوْثَرِ", meaning: "Kavsar hovuzi", ayahs: 3, juz: 30, type: "Makkiy" },
  { number: 109, name: "Kofirun", arabic: "سُورَةُ الْكَافِرُونَ", meaning: "Kofirlar", ayahs: 6, juz: 30, type: "Makkiy" },
  { number: 110, name: "Nasr", arabic: "سُورَةُ النَّصْرِ", meaning: "Yordam", ayahs: 3, juz: 30, type: "Madaniy" },
  { number: 111, name: "Masad", arabic: "سُورَةُ الْمَسَدِ", meaning: "Pishiq tola", ayahs: 5, juz: 30, type: "Makkiy" },
  { number: 112, name: "Ixlos", arabic: "سُورَةُ الإِخْلَاصِ", meaning: "Xolis tavhid", ayahs: 4, juz: 30, type: "Makkiy" },
  { number: 113, name: "Falaq", arabic: "سُورَةُ الْفَلَقِ", meaning: "Tong", ayahs: 5, juz: 30, type: "Makkiy" },
  { number: 114, name: "Nos", arabic: "سُورَةُ النَّاسِ", meaning: "Odamlar", ayahs: 6, juz: 30, type: "Makkiy" }
];

export const SURAHS = RAW_SURAHS.map((s) => ({
  ...s,
  page: SURAH_PAGES[s.number] || 1
}));

export const DAILY_ROUTINES = [
  { id: "bomdod_pora", time: "Tonggi odat", title: "Kunlik 1 pora (20 bet)", subtitle: "Bomdoddan keyin 10 bet, kechqurun 10 bet", page: 1, juz: 1, icon: "sunrise" },
  { id: "yosin", time: "Qur'onning qalbi", title: "Yosin surasi", subtitle: "440-bet · 83 oyat", page: 440, juz: 22, icon: "heart" },
  { id: "mulk", time: "Uyqudan oldin", title: "Mulk surasi", subtitle: "562-bet · 30 oyat · Qabr azobidan saqlovchi", page: 562, juz: 29, icon: "moon" },
  { id: "voqea", time: "Kechki baraka", title: "Voqea surasi", subtitle: "534-bet · 96 oyat · Rizq va baraka", page: 534, juz: 27, icon: "sparkles" },
  { id: "kahf", time: "Juma sunnati", title: "Kahf surasi", subtitle: "293-bet · 110 oyat · Ikki juma oralig'idagi nur", page: 293, juz: 15, icon: "sun" },
  { id: "amma", time: "30-pora", title: "Amma porasi (qisqa suralar)", subtitle: "582–604-betlar", page: 582, juz: 30, icon: "shield" }
];

export const RECITERS = [
  { id: "ar.alafasy", name: "Mishary Rashid Alafasy" },
  { id: "ar.husary", name: "Mahmoud Khalil Al-Husary" },
  { id: "ar.minshawi", name: "Muhammad Siddiq Al-Minshawi" }
];

const pageCache = new Map();

export function getSurahMeta(surahNumber) {
  return SURAHS.find((s) => s.number === Number(surahNumber)) || SURAHS[0];
}

export function getJuzMeta(juzNumber) {
  return JUZS_META.find((j) => j.juz === Number(juzNumber)) || JUZS_META[0];
}

/**
 * Fetches exact Madinah Mushaf page (1..604) with Tajweed color annotations!
 */
export async function getMushafPage(pageNumber) {
  const num = Math.max(1, Math.min(604, Number(pageNumber) || 1));
  if (pageCache.has(num)) return pageCache.get(num);

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const res = await fetch(`https://api.alquran.cloud/v1/page/${num}/quran-tajweed`, {
      signal: controller.signal
    });
    clearTimeout(timer);

    if (res.ok) {
      const json = await res.json();
      if (json?.code === 200 && json?.data?.ayahs?.length) {
        const ayahs = json.data.ayahs.map((a) => {
          const sMeta = getSurahMeta(a.surah.number);
          return {
            number: a.number,
            numberInSurah: a.numberInSurah,
            text: a.text,
            surahNumber: a.surah.number,
            surahName: sMeta.name,
            surahArabic: sMeta.arabic,
            juz: a.juz,
            hizbQuarter: a.hizbQuarter,
            hizb: Math.ceil((a.hizbQuarter || 1) / 4),
            sajda: Boolean(a.sajda)
          };
        });

        const first = ayahs[0];
        const last = ayahs[ayahs.length - 1];
        const payload = {
          page: num,
          juz: first.juz,
          hizb: last.hizb,
          primarySurahName: first.surahName,
          primarySurahNumber: first.surahNumber,
          ayahs,
          source: "alquran.cloud/tajweed"
        };
        pageCache.set(num, payload);
        return payload;
      }
    }
  } catch (err) {
    console.warn(`[Mushaf API] Page ${num} fetch error:`, err.message);
  }

  // Fallback for page 1 (Al-Fotiha) if offline
  return {
    page: num,
    juz: 1,
    hizb: 1,
    primarySurahName: num === 1 ? "Fotiha" : `Bet ${num}`,
    primarySurahNumber: 1,
    ayahs: [
      { number: 1, numberInSurah: 1, text: "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ", surahNumber: 1, surahName: "Fotiha", surahArabic: "سُورَةُ الْفَاتِحَةِ", juz: 1, hizb: 1 },
      { number: 2, numberInSurah: 2, text: "ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ", surahNumber: 1, surahName: "Fotiha", surahArabic: "سُورَةُ الْفَاتِحَةِ", juz: 1, hizb: 1 },
      { number: 3, numberInSurah: 3, text: "ٱلرَّحْمَٰنِ ٱلرَّحِيمِ", surahNumber: 1, surahName: "Fotiha", surahArabic: "سُورَةُ الْفَاتِحَةِ", juz: 1, hizb: 1 },
      { number: 4, numberInSurah: 4, text: "مَٰلِكِ يَوْمِ ٱلدِّينِ", surahNumber: 1, surahName: "Fotiha", surahArabic: "سُورَةُ الْفَاتِحَةِ", juz: 1, hizb: 1 },
      { number: 5, numberInSurah: 5, text: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ", surahNumber: 1, surahName: "Fotiha", surahArabic: "سُورَةُ الْفَاتِحَةِ", juz: 1, hizb: 1 },
      { number: 6, numberInSurah: 6, text: "ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ", surahNumber: 1, surahName: "Fotiha", surahArabic: "سُورَةُ الْفَاتِحَةِ", juz: 1, hizb: 1 },
      { number: 7, numberInSurah: 7, text: "صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ", surahNumber: 1, surahName: "Fotiha", surahArabic: "سُورَةُ الْفَاتِحَةِ", juz: 1, hizb: 1 }
    ],
    source: "offline-fallback"
  };
}
