import mongoose from "mongoose";

const MedicineSchema = new mongoose.Schema({
  name: String,
  supplier: String,
  costPrice: Number,
  sellingPrice: Number,
  stock: Number,
  lastUpdatedBy: String,
  lastUpdatedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Medicine || mongoose.model("Medicine", MedicineSchema);