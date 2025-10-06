import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import * as XLSX from "xlsx"

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      include: {
        orders: {
          select: {
            id: true,
            totalAmount: true,
            status: true,
            createdAt: true,
          },
        },
        withdrawalRequests: {
          select: {
            amount: true,
            status: true,
            createdAt: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    // Transform data for Excel export
    const exportData = users.map((user) => {
      const totalSpent = user.orders.reduce((sum: number, order: any) => sum + order.totalAmount, 0)
      const totalWithdrawals = user.withdrawalRequests.reduce((sum: number, withdrawal: any) => sum + withdrawal.amount, 0)

      return {
        "User ID": user.id,
        "Name": user.name,
        "Email": user.email,
        "Role": user.role,
        "Is Affiliate": user.isAffiliate ? "Yes" : "No",
        "Total Orders": user.orders.length,
        "Total Spent": totalSpent,
        "Pending Commission": user.pendingCommission || 0,
        "Confirmed Commission": user.confirmedCommission || 0,
        "Paid Commission": user.paidCommission || 0,
        "Total Withdrawals": totalWithdrawals,
        "Created At": new Date(user.createdAt).toLocaleDateString(),
        "Updated At": new Date(user.updatedAt).toLocaleDateString(),
      }
    })

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(exportData)

    // Auto-size columns
    const colWidths = Object.keys(exportData[0] || {}).map((key) => ({
      wch: Math.max(key.length, 15),
    }))
    ws["!cols"] = colWidths

    XLSX.utils.book_append_sheet(wb, ws, "Users")

    // Generate buffer
    const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" })

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="users_${new Date().toISOString().split('T')[0]}.xlsx"`,
      },
    })
  } catch (error) {
    console.error("Error exporting users:", error)
    return NextResponse.json(
      { error: "Failed to export users" },
      { status: 500 }
    )
  }
} 