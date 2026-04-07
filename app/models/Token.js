import mongoose from "mongoose";

const TokenSchema = new mongoose.Schema({
  name: String,
  phone: String,
  fee: Number,
  tokenNumber: Number,
  status: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Token || mongoose.model("Token", TokenSchema);