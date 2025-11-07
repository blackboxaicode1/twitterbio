import { NextRequest, NextResponse } from "next/server";
import { getTransactionHistory } from "@/lib/credits";

export async function GET(req: NextRequest) {
  try {
    // Get user ID from cookie or generate a session ID
    const userId = req.cookies.get("userId")?.value || "anonymous";

    // Get limit from query params
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "50");

    const transactions = getTransactionHistory(userId, limit);

    return NextResponse.json({
      success: true,
      transactions,
      userId,
    });
  } catch (error) {
    console.error("Error fetching history:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch history" },
      { status: 500 }
    );
  }
}

export const runtime = "edge";
