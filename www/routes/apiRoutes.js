/**
 * REST API-rutter för EGY Talk (monteras under /api i server.js).
 *
 * Förberedd enligt MVC-upplägget i Moment 6 för JSON-kommunikation.
 * Kan byggas ut vidare under slutprojektet (t.ex. för högre betyg eller Webbutveckling 2).
 */
import express from 'express';
import {
  auth,
  getAllPosts,
  getUserFromUid
} from '../models/egytalkModel.js';

const router = express.Router();

/**
 * POST /api/auth
 * Loggar in via JSON-anrop eller kontrollerar en redan aktiv session.
 */
router.post('/auth', async (req, res) => {
  const response = {
    auth: false,
    userdata: null
  };

  let user = null;

  // Om användaren redan har en aktiv session hämtas uppgifterna via uid
  if (req.session.uid) {
    user = (await getUserFromUid(req.session.uid)) || {
      uid: req.session.uid,
      username: req.session.username,
      firstname: req.session.firstname,
      surname: req.session.surname
    };

    response.auth = true;
    response.userdata = user;
    return res.json(response);
  }

  // Annars kontrolleras användarnamn och lösenord från req.body
  if (req.body.username && req.body.pwd) {
    user = await auth(req.body.username, req.body.pwd);
  }

  if (user) {
    return req.session.regenerate((err) => {
      if (err) {
        return res.status(500).json({ error: 'Sessionsfel' });
      }

      req.session.uid = user.uid;
      req.session.username = user.username;
      req.session.firstname = user.firstname;
      req.session.surname = user.surname;
      req.session.name = `${user.firstname} ${user.surname}`;

      response.auth = true;
      response.userdata = user;
      return res.json(response);
    });
  }

  return res.status(401).json(response);
});

/**
 * GET /api/posts
 * Skyddat API-exempel som returnerar alla inlägg som JSON om användaren är inloggad.
 */
router.get('/posts', async (req, res) => {
  const response = {
    auth: false,
    userdata: null
  };

  if (req.session.uid) {
    response.auth = true;
    response.userdata = await getAllPosts();
    return res.json(response);
  }

  return res.status(401).json(response);
});

// Egen kod! Lägg gärna till fler API-routes här (t.ex. GET /api/posts/:uid,
// POST /api/posts, POST /api/comments).

export default router;
