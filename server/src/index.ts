import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import http from 'http';
import multer from 'multer';
import mongoose, { Schema } from 'mongoose';
import { Server } from 'socket.io';
import { v2 as cloudinary } from 'cloudinary';

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL ?? 'http://localhost:5173' } });
app.use(cors({ origin: process.env.CLIENT_URL ?? 'http://localhost:5173' }));
app.use(express.json());
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

const donationSchema = new Schema({ title: { type: String, required: true }, description: String, category: { type: String, default: 'Other' }, location: String, imageUrl: String, donor: { type: String, default: 'Community member' }, claimed: { type: Boolean, default: false } }, { timestamps: true });
const Donation = mongoose.model('Donation', donationSchema);

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/api/donations', async (_req, res) => res.json(await Donation.find({ claimed: false }).sort({ createdAt: -1 })));
app.post('/api/donations', upload.single('image'), async (req, res) => {
  try {
    let imageUrl = '';
    if (req.file && process.env.CLOUDINARY_CLOUD_NAME) {
      cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
      imageUrl = await new Promise<string>((resolve, reject) => { const stream = cloudinary.uploader.upload_stream({ folder: 'giveitaway' }, (error, result) => error ? reject(error) : resolve(result?.secure_url ?? '')); stream.end(req.file!.buffer); });
    }
    const donation = await Donation.create({ ...req.body, imageUrl });
    res.status(201).json(donation);
  } catch (error) { res.status(400).json({ message: error instanceof Error ? error.message : 'Unable to create donation' }); }
});
app.patch('/api/donations/:id/claim', async (req, res) => res.json(await Donation.findByIdAndUpdate(req.params.id, { claimed: true }, { new: true })));
io.on('connection', socket => { socket.on('join-room', (room: string) => socket.join(room)); socket.on('send-message', (message: { room: string; text: string; author: string }) => io.to(message.room).emit('message', { ...message, sentAt: new Date().toISOString() })); });

const port = Number(process.env.PORT ?? 4000);
mongoose.connect(process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/giveitaway').then(() => server.listen(port, () => console.log(`API running on http://localhost:${port}`))).catch(error => { console.error(error); process.exit(1); });
