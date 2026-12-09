/**
 * EGY Talk – Webbserverns huvudfil (Node.js, Express, EJS & MariaDB).
 *
 * Här konfigureras Express, mallmotorn EJS, statiska filer, formulär-/JSON-tolkning,
 * sessionshantering och projektets routes.
 */
import 'dotenv/config';
import express from 'express';
import session from 'express-session';
import path from 'node:path';
import pageRoutes from './routes/pageRoutes.js';
import apiRoutes from './routes/apiRoutes.js';

const app = express();
const PORT = 3000;

// Ställ in EJS som mallmotor (view engine)
app.set('view engine', 'ejs');
app.set('views', path.join(import.meta.dirname, 'views'));

// Gör mappen 'public' tillgänglig för statiska filer (CSS, typsnitt, bilder, klient-JS)
// All serverkod, modeller och EJS-vyer ligger utanför webbroten för bättre säkerhet.
app.use(express.static(path.join(import.meta.dirname, 'public')));

// Tolka inskickad formulärdata (POST req.body) och JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Konfigurera sessionshantering med express-session
app.use(session({
  secret: process.env.SESSION_SECRET || 'egytalk-utvecklingsnyckel-byt-mig',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 // 1 timme
  }
}));

// Gör inloggad användare och aktuell sökväg tillgängliga i alla EJS-vyer och partials
app.use((req, res, next) => {
  res.locals.user = req.session.uid
    ? {
        uid: req.session.uid,
        username: req.session.username,
        firstname: req.session.firstname,
        surname: req.session.surname,
        name: req.session.name
      }
    : null;
  res.locals.currentPath = req.path;
  next();
});

// Koppla in sidrutter (EJS) och API-rutter (JSON)
app.use('/', pageRoutes);
app.use('/api', apiRoutes);

// Enkel 404-hantering för sidor som ännu inte har skapats
app.use((req, res) => {
  res.status(404).send('404 – Sidan hittades inte.');
});

// Starta webbservern
app.listen(PORT, () => {
  console.log(`EGY Talk-servern är igång och lyssnar på port ${PORT}`);
  console.log('Öppna http://localhost i din webbläsare');
});
