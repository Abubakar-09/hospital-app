import { connectDB } from "@/app/config/mongodb";
import Medicine from "@/app/models/Medicine";

const STAFF = {
  Ali: "123",
  Ahmed: "456",
  Sara: "789",
};

export async function PUT(req) {
  await connectDB();

  const { id, quantity, name, password } = await req.json();

  // ✅ verify staff
  if (!STAFF[name] || STAFF[name] !== password) {
    return Response.json({ error: "Invalid credentials" });
  }

  const med = await Medicine.findById(id);

  if (!med) {
    return Response.json({ error: "Medicine not found" });
  }

  // ✅ add stock
  med.stock += Number(quantity);

  // ✅ update audit
  med.lastUpdatedBy = name;
  med.lastUpdatedAt = new Date();

  await med.save();

  return Response.json(med);
}