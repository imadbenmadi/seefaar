"use client"

import Link from "next/link"
import { ArrowLeft, Store, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function StoreNotFoundPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-pink-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="w-24 h-24 bg-gradient-to-r from-green-600 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-8">
          <Store className="w-12 h-12 text-white" />
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Store Not Found
        </h1>
        
        <p className="text-gray-600 mb-8">
          The store you're looking for doesn't exist or has been moved. 
          Double-check the URL or create your own store in minutes.
        </p>
        
        <div className="space-y-4">
          <Button asChild className="w-full bg-gradient-to-r from-green-600 to-pink-600 hover:from-green-700 hover:to-pink-700">
            <Link href="/create-store">
              Create Your Own Store
            </Link>
          </Button>
          
          <Button variant="outline" asChild className="w-full">
            <Link href="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Link>
          </Button>
        </div>
        
        <div className="mt-8 text-sm text-gray-500">
          Looking for something specific? 
          <Link href="/" className="text-green-600 hover:underline ml-1">
            Explore our platform
          </Link>
        </div>
      </div>
    </div>
  )
} 