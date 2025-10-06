import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const storeId = searchParams.get('storeId')
    
    const whereClause = storeId ? { storeId } : {}
    
    const categories = await prisma.category.findMany({
      where: whereClause,
      include: {
        subcategories: true,
        _count: {
          select: {
            products: true
          }
        }
      }
    })
    
    // Format for frontend
    const formattedCategories = categories.map(category => ({
      id: category.id,
      name: category.name,
      description: category.description,
      image: category.image,
      count: category._count.products,
      subcategories: category.subcategories.map(sub => ({
        id: sub.id,
        name: sub.name
      }))
    }))
    
    return NextResponse.json(formattedCategories)
  } catch (error) {
    console.error("Error fetching categories:", error)
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    )
  }
}

// Helper function to create default categories if none exist
async function createDefaultCategories(storeId: string) {
  try {
    // Create smartphones category
    const smartphonesCategory = await prisma.category.create({
      data: {
        name: 'Smartphones',
        description: 'Mobile phones and smartphones from all brands',
        image: '/placeholder.svg?height=300&width=300',
        store: {
          connect: { id: storeId }
        }
      }
    })
    
    // Create laptops category
    const laptopsCategory = await prisma.category.create({
      data: {
        name: 'Laptops',
        description: 'Laptops and notebooks for work and gaming',
        image: '/placeholder.svg?height=300&width=300',
        store: {
          connect: { id: storeId }
        }
      }
    })
    
    // Create accessories category
    const accessoriesCategory = await prisma.category.create({
      data: {
        name: 'Accessories',
        description: 'Phone cases, chargers, and other accessories',
        image: '/placeholder.svg?height=300&width=300',
        store: {
          connect: { id: storeId }
        }
      }
    })
    
    // Create tablets category
    const tabletsCategory = await prisma.category.create({
      data: {
        name: 'Tablets',
        description: 'Tablets and e-readers',
        image: '/placeholder.svg?height=300&width=300',
        store: {
          connect: { id: storeId }
        }
      }
    })
    
    // Create audio category
    const audioCategory = await prisma.category.create({
      data: {
        name: 'Audio',
        description: 'Headphones, earbuds, and speakers',
        image: '/placeholder.svg?height=300&width=300',
        store: {
          connect: { id: storeId }
        }
      }
    })
    
    // Create wearables category
    const wearablesCategory = await prisma.category.create({
      data: {
        name: 'Wearables',
        description: 'Smartwatches and fitness trackers',
        image: '/placeholder.svg?height=300&width=300',
        store: {
          connect: { id: storeId }
        }
      }
    })
    
    // Create subcategories
    await prisma.subcategory.createMany({
      data: [
        { name: 'Apple', categoryId: smartphonesCategory.id },
        { name: 'Samsung', categoryId: smartphonesCategory.id },
        { name: 'Xiaomi', categoryId: smartphonesCategory.id },
        { name: 'Gaming Laptops', categoryId: laptopsCategory.id },
        { name: 'Business Laptops', categoryId: laptopsCategory.id },
        { name: 'Cases', categoryId: accessoriesCategory.id },
        { name: 'Chargers', categoryId: accessoriesCategory.id }
      ]
    })
    
    // Get the newly created categories
    const newCategories = await prisma.category.findMany({
      include: {
        subcategories: true,
        _count: {
          select: {
            products: true
          }
        }
      }
    })
    
    // Format them for the frontend
    const formattedCategories = newCategories.map(category => ({
      id: category.id,
      name: category.name,
      description: category.description,
      image: category.image,
      count: 0, // New categories have no products yet
      subcategories: category.subcategories.map(sub => ({
        id: sub.id,
        name: sub.name
      }))
    }))
    
    return NextResponse.json(formattedCategories)
  } catch (error) {
    console.error("Error creating default categories:", error)
    return NextResponse.json(
      { error: "Failed to create default categories" },
      { status: 500 }
    )
  }
} 