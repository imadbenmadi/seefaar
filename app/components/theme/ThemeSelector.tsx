"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check, Sparkles } from "lucide-react"

export interface Theme {
  id: string
  name: string
  description: string
  primary: string
  secondary: string
  accent: string
  preview: string
}

interface ThemeSelectorProps {
  themes: Theme[]
  selectedTheme: string
  onThemeSelect: (themeId: string) => void
  title?: string
  description?: string
}

export function ThemeSelector({ 
  themes, 
  selectedTheme, 
  onThemeSelect, 
  title = "الثيمات الجاهزة",
  description = "اختر من مجموعة الثيمات المميزة والمصممة بعناية"
}: ThemeSelectorProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          {title}
        </CardTitle>
        <p className="text-sm text-gray-600">{description}</p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {themes.map((theme) => (
            <div
              key={theme.id}
              className={`relative cursor-pointer rounded-lg border-2 p-4 transition-all hover:shadow-md ${
                selectedTheme === theme.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => onThemeSelect(theme.id)}
            >
              {selectedTheme === theme.id && (
                <div className="absolute top-2 right-2">
                  <Check className="w-5 h-5 text-blue-600" />
                </div>
              )}
              <div className={`w-full h-16 rounded-md mb-3 ${theme.preview}`} />
              <h3 className="font-semibold text-sm mb-1">{theme.name}</h3>
              <p className="text-xs text-gray-600 mb-2">{theme.description}</p>
              <div className="flex gap-1">
                <div
                  className="w-4 h-4 rounded-full border border-gray-200"
                  style={{ backgroundColor: theme.primary }}
                  title="اللون الأساسي"
                />
                <div
                  className="w-4 h-4 rounded-full border border-gray-200"
                  style={{ backgroundColor: theme.secondary }}
                  title="اللون الثانوي"
                />
                <div
                  className="w-4 h-4 rounded-full border border-gray-200"
                  style={{ backgroundColor: theme.accent }}
                  title="اللون المميز"
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
} 