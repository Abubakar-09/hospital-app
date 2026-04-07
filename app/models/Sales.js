import mongoose from "mongoose";

const SalesSchema = new mongoose.Schema({
  medicineId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Medicine",
  },
  name: String,
  quantity: Number,
  costPrice: Number,
  sellingPrice: Number,
  profit: Number,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Sales || mongoose.model("Sales", SalesSchema);