import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'DZD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

export function formatDate(dateString: string) {
  const date = new Date(dateString)
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

/**
 * Get image source with fallback handling
 * @param imagePath - The image path from the database
 * @param fallbackText - Text to use for placeholder generation
 * @param width - Width for placeholder (default: 400)
 * @param height - Height for placeholder (default: 400)
 * @returns A valid image source path
 */
export function getImageSrc(
  imagePath: string | null | undefined, 
  fallbackText: string = "Image", 
  width: number = 400, 
  height: number = 400
): string {
  // If image path exists and is a valid path, return it
  // The URL rewrite in next.config.mjs will handle /uploads/* -> /api/files/* in production
  if (imagePath && (imagePath.startsWith('/uploads') || imagePath.startsWith('http'))) {
    return imagePath;
  }
  
  // Return placeholder with encoded text
  return `/placeholder.svg?text=${encodeURIComponent(fallbackText)}&width=${width}&height=${height}`;
}

// Order status translations to Arabic
export function translateOrderStatus(status: string): string {
  const translations: Record<string, string> = {
    'PENDING': 'قيد الانتظار',
    'PROCESSING': 'قيد المعالجة', 
    'SHIPPED': 'تم الشحن',
    'DELIVERED': 'تم التوصيل',
    'CANCELLED': 'ملغي',
    'NO_RESPONSE_DAY_1': 'لا يُرد اليوم الأول',
    'NO_RESPONSE_DAY_2': 'لا يُرد اليوم الثاني',
    'NO_RESPONSE_DAY_3': 'لا يُرد اليوم الثالث',
    'POSTPONED': 'مؤجلة',
    'CANCELLED_DURING_CONFIRMATION': 'ملغاة أثناء التأكيد',
    'CANCELLED_DURING_DELIVERY': 'ملغاة أثناء التوصيل',
    'CONFIRMED': 'مؤكدة',
    'IN_DELIVERY': 'قيد التوصيل'
  }
  return translations[status] || status
}

// Commission status translations to Arabic
export function translateCommissionStatus(status: string): string {
  const translations: Record<string, string> = {
    'PENDING': 'معلقة',
    'CONFIRMED': 'مؤكدة',
    'APPROVED': 'موافق عليها',
    'PAID': 'مدفوعة',
    'REJECTED': 'مرفوضة'
  }
  return translations[status] || status
}

// Get status color classes
export function getOrderStatusColor(status: string): string {
  const colors: Record<string, string> = {
    'PENDING': 'bg-yellow-100 text-yellow-800',
    'PROCESSING': 'bg-blue-100 text-blue-800',
    'SHIPPED': 'bg-green-100 text-green-800',
    'DELIVERED': 'bg-green-100 text-green-800',
    'CANCELLED': 'bg-red-100 text-red-800',
    'NO_RESPONSE_DAY_1': 'bg-orange-100 text-orange-800',
    'NO_RESPONSE_DAY_2': 'bg-orange-100 text-orange-800',
    'NO_RESPONSE_DAY_3': 'bg-red-100 text-red-800',
    'POSTPONED': 'bg-gray-100 text-gray-800',
    'CANCELLED_DURING_CONFIRMATION': 'bg-red-100 text-red-800',
    'CANCELLED_DURING_DELIVERY': 'bg-red-100 text-red-800',
    'CONFIRMED': 'bg-green-100 text-green-800',
    'IN_DELIVERY': 'bg-blue-100 text-blue-800'
  }
  return colors[status] || 'bg-gray-100 text-gray-800'
}

// Get commission status color classes
export function getCommissionStatusColor(status: string): string {
  const colors: Record<string, string> = {
    'PENDING': 'bg-yellow-100 text-yellow-800',
    'CONFIRMED': 'bg-green-100 text-green-800',
    'APPROVED': 'bg-green-100 text-green-800',
    'PAID': 'bg-blue-100 text-blue-800',
    'REJECTED': 'bg-red-100 text-red-800'
  }
  return colors[status] || 'bg-gray-100 text-gray-800'
}

// All available order statuses
export const ORDER_STATUSES = [
  'PENDING',
  'PROCESSING', 
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'NO_RESPONSE_DAY_1',
  'NO_RESPONSE_DAY_2', 
  'NO_RESPONSE_DAY_3',
  'POSTPONED',
  'CANCELLED_DURING_CONFIRMATION',
  'CANCELLED_DURING_DELIVERY',
  'CONFIRMED',
  'IN_DELIVERY'
] as const

// All available commission statuses
export const COMMISSION_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'APPROVED', 
  'PAID',
  'REJECTED'
] as const

/**
 * Generate the correct store URL based on environment
 * For localhost development, use /store/[subdomain] route
 * For production, use subdomain.seefaar.com
 */
export function getStoreUrl(subdomain: string, path: string = ''): string {
  if (typeof window !== 'undefined') {
    // Client-side: check if we're on localhost
    const isLocalhost = window.location.hostname === 'localhost' || 
                       window.location.hostname === '127.0.0.1' ||
                       window.location.hostname.includes('localhost')
    
    if (isLocalhost) {
      // For localhost, use the /store/[subdomain] route
      const baseUrl = `${window.location.protocol}//${window.location.host}`
      return `${baseUrl}/store/${subdomain}${path}`
    } else {
      // For production, use subdomain
      return `https://${subdomain}.seefaar.com${path}`
    }
  }
  
  // Server-side fallback - assume production
  return `https://${subdomain}.seefaar.com${path}`
}

/**
 * Get the store URL for display purposes (without protocol)
 */
export function getStoreDisplayUrl(subdomain: string): string {
  if (typeof window !== 'undefined') {
    const isLocalhost = window.location.hostname === 'localhost' || 
                       window.location.hostname === '127.0.0.1' ||
                       window.location.hostname.includes('localhost')
    
    if (isLocalhost) {
      return `${window.location.host}/store/${subdomain}`
    }
  }
  
  return `${subdomain}.seefaar.com`
}

