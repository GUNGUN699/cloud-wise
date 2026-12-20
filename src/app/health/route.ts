import { NextResponse } from "next/server";
import { SYSTEM_PARAMS } from "../lib/config";

export async function GET() {
  return NextResponse.json({
    roll_no: SYSTEM_PARAMS.rollNo,
    problem: SYSTEM_PARAMS.problem,
    commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || "local",
  });
}