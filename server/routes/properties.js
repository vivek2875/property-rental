import { Router } from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import Property from '../models/Property.js';
import { protect } from '../middleware/auth.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith('image/')),
});

router.get('/', protect, async (req, res) => {
  const { city, lat, lng, km } = req.query;
  const filter = {};
  if (city) filter.city = String(city).toLowerCase().trim();
  if (lat && lng) {
    filter.location = {
      $near: {
        $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
        $maxDistance: Number(km || 5) * 1000
      }
    };
  }
  const query = Property.find(filter);
  if (!filter.location) query.sort('-createdAt'); // $near already sorts by distance
  res.json(await query);
});

router.post('/', protect, upload.single('image'), async (req, res) => {
  if (req.user.role !== 'owner')
    return res.status(403).json({ message: 'Only owners can add properties' });
  const { title, city, rent } = req.body ?? {};
  try {
    let image;
    if (req.file) {
      const data = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
      image = (await cloudinary.uploader.upload(data, { folder: 'properties' })).secure_url;
    }
        const { lat, lng } = req.body;
    const location = lat && lng
      ? { type: 'Point', coordinates: [Number(lng), Number(lat)] }
      : undefined;
    res.status(201).json(await Property.create({ title, city, rent, image, location, owner: req.user.id }));
  } catch (err) {
    console.error(err.message);
    res.status(400).json({ message: 'Could not add property' });
  }
});

export default router;