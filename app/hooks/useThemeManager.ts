import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/components/auth/AuthContext'

export interface ThemeColors {
  primaryColor: string
  secondaryColor: string
  accentColor: string
}

export interface ThemeSettings {
  primaryColor: string
  secondaryColor: string
  accentColor: string
  selectedTheme: string
  customTheme: boolean
}

export function useThemeManager() {
  const { currentStore, checkAuth } = useAuth()
  const [settings, setSettings] = useState<ThemeSettings>({
    primaryColor: "#7c3aed",
    secondaryColor: "#a855f7",
    accentColor: "#ec4899",
    selectedTheme: "purple-dream",
    customTheme: false
  })
  const [isLoading, setIsLoading] = useState(false)

  // Load current store theme on mount
  useEffect(() => {
    if (currentStore) {
      setSettings({
        primaryColor: currentStore.primaryColor || "#7c3aed",
        secondaryColor: currentStore.secondaryColor || "#a855f7",
        accentColor: currentStore.accentColor || "#ec4899",
        selectedTheme: "custom",
        customTheme: true
      })
    }
  }, [currentStore])

  const updateTheme = useCallback((newSettings: Partial<ThemeSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }))
  }, [])

  const applyThemeToDocument = useCallback((colors: ThemeColors) => {
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--store-primary', colors.primaryColor)
      document.documentElement.style.setProperty('--store-secondary', colors.secondaryColor)
      document.documentElement.style.setProperty('--store-accent', colors.accentColor)
    }
  }, [])

  const saveTheme = useCallback(async (): Promise<boolean> => {
    if (!currentStore?.id) return false

    setIsLoading(true)
    try {
      const response = await fetch(`/api/stores/${currentStore.id}/theme`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          primaryColor: settings.primaryColor,
          secondaryColor: settings.secondaryColor,
          accentColor: settings.accentColor,
        }),
      })

      if (response.ok) {
        // Apply theme to document after successful save
        applyThemeToDocument({
          primaryColor: settings.primaryColor,
          secondaryColor: settings.secondaryColor,
          accentColor: settings.accentColor,
        })
        
        // Refresh auth context to update currentStore with new colors
        await checkAuth()
        
        return true
      }
      return false
    } catch (error) {
      console.error('Error saving theme:', error)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [currentStore?.id, settings, applyThemeToDocument, checkAuth])

  const resetTheme = useCallback(() => {
    const defaultSettings: ThemeSettings = {
      primaryColor: "#7c3aed",
      secondaryColor: "#a855f7",
      accentColor: "#ec4899",
      selectedTheme: "purple-dream",
      customTheme: false
    }
    setSettings(defaultSettings)
  }, [])

  const previewTheme = useCallback(() => {
    applyThemeToDocument({
      primaryColor: settings.primaryColor,
      secondaryColor: settings.secondaryColor,
      accentColor: settings.accentColor,
    })
  }, [settings, applyThemeToDocument])

  return {
    settings,
    isLoading,
    updateTheme,
    saveTheme,
    resetTheme,
    previewTheme,
    applyThemeToDocument
  }
} 