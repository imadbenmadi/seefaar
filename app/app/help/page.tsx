"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Phone, 
  MessageCircle, 
  HelpCircle,
  ExternalLink,
  ShoppingBag,
  Truck,
  CreditCard,
  Users,
  ArrowLeft
} from "lucide-react"

interface ContactInfo {
  address: string
  phone: string
  email: string
  workingHours: string
  telegram: string
  whatsapp: string
}

export default function HelpPage() {
  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    address: "135 Rue Charles BOEKHAMA, El Harrach, Algiers",
    phone: "+213 770000000",
    email: "info@AB-phone.com",
    workingHours: "Mon-Sat: 9:00 AM - 8:00 PM",
    telegram: "",
    whatsapp: "",
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchContactInfo = async () => {
      try {
        const response = await fetch('/api/contact')
        if (response.ok) {
          const data = await response.json()
          setContactInfo(data)
        }
      } catch (error) {
        console.error('Error fetching contact info:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchContactInfo()
  }, [])


  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/" className="flex items-center text-gray-600 hover:text-gray-900">
              <ArrowLeft className="h-5 w-5 mr-2" />
              العودة للرئيسية
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-orange-100 p-2 rounded-lg">
              <HelpCircle className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">مركز المساعدة</h1>
              <p className="text-gray-600">كل ما تحتاج لمعرفته حول AB Shop</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center">
          {/* Contact Information */}
          <div className="w-full max-w-md">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5 text-blue-600" />
                  تواصل معنا
                </CardTitle>
                <CardDescription>
                  نحن هنا لمساعدتك في أي وقت
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Phone */}
                <div className="flex items-start gap-3">
                  <div className="bg-gray-100 p-2 rounded-lg mt-1">
                    <Phone className="h-4 w-4 text-gray-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-1">الهاتف</h4>
                    <Link 
                      href={`tel:${contactInfo.phone}`}
                      className="text-blue-600 hover:text-blue-700 text-sm"
                    >
                      {contactInfo.phone}
                    </Link>
                  </div>
                </div>

                {/* Social Contact */}
                <div className="pt-4 border-t">
                  <h4 className="font-medium text-gray-900 mb-3">التواصل السريع</h4>
                  <div className="space-y-2">
                      {contactInfo.telegram ? (
                        <Button asChild variant="outline" className="w-full">
                          <Link 
                            href={contactInfo.telegram} 
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between"
                          >
                            <div className="flex items-center gap-2">
                              <MessageCircle className="h-4 w-4 text-blue-500" />
                              <span>Telegram</span>
                            </div>
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        </Button>
                      ) : (
                        <Button variant="outline" disabled className="w-full">
                          <div className="flex items-center gap-2">
                            <MessageCircle className="h-4 w-4 text-gray-400" />
                            <span>Telegram (غير متوفر)</span>
                          </div>
                        </Button>
                      )}
                      
                      {contactInfo.whatsapp ? (
                        <Button asChild variant="outline" className="w-full">
                          <Link 
                            href={contactInfo.whatsapp} 
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between"
                          >
                            <div className="flex items-center gap-2">
                              <MessageCircle className="h-4 w-4 text-green-500" />
                              <span>WhatsApp</span>
                            </div>
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        </Button>
                      ) : (
                        <Button variant="outline" disabled className="w-full">
                          <div className="flex items-center gap-2">
                            <MessageCircle className="h-4 w-4 text-gray-400" />
                            <span>WhatsApp (غير متوفر)</span>
                          </div>
                        </Button>
                      )}
                      
                
                    </div>
                  </div>

                {/* Call to Action */}

              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
