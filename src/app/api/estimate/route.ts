import { NextResponse } from "next/server";
import { calculateEstimate, WorkloadInput } from "../../lib/calculator";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as WorkloadInput;
    if (!body.trafficCurve || body.trafficCurve.length !== 24) {
      return NextResponse.json(
        { error: "trafficCurve must have exactly 24 hourly values." },
        { status: 400 }
      );
    }
    const result = calculateEstimate(body);
    return NextResponse.json({ input: body, result });
  } catch (err) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}