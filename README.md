# Shop App Backend

Express.js backend API for the shop-react-app with SQLite database.

## Features

- RESTful API endpoints for product orders
- SQLite database for data persistence
- CORS enabled for frontend integration
- Error handling and validation

## Setup

1. Install dependencies:
```bash
cd backend
npm install
```

2. Initialize the database with dummy data:
```bash
npm run init-db
```

3. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

The server will run on `http://localhost:2000`

## API Endpoints

### GET /products
Get all product orders.

**Response:**
```json
[
  {
    "id": "a1b2",
    "date": "15/1/2025 -- 10:30:45",
    "label": "Morning Sales",
    "data": [
      {
        "name": "Sugar",
        "price": 25,
        "qt": 10
      }
    ]
  }
]
```

### POST /products
Create a new product order.

**Request Body:**
```json
{
  "date": "15/1/2025 -- 10:30:45",
  "label": "Morning Sales",
  "data": [
    {
      "name": "Sugar",
      "price": 25,
      "qt": 10
    }
  ]
}
```

**Response:**
Returns the created product order with generated ID.

### GET /products/:id
Get a single product order by ID.

### DELETE /products/:id
Delete a product order by ID.

## Database

The database is stored in `database.sqlite` in the backend directory. The schema includes:

- `id` (TEXT PRIMARY KEY): Unique identifier
- `date` (TEXT): Date string
- `label` (TEXT): Optional label/name for the order
- `data` (TEXT): JSON string of product array

## Environment Variables

- `PORT`: Server port (default: 2000)

