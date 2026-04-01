Aitu Clubs — Студенттік клубтарды басқару платформасы
Aitu Clubs — бұл студенттерге арналған клубтарды іздеу, оларға мүше болу және клуб ішіндегі коммуникацияны (чат, AI көмекші) басқаруға арналған толыққанды Web-қосымша. Жоба КМ04 пәні бойынша курстық жұмыс аясында орындалды.

Негізгі функциялары

Аутентификация: Пайдаланушыларды тіркеу, жүйеге кіру және рөлдерді (Admin, Leader, User) басқару.


Профиль: Пайдаланушы мәліметтерін өңдеу, құпия сөзді өзгерту және аватар жүктеу.


Клубтар: Клубтарды іздеу, сүзу, қосылуға өтініш тастау және клубтарды басқару.


Интерактивті Чат: Клуб мүшелерімен нақты уақыт режимінде сөйлесу.

AI Көмекші: Google Gemini AI негізіндегі әр клубтың сипаттамасын білетін ақылды чат-бот.


Өнімділік: Суреттерді автоматты түрде WebP форматына сығу (Sharp) және деректерді қысып жіберу (Gzip).

Адаптивтілік: iOS/Android және десктоп құрылғыларына арналған толық бейімделген дизайн.

🛠 Технологиялық стек

Frontend: React, React Router, Framer Motion (анимация), Axios, React Icons.

Backend: Node.js, Express.

Дерекқор: MySQL / PostgreSQL (Sequelize ORM арқылы).

Оңтайландыру: Sharp (суреттерді сығу), Compression (Gzip).

AI: Google Generative AI (Gemini 1.5 Flash).

Орнату және іске қосу

1. Репозиторийді көшіру
Terminal
git clone https://github.com/yourusername/aitu-clubs.git
cd aitu-clubs

2. Бэкендті баптау
Terminal
cd backend
npm install
.env файлын жасап, келесі айнымалыларды толтырыңыз:

Фрагмент кода
PORT=5000
DB_NAME=aitu_clubs
DB_USER=root
DB_PASS=yourpassword
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_key
Серверді іске қосу: npm start

3. Фронтендті баптау
Bash
cd ../frontend
npm install
npm start
API Құжаттамасы (Негізгі эндпоинттер)
Аутентификация
POST /api/auth/register — Жаңа пайдаланушыны тіркеу.

POST /api/auth/login — Жүйеге кіру (JWT токен қайтарады).

Клубтар
GET /api/clubs — Барлық клубтар тізімін алу.

POST /api/clubs — Жаңа клуб ашу (тек Admin/Leader).

DELETE /api/clubs/:id — Клубты өшіру.

Чат және AI
GET /api/messages/club/:clubId — Клуб чатының хабарламаларын алу.

POST /api/ai/ask — AI көмекшіге сұрақ қою.

Пайдаланушылар
GET /api/users/profile — Профиль мәліметтерін алу.

PUT /api/users/profile — Профильді жаңарту.

Жоба құрылымы

Plaintext
├── backend/
│   ├── controllers/    # Логика (өңдеушілер)
│   ├── models/         # Дерекқор модельдері
│   ├── routes/         # API бағыттары
│   ├── middlewares/    # Қорғау және рөлдерді тексеру
│   └── uploads/        # Оңтайландырылған суреттер
└── frontend/
    ├── src/
    │   ├── components/ # Қайта қолданылатын компоненттер
    │   ├── pages/      # Беттер (Chat, Clubs, Profile)
    │   └── utils/      # API конфигурациясы (Axios)

Орындаған:
Байған Маржан Гайратқызы — Курстық жоба, 2026 ж.