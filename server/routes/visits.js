import { Router } from 'express';
import mongoose from 'mongoose';
import Visit from '../models/Visit.js';
import Property from '../models/Property.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/', protect, async (req, res) => {
  if (req.user.role !== 'tenant')
    return res.status(403).json({ message: 'Only tenants can book visits' });
  const { propertyId, date, hour } = req.body ?? {};
  const h = Number(hour);
  const slot = new Date(`${date}T${String(h).padStart(2, '0')}:00:00+05:30`);
  if (!Number.isInteger(h) || h < 10 || h > 17 || !(slot > new Date()))
    return res.status(400).json({ message: 'Choose a future date and time' });

  const property = mongoose.isValidObjectId(propertyId) && await Property.findById(propertyId);
  if (!property) return res.status(404).json({ message: 'Property not found' });

  try {
    await Visit.create({ property: property._id, owner: property.owner, tenant: req.user.id, slot });
    res.status(201).json({ message: 'Visit booked' });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'That slot is already booked' });
    throw err;
  }
});

router.get('/', protect, async (req, res) => {
  const filter = req.user.role === 'owner' ? { owner: req.user.id } : { tenant: req.user.id };
  res.json(await Visit.find(filter).populate('property', 'title').populate('tenant', 'name').sort('slot'));
});

export default router;