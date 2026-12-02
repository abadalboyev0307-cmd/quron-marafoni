# 🌙 QUR'ON MARAFONI — Telegram Bot & Mini App

**Zikr Marafoni** dizayni, tuzilishi, reytingi, haftalik rasm-hisoboti va jamoa tizimiga 1 ga 1 mos qilib yaratilgan **Qur'oni Karim marafoni** ilovasi.

## ✨ Imkoniyatlar
- **Qur'on (Asosiy ekran):**
  - Kunlik maqsad progress chizig'i va uzluksiz kunlar (**Streak 🔥**)
  - 114 ta sura — arabcha matn (`Amiri`), lotincha o'qilishi, o'zbekcha tarjima (`Shayx Muhammad Sodiq Muhammad Yusuf`) va audio tilovat (`Mishary Alafasy`, `Husary`, `Minshawi`)
  - Zikr Marafonidagi kabi aylanma islomiy naqshli tugma — bosilganda oyatni sanaydi, keyingi oyatga o'tadi va vibratsiya beradi
  - **Mashhur suralar**, **114 sura qidiruvi**, va **Shaxsiy 30 Juz Xatm** jadvali
- **Reyting:** Bugungi, haftalik va umumiy top-50 jadvali, Top-3 podium va *"eng faol X% qatorida"* hisobi
- **Kunlik:** Zikr Marafonidagi to'q-ko'k **Haftalik Hisobot PNG kartochkasi** (yuklab olish va ulashish), 7 kunlik faollik kalendari va kunlik sunnat suralar (Fotiha, Yosin, Mulk, Voqea, Muavvizot, Kahf)
- **Jamoa:** Oila yoki do'stlar bilan jamoa ochish, 6 xonali kod/havola orqali qo'shilish va **30 Juz birgalikda Xatm** qilish
- **Profil:** Kunlik maqsad, qori, shrift o'lchami, eslatma vaqti va `/taklif` referral tizimi
- **Telegram Bot:** `/start`, `/hisobot` (PNG kartochka bilan), `/taklif`, `/eslatma`, avtomatik kunlik eslatmalar va yakshanba kungi haftalik hisobotlar

---

## 💻 Lokal ishga tushirish

```bash
npm install
npm start
```

Brauzerda oching: `http://localhost:3000`

---

## 🌐 24/7 Fully Online chiqarish (Bepul — Render + PostgreSQL)

1. **`@BotFather` da bot oching:**
   - Telegramda `@BotFather` ga `/newbot` yuboring va **Bot Token**ni saqlab oling.
2. **Kodni GitHub ga yuklang:**
   - Ushbu papkani GitHub repositoryga push qiling.
3. **Render.com da 1 bosishda deploy qiling:**
   - [render.com](https://render.com) → **New +** → **Blueprint** → GitHub repongizni tanlang (`render.yaml` avtomatik Web Service + PostgreSQL bazasini yaratadi).
   - **Environment Variables** bo'limida quyidagilarni kiriting:
     - `BOT_TOKEN` = `@BotFather` bergan token
     - `BOT_USERNAME` = botingiz usernami (`@` belgisiz)
     - `WEBAPP_URL` = Render bergan HTTPS manzil (masalan: `https://quron-marafoni.onrender.com`)
     - `BOT_MODE` = `webhook`
4. **Tayyor!** Server ishga tushishi bilan webhook va Telegram chatdagi **Marafon** tugmasi avtomatik sozlanadi.

> **Maslahat (Render bepul tarifda uxlab qolmasligi uchun):** [cron-job.org](https://cron-job.org) (bepul) orqali har 10 daqiqada `https://sizning-saytingiz.onrender.com/health` manziliga GET so'rov yuborib qo'ysangiz, serveringiz 24/7 uyqusiz ishlaydi.

---

## 🐳 Docker / VPS orqali ishga tushirish

```bash
cp .env.example .env
# .env ichiga BOT_TOKEN, WEBAPP_URL, DATABASE_URL kiriting
docker build -t quron-marafoni .
docker run -d --name quron-marafoni -p 3000:3000 --env-file .env --restart unless-stopped quron-marafoni
```
