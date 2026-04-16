import { connectDB } from "@/app/config/mongodb";
import Medicine from "@/app/models/Medicine";
import Sales from "@/app/models/Sales";
import { NextResponse } from "next/server";

const STAFF = JSON.parse(process.env.STAFF_DATA || "[]");

export async function POST(req) {
  await connectDB();

  try {
    const { items, name, password } = await req.json();

    // ✅ validations
    if (!items || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    if (!name || !password) {
      return NextResponse.json({ error: "Staff credentials required" }, { status: 400 });
    }

    // ✅ validate staff
    const staff = STAFF.find(
      (s) => s.name === name && s.password === password
    );

    if (!staff) {
      return NextResponse.json({ error: "Invalid staff credentials" }, { status: 401 });
    }

    const billNo = Date.now();

    let totalAmount = 0;
    let totalProfit = 0;

    const processedItems = [];

    for (let item of items) {
      const medicine = await Medicine.findById(item.medicineId);

      if (!medicine) {
        return NextResponse.json({ error: `${item.name} not found` }, { status: 404 });
      }

      if (item.quantity > medicine.stock) {
        return NextResponse.json({ error: `Not enough stock for ${medicine.name}` }, { status: 400 });
      }

      // ✅ update stock
      medicine.stock -= item.quantity;
      await medicine.save();

      const finalAmount =
        item.sellingPrice * item.quantity - (item.discount || 0);

      const profit =
        finalAmount - item.costPrice * item.quantity;

      totalAmount += finalAmount;
      totalProfit += profit;

      processedItems.push({
        medicineId: medicine._id,
        name: medicine.name,
        quantity: item.quantity,
        sellingPrice: item.sellingPrice,
        costPrice: item.costPrice,
        discount: item.discount || 0,
        finalAmount,
        profit,
      });
    }

    // ✅ SAVE ONE SALE (IMPORTANT)
    const newSale = new Sales({
      billNo,
      items: processedItems,
      totalAmount,
      totalProfit,
      soldBy: name,
    });

    await newSale.save();

    return NextResponse.json({
      success: true,
      billNo,
      totalAmount,
    });

  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function GET() {
  await connectDB();

  const sales = await Sales.find({ isCancelled: false }).sort({ createdAt: -1 });

  return NextResponse.json(sales);
}