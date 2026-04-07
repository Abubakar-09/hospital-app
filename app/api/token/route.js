import { connectDB } from "@/app/config/mongodb";
import Token from "@/app/models/Token";

// ✅ CREATE TOKEN
export async function POST(req) {
  await connectDB();
  const body = await req.json();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lastToken = await Token.findOne({
    createdAt: { $gte: today },
  }).sort({ tokenNumber: -1 });

  const tokenNumber = lastToken ? lastToken.tokenNumber + 1 : 1;

  const newToken = await Token.create({
    name: body.name,
    phone: body.phone,
    fee: body.fee,
    tokenNumber,
    status: false,
  });

  return Response.json(newToken);
}

// ✅ GET TOKENS
export async function GET() {
  await connectDB();
  const tokens = await Token.find().sort({ createdAt: -1 });
  return Response.json(tokens);
}

// ✅ UPDATE STATUS
export async function PUT(req) {
  await connectDB();

  const { id } = await req.json();

  await Token.findByIdAndUpdate(id, { status: true });
  
  return Response.json({ success: true });
}

// ✅ DELETE ALL TOKENS
export async function DELETE() {
  await connectDB();

  await Token.deleteMany({});

  return Response.json({ success: true });
}