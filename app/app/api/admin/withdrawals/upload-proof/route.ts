import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { PrismaClient } from "@prisma/client"
import { writeFile } from "fs/promises"
import { join } from "path"
import { existsSync, mkdirSync } from "fs"

const prisma = new PrismaClient()

// POST /api/admin/withdrawals/upload-proof - Upload payment proof for a withdrawal request
export async function POST(request: Request) {
  try {
    // Check admin authorization
    const cookieStore = await cookies()
    const userSession = cookieStore.get("user_session")

    if (!userSession) {
      return NextResponse.json(
        { message: "Not authenticated" },
        { status: 401 }
      )
    }

    const userData = JSON.parse(userSession.value)
    
    // Get admin user from database
    const admin = await prisma.user.findUnique({
      where: { email: userData.email }
    })

    if (!admin || admin.role !== "ADMIN") {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 403 }
      )
    }

    // Process file upload
    const formData = await request.formData()
    const file = formData.get("file") as File
    const withdrawalId = formData.get("withdrawalId") as string

    if (!file || !withdrawalId) {
      return NextResponse.json(
        { message: "File and withdrawalId are required" },
        { status: 400 }
      )
    }

    // Validate file type
    const fileType = file.type
    if (!fileType.startsWith("image/")) {
      return NextResponse.json(
        { message: "Only image files are allowed" },
        { status: 400 }
      )
    }

    // Verify withdrawal request exists
    const withdrawal = await prisma.withdrawalRequest.findUnique({
      where: { id: withdrawalId }
    })

    if (!withdrawal) {
      return NextResponse.json(
        { message: "Withdrawal request not found" },
        { status: 404 }
      )
    }

    // Create directory if it doesn't exist
    const uploadsDir = join(process.cwd(), "public", "uploads", "payment-proofs")
    if (!existsSync(uploadsDir)) {
      mkdirSync(uploadsDir, { recursive: true })
    }

    // Generate a unique filename
    const timestamp = new Date().getTime()
    const fileName = `${withdrawalId}_${timestamp}_${file.name.replace(/\s+/g, "_")}`
    const filePath = join(uploadsDir, fileName)
    
    // Read and save the file
    const fileBuffer = await file.arrayBuffer()
    await writeFile(filePath, Buffer.from(fileBuffer))
    
    // Return the URL to access the file
    const fileUrl = `/uploads/payment-proofs/${fileName}`
    
    return NextResponse.json({ url: fileUrl })
  } catch (error) {
    console.error("Error uploading payment proof:", error)
    return NextResponse.json(
      { message: "Failed to upload payment proof" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
} 