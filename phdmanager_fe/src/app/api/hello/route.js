export async function GET(request) {
  return new Response(JSON.stringify({ message: 'Hello from Next.js API!' }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function POST(request) {
  const body = await request.json();
  return new Response(JSON.stringify({ received: body }), { status: 201 });
}

// These are examples. You can delete them and create your own API routes.