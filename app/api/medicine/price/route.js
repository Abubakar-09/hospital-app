import { connectDB } from "@/app/config/mongodb";
import Medicine from "@/app/models/Medicine";
import { NextResponse } from "next/server";

export async function PUT(req) {
  try {
    await connectDB();

    const { id, costPrice, sellingPrice, name, password } =
      await req.json();

    if (password !== process.env.ADMIN_PASS) {
      return NextResponse.json({ error: "Wrong password" });
    }

    await Medicine.findByIdAndUpdate(id, {
      costPrice,
      sellingPrice,
      lastUpdatedBy: name,
      lastUpdatedAt: new Date(),
    });

    return NextResponse.json({ success: true });

  } catch (err) {
    return NextResponse.json({ error: err.message });
  }
}