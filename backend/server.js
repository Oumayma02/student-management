const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();

app.use(cors());
app.use(express.json());

let db;

async function connectDB() {
    while (true) {
        try {
            db = await mysql.createPool({
                host: 'db',
                user: 'root',
                password: 'root',
                database: 'students_db',
                waitForConnections: true,
                connectionLimit: 10,
                queueLimit: 0
            });

            await db.query('SELECT 1');

            console.log('MySQL Connected');
            break;

        } catch (err) {
            console.log('Waiting for MySQL...');
            await new Promise(resolve => setTimeout(resolve, 5000));
        }
    }
}

connectDB();

app.get('/students', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM students');
        res.send(rows);
    } catch (err) {
        res.status(500).send(err);
    }
});

app.post('/students', async (req, res) => {
    try {
        const { name, email } = req.body;

        await db.query(
            'INSERT INTO students(name,email) VALUES (?,?)',
            [name, email]
        );

        res.send('Student Added');

    } catch (err) {
        res.status(500).send(err);
    }
});

app.delete('/students/:id', async (req, res) => {
    try {
        await db.query(
            'DELETE FROM students WHERE id=?',
            [req.params.id]
        );

        res.send('Student Deleted');

    } catch (err) {
        res.status(500).send(err);
    }
});

app.get('/stats', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT COUNT(*) as total FROM students'
        );

        res.send(rows);

    } catch (err) {
        res.status(500).send(err);
    }
});

app.listen(3000, () => {
    console.log('Server running on port 3000');
});
