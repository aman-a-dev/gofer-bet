// app/api/debug-ip/route.ts
export async function GET() {
  const res = await fetch('https://ifconfig.me/ip');
  const ip = await res.text();
  return Response.json({ ip });
}