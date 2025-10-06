"use client"

import { useState, useEffect } from "react"

// Define the category type
interface Category {
  id: string
  name: string
  subcategories: { id: string; name: string }[]
}

export default function TrackOrderLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [isScrolled, setIsScrolled] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }

    window.addEventListener("scroll", handleScroll)
    
    // Fetch categories (mock data for now)
    setCategories([
      {
        id: "phones",
        name: "الهواتف",
        subcategories: [
          { id: "smartphones", name: "الهواتف الذكية" },
          { id: "accessories", name: "الاكسسوارات" }
        ]
      }
    ])

    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">{children}</main>
      <footer className="bg-gray-100 py-6">
        <div className="container mx-auto text-center text-gray-500 text-sm">
          <p>© {new Date().getFullYear()} AB Shop - جميع الحقوق محفوظة</p>
        </div>
      </footer>
    </div>
  )
} 