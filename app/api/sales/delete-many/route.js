import { connectDB } from "@/app/config/mongodb";
import Medicine from "@/app/models/Medicine";
import Sales from "@/app/models/Sales";
import { NextResponse } from "next/server";

export async function DELETE(req) {
  try {
    await connectDB();

    const { ids, password } = await req.json();

    // 🔐 check admin password
    if (password !== process.env.ADMIN_PASS) {
      return NextResponse.json({ error: "Wrong password" });
    }

    if (!ids || ids.length === 0) {
      return NextResponse.json({ error: "No sales selected" });
    }

    // ✅ get all sales
    const sales = await Sales.find({ _id: { $in: ids } });

    // ============================
    // 🔁 RESTORE STOCK
    // ============================
    for (const sale of sales) {
      if (sale.isCancelled) continue; // already handled

      for (const item of sale.items) {
        await Medicine.findByIdAndUpdate(item.medicineId, {
          $inc: { stock: item.quantity },
        });
      }

      // mark as cancelled instead of delete (SAFE)
      sale.isCancelled = true;
      await sale.save();
    }

    return NextResponse.json({ success: true });

  } catch (err) {
    return NextResponse.json({ error: err.message });
  }
}