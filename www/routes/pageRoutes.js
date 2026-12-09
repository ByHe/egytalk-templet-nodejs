/**
 * Sidrutter (Page Routes) för EGY Talk.
 *
 * Kopplar URL-adresser i webbläsaren till rätt controller/modell och EJS-vy.
 * Motsvarar sidorna i www/public/ i den tidigare PHP-mallen.
 */
import express from 'express';
import {
  loginUser,
  logoutUser,
  registerUser,
  requireAuth
} from '../controllers/authController.js';
import {
  getAllPosts,
  getPostsByUid,
  getCommentsByPid,
  addPost,
  addComment,
  findUsers
} from '../models/egytalkModel.js';

const router = express.Router();

// Startsida: visar användarens sida om inloggad, annars registreringsformuläret (signUp)
router.get('/', async (req, res) => {
  if (req.session.uid) {
    // Egen kod!
    // Tips: Hämta t.ex. inloggad användares inlägg med getPostsByUid(req.session.uid)
    //       och kommentarer med getCommentsByPid(post.pid), och skicka med till index.ejs.
    return res.render('index', { error: null });
  }

  return res.render('index', { error: null });
});

// Flöde (/flow): visar flödet med inlägg
router.get('/flow', async (req, res) => {
  if (req.session.uid) {
    // Egen kod!
    // Tips: Hämta alla inlägg med const posts = await getAllPosts();
    //       och skicka med dem till flow.ejs: res.render('flow', { posts });
    return res.render('flow', { posts: [] });
  }

  return res.render('flow', { posts: [] });
});

// Inloggningssida
router.get('/login', (req, res) => {
  if (req.session.uid) {
    return res.redirect('/');
  }

  return res.render('login', { error: null });
});

// Hantera inloggning, registrering och utloggning
router.post('/login', loginUser);
router.post('/register', registerUser);
router.post('/logout', logoutUser);

// =============================================================================
// Egen kod! Bygg vidare med fler routes för EGY Talk nedan.
// Använd gärna middlewaren requireAuth för sidor som kräver inloggning.
// =============================================================================

// Exempel: Söka användare (GET /search?searchUsr=...)
// router.get('/search', requireAuth, async (req, res) => {
//   const searchWord = req.query.searchUsr || '';
//   const users = await findUsers(searchWord);
//   res.render('search', { users, searchWord });
// });

// Exempel: Vänner (GET /friends)
// router.get('/friends', requireAuth, async (req, res) => { ... });

// Exempel: Inställningar (GET /preferences)
// router.get('/preferences', requireAuth, async (req, res) => { ... });

// Exempel: Skapa nytt inlägg (POST /post)
// router.post('/post', requireAuth, async (req, res) => {
//   await addPost(req.session.uid, req.body.post_txt);
//   res.redirect('/flow');
// });

// Exempel: Skapa ny kommentar (POST /comment)
// router.post('/comment', requireAuth, async (req, res) => {
//   await addComment(req.session.uid, req.body.pid, req.body.comment);
//   res.redirect('/flow');
// });

export default router;
