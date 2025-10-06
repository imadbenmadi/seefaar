import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import * as XLSX from "xlsx"

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        confirmedBy: {
          select: {
            name: true,
            email: true,
            role: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                name: true,
                price: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    // Transform data for Excel export
    const exportData = orders.map((order) => ({
      "Order ID": order.id,
      "Customer Name": order.user?.name || order.guestName || "Guest",
      "Customer Email": order.user?.email || order.guestEmail || "N/A",
      "Phone": order.guestPhone || "N/A",
      "Status": order.status,
      "Total Amount": order.totalAmount,
      "Shipping Address": order.shippingAddress,
      "Created At": new Date(order.createdAt).toLocaleDateString(),
      "Items Count": order.items.length,
      "Items Details": order.items
        .map((item) => `${item.product.name} (Qty: ${item.quantity})`)
        .join("; "),
      "Status Update Description": order.statusUpdateDescription || "N/A",
      "Confirmed By": order.confirmedBy?.name || "N/A",
    }))

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(exportData)

    // Auto-size columns
    const colWidths = Object.keys(exportData[0] || {}).map((key) => ({
      wch: Math.max(key.length, 15),
    }))
    ws["!cols"] = colWidths

    XLSX.utils.book_append_sheet(wb, ws, "Orders")

    // Generate buffer
    const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" })

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="orders_${new Date().toISOString().split('T')[0]}.xlsx"`,
      },
    })
  } catch (error) {
    console.error("Error exporting orders:", error)
    return NextResponse.json(
      { error: "Failed to export orders" },
      { status: 500 }
    )
  }
} 