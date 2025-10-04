import { signup } from '../../../backend/Service/userAuth.js'

export async function POST(request) {
    //receive post request from /api
    const body = await request.json();
    //call signup and wait for the response from db
    const user=await signup(body)
    //based on response return success or failure
    return new Response(JSON.stringify({ received: body }), { status: 201 });
}