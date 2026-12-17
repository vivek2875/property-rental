import 'dotenv/config';
import dns from 'node:dns';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import propertyRoutes from './routes/properties.js';
import visitRoutes from './routes/visits.js';

dns.setServers(['8.8.8.8', '1.1.1.1']); // must run before connecting

const app = express();

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/visits', visitRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

await mongoose.connect(process.env.MONGO_URI);
console.log('MongoDB connected');

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));