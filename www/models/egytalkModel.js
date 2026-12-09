/**
 * Modell för databasen egytalk (Model i MVC).
 *
 * Innehåller återanvändbara asynkrona databasfunktioner med prepared statements (?)
 * för att skydda mot SQL-injektioner och bcrypt för säker lösenordshantering.
 *
 * Flera funktioner är färdiga som exempel – övriga funktioner markerade med
 * "// Egen kod!" ska du färdigställa själv under projektet.
 */
import bcrypt from 'bcrypt';
import { pool } from './db.js';

/**
 * Hämtar de senaste inläggen som gjorts på EGY Talk inklusive skribentens namn.
 *
 * @returns {Promise<Array<Object>>} Array med inlägg sorterade efter datum (nyast först)
 */
export async function getAllPosts() {
  try {
    const sql = `
      SELECT post.pid, post.uid, post.post_txt, post.date,
             user.firstname, user.surname, user.username
      FROM post
      JOIN user ON post.uid = user.uid
      ORDER BY post.date DESC
      LIMIT 30
    `;
    const [rows] = await pool.execute(sql);
    return rows;
  } catch (err) {
    console.error('Fel i getAllPosts:', err.message);
    return [];
  }
}

/**
 * Hämtar inlägg för en specifik användare, sorterade efter publiceringsdatum.
 *
 * @param {string} uid Användarens unika ID (UUID)
 * @param {number} [limit=10] Max antal inlägg att hämta
 * @returns {Promise<Array<Object>>} Array med användarens inlägg
 */
export async function getPostsByUid(uid, limit = 10) {
  const posts = [];

  // Egen kod!
  // Tips: Hämta inlägg från tabellen post (gärna med JOIN mot user)
  //       där post.uid = ?, sorterade med ORDER BY post.date DESC.

  return posts;
}

/**
 * Hämtar kommentarer till ett specifikt inlägg inklusive kommentatorns namn.
 *
 * @param {number} pid Inläggets ID-nummer (post.pid)
 * @param {number} [limit=5] Max antal kommentarer att hämta
 * @returns {Promise<Array<Object>>} Array med kommentarer sorterade efter datum
 */
export async function getCommentsByPid(pid, limit = 5) {
  const comments = [];

  // Egen kod!
  // Tips: Gör en JOIN mellan tabellerna comment och user via uid,
  //       filtrera med WHERE comment.pid = ? och sortera med ORDER BY comment.date ASC.

  return comments;
}

/**
 * Kontrollerar användarnamn och lösenord mot databasen egytalk.
 * Returnerar användardata (aldrig lösenordshashen) eller null vid fel uppgifter.
 *
 * @param {string} username Användarnamn
 * @param {string} password Lösenord i klartext
 * @returns {Promise<Object|null>} Användarobjekt eller null om inloggning misslyckas
 */
export async function auth(username, password) {
  const cleanUser = (username || '').trim();

  if (!cleanUser || !password) {
    return null;
  }

  try {
    const sql = 'SELECT * FROM user WHERE username = ?';
    const [rows] = await pool.execute(sql, [cleanUser]);

    if (rows.length === 1) {
      const dbUser = rows[0];
      const match = await bcrypt.compare(password, dbUser.password);

      if (match) {
        return {
          uid: dbUser.uid,
          username: dbUser.username,
          firstname: dbUser.firstname,
          surname: dbUser.surname
        };
      }
    }
  } catch (err) {
    console.error('Fel i auth:', err.message);
  }

  return null;
}

/**
 * Hämtar användardata för en användare utifrån ett specifikt användar-ID.
 * Viktigt: Hämta aldrig kolumnen password!
 *
 * @param {string} uid Användarens unika ID (UUID)
 * @returns {Promise<Object|null>} Användardata eller null om ingen användare hittas
 */
export async function getUserFromUid(uid) {
  let user = null;

  // Egen kod!
  // Tips: SELECT uid, firstname, surname, username FROM user WHERE uid = ?

  return user;
}

/**
 * Skapar ett nytt inlägg i tabellen post.
 *
 * @param {string} uid Användar-ID för den som skriver inlägget
 * @param {string} postTxt Textinnehållet i inlägget
 * @returns {Promise<boolean>} true om inlägget sparades, annars false
 */
export async function addPost(uid, postTxt) {
  const cleanText = (postTxt || '').trim();

  if (!uid || !cleanText) {
    return false;
  }

  try {
    const sql = 'INSERT INTO post (uid, post_txt, date) VALUES (?, ?, NOW())';
    const [result] = await pool.execute(sql, [uid, cleanText]);
    return result.affectedRows === 1;
  } catch (err) {
    console.error('Fel i addPost:', err.message);
    return false;
  }
}

/**
 * Lägger till en ny kommentar till ett inlägg i tabellen comment.
 *
 * @param {string} uid Användar-ID för den som skriver kommentaren
 * @param {number} pid Inläggets ID (post.pid) som kommenteras
 * @param {string} commentTxt Kommentarstext
 * @returns {Promise<boolean>} true om kommentaren sparades, annars false
 */
export async function addComment(uid, pid, commentTxt) {
  const cleanPid = Number(pid);
  const cleanComment = (commentTxt || '').trim();

  if (!uid || !Number.isInteger(cleanPid) || !cleanComment) {
    return false;
  }

  // Egen kod!
  // Tips: INSERT INTO comment (pid, uid, comment_txt, date) VALUES (?, ?, ?, NOW())

  return false;
}

/**
 * Lägger till en ny användare i tabellen user med hashat lösenord.
 *
 * @param {string} firstname Förnamn
 * @param {string} surname Efternamn
 * @param {string} username Användarnamn (måste vara unikt)
 * @param {string} password Lösenord i klartext
 * @returns {Promise<boolean>} true om användaren skapades, annars false
 */
export async function addUser(firstname, surname, username, password) {
  const cleanFirstname = (firstname || '').trim();
  const cleanSurname = (surname || '').trim();
  const cleanUsername = (username || '').trim();

  if (!cleanFirstname || !cleanSurname || !cleanUsername || !password) {
    return false;
  }

  // Hasha lösenordet med bcrypt (kostnadsfaktor 10) innan det sparas i databasen
  const hashedPassword = await bcrypt.hash(password, 10);

  // Egen kod!
  // Tips: INSERT INTO user (uid, firstname, surname, username, password)
  //       VALUES (UUID(), ?, ?, ?, ?)
  // Glöm inte try/catch eftersom username har UNIQUE-begränsning i databasen.

  return false;
}

/**
 * Söker efter användare baserat på förnamn, efternamn eller användarnamn.
 *
 * @param {string} searchWord Sökord från sökformuläret
 * @returns {Promise<Array<Object>>} Array med matchande användare (utan lösenord)
 */
export async function findUsers(searchWord) {
  const cleanSearch = (searchWord || '').trim();

  if (!cleanSearch) {
    return [];
  }

  try {
    const pattern = `%${cleanSearch}%`;
    const sql = `
      SELECT uid, firstname, surname, username
      FROM user
      WHERE firstname LIKE ? OR surname LIKE ? OR username LIKE ?
      ORDER BY firstname, surname
    `;
    const [rows] = await pool.execute(sql, [pattern, pattern, pattern]);
    return rows;
  } catch (err) {
    console.error('Fel i findUsers:', err.message);
    return [];
  }
}
