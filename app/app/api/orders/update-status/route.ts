import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { orderId, status, description } = body;
    
    if (!orderId || !status) {
      return NextResponse.json(
        { error: "Order ID and status are required" },
        { status: 400 }
      );
    }

    // Validate status value
    const validStatuses = [
      "PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED",
      "NO_RESPONSE_DAY_1", "NO_RESPONSE_DAY_2", "NO_RESPONSE_DAY_3", 
      "POSTPONED", "CANCELLED_DURING_CONFIRMATION", "CANCELLED_DURING_DELIVERY",
      "CONFIRMED", "IN_DELIVERY"
    ];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid status value. Must be one of: " + validStatuses.join(", ") },
        { status: 400 }
      );
    }

    // Get the user from the session
    const cookieStore = await cookies();
    const userSession = cookieStore.get("user_session");
    let userData = null;
    let userId = null;
    let userRole = "client";
    
    if (userSession) {
      userData = JSON.parse(userSession.value);
      userId = userData.id;
      
      if (userData.isAdmin) {
        userRole = "admin";
      }
    }

    // Update order status using raw SQL to avoid TypeScript errors
    console.log("Executing order status update:", {
      orderId,
      status,
      description,
      userId
    });
    
    const updateResult = await prisma.$executeRaw`
      UPDATE "Order" 
      SET 
        status = ${status}, 
        statusUpdateDescription = ${description}, 
        confirmedById = ${userId},
        updatedAt = datetime('now')
      WHERE id = ${orderId}
    `;
    
    console.log("Raw SQL update result:", updateResult);

    // Get the updated order info for response
    const orderInfo = {
      id: orderId,
      status,
      statusUpdateDescription: description,
      updatedAt: new Date().toISOString(),
      updatedBy: userId
    };

    // Prepare response data
    const responseData = {
      order: orderInfo,
      userRole
    };

    return NextResponse.json(responseData);
  } catch (error) {
    console.error("Error updating order status:", error);
    return NextResponse.json(
      { error: "Failed to update order status" },
      { status: 500 }
    );
  }
} 