import { connectDB } from "@/lib/mongodb";
import Medicine from "@/models/Medicine";
import Sales from "@/models/Sales";

export async function POST(req) {
  await connectDB();

  const { medicineId, quantity } = await req.json();

  const med = await Medicine.findById(medicineId);

  if (!med) {
    return Response.json({ error: "Medicine not found" });
  }

  if (med.stock < quantity) {
    return Response.json({ error: "Not enough stock" });
  }

  // ✅ reduce stock
  med.stock -= quantity;
  await med.save();

  // ✅ calculate profit
  const profit = (med.sellingPrice - med.costPrice) * quantity;

  // ✅ create sale record
  const sale = await Sales.create({
    medicineId,
    name: med.name,
    quantity,
    costPrice: med.costPrice,
    sellingPrice: med.sellingPrice,
    profit,
  });

  return Response.json(sale);
}