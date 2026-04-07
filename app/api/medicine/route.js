import { connectDB } from "@/app/config/mongodb";
import Medicine from "@/app/models/Medicine";

const STAFF = {
  Ali: "123",
  Ahmed: "456",
  Sara: "789",
};

export async function POST(req) {
  await connectDB();

  const body = await req.json();

  const {
    name,
    supplier,
    costPrice,
    sellingPrice,
    stock,
    lastUpdatedBy,
    password,
  } = body;

  // ✅ validate staff
  if (!STAFF[lastUpdatedBy] || STAFF[lastUpdatedBy] !== password) {
    return Response.json({ error: "Invalid staff credentials" });
  }

  const med = await Medicine.create({
    name,
    supplier,
    costPrice,
    sellingPrice,
    stock,
    lastUpdatedBy,
    lastUpdatedAt: new Date(),
  });

  return Response.json(med);
}

export async function GET() {
  await connectDB();

  const meds = await Medicine.find().sort({ createdAt: -1 });

  return Response.json(meds);
}