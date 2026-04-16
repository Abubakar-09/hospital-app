import { connectDB } from "@/app/config/mongodb";
import Medicine from "@/app/models/Medicine";

const STAFF = JSON.parse(process.env.STAFF_DATA || "[]");

export async function PUT(req) {
  await connectDB();

  const { id, quantity, name, password } = await req.json();

  // ✅ FIXED: array validation
  const staff = STAFF.find(
    (s) => s.name === name && s.password === password
  );

  if (!staff) {
    return Response.json({ error: "Invalid credentials" });
  }

  const med = await Medicine.findById(id);

  if (!med) {
    return Response.json({ error: "Not found" });
  }

  med.stock += Number(quantity);
  med.lastUpdatedBy = name;
  med.lastUpdatedAt = new Date();

  await med.save();

  return Response.json(med);
}