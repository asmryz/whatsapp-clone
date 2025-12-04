import express from 'express';
import 'dotenv/config';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import morgan from 'morgan';
import debug from 'debug';
import './models/index.js';

import authRoutes from './routes/authRoutes.js';
import authController from './controllers/authController.js';

const log = debug('app:server');
const errorLog = debug('app:error');

//dotenv.config();

const app = express();
const PORT = process.env.PORT 

app.use(cors());;
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Routes
app.get('/', (req, res) => {
    console.log('Root endpoint accessed');
    res.send('Hello, World!');
});

app.post('/api/auth/send-otp', (req, res, next) => {
    console.log('send-otp route hit!', req.body);
    authController.sendOtp(req, res, next);
});

app.post('/api/auth/verify-otp', (req, res, next) => {
    console.log('verify-otp route hit!', req.body);
    authController.verifyOtp(req, res, next);
});

console.log('Auth routes registered at /api/auth');

// Error handler (must be before 404)
app.use((err, req, res, next) => {
    errorLog('Error:', err.message);
    errorLog('Stack:', err.stack);
    res.status(500).json({ error: err.message });
});

// 404 handler (must be last)
app.use((req, res) => {
    errorLog('404 - Route not found:', req.method, req.url);
    res.status(404).send('Not found');
});

app.listen(PORT, () => {
    console.log(`Server is running on port http://localhost:${PORT}`);
    console.log('Registered routes:');
    console.log('  POST /api/auth/send-otp');
    console.log('  POST /api/auth/verify-otp');
    log(`Server is running on port http://localhost:${PORT}`);
    log('Registered routes:');
    log('  POST /api/auth/send-otp');
    log('  POST /api/auth/verify-otp');
});