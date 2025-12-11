const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Database Setup
const dbPath = path.resolve(__dirname, 'library.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database ' + dbPath + ': ' + err.message);
    } else {
        console.log('Connected to the SQLite database.');
        db.run(`CREATE TABLE IF NOT EXISTS books (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            author TEXT NOT NULL,
            year INTEGER,
            genre TEXT,
            available BOOLEAN DEFAULT 1
        )`, (err) => {
            if (err) {
                console.error("Error creating table: " + err.message);
            }
        });
    }
});

// Routes

// Get all books
app.get('/books', (req, res) => {
    const sql = "SELECT * FROM books";
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(400).json({"error": err.message});
            return;
        }
        res.json({
            "message": "success",
            "data": rows
        });
    });
});

// Add a new book
app.post('/books', (req, res) => {
    const { title, author, year, genre } = req.body;
    const sql = "INSERT INTO books (title, author, year, genre) VALUES (?,?,?,?)";
    const params = [title, author, year, genre];
    db.run(sql, params, function (err, result) {
        if (err) {
            res.status(400).json({"error": err.message});
            return;
        }
        res.json({
            "message": "success",
            "data": req.body,
            "id": this.lastID
        });
    });
});

// Update book availability (Loan/Return)
app.patch('/books/:id', (req, res) => {
    const { available } = req.body;
    const sql = "UPDATE books SET available = ? WHERE id = ?";
    const params = [available ? 1 : 0, req.params.id];
    db.run(sql, params, function(err) {
        if (err) {
            res.status(400).json({"error": err.message});
            return;
        }
        res.json({
            "message": "success",
            "changes": this.changes
        });
    });
});

// Delete a book
app.delete('/books/:id', (req, res) => {
    const sql = "DELETE FROM books WHERE id = ?";
    const params = [req.params.id];
    db.run(sql, params, function(err) {
        if (err) {
            res.status(400).json({"error": err.message});
            return;
        }
        res.json({"message": "deleted", changes: this.changes});
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
