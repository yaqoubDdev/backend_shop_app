import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import logger from './logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 2000;

// Middleware
app.use(cors());
app.use(express.json());

// HTTP request logging middleware
app.use(morgan('combined', {
  stream: {
    write: (message) => logger.info(message.trim())
  }
}));

// Initialize database
const db = new Database(join(__dirname, 'database.sqlite'));

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL,
    label TEXT DEFAULT '',
    data TEXT NOT NULL
  )
`);

// Helper function to generate unique ID
function generateId() {
  return Math.random().toString(36).substring(2, 6);
}

// GET /products - Get all products
app.get('/products', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM products ORDER BY id');
    const rows = stmt.all();
    
    // Parse JSON data for each row
    const products = rows.map(row => ({
      id: row.id,
      date: row.date,
      label: row.label || '',
      data: JSON.parse(row.data)
    }));
    
    logger.info(`Fetched ${products.length} products`);
    res.json(products);
  } catch (error) {
    logger.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// POST /products - Create a new product order
app.post('/products', (req, res) => {
  try {
    const { date, label = '', data } = req.body;
    
    if (!date || !data || !Array.isArray(data)) {
      return res.status(400).json({ error: 'Invalid request. date and data (array) are required.' });
    }
    
    const id = generateId();
    const dataJson = JSON.stringify(data);
    
    const stmt = db.prepare('INSERT INTO products (id, date, label, data) VALUES (?, ?, ?, ?)');
    stmt.run(id, date, label, dataJson);
    
    const newProduct = {
      id,
      date,
      label,
      data
    };
    
    logger.info(`Created product with id: ${id}`);
    res.status(201).json(newProduct);
  } catch (error) {
    logger.error('Error creating product:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// GET /products/:id - Get a single product by ID
app.get('/products/:id', (req, res) => {
  try {
    const { id } = req.params;
    const stmt = db.prepare('SELECT * FROM products WHERE id = ?');
    const row = stmt.get(id);
    
    if (!row) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    const product = {
      id: row.id,
      date: row.date,
      label: row.label || '',
      data: JSON.parse(row.data)
    };
    
    logger.info(`Fetched product with id: ${id}`);
    res.json(product);
  } catch (error) {
    logger.error(`Error fetching product with id ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// DELETE /products/:id - Delete a product by ID
app.delete('/products/:id', (req, res) => {
  try {
    const { id } = req.params;
    const stmt = db.prepare('DELETE FROM products WHERE id = ?');
    const result = stmt.run(id);
    
    if (result.changes === 0) {
      logger.warn(`Product with id ${id} not found for deletion`);
      return res.status(404).json({ error: 'Product not found' });
    }
    
    logger.info(`Deleted product with id: ${id}`);
    res.status(204).send();
  } catch (error) {
    logger.error(`Error deleting product with id ${id}:`, error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// Start server
app.listen(PORT, () => {
  logger.info(`Server is running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  logger.info('Received SIGINT, shutting down gracefully...');
  db.close();
  logger.info('Database connection closed');
  process.exit(0);
});

