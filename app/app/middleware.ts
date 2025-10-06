import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

// Helper function to extract subdomain
function getSubdomain(request: NextRequest): string | null {
  const hostname = request.headers.get('host') || ''
  
  // Handle localhost development
  if (hostname.includes('localhost') || hostname.includes('127.0.0.1')) {
    return null // No subdomain handling for localhost
  }
  
  // Extract subdomain from hostname
  const parts = hostname.split('.')
  if (parts.length >= 3) {
    const subdomain = parts[0]
    // Ignore common subdomains
    if (!['www', 'app', 'api', 'admin', 'mail', 'ftp', 'cpanel'].includes(subdomain)) {
      return subdomain
    }
  }
  
  // Handle seefaar.com subdomains specifically
  if (hostname.includes('seefaar.com')) {
    const subdomain = hostname.replace('.seefaar.com', '')
    if (subdomain && subdomain !== 'www' && subdomain !== 'seefaar') {
      return subdomain
    }
  }
  
  return null
}

// Helper function to check if store exists
async function checkStoreExists(subdomain: string, request: NextRequest): Promise<boolean> {
  try {
    // For development, we'll use a simple check
    // In production, this would query the database
    const baseUrl = request.nextUrl.origin
    const response = await fetch(`${baseUrl}/api/stores/check/${subdomain}`, {
      method: 'GET',
    })
    return response.ok
  } catch (error) {
    console.error('Failed to check store existence:', error)
    return false
  }
}

export async function middleware(request: NextRequest) {
  const response = NextResponse.next()
  const subdomain = getSubdomain(request)
  const path = request.nextUrl.pathname
  
  // Debug logging for subdomain detection
  console.log('Middleware - Hostname:', request.headers.get('host'))
  console.log('Middleware - Subdomain:', subdomain)
  console.log('Middleware - Path:', path)
  
  // Skip middleware for all API routes - let them handle their own authentication
  if (path.startsWith('/api')) {
    return response
  }
  
  // Super Admin authentication handling
  if (path.startsWith('/super-admin')) {
    // Allow access to the login page without credentials
    if (path.startsWith('/super-admin/login')) {
      return response
    }

    // Check for super admin session cookie
    const superAdminCookie = request.cookies.get('super_admin_session')?.value
    if (!superAdminCookie) {
      const loginUrl = new URL('/super-admin/login', request.url)
      return NextResponse.redirect(loginUrl)
    }

    // Super admin authenticated – allow request to proceed
    return response
  }

  // Handle subdomain routing for tenant stores
  if (subdomain) {
    // Check if this is a valid store subdomain
    const storeExists = await checkStoreExists(subdomain, request)
    
    console.log('Middleware - Store exists for subdomain:', subdomain, storeExists)
    
    if (storeExists) {
      // Set store context in headers for the app to use
      response.headers.set('x-store-subdomain', subdomain)
      
      // If store admin is logged in and on their store's page, redirect to admin dashboard
      const authCookie = request.cookies.get('user_session')?.value;
      if (authCookie) {
        try {
          const user = JSON.parse(authCookie);
          if (user?.role === 'ADMIN' && user?.store?.subdomain === subdomain) {
            if (!path.startsWith('/admin')) {
              const url = request.nextUrl.clone();
              url.pathname = '/admin/dashboard';
              return NextResponse.redirect(url);
            }
          }
        } catch (error) {
          // Ignore invalid cookie
        }
      }
      
      // If accessing the root of a store subdomain, show the store's homepage
      if (path === '/') {
        const url = request.nextUrl.clone()
        url.pathname = `/store/${subdomain}`
        return NextResponse.rewrite(url)
      }
      
      // If accessing admin area of a store, rewrite to store admin route
      if (path.startsWith('/admin')) {
        response.headers.set('x-store-context', 'true')
        const url = request.nextUrl.clone()
        url.pathname = `/store/${subdomain}${path}`
        return NextResponse.rewrite(url)
      }
      
      // For other paths on store subdomains, rewrite to include store context
      if (!path.startsWith('/api') && !path.startsWith('/_next')) {
        const url = request.nextUrl.clone()
        url.pathname = `/store/${subdomain}${path}`
        return NextResponse.rewrite(url)
      }
    } else {
      // Store doesn't exist, redirect to main platform
      const url = request.nextUrl.clone()
      url.hostname = url.hostname.replace(`${subdomain}.`, '')
      url.pathname = '/store-not-found'
      return NextResponse.redirect(url)
    }
  }
  
  // Removed affiliate tracking code
  
  // Define public routes that don't require authentication
  const publicRoutes = [
    '/',              // Home page (platform landing)
    '/create-store',  // Store creation page
    '/store-not-found', // Store not found page
    '/login',         // Login page
    '/auth/register', // Register page
    '/products',      // Products listing and details
    '/product',       // Individual product pages
    '/categories',    // Categories listing
    '/category',      // Individual category pages
    '/contact',       // Contact page
    '/deals',         // Deals page
    '/cart',          // Shopping cart (can be accessed without login)
    '/checkout',      // Checkout (supports guest checkout)
    '/track-order',   // Order tracking (public)
    '/order-confirmation', // Order confirmation page
    '/store',         // Store pages (for rewritten subdomain routes)
  ]
  
  // Check if the current path is a public route
  const isPublicRoute = publicRoutes.some(route => {
    if (route === '/') {
      return path === '/'
    }
    return path.startsWith(route)
  })
  
  // Get authentication status
  const authCookie = request.cookies.get('user_session')?.value
  let isAuthenticated = false
  let user = null
  
  if (authCookie) {
    try {
      user = JSON.parse(authCookie)
      isAuthenticated = true
    } catch (error) {
      // Invalid cookie, treat as not authenticated
      isAuthenticated = false
    }
  }
  
  // If user is not authenticated and trying to access a protected route, redirect to login
  if (!isAuthenticated && !isPublicRoute) {
    const loginUrl = new URL('/login', request.url)
    // Preserve the store context in login redirect
    if (subdomain) {
      loginUrl.searchParams.set('store', subdomain)
    }
    return NextResponse.redirect(loginUrl)
  }
  
  // If user is authenticated and trying to access login page, redirect based on role
  if (isAuthenticated && (path === '/login')) {
    if (user?.role === 'ADMIN') {
      // If on a store subdomain and user owns that store, redirect to store admin dashboard
      if (subdomain && user?.storeId) {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url))
      }
      return NextResponse.redirect(new URL('/admin/dashboard', request.url))
    } else {
      return NextResponse.redirect(new URL('/', request.url))
    }
  }
  
  // Protected routes for admin
  if (path.startsWith('/admin')) {
    if (!isAuthenticated) {
      const loginUrl = new URL('/login', request.url)
      if (subdomain) {
        loginUrl.searchParams.set('store', subdomain)
      }
      return NextResponse.redirect(loginUrl)
    }
    
    try {
      // Check if user has access to this specific store (if on subdomain)
      if (subdomain && user?.storeId) {
        // User must be admin of this specific store
        // This would need to be validated against the database
        response.headers.set('x-store-admin-context', subdomain)
      }
      
      // Super Admin should use separate area
      if (user.role === 'SUPER_ADMIN') {
        return NextResponse.redirect(new URL('/super-admin/dashboard', request.url))
      }
      // Only allow store/platform admins here
      if (user.role === 'ADMIN') {
        return response
      }
      // Non-admin users are redirected to home
      return NextResponse.redirect(new URL('/', request.url))
    } catch (error) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }
  
  // Removed confirmateur route handling
  
  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes) - handled within middleware
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)'
  ]
} 