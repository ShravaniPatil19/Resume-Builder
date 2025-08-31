const express = require('express');
const router = express.Router();
const pool = require('../db');
const jwt = require('jsonwebtoken');

function auth(req,res,next){
  const auth = req.headers.authorization;
  if(!auth) return res.status(401).json({ message:'Unauthorized' });
  const token = auth.replace('Bearer ',''); try{
    const p = jwt.verify(token, process.env.JWT_SECRET || 'shh');
    req.userId = p.userId; next();
  }catch(err){ return res.status(401).json({ message:'Invalid token' }); }
}

router.post('/save', auth, async (req,res)=>{
  const { text } = req.body;
  if(!text) return res.status(400).json({ message:'Empty feedback' });
  try{
    await pool.query('INSERT INTO feedback (user_id, text, created_at) VALUES (?,?,NOW())', [req.userId, text]);
    return res.json({ ok:true });
  }catch(err){ console.error(err); return res.status(500).json({ message:'Server error' }); }
});

module.exports = router;
