import mongoose from "mongoose";

const saleSchema = new mongoose.Schema({
  billNo: {
    type: Number,
    required: true,
    unique: true,
  },

  items: [
    {
      medicineId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Medicine",
        required: true,
      },
      name: String,
      quantity: Number,
      sellingPrice: Number,
      costPrice: Number,
      discount: Number,

      // ✅ ADD THESE
      finalAmount: Number,
      profit: Number,
    },
  ],

  totalAmount: {
    type: Number,
    required: true,
  },

  // ✅ ADD THIS
  totalProfit: {
    type: Number,
    default: 0,
  },

  staffName: String,
  
  isCancelled: {
    type: Boolean,
    default: false,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Sale || mongoose.model("Sale", saleSchema);