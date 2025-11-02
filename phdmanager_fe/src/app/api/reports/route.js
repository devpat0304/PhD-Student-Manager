import { 
  getReports,
  createReport
} from "@/backend/reports" 
import { NextResponse } from "next/server"

export async function GET(request) {
  console.log('API GET called, env schema:', process.env.NEXT_PUBLIC_ENV_SCHEMA)
  try {
    const reports = await getReports()
    return new Response(JSON.stringify(reports), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    console.error('API error:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}

export async function POST(request) {
  try {
    const response = await createReport(request);
    return response;
  } catch (error) {
    console.error('API error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}