const express = require('express');
const router = express.Router();
const pool = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

router.post('/register', async (req, res) => {
  const { email, password } = req.body;
  if(!email || !password) return res.status(400).json({ message:'Email and password required' });
  try{
    const [rows] = await pool.query('SELECT id FROM users WHERE email=?', [email]);
    if(rows.length) return res.status(400).json({ message:'User already exists' });
    const hash = await bcrypt.hash(password, 10);
    const [r] = await pool.query('INSERT INTO users (email, password_hash, created_at) VALUES (?,?,NOW())', [email, hash]);
    return res.json({ id: r.insertId, email });
  }catch(err){
    console.error(err);
    return res.status(500).json({ message:'Server error' });
  }
});

router.post('/login', async (req, res)=>{
  const { email, password } = req.body;
  if(!email || !password) return res.status(400).json({ message:'Email and password required' });
  try{
    const [rows] = await pool.query('SELECT id, password_hash FROM users WHERE email=?', [email]);
    if(!rows.length) return res.status(400).json({ message:'Invalid credentials' });
    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if(!ok) return res.status(400).json({ message:'Invalid credentials' });
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'shh', { expiresIn: '7d' });
    return res.json({ token });
  }catch(err){
    console.error(err);
    return res.status(500).json({ message:'Server error' });
  }
});

router.get('/me', async (req,res)=>{
  const auth = req.headers.authorization;
  if(!auth) return res.status(401).json({ message:'Unauthorized' });
  const token = auth.replace('Bearer ',''); try{
    const p = jwt.verify(token, process.env.JWT_SECRET || 'shh');
    return res.json({ userId: p.userId });
  }catch(err){ return res.status(401).json({ message:'Invalid token' }); }
});

module.exports = router;
