"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { headers } from 'next/headers'
import { getStoreUrl } from '@/lib/utils'

interface Store {
  id: string
  name: string
  subdomain: string
  description?: string
  logo?: string
  primaryColor: string
  secondaryColor: string
  accentColor: string
  adminEmail: string
  isAffiliateEnabled: boolean
  defaultCommissionRate: number
}

interface StoreContextType {
  store: Store | null
  isLoading: boolean
  setStore: (store: Store | null) => void
  getStoreUrl: (path?: string) => string
  isStoreAdmin: boolean
}

const StoreContext = createContext<StoreContextType | undefined>(undefined)

interface StoreProviderProps {
  children: ReactNode
  initialStore?: Store | null
  subdomain?: string
}

export function StoreProvider({ children, initialStore = null, subdomain: propSubdomain }: StoreProviderProps) {
  const [store, setStore] = useState<Store | null>(initialStore)
  const [isLoading, setIsLoading] = useState(!initialStore)
  const [isStoreAdmin, setIsStoreAdmin] = useState(false)

  useEffect(() => {
    const subdomain = propSubdomain || (typeof window !== 'undefined' 
      ? window.location.hostname.split('.')[0] 
      : null)

    if (subdomain && subdomain !== 'localhost' && subdomain !== 'www') {
      loadStoreData(subdomain);
    }
  }, [propSubdomain]);

  const loadStoreData = async (subdomain: string) => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/stores/check/${subdomain}`)
      if (response.ok) {
        const data = await response.json()
        setStore(data.store)
      }
    } catch (error) {
      console.error('Error loading store data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStoreUrlWithPath = (path: string = '') => {
    if (!store) return path
    return getStoreUrl(store.subdomain, path)
  }

  // Check if current user is store admin
  useEffect(() => {
    // This would check against the current user's store permissions
    // For now, we'll just set it based on having store data
    setIsStoreAdmin(!!store)
  }, [store])

  const value: StoreContextType = {
    store,
    isLoading,
    setStore,
    getStoreUrl: getStoreUrlWithPath,
    isStoreAdmin
  }

  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const context = useContext(StoreContext)
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider')
  }
  return context
}

// Hook for getting store-specific CSS variables
export function useStoreTheme() {
  const { store } = useStore()
  
  useEffect(() => {
    if (store && typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--store-primary', store.primaryColor)
      document.documentElement.style.setProperty('--store-secondary', store.secondaryColor)
      document.documentElement.style.setProperty('--store-accent', store.accentColor)
    }
  }, [store])

  return {
    primaryColor: store?.primaryColor || '#7c3aed',
    secondaryColor: store?.secondaryColor || '#a855f7',
    accentColor: store?.accentColor || '#ec4899'
  }
} 