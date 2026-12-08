import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
import questionRoutes from './routes/questionRoutes.js';
import mcqRoutes from './routes/mcqRoutes.js';
import codingRoutes from './routes/codingRoutes.js';
import behavioralRoutes from './routes/behavioralRoutes.js';
import voiceRoutes from './routes/voiceRoutes.js';

dotenv.config();
connectDB();

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/mcq', mcqRoutes);
app.use('/api/coding', codingRoutes);
app.use('/api/behavioral', behavioralRoutes);
app.use('/api/voice', voiceRoutes);

app.get('/', (req, res) => {
  res.send('AI Interview Prep Platform API is running');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});





















// import express from 'express';
// import cors from 'cors';
// import dotenv from 'dotenv';
// import connectDB from './config/db.js';
// import authRoutes from './routes/authRoutes.js';
// import resumeRoutes from './routes/resumeRoutes.js';
// import questionRoutes from './routes/questionRoutes.js';
// import mcqRoutes from './routes/mcqRoutes.js';
// import codingRoutes from './routes/codingRoutes.js';
// import behavioralRoutes from './routes/behavioralRoutes.js';
// import voiceRoutes from './routes/voiceRoutes.js';

// dotenv.config();
// console.log('Gemini key loaded:', process.env.GEMINI_API_KEY ? 'YES, starts with ' + process.env.GEMINI_API_KEY.slice(0, 6) : 'NOT FOUND');
// connectDB();

// const app = express();

// app.use(cors());
// app.use(express.json());
// app.use('/api/resume', resumeRoutes);
// app.use('/api/questions', questionRoutes);
// app.use('/api/mcq', mcqRoutes);
// app.use('/api/coding', codingRoutes);
// app.use('/api/behavioral', behavioralRoutes);
// app.use('/api/voice', voiceRoutes);

// app.get('/', (req, res) => {
//   res.send('AI Interview Prep Platform API is running');
// });

// app.use('/api/auth', authRoutes);

// const PORT = process.env.PORT || 5000;

// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });