import { NextRequest, NextResponse } from "next/server";
import { getBalance, getUserCredits } from "@/lib/credits";

export async function GET(req: NextRequest) {
  try {
    // Get user ID from cookie or generate a session ID
    const userId = req.cookies.get("userId")?.value || "anonymous";

    const balance = getBalance(userId);
    const userCredits = getUserCredits(userId);

    return NextResponse.json({
      success: true,
      balance,
      userId,
      createdAt: userCredits.createdAt,
    });
  } catch (error) {
    console.error("Error fetching balance:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch balance" },
      { status: 500 }
    );
  }
}

export const runtime = "edge";
