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
  const userId = req.userId;
  const data = JSON.stringify(req.body);
  try{
    const [rows] = await pool.query('SELECT id FROM resumes WHERE user_id=?', [userId]);
    if(rows.length){
      await pool.query('UPDATE resumes SET data=?, updated_at=NOW() WHERE user_id=?', [data, userId]);
    }else{
      await pool.query('INSERT INTO resumes (user_id, data, created_at, updated_at) VALUES (?,?,NOW(),NOW())', [userId, data]);
    }
    return res.json({ ok:true });
  }catch(err){ console.error(err); return res.status(500).json({ message:'Server error' }); }
});

router.get('/load', auth, async (req,res)=>{
  try{
    const [rows] = await pool.query('SELECT data FROM resumes WHERE user_id=?', [req.userId]);
    if(!rows.length) return res.json({});
    return res.json(JSON.parse(rows[0].data));
  }catch(err){ console.error(err); return res.status(500).json({ message:'Server error' }); }
});

module.exports = router;
