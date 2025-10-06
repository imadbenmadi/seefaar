import type React from "react"
import Link from "next/link"
import Image from "next/image"
import { getImageSrc } from "@/lib/utils"

interface CategoryCardProps {
  category: {
    id: string
    name: string
    image: string
    count: number
    icon?: React.ReactNode
  }
}

// Array of light background colors
const lightColors = [
  'bg-blue-50',
  'bg-green-50',
  'bg-yellow-50',
  'bg-green-50',
  'bg-pink-50',
  'bg-indigo-50',
  'bg-orange-50',
  'bg-teal-50',
  'bg-red-50',
  'bg-cyan-50'
];

export default function CategoryCard({ category }: CategoryCardProps) {
  // Handle image path using utility function
  const imageSrc = getImageSrc(category.image, category.name, 200, 200);

  // Get a random background color based on the category id to keep it consistent
  const colorIndex = category.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % lightColors.length;
  const bgColor = lightColors[colorIndex];

  return (
    <Link
      href={`/category/${category.id}`}
      className="block bg-white rounded-xl overflow-hidden border border-gray-100 transition-all duration-300 hover:shadow-lg hover:border-gray-200 group min-h-[120px] sm:min-h-[140px] md:min-h-[160px]"
    >
      <div className="p-3 sm:p-4 md:p-6 text-center h-full flex flex-col justify-center">
        {/* Circular Image Container */}
        <div className="relative mx-auto mb-3 sm:mb-4 w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28">
          <div className={`${bgColor} rounded-full w-full h-full p-2 sm:p-3 transition-transform group-hover:scale-105 duration-300`}>
            <div className="relative w-full h-full rounded-full overflow-hidden">
              <Image
                src={imageSrc}
                alt={category.name}
                fill
                className="object-cover transition-transform group-hover:scale-110 duration-500"
              />
            </div>
          </div>
        </div>
        
        {/* Clear Text Section */}
        <div className="space-y-1">
          <h3 className="font-semibold text-gray-900 text-xs sm:text-sm md:text-base leading-tight line-clamp-2">
            {category.name}
          </h3>
          <p className="text-xs text-gray-600 font-medium">
            {category.count > 0 ? `${category.count}` : ''}
          </p>
        </div>
      </div>
    </Link>
  )
}

