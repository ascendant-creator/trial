console.log("Server script starting...");

const express = require('express');
const cors = require('cors');
require('dotenv').config();
const mysql = require('mysql2/promise');

console.log("Dependencies loaded. Attempting to create MySQL pool...");

// --- MySQL Connection Pool ---
try {
    const pool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
    });
    
    console.log("MySQL pool created successfully.");

    const app = express();
    const port = process.env.PORT || 3001;

    // Middleware
    app.use(cors());
    app.use(express.json());
// --- NEW AUTHENTICATION ENDPOINTS ---

// User Registration
app.post('/api/auth/register', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required." });
    }

    try {
        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Store user in the database
        const sql = 'INSERT INTO users (email, password) VALUES (?, ?)';
        const [result] = await pool.query(sql, [email, hashedPassword]);

        res.status(201).json({ message: "User registered successfully!", userId: result.insertId });

    } catch (error) {
        // Check for duplicate email error
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: "Email already exists." });
        }
        console.error("Registration error:", error);
        res.status(500).json({ message: "Server error during registration." });
    }
});


// User Login
const jwt = require('jsonwebtoken'); // Add this at the top with other requires
const bcrypt = require('bcryptjs');  // Add this at the top too

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required." });
    }

    try {
        // Find the user by email
        const sql = 'SELECT * FROM users WHERE email = ?';
        const [users] = await pool.query(sql, [email]);

        if (users.length === 0) {
            return res.status(401).json({ message: "Invalid credentials." });
        }

        const user = users[0];

        // Compare the provided password with the stored hash
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials." });
        }

        // Create a JWT
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            'your_jwt_secret_key', // Replace with a strong secret key in your .env file
            { expiresIn: '1h' }
        );

        res.json({ message: "Login successful!", token });

    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ message: "Server error during login." });
    }
});
    // --- API Endpoints ---

    // Get all quizzes
    app.get('/api/quizzes', async (req, res) => {
        try {
            const [rows] = await pool.query('SELECT id, title, description FROM quizzes');
            res.json(rows);
        } catch (error) {
            console.error("Failed to fetch quizzes:", error);
            res.status(500).json({ error: "Database error" });
        }
    });

    // Get all questions for a specific quiz
    app.get('/api/quizzes/:quizId/questions', async (req, res) => {
        const { quizId } = req.params;
        try {
            const sql = 'SELECT id, question_text, options FROM questions WHERE quiz_id = ?';
            const [rows] = await pool.query(sql, [quizId]);
            const questions = rows.map(q => ({
                ...q,
                options: JSON.parse(q.options)
            }));
            res.json(questions);
        } catch (error) {
            console.error("Failed to fetch questions:", error);
            res.status(500).json({ error: "Database error" });
        }
    });

    // Submit a quiz and get the score
    app.post('/api/quizzes/submit', async (req, res) => {
        const { quizId, answers } = req.body;
        try {
            const questionIds = Object.keys(answers);
            if (questionIds.length === 0) {
                return res.status(400).json({ error: "No answers provided" });
            }
            const sql = `SELECT id, correct_answer FROM questions WHERE quiz_id = ? AND id IN (?)`;
            const [correctAnswersData] = await pool.query(sql, [quizId, questionIds]);
            let score = 0;
            correctAnswersData.forEach(correctAnswer => {
                if (answers[correctAnswer.id] === correctAnswer.correct_answer) {
                    score++;
                }
            });
            res.json({ score, total: correctAnswersData.length });
        } catch (error) {
            console.error("Failed to submit quiz:", error);
            res.status(500).json({ error: "Database error" });
        }
    });

    app.listen(port, () => {
        console.log(`🚀 Server is running on http://localhost:${port}`);
    });

} catch (error) {
    console.error("!!! A critical error occurred during startup:", error);
}