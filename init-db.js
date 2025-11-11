import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the dummy data from db.json
const dbJsonPath = join(__dirname, '..', 'db.json');
const dbJson = JSON.parse(readFileSync(dbJsonPath, 'utf-8'));

// Initialize database
const db = new Database(join(__dirname, 'database.sqlite'));

// Create table
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL,
    label TEXT DEFAULT '',
    data TEXT NOT NULL
  )
`);

// Clear existing data
db.exec('DELETE FROM products');

// Insert dummy data
const insertStmt = db.prepare('INSERT INTO products (id, date, label, data) VALUES (?, ?, ?, ?)');

const insertMany = db.transaction((products) => {
  for (const product of products) {
    insertStmt.run(
      product.id,
      product.date,
      product.label || '',
      JSON.stringify(product.data)
    );
  }
});

insertMany(dbJson.products);

console.log(`✅ Database initialized with ${dbJson.products.length} products`);
db.close();

