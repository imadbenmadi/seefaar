"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface ThemePreviewProps {
  primaryColor: string
  secondaryColor: string
  accentColor: string
  className?: string
}

export function ThemePreview({ primaryColor, secondaryColor, accentColor, className }: ThemePreviewProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg">معاينة الثيم</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Color Palette */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">لوحة الألوان</Label>
          <div className="flex gap-2">
            <div className="flex flex-col items-center gap-1">
              <div
                className="w-12 h-12 rounded-lg border-2 border-gray-200"
                style={{ backgroundColor: primaryColor }}
              />
              <span className="text-xs text-gray-600">أساسي</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div
                className="w-12 h-12 rounded-lg border-2 border-gray-200"
                style={{ backgroundColor: secondaryColor }}
              />
              <span className="text-xs text-gray-600">ثانوي</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div
                className="w-12 h-12 rounded-lg border-2 border-gray-200"
                style={{ backgroundColor: accentColor }}
              />
              <span className="text-xs text-gray-600">مميز</span>
            </div>
          </div>
        </div>

        {/* UI Elements Preview */}
        <div className="space-y-4">
          <Label className="text-sm font-medium">عناصر الواجهة</Label>
          
          {/* Buttons */}
          <div className="space-y-2">
            <span className="text-xs text-gray-500">الأزرار</span>
            <div className="flex gap-2 flex-wrap">
              <Button
                size="sm"
                style={{
                  backgroundColor: primaryColor,
                  borderColor: primaryColor,
                }}
              >
                زر أساسي
              </Button>
              <Button
                size="sm"
                variant="outline"
                style={{
                  borderColor: secondaryColor,
                  color: secondaryColor,
                }}
              >
                زر ثانوي
              </Button>
              <Button
                size="sm"
                variant="ghost"
                style={{
                  color: accentColor,
                }}
              >
                زر مميز
              </Button>
            </div>
          </div>

          {/* Badges */}
          <div className="space-y-2">
            <span className="text-xs text-gray-500">الشارات</span>
            <div className="flex gap-2 flex-wrap">
              <Badge
                style={{
                  backgroundColor: primaryColor,
                  color: 'white',
                }}
              >
                شارة أساسية
              </Badge>
              <Badge
                variant="outline"
                style={{
                  borderColor: secondaryColor,
                  color: secondaryColor,
                }}
              >
                شارة ثانوية
              </Badge>
              <Badge
                style={{
                  backgroundColor: accentColor,
                  color: 'white',
                }}
              >
                شارة مميزة
              </Badge>
            </div>
          </div>

          {/* Input */}
          <div className="space-y-2">
            <span className="text-xs text-gray-500">حقل الإدخال</span>
            <Input
              placeholder="أدخل النص هنا..."
              style={{
                borderColor: secondaryColor,
                '--tw-ring-color': primaryColor,
              } as React.CSSProperties}
            />
          </div>

          {/* Card */}
          <div className="space-y-2">
            <span className="text-xs text-gray-500">البطاقة</span>
            <Card className="border-2" style={{ borderColor: secondaryColor }}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm" style={{ color: primaryColor }}>
                  عنوان البطاقة
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-gray-600">
                  هذا مثال على كيفية ظهور البطاقة مع الألوان المختارة
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Color Codes */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">رموز الألوان</Label>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span>الأساسي:</span>
              <code className="bg-gray-100 px-1 rounded">{primaryColor}</code>
            </div>
            <div className="flex justify-between">
              <span>الثانوي:</span>
              <code className="bg-gray-100 px-1 rounded">{secondaryColor}</code>
            </div>
            <div className="flex justify-between">
              <span>المميز:</span>
              <code className="bg-gray-100 px-1 rounded">{accentColor}</code>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
} 