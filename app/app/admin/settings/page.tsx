"use client"

import { useAuth } from "@/components/auth/AuthContext"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { useThemeManager } from "@/hooks/useThemeManager"
import { ThemePreview } from "@/components/theme/ThemePreview"
import { ThemeSelector, type Theme } from "@/components/theme/ThemeSelector"
import { 
  Palette, 
  Save, 
  Eye, 
  Settings, 
  RefreshCw
} from "lucide-react"

// Predefined themes with Arabic names
const predefinedThemes: Theme[] = [
  {
    id: "purple-dream",
    name: "حلم بنفسجي",
    description: "ثيم أنيق بألوان بنفسجية جميلة",
    primary: "#7c3aed",
    secondary: "#a855f7", 
    accent: "#ec4899",
    preview: "bg-gradient-to-br from-purple-500 to-pink-500"
  },
  {
    id: "ocean-blue",
    name: "أزرق المحيط",
    description: "ثيم هادئ بألوان زرقاء مريحة",
    primary: "#0ea5e9",
    secondary: "#3b82f6",
    accent: "#06b6d4",
    preview: "bg-gradient-to-br from-blue-500 to-cyan-500"
  },
  {
    id: "forest-green",
    name: "أخضر الغابة",
    description: "ثيم طبيعي بألوان خضراء منعشة",
    primary: "#059669",
    secondary: "#10b981",
    accent: "#34d399",
    preview: "bg-gradient-to-br from-green-500 to-emerald-500"
  },
  {
    id: "sunset-orange",
    name: "غروب برتقالي",
    description: "ثيم دافئ بألوان برتقالية مشرقة",
    primary: "#ea580c",
    secondary: "#f97316",
    accent: "#fb923c",
    preview: "bg-gradient-to-br from-orange-500 to-red-500"
  },
  {
    id: "rose-gold",
    name: "ذهب وردي",
    description: "ثيم فاخر بألوان ذهبية وردية",
    primary: "#e11d48",
    secondary: "#f43f5e",
    accent: "#fb7185",
    preview: "bg-gradient-to-br from-rose-500 to-pink-500"
  },
  {
    id: "midnight-black",
    name: "أسود منتصف الليل",
    description: "ثيم كلاسيكي بألوان داكنة أنيقة",
    primary: "#374151",
    secondary: "#4b5563",
    accent: "#6b7280",
    preview: "bg-gradient-to-br from-gray-700 to-gray-900"
  },
  {
    id: "lavender-mist",
    name: "ضباب الخزامى",
    description: "ثيم ناعم بألوان خزامى هادئة",
    primary: "#8b5cf6",
    secondary: "#a78bfa",
    accent: "#c4b5fd",
    preview: "bg-gradient-to-br from-violet-500 to-purple-400"
  },
  {
    id: "teal-ocean",
    name: "محيط التركواز",
    description: "ثيم عصري بألوان تركوازية جميلة",
    primary: "#0d9488",
    secondary: "#14b8a6",
    accent: "#2dd4bf",
    preview: "bg-gradient-to-br from-teal-500 to-cyan-400"
  }
]

export default function StoreSettings() {
  const { currentStore } = useAuth()
  const { toast } = useToast()
  const {
    settings,
    isLoading,
    updateTheme,
    saveTheme,
    resetTheme,
    previewTheme
  } = useThemeManager()

  const handleThemeSelect = (themeId: string) => {
    const theme = predefinedThemes.find(t => t.id === themeId)
    if (theme) {
      updateTheme({
        selectedTheme: themeId,
        primaryColor: theme.primary,
        secondaryColor: theme.secondary,
        accentColor: theme.accent,
        customTheme: false
      })
    }
  }

  const handleCustomThemeToggle = () => {
    updateTheme({
      customTheme: !settings.customTheme,
      selectedTheme: settings.customTheme ? settings.selectedTheme : "custom"
    })
  }

  const handleColorChange = (colorType: 'primaryColor' | 'secondaryColor' | 'accentColor', value: string) => {
    updateTheme({
      [colorType]: value,
      customTheme: true,
      selectedTheme: "custom"
    })
  }

  const handleSaveSettings = async () => {
    const success = await saveTheme()
    if (success) {
      toast({
        title: "تم حفظ الإعدادات",
        description: "تم تحديث ألوان المتجر بنجاح",
      })
    } else {
      toast({
        title: "خطأ في الحفظ",
        description: "حدث خطأ أثناء حفظ الإعدادات",
        variant: "destructive",
      })
    }
  }

  const handlePreviewTheme = () => {
    previewTheme()
  }

  const handleResetTheme = () => {
    resetTheme()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 leading-tight">إعدادات المتجر</h1>
          <p className="text-lg text-gray-600 mt-3 font-medium">تخصيص مظهر متجرك وألوانه</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleSaveSettings}
            disabled={isLoading}
            className="flex items-center gap-2 text-base font-semibold px-6 py-3"
          >
            <Save className="w-5 h-5" />
            {isLoading ? "جاري الحفظ..." : "حفظ الإعدادات"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Predefined Themes */}
        <ThemeSelector
          themes={predefinedThemes}
          selectedTheme={settings.selectedTheme}
          onThemeSelect={handleThemeSelect}
        />

        {/* Custom Theme Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl font-bold">
              <Palette className="w-6 h-6" />
              تخصيص الألوان
            </CardTitle>
            <CardDescription className="text-base font-medium mt-2">
              أنشئ ثيمك الخاص بتخصيص الألوان
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <Label htmlFor="custom-theme" className="text-base font-semibold">
                تفعيل التخصيص
              </Label>
              <Switch
                id="custom-theme"
                checked={settings.customTheme}
                onCheckedChange={handleCustomThemeToggle}
              />
            </div>

            {settings.customTheme && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="primary-color" className="text-base font-semibold">اللون الأساسي</Label>
                  <div className="flex gap-2">
                    <Input
                      id="primary-color"
                      type="color"
                      value={settings.primaryColor}
                      onChange={(e) => handleColorChange('primaryColor', e.target.value)}
                      className="w-16 h-10 p-1"
                    />
                    <Input
                      value={settings.primaryColor}
                      onChange={(e) => handleColorChange('primaryColor', e.target.value)}
                      placeholder="#7c3aed"
                      className="flex-1 text-base"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="secondary-color" className="text-base font-semibold">اللون الثانوي</Label>
                  <div className="flex gap-2">
                    <Input
                      id="secondary-color"
                      type="color"
                      value={settings.secondaryColor}
                      onChange={(e) => handleColorChange('secondaryColor', e.target.value)}
                      className="w-16 h-10 p-1"
                    />
                    <Input
                      value={settings.secondaryColor}
                      onChange={(e) => handleColorChange('secondaryColor', e.target.value)}
                      placeholder="#a855f7"
                      className="flex-1 text-base"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="accent-color" className="text-base font-semibold">اللون المميز</Label>
                  <div className="flex gap-2">
                    <Input
                      id="accent-color"
                      type="color"
                      value={settings.accentColor}
                      onChange={(e) => handleColorChange('accentColor', e.target.value)}
                      className="w-16 h-10 p-1"
                    />
                    <Input
                      value={settings.accentColor}
                      onChange={(e) => handleColorChange('accentColor', e.target.value)}
                      placeholder="#ec4899"
                      className="flex-1 text-base"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Theme Preview */}
            <ThemePreview
              primaryColor={settings.primaryColor}
              secondaryColor={settings.secondaryColor}
              accentColor={settings.accentColor}
            />

            {settings.customTheme && (
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-sm font-semibold">مخصص</Badge>
                <span className="text-base font-medium text-gray-600">تم تفعيل التخصيص اليدوي</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Current Store Info */}
      {currentStore && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl font-bold">
              <Settings className="w-6 h-6" />
              معلومات المتجر الحالي
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label className="text-base font-semibold text-gray-500">اسم المتجر</Label>
                <p className="text-xl font-bold mt-1">{currentStore.name}</p>
              </div>
              <div>
                <Label className="text-base font-semibold text-gray-500">رابط المتجر</Label>
                <p className="text-xl font-bold text-blue-600 mt-1">{currentStore.subdomain}</p>
              </div>
              <div>
                <Label className="text-base font-semibold text-gray-500">حالة الثيم</Label>
                <Badge variant={settings.customTheme ? "default" : "secondary"} className="text-sm font-semibold mt-1">
                  {settings.customTheme ? "مخصص" : "جاهز"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
} 