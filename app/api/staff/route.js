export async function GET() {
  const STAFF = JSON.parse(process.env.STAFF_DATA);
  return Response.json(STAFF.map(s => s.name));
}