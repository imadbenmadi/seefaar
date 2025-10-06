"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Menu } from "lucide-react"
import MegaMenu from "./mega-menu"
import { usePathname } from 'next/navigation'
import { useStore } from "@/components/providers/StoreContext"
import { cn } from "@/lib/utils"

interface Category {
  id: string
  name: string
  description?: string | null
  image?: string | null
  subcategories: {
    id: string
    name: string
  }[]
}

const DesktopMenuItem = ({ href, children }: { href: string, children: React.ReactNode }) => {
  const pathname = usePathname()
  const { getStoreUrl } = useStore()
  const isActive = pathname === href

  return (
    <li className="relative">
      <Link 
        href={getStoreUrl(href)} 
        className={cn(
          "px-4 py-2 rounded-md text-sm font-medium transition-colors",
          isActive ? "bg-green-100 text-green-600" : "text-gray-700 hover:text-green-600"
        )}
      >
        {children}
      </Link>
    </li>
  )
}

const MobileMenuItem = ({ href, children }: { href: string, children: React.ReactNode }) => {
  const pathname = usePathname()
  const { getStoreUrl } = useStore()
  const isActive = pathname === href
  
  return (
    <Link 
      href={getStoreUrl(href)}
      className={cn(
        "block px-4 py-2 rounded-md text-base font-medium",
        isActive ? "bg-green-100 text-green-600" : "text-gray-700 hover:text-green-600"
      )}
    >
      {children}
    </Link>
  )
}

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories')
        if (!response.ok) throw new Error('Failed to fetch categories')
        const data = await response.json()
        setCategories(data)
      } catch (error) {
        console.error('Error fetching categories:', error)
      }
    }

    fetchCategories()
  }, [])

  return (
    <nav className="bg-white border-b">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Categories Mega Menu */}
          <div className="flex-shrink-0">
            <MegaMenu categories={categories} />
          </div>

          {/* Main Navigation */}
          <div className="hidden md:flex items-center space-x-8 rtl:space-x-reverse">
            <DesktopMenuItem href="/">الرئيسية</DesktopMenuItem>
            <DesktopMenuItem href="/products">جميع المنتجات</DesktopMenuItem>
            <DesktopMenuItem href="/products">وصل حديثاً</DesktopMenuItem>
          </div>

          {/* Right Side Links */}
          <div className="hidden md:flex items-center space-x-4 rtl:space-x-reverse">
            <DesktopMenuItem href="/track-order">حالة طلباتي</DesktopMenuItem>
            <span className="text-gray-300">|</span>
            <DesktopMenuItem href="/help">اتصل بنا</DesktopMenuItem>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden py-4">
            <div className="flex flex-col space-y-4">
              <MobileMenuItem href="/">الرئيسية</MobileMenuItem>
              <MobileMenuItem href="/products">جميع المنتجات</MobileMenuItem>
              <MobileMenuItem href="/products">وصل حديثاً</MobileMenuItem>
              <div className="border-t pt-4 mt-4">
                <MobileMenuItem href="/track-order">حالة طلباتي</MobileMenuItem>
                <MobileMenuItem href="/help">اتصل بنا</MobileMenuItem>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
} 