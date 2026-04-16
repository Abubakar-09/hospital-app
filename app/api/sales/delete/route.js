import { connectDB } from "@/app/config/mongodb";
import Medicine from "@/app/models/Medicine";
import Sales from "@/app/models/Sales";

const ADMIN_PASS = process.env.ADMIN_PASS;

export async function DELETE(req) {
  await connectDB();

  try {
    const { id, password } = await req.json();

    if (password !== ADMIN_PASS) {
      return Response.json({ error: "Unauthorized" });
    }

    const sale = await Sales.findById(id);

    if (!sale) {
      return Response.json({ error: "Sale not found" });
    }

    // ❌ already cancelled? prevent double restore
    if (sale.isCancelled) {
      return Response.json({ error: "Already cancelled" });
    }

    // ✅ RESTORE STOCK
    for (let item of sale.items) {
      await Medicine.findByIdAndUpdate(item.medicineId, {
        $inc: { stock: item.quantity },
      });
    }

    // ✅ MARK AS CANCELLED (instead of delete)
    sale.isCancelled = true;
    await sale.save();

    return Response.json({ success: true });

  } catch (err) {
    console.error(err);
    return Response.json({ error: "Server error" });
  }
}