"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronDown, Package } from "lucide-react"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuLink,
} from "@/components/ui/navigation-menu"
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

interface MegaMenuProps {
  categories?: Category[]
}

export default function MegaMenu({ categories = [] }: MegaMenuProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <NavigationMenu dir="rtl">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger
            className="bg-green-500 text-white hover:bg-green-600 hover:text-white flex items-center gap-2 px-4 py-2 rounded-md"
            onClick={() => setIsOpen(!isOpen)}
          >
            <Package className="h-5 w-5" />
            جميع الفئات
            <ChevronDown className={cn("h-4 w-4 transition-transform duration-200", isOpen ? "rotate-180" : "")} />
          </NavigationMenuTrigger>
          <NavigationMenuContent className="w-[400px] lg:w-[600px]">
            <div className="grid grid-cols-2 gap-6 p-6">
              {categories?.length > 0 ? (
                categories.map((category) => (
                  <div key={category.id}>
                    <h3 className="font-medium mb-3 text-sm text-gray-900">{category.name}</h3>
                    {category.subcategories?.length > 0 && (
                      <ul className="space-y-3">
                        {category.subcategories.map((subcategory) => (
                          <li key={subcategory.id}>
                            <NavigationMenuLink asChild>
                              <Link
                                href={`/category/${category.id}/${subcategory.id}`}
                                className="flex items-center text-sm text-gray-600 hover:text-green-600"
                                onClick={() => setIsOpen(false)}
                              >
                                <Package className="h-4 w-4 ml-2 rtl:ml-0 rtl:mr-2" />
                                {subcategory.name}
                              </Link>
                            </NavigationMenuLink>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))
              ) : (
                <div className="col-span-2 text-center py-4 text-gray-500">
                  جاري تحميل الفئات...
                </div>
              )}
            </div>
            <div className="bg-gray-50 p-4 border-t">
              <NavigationMenuLink asChild>
                <Link
                  href="/categories"
                  className="text-sm text-green-600 hover:text-green-700 font-medium flex items-center justify-center"
                  onClick={() => setIsOpen(false)}
                >
                  عرض جميع الفئات
                  <ChevronDown className="h-4 w-4 mr-1 rotate-[-90deg] rtl:rotate-90" />
                </Link>
              </NavigationMenuLink>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}

