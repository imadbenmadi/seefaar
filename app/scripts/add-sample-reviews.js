const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function addSampleReviews() {
  try {
    console.log('Adding sample reviews...')

    // Get some products to add reviews to
    const products = await prisma.product.findMany({
      take: 5,
    })

    if (products.length === 0) {
      console.log('No products found. Please add some products first.')
      return
    }

    // Sample reviews data
    const sampleReviews = [
      {
        rating: 5,
        comment: "Excellent product! Exactly as described and arrived quickly. Highly recommend!",
        guestName: "Ahmed Benali",
        guestEmail: "ahmed.benali@email.com",
      },
      {
        rating: 4,
        comment: "Good quality product. Works as expected. Only minor issue was the packaging could be better.",
        guestName: "Fatima Khelifi",
        guestEmail: "fatima.khelifi@email.com",
      },
      {
        rating: 5,
        comment: "Amazing! This product exceeded my expectations. Great value for money.",
        guestName: "Mohamed Saidi",
        guestEmail: "mohamed.saidi@email.com",
      },
      {
        rating: 3,
        comment: "It's okay. Does what it's supposed to do but nothing special. Average quality.",
        guestName: "Amina Bouaziz",
        guestEmail: "amina.bouaziz@email.com",
      },
      {
        rating: 4,
        comment: "Pretty good product. Fast delivery and good customer service. Would buy again.",
        guestName: "Youssef Mansouri",
        guestEmail: "youssef.mansouri@email.com",
      },
      {
        rating: 5,
        comment: "Perfect! This is exactly what I was looking for. Top quality and great price.",
        guestName: "Leila Hamdi",
        guestEmail: "leila.hamdi@email.com",
      },
      {
        rating: 2,
        comment: "Not what I expected. The quality is lower than advertised. Disappointed.",
        guestName: "Karim Zouari",
        guestEmail: "karim.zouari@email.com",
      },
      {
        rating: 4,
        comment: "Good product overall. Some minor issues but customer support was helpful.",
        guestName: "Nadia Cherif",
        guestEmail: "nadia.cherif@email.com",
      },
    ]

    // Add reviews to products
    for (const product of products) {
      // Add 2-4 random reviews per product
      const numReviews = Math.floor(Math.random() * 3) + 2
      const shuffledReviews = [...sampleReviews].sort(() => 0.5 - Math.random())
      
      for (let i = 0; i < numReviews; i++) {
        const reviewData = shuffledReviews[i]
        
        await prisma.review.create({
          data: {
            productId: product.id,
            rating: reviewData.rating,
            comment: reviewData.comment,
            guestName: reviewData.guestName,
            guestEmail: reviewData.guestEmail,
            isApproved: true,
            isVerified: Math.random() > 0.5, // Randomly mark some as verified
          },
        })
      }

      // Update product rating and review count
      const productReviews = await prisma.review.findMany({
        where: {
          productId: product.id,
          isApproved: true,
        },
      })

      const totalReviews = productReviews.length
      const averageRating = totalReviews > 0 
        ? productReviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews 
        : 0

      await prisma.product.update({
        where: { id: product.id },
        data: {
          rating: Math.round(averageRating * 10) / 10,
          reviews: totalReviews,
        },
      })

      console.log(`Added ${numReviews} reviews to product: ${product.name}`)
    }

    console.log('Sample reviews added successfully!')
  } catch (error) {
    console.error('Error adding sample reviews:', error)
  } finally {
    await prisma.$disconnect()
  }
}

addSampleReviews() 