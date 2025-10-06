"use client"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import Header from "@/components/layout/header"
import { useStore } from "@/components/providers/StoreContext"

interface Category {
  id: string
  name: string
  subcategories: { id: string; name: string }[]
}

export default function HeaderWrapper() {
  const [categories, setCategories] = useState<Category[]>([])
  const [isScrolled, setIsScrolled] = useState(false)
  const pathname = usePathname()
  const { store } = useStore()
  
  // Add scroll event listener
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      if (!store?.id) return

      try {
        const response = await fetch(`/api/categories?storeId=${store.id}`)
        if (!response.ok) throw new Error('Failed to fetch categories')
        const data = await response.json()
        setCategories(data)
      } catch (error) {
        console.error('Error fetching categories:', error)
      }
    }

    fetchCategories()
  }, [store?.id])

  // Only show header on store pages and not on admin pages
  const isStorePage = pathname?.startsWith('/store/')
  const isAdminPage = pathname?.startsWith('/admin')
  
  if (!isStorePage || isAdminPage) {
    return null
  }

  return <Header 
    categories={categories} 
    isScrolled={isScrolled} 
    store={store || undefined}
  />
} 