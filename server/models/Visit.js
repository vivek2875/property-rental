import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;
const schema = new mongoose.Schema({
  property: { type: ObjectId, ref: 'Property', required: true },
  tenant: { type: ObjectId, ref: 'User', required: true },
  owner: { type: ObjectId, ref: 'User', required: true },
  slot: { type: Date, required: true }
}, { timestamps: true });

schema.index({ property: 1, slot: 1 }, { unique: true }); // blocks double booking

export default mongoose.model('Visit', schema);