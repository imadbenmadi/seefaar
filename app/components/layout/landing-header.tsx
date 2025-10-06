"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Store } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function LandingHeader() {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <header className={cn(
      "fixed top-0 w-full z-50 transition-all duration-300",
      isScrolled ? "bg-white/80 backdrop-blur-md shadow-sm" : "bg-transparent"
    )}>
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
              <Store className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent px-2">
              Seefaar
            </span>
          </div>
          <nav className="hidden md:flex items-center space-x-8" dir="rtl">
            <Link href="/" className={cn("transition-colors p-2", isScrolled ? "text-gray-700 hover:text-green-600" : "text-gray-100 hover:text-white") }>
              الرئيسية
            </Link>
            <Link href="#how-it-works" className={cn("transition-colors", isScrolled ? "text-gray-700 hover:text-green-600" : "text-gray-100 hover:text-white") }>
              كيف تعمل
            </Link>
            <Link href="#features" className={cn("transition-colors", isScrolled ? "text-gray-700 hover:text-green-600" : "text-gray-100 hover:text-white") }>
              القدرات
            </Link>
            <Link href="#testimonials" className={cn("transition-colors", isScrolled ? "text-gray-700 hover:text-green-600" : "text-gray-100 hover:text-white") }>
              نتائج
            </Link>
            <Link href="#contact" className={cn("transition-colors", isScrolled ? "text-gray-700 hover:text-green-600" : "text-gray-100 hover:text-white") }>
              تواصل
            </Link>
            <Link href="/login" className={cn("transition-colors", isScrolled ? "text-gray-700 hover:text-green-600" : "text-gray-100 hover:text-white") }>
              تسجيل الدخول
            </Link>
            <Button asChild className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600">
              <Link href="/create-store">ابدأ الآن</Link>
            </Button>
          </nav>
        </div>
      </div>
    </header>
  )
} 