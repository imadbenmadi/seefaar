import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// GET /api/reviews?productId=xxx
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get("productId")

    if (!productId) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      )
    }

    const reviews = await prisma.review.findMany({
      where: {
        productId,
        isApproved: true, // Only show approved reviews
      },
      include: {
        user: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    // Calculate average rating and total count
    const totalReviews = reviews.length
    const averageRating = totalReviews > 0 
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews 
      : 0

    return NextResponse.json({
      reviews,
      totalReviews,
      averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal place
    })
  } catch (error) {
    console.error("Error fetching reviews:", error)
    return NextResponse.json(
      { error: "Failed to fetch reviews" },
      { status: 500 }
    )
  }
}

// POST /api/reviews
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { productId, userId, guestName, guestEmail, rating, comment } = body

    // Validation
    if (!productId || !rating || !comment) {
      return NextResponse.json(
        { error: "Product ID, rating, and comment are required" },
        { status: 400 }
      )
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating must be between 1 and 5" },
        { status: 400 }
      )
    }

    if (!userId && (!guestName || !guestEmail)) {
      return NextResponse.json(
        { error: "Either user ID or guest name and email are required" },
        { status: 400 }
      )
    }

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
    })

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      )
    }

    // Check if user already reviewed this product (if logged in)
    if (userId) {
      const existingReview = await prisma.review.findFirst({
        where: {
          productId,
          userId,
        },
      })

      if (existingReview) {
        return NextResponse.json(
          { error: "You have already reviewed this product" },
          { status: 400 }
        )
      }
    }

    // Check if user has purchased this product (for verified reviews)
    let isVerified = false
    if (userId) {
      const purchase = await prisma.orderItem.findFirst({
        where: {
          productId,
          order: {
            userId,
            status: "DELIVERED",
          },
        },
      })
      isVerified = !!purchase
    }

    // Create the review
    const review = await prisma.review.create({
      data: {
        productId,
        userId: userId || null,
        guestName: guestName || null,
        guestEmail: guestEmail || null,
        rating,
        comment,
        isVerified,
        isApproved: true, // Auto-approve for now, can add moderation later
      },
      include: {
        user: {
          select: {
            name: true,
          },
        },
      },
    })

    // Update product rating and review count
    const allReviews = await prisma.review.findMany({
      where: {
        productId,
        isApproved: true,
      },
    })

    const totalReviews = allReviews.length
    const averageRating = totalReviews > 0 
      ? allReviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews 
      : 0

    await prisma.product.update({
      where: { id: productId },
      data: {
        rating: Math.round(averageRating * 10) / 10,
        reviews: totalReviews,
      },
    })

    return NextResponse.json(review, { status: 201 })
  } catch (error) {
    console.error("Error creating review:", error)
    return NextResponse.json(
      { error: "Failed to create review" },
      { status: 500 }
    )
  }
} 