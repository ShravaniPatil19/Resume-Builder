require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const authRoutes = require('./routes/auth');
const resumeRoutes = require('./routes/resume');
const feedbackRoutes = require('./routes/feedback');

app.use(cors());
app.use(express.json());
app.use('/auth', authRoutes);
app.use('/resume', resumeRoutes);
app.use('/feedback', feedbackRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log('Server listening on', PORT));