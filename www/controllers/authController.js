/**
 * Controller för autentisering och sessionshantering (Controller i MVC).
 *
 * Motsvarar ctrlFunctions.php från PHP-mallen: hanterar inloggning,
 * utloggning, registrering samt skydd av privata routes med middleware.
 */
import { auth, addUser } from '../models/egytalkModel.js';

/**
 * Kontrollerar användarnamn och lösenord och skapar en ny session vid lyckad inloggning.
 * Förnyar sessions-ID med req.session.regenerate() som skydd mot Session Fixation.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
export async function loginUser(req, res) {
  const username = (req.body.user || '').trim();
  const password = req.body.pwd || '';

  if (!username || !password) {
    return res.status(400).render('login', {
      error: 'Fyll i både användarnamn och lösenord.'
    });
  }

  const user = await auth(username, password);

  if (user) {
    return req.session.regenerate((err) => {
      if (err) {
        console.error('Sessionsfel vid inloggning:', err);
        return res.status(500).render('login', {
          error: 'Ett tekniskt fel uppstod vid inloggning.'
        });
      }

      req.session.uid = user.uid;
      req.session.username = user.username;
      req.session.firstname = user.firstname;
      req.session.surname = user.surname;
      req.session.name = `${user.firstname} ${user.surname}`;

      return res.redirect('/');
    });
  }

  return res.status(401).render('login', {
    error: 'Felaktigt användarnamn eller lösenord.'
  });
}

/**
 * Registrerar en ny användare via formuläret på startsidan.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
export async function registerUser(req, res) {
  const { firstname, surname, user, pwd } = req.body;

  if (!firstname?.trim() || !surname?.trim() || !user?.trim() || !pwd) {
    return res.status(400).render('index', {
      error: 'Alla fält måste fyllas i för att skapa konto.'
    });
  }

  // Egen kod!
  // Tips: Färdigställ addUser() i models/egytalkModel.js och anropa den här:
  //   const created = await addUser(firstname, surname, user, pwd);
  //   if (created) return res.redirect('/login');
  //   return res.status(400).render('index', { error: 'Användarnamnet är redan upptaget.' });
  await addUser(firstname, surname, user, pwd);

  return res.status(501).render('index', {
    error: 'Registrering är inte färdigställd ännu (se addUser i models/egytalkModel.js och registerUser i controllers/authController.js).'
  });
}

/**
 * Loggar ut användaren genom att förstöra sessionen och rensa sessions-cookien.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
export function logoutUser(req, res) {
  req.session.destroy((err) => {
    if (err) {
      console.error('Fel vid utloggning:', err);
    }

    res.clearCookie('connect.sid');
    return res.redirect('/');
  });
}

/**
 * Middleware som skyddar routes som kräver inloggning.
 * Skickar utloggade besökare vidare till inloggningssidan.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export function requireAuth(req, res, next) {
  if (!req.session.uid) {
    return res.redirect('/login');
  }

  return next();
}
