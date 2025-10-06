"use client";

import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import CategoryCard from "./category-card";

interface Category {
  id: string;
  name: string;
  image: string;
  count: number;
  icon?: React.ReactNode;
}

interface CategoryCarouselProps {
  categories: Category[];
}

export default function CategoryCarousel({ categories }: CategoryCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(3);
  const carouselRef = useRef<HTMLDivElement>(null);

  // Update items per view based on screen size
  useEffect(() => {
    const updateItemsPerView = () => {
      const width = window.innerWidth;
      if (width < 640) {
        setItemsPerView(3); // Mobile: 3 items
      } else if (width < 768) {
        setItemsPerView(4); // Small tablet: 4 items
      } else if (width < 1024) {
        setItemsPerView(5); // Tablet: 5 items
      } else {
        setItemsPerView(6); // Desktop: 6 items
      }
    };

    updateItemsPerView();
    window.addEventListener('resize', updateItemsPerView);
    return () => window.removeEventListener('resize', updateItemsPerView);
  }, []);

  const maxIndex = Math.max(0, categories.length - itemsPerView);

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex >= maxIndex ? 0 : prevIndex + 1
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex <= 0 ? maxIndex : prevIndex - 1
    );
  };

  // Auto-scroll functionality
  useEffect(() => {
    if (categories.length <= itemsPerView) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => 
        prevIndex >= maxIndex ? 0 : prevIndex + 1
      );
    }, 4000); // Auto-scroll every 4 seconds

    return () => clearInterval(interval);
  }, [categories.length, itemsPerView, maxIndex]);

  if (!categories.length) return null;

  return (
    <div className="relative">
      {/* Navigation Buttons - Only show if there are more items than visible */}
      {categories.length > itemsPerView && (
        <>
          <button
            onClick={prevSlide}
            className="absolute -left-2 sm:left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg hover:shadow-xl p-1.5 sm:p-2 rounded-full transition-all duration-200 hover:scale-105 border border-gray-200"
            aria-label="Previous categories"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute -right-2 sm:right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg hover:shadow-xl p-1.5 sm:p-2 rounded-full transition-all duration-200 hover:scale-105 border border-gray-200"
            aria-label="Next categories"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
          </button>
        </>
      )}

      {/* Carousel Container */}
      <div className="overflow-hidden mx-6 sm:mx-8">
        <div
          ref={carouselRef}
          className="flex transition-transform duration-300 ease-in-out"
          style={{
            transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)`,
          }}
        >
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex-shrink-0 px-1 sm:px-2"
              style={{ width: `${100 / itemsPerView}%` }}
            >
              <CategoryCard category={category} />
            </div>
          ))}
        </div>
      </div>

      {/* Indicators - Only show if there are more items than visible */}
      {categories.length > itemsPerView && (
        <div className="flex justify-center mt-4 gap-2">
          {Array.from({ length: maxIndex + 1 }).map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full transition-colors duration-200 ${
                index === currentIndex ? "bg-orange-500" : "bg-gray-300"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
} 