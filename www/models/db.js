/**
 * Databasanslutning till MariaDB med anslutningspool (mysql2/promise).
 *
 * Uppgifterna läses från miljövariabler i .env (skickas in via docker-compose.yml).
 * Använd aldrig root-användaren från din webbapplikation i skarpa projekt.
 */
import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'mariadb',
  user: process.env.DB_USER || 'egytalk',
  password: process.env.DB_PASSWORD || '12345',
  database: process.env.DB_NAME || 'egytalk',
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10
});
