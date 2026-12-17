import mongoose from 'mongoose';

const point = new mongoose.Schema({
  type: { type: String, enum: ['Point'], required: true },
  coordinates: { type: [Number], required: true } // [longitude, latitude]
}, { _id: false });

const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true, lowercase: true },
  rent: { type: Number, required: true, min: 0 },
  image: String,
  location: point,
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

schema.index({ location: '2dsphere' });

export default mongoose.model('Property', schema);