# EGY Talk – Projektmall (Node.js, Express, EJS & MariaDB)

Projektmall för slutprojektet **EGY Talk** i kursen **Webbserverprogrammering 1**.

Mallen bygger på kursens Docker-miljö (`Node.js`, `Express`, `EJS`, `MariaDB` och `phpMyAdmin`) och är uppbyggd enligt **MVC-arkitekturen** (*Model–View–Controller*) med modern **ES Modules (`import`/`export`)**-syntax. En del grundfiler, design, sidmallar och exempelfunktioner är färdiga, medan centrala delar markerade med `// Egen kod!` ska byggas vidare av dig.

> **Viktigt – databasen `egytalk`:**
> Projektet använder databasen **`egytalk`** som skapades i **Moment 5** (`user`, `post` och `comment`). Importera din `.sql`-export från Moment 5/6 i phpMyAdmin direkt efter att du har startat miljön (se steg 2 i snabbstarten nedan).

---

## 📦 Vad ingår i miljön?

| Tjänst | Container | Adress i webbläsaren | Beskrivning |
| :--- | :--- | :--- | :--- |
| **Node.js & Express** | `node-server` | `http://localhost` (port 80) | Backend-server som kör din JavaScript-kod och renderar EJS-sidor. |
| **phpMyAdmin** | `pma` | `http://localhost:8080` | Grafiskt webbgränssnitt för att skapa och hantera databaser och tabeller. |
| **MariaDB** | `mariadb` | `mariadb:3306` (internt) | Relationsdatabas för lagring av data. Lagras direkt i mappen `db/`. |

---

## 🚀 Snabbstart

1. **Starta miljön:**
   Öppna terminalen i projektmappen och kör:
   ```bash
   docker compose up -d
   ```
   *(Första gången installeras nödvändiga npm-paket automatiskt i containern via `npm install`, inklusive `express`, `ejs`, `express-session`, `mysql2` och `bcrypt`.)*

2. **Importera databasen `egytalk` (från Moment 5) i phpMyAdmin:**
   Första gången miljön startas skapas automatiskt en tom databas **`egytalk`** (`utf8mb4_swedish_ci`) och databasanvändaren **`egytalk`** (`12345`).
   * Exportera din `egytalk`-databas som en `.sql`-fil från ditt projekt i **Moment 5** (eller **Moment 6**).
   * Öppna phpMyAdmin på [http://localhost:8080](http://localhost:8080) (**Användarnamn:** `root`, **Lösenord:** `12345`, **Server:** `mariadb`).
   * Välj databasen **`egytalk`** i vänstermenyn, klicka på fliken **Importera** och läs in din `.sql`-fil *(eller skapa tabellerna enligt avsnittet **Databasen `egytalk`** längre ned)*.

3. **Besök webbplatsen:**
   Öppna [http://localhost](http://localhost) i din webbläsare. Du möts av startsidan för **EGY Talk** och kan direkt testa att logga in med en användare från din importerade databas.

4. **Se serverloggar och felmeddelanden i realtid:**
   ```bash
   docker compose logs -f node-server
   ```
   *(Avsluta loggläsaren med `Ctrl+C`)*

5. **Stoppa miljön när du är klar för dagen:**
   ```bash
   docker compose down
   ```

---

## 📁 Mappstruktur (MVC)

```text
├── docker-compose.yml              # Containrar (node-server, mariadb, pma) med UTF-8 (utf8mb4)
├── .env                            # Portar, databasuppgifter och sessionsnyckel
├── db/                             # MariaDB-databasens filer sparas lokalt här
└── www/
    ├── package.json                # Node-beroenden ("type": "module")
    ├── nodemon.json                # Automatisk omstart vid ändringar i kod och vyer
    ├── server.js                   # Express-konfiguration, sessioner, middleware & rutter
    ├── models/
    │   ├── db.js                   # Anslutningspool till MariaDB (mysql2/promise, utf8mb4)
    │   └── egytalkModel.js         # Databasfunktioner (4 färdiga exempel + 5 "// Egen kod!")
    ├── controllers/
    │   └── authController.js       # Inloggning, utloggning, registrering och requireAuth
    ├── routes/
    │   ├── pageRoutes.js           # Sidrutter (/, /flow, /login, /register, /logout m.fl.)
    │   └── apiRoutes.js            # Förberedd REST API-mall under /api (Moment 6)
    ├── views/
    │   ├── partials/
    │   │   ├── header.ejs          # Sidhuvud med logga och villkorlig meny
    │   │   ├── nav.ejs             # Sökfält, navigering och utloggning (POST)
    │   │   ├── footer.ejs          # Sidfot som visar inloggad användare
    │   │   └── signUp.ejs          # Registreringsformulär & login-knapp på startsidan
    │   ├── index.ejs               # Startsida (signUp om utloggad, eget innehåll om inloggad)
    │   ├── flow.ejs                # Flödessida (/flow)
    │   └── login.ejs               # Inloggningssida (/login)
    └── public/                     # Statiska filer (enda mappen som är direkt publik)
        ├── favicon.png
        ├── css/
        │   ├── style.css           # Färdig CSS för EGY Talk
        │   ├── style.scss          # Sass-källfil
        │   └── fonts/              # Typsnitt (SakerSans)
        ├── images/                 # Bilder och ikoner till EGY Talk
        └── js/main.js              # Klientsides-JavaScript (vid behov)
```

---

## 🧩 Vad är färdigt – och vad ska du bygga själv?

### Färdigt i mallen
* **Design och resurser:** CSS (`style.css`/`style.scss`), typsnitt, bilder och layout-partials (`header.ejs`, `nav.ejs`, `footer.ejs`, `signUp.ejs`).
* **Server & sessioner:** `www/server.js` konfigurerar Express, EJS, `express-session` (med `httpOnly` och `sameSite: 'lax'`) samt gör `user` och `currentPath` tillgängliga i alla EJS-vyer via `res.locals`.
* **Databasanslutning:** `www/models/db.js` ansluter med `mysql2/promise` och `charset: 'utf8mb4'` som användaren `egytalk`.
* **Exempelfunktioner i modellen (`www/models/egytalkModel.js`):** `getAllPosts()`, `auth()`, `addPost()` och `findUsers()`.
* **In- och utloggning (`www/controllers/authController.js`):** `loginUser()` (med `bcrypt.compare` och `req.session.regenerate()`), `logoutUser()` och skydds-middleware `requireAuth`.
* **API-grund (`www/routes/apiRoutes.js`):** `POST /api/auth` och skyddad `GET /api/posts`.

### Markerade med `// Egen kod!` (att slutföra)
* **`www/models/egytalkModel.js`:** `getPostsByUid()`, `getCommentsByPid()`, `getUserFromUid()`, `addComment()` och `addUser()`.
* **`www/controllers/authController.js`:** Slutför `registerUser()` så att nya konton sparas i databasen via `addUser()`.
* **`www/routes/pageRoutes.js`:** Koppla ihop vyer och modellfunktioner för startsida (`/`), flöde (`/flow`), vänner (`/friends`), sökning (`/search`), inställningar (`/preferences`), samt formulär för att publicera inlägg (`POST /post`) och kommentarer (`POST /comment`).
* **`www/views/`:** Färdigställ `index.ejs` och `flow.ejs` samt skapa de ytterligare EJS-vyer och partials (t.ex. kommentarsformulär, sökresultat, inställningar) som din webbplats behöver.

---

## 🗄️ Databasen `egytalk`

Databasen **`egytalk`** skapades i **Moment 5** och kan enkelt **importeras** till detta projekt:

1. Exportera din `egytalk`-databas som en `.sql`-fil i phpMyAdmin från ditt projekt i Moment 5 eller Moment 6.
2. Starta denna projektmiljö med `docker compose up -d` (första gången skapar MariaDB automatiskt en tom databas **`egytalk`** med `utf8mb4_swedish_ci` och databasanvändaren **`egytalk`** med lösenord `12345`).
3. Öppna phpMyAdmin ([http://localhost:8080](http://localhost:8080)), välj databasen **`egytalk`** i vänstermenyn och gå till fliken **Importera** för att läsa in din `.sql`-fil.

Om du i stället skapar tabellerna från grunden i phpMyAdmin behöver **`egytalk`** följande tabeller (med referensintegritet / Foreign Keys enligt Moment 5):

* **`user`**: `uid` (`CHAR(36)`, `PRIMARY`), `firstname` (`VARCHAR(40)`), `surname` (`VARCHAR(40)`), `username` (`VARCHAR(30)`, `UNIQUE`), `password` (`VARCHAR(80)`).
* **`post`**: `pid` (`INT UNSIGNED`, `PRIMARY`, `AUTO_INCREMENT`), `uid` (`CHAR(36)`, `FK → user.uid`), `post_txt` (`TEXT`), `date` (`DATETIME`).
* **`comment`**: `cid` (`INT UNSIGNED`, `PRIMARY`, `AUTO_INCREMENT`), `pid` (`INT UNSIGNED`, `FK → post.pid`), `uid` (`CHAR(36)`, `FK → user.uid`), `comment_txt` (`TEXT`), `date` (`DATETIME`).

> **Tips – skapa ett hashat testlösenord med `bcrypt`:**
> Om du lägger in en testanvändare manuellt i phpMyAdmin (med `UUID()` för `uid`), generera lösenordshashen i terminalen med:
> ```bash
> docker compose exec node-server node -e "import('bcrypt').then(async ({default: b}) => console.log(await b.hash('12345', 10)))"
> ```

---

## ✅ Checklista mot projektkraven

* **Kodstandard & dokumentation:** Använd tydliga variabel- och funktionsnamn, konsekventa indrag, JSDoc-kommentarer och dela upp koden i logiska moduler (MVC).
* **Säkerhet:** Använd alltid prepared statements (`?`) i SQL, `<%= ... %>` i EJS (XSS-skydd), `bcrypt` för lösenord och `req.session.regenerate()` vid inloggning.
* **Teckenkodning:** Håll konsekvent UTF-8 (`<meta charset="UTF-8">` i alla `.ejs`-filer och `utf8mb4` i MariaDB/`db.js`) så att `å, ä, ö` fungerar felfritt.
* **Sessioner:** Använd `express-session` för inloggning och behörighetskontroll på skyddade sidor.

---

## 🛠️ Felsökning

* **Port 80 eller 8080 är upptagen:**
  Ändra `PORT` och/eller `PMA_PORT` i filen `.env` (t.ex. `PORT=3000`, `PMA_PORT=8081`) och kör `docker compose up -d` igen.
* **Servern startar om automatiskt:**
  Nodemon övervakar `server.js`, `models/`, `controllers/`, `routes/`, `views/` och `public/`. Spara bara din fil och uppdatera webbläsaren.
