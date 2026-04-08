import express from 'express';
import {connectToDatabase} from './../lib/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const router = express.Router();
router.post('/register',  async (req, res) => {
    const { username, email, password } = req.body;
    try {
        const db = await connectToDatabase();
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (rows.length > 0) {
            return res.json({ message: 'User with this email already exists' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.query('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', [username, email, hashedPassword]);
        res.status(201).json({ message: 'User registered successfully' });

    }
        catch (error) { 
            console.error('Error occurred while registering user:', error);
            res.status(500).json({ message: 'Internal Server Error' });
        }
})

router.post('/login',  async (req, res) => {
    const { email, password } = req.body;
    try {
        const db = await connectToDatabase();
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Invalid email or password' });
        }
        const isMatch = await bcrypt.compare(password, rows[0].password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }
       const token = jwt.sign({ userId: rows[0].id }, process.env.JWT_SECRET, { expiresIn: '1h' });
       return res.status(201).json({ token: token });
    } catch (error) {
       return res.status(500).json({ message: 'Internal Server Error' });
    }
});

const verifyToken = async (req, res, next) => {
    const token = req.headers['authorization'].split(' ')[1];
    if (!token) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        return res.status(400).json({ message: 'Invalid token.' });
    }
}

router.get('/home', verifyToken, async (req, res) => {
    try {
        const db = await connectToDatabase();     
        const [rows] = await db.query('SELECT username FROM users WHERE id = ?', [req.userId]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }  
        return res.status(200).json({ message: `Welcome, ${rows[0].username}!` });
    } catch (error) {
        return res.status(500).json({ message: 'Internal Server Error' });
    }
});

export default router;