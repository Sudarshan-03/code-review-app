import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'reviews.db');

// Initialize database
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Create reviews table
db.exec(`
  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL,
    language TEXT,
    code_length INTEGER,
    analysis TEXT NOT NULL,
    score INTEGER,
    summary TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Prepared statements for better performance
const statements = {
    insertReview: db.prepare(`
    INSERT INTO reviews (filename, language, code_length, analysis, score, summary)
    VALUES (?, ?, ?, ?, ?, ?)
  `),

    getReview: db.prepare(`
    SELECT * FROM reviews WHERE id = ?
  `),

    getAllReviews: db.prepare(`
    SELECT id, filename, language, score, summary, created_at 
    FROM reviews 
    ORDER BY created_at DESC
  `),

    deleteReview: db.prepare(`
    DELETE FROM reviews WHERE id = ?
  `)
};

export const createReview = (filename, language, codeLength, analysis, score, summary) => {
    const info = statements.insertReview.run(filename, language, codeLength, JSON.stringify(analysis), score, summary);
    return info.lastInsertRowid;
};

export const getReview = (id) => {
    const review = statements.getReview.get(id);
    if (review) {
        review.analysis = JSON.parse(review.analysis);
    }
    return review;
};

export const getAllReviews = () => {
    return statements.getAllReviews.all();
};

export const deleteReview = (id) => {
    const info = statements.deleteReview.run(id);
    return info.changes > 0;
};

export default db;
