import { NextRequest, NextResponse } from "next/server";
import { addCredits } from "@/lib/credits";

export async function POST(req: NextRequest) {
  try {
    const { amount, reason } = await req.json();

    // Get user ID from cookie or generate a session ID
    const userId = req.cookies.get("userId")?.value || "anonymous";

    // Validate amount
    if (!amount || amount <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid amount" },
        { status: 400 }
      );
    }

    const result = addCredits(userId, amount, reason || "Credits purchased");

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error adding credits:", error);
    return NextResponse.json(
      { success: false, message: "Failed to add credits" },
      { status: 500 }
    );
  }
}

export const runtime = "edge";
