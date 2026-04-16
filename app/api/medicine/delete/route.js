import { connectDB } from "@/app/config/mongodb";
import Medicine from "@/app/models/Medicine";

const ADMIN_PASS = process.env.ADMIN_PASS;

export async function DELETE(req) {
  await connectDB();

  const { id, password } = await req.json();

  if (password !== ADMIN_PASS) {
    return Response.json({ error: "Wrong password" });
  }

  await Medicine.findByIdAndDelete(id);

  return Response.json({ success: true });
}