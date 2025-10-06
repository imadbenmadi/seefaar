"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Gift, Calendar, Percent, ExternalLink } from "lucide-react"

interface AppOffer { id:string; title:string; bulletPoints?:string; price:number; image?:string; discount:number; validUntil:string }

interface Offer {
  id: string
  title: string
  description: string
  image?: string
  discount: number
  validFrom: string
  validUntil: string
  createdAt: string
  store: {
    id: string
    name: string
    subdomain: string
  }
}

interface OffersSectionProps {
  storeId?: string
  subdomain?: string
  maxOffers?: number
  className?: string
}

export default function OffersSection({ 
  storeId, 
  subdomain, 
  maxOffers = 6, 
  className = "" 
}: OffersSectionProps) {
  const [platformOffers, setPlatformOffers] = useState<AppOffer[]>([])
  const [storeOffers, setStoreOffers] = useState<Offer[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchAll()
  }, [storeId, subdomain])

  const fetchAll = async () => {
    try {
      const [platformRes, storeRes] = await Promise.all([
        fetch('/api/public/app-offers'),
        fetch(`/api/offers?${storeId ? `storeId=${storeId}` : subdomain ? `subdomain=${subdomain}` : ''}`)
      ])
      const [platformData, storeData] = await Promise.all([
        platformRes.ok ? platformRes.json() : [],
        storeRes.ok ? storeRes.json() : []
      ])
      setPlatformOffers(Array.isArray(platformData) ? platformData.slice(0, maxOffers) : [])
      setStoreOffers(Array.isArray(storeData) ? storeData.slice(0, maxOffers) : [])
    } catch (error) {
      console.error("Error fetching offers:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('ar-SA', { year:'numeric', month:'short', day:'numeric' })
  const getRemainingDays = (validUntil: string) => {
    const diff = new Date(validUntil).getTime() - new Date().getTime()
    return Math.ceil(diff / (1000 * 60 * 60 * 24))
  }

  if (isLoading) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">جاري تحميل العروض...</p>
        </div>
      </div>
    )
  }

  if (platformOffers.length === 0 && storeOffers.length === 0) return null

  const renderCard = (o: any, storeName?: string) => {
    const remainingDays = getRemainingDays(o.validUntil)
    const isExpiringSoon = remainingDays <= 3 && remainingDays > 0
    return (
      <Card key={o.id} className="group hover:shadow-lg transition-all duration-300 border-2 hover:border-red-200 relative overflow-hidden">
        {o.image && (
          <div className="relative h-48 overflow-hidden">
            <img src={o.image} alt={o.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          </div>
        )}
        <CardContent className="p-6">
          <div className="absolute top-4 right-4 z-10">
            <Badge className="bg-red-600 text-white text-lg font-bold px-3 py-1">
              <Percent className="h-4 w-4 mr-1" />{o.discount}% خصم
            </Badge>
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">{o.title}</h3>
          {o.price !== undefined && (
            <div className="text-2xl font-extrabold text-green-700 mb-3">{new Intl.NumberFormat('ar-SA',{style:'currency',currency:'DZD'}).format(o.price)}</div>
          )}
          {o.bulletPoints && (
            <ul className="text-gray-700 text-sm mb-3 list-disc pr-5 space-y-1">
              {o.bulletPoints.split('\n').slice(0,4).map((line:string, idx:number)=>(<li key={idx}>{line}</li>))}
            </ul>
          )}
          {storeName && (
            <div className="flex items-center gap-2 mb-4">
              <Badge variant="outline" className="text-blue-600 border-blue-200">{storeName}</Badge>
            </div>
          )}
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Calendar className="h-4 w-4" />
            <span>صالح حتى {formatDate(o.validUntil)}</span>
          </div>
          <div className="mb-4">
            {remainingDays > 0 ? (
              <Badge className={`${isExpiringSoon ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'}`}>{isExpiringSoon ? `ينتهي خلال ${remainingDays} أيام` : `متبقي ${remainingDays} يوم`}</Badge>
            ) : (
              <Badge variant="destructive">العرض منتهي</Badge>
            )}
          </div>
          <Button className="w-full bg-red-600 hover:bg-red-700 text-white" onClick={() => window.location.href = '/receipts'} disabled={remainingDays <= 0}>
            <ExternalLink className="h-4 w-4 mr-2" /> ادفع بالوصل الآن
          </Button>
        </CardContent>
        {isExpiringSoon && <div className="absolute inset-0 border-2 border-orange-500 rounded-lg animate-pulse pointer-events-none" />}
      </Card>
    )
  }

  return (
    <section className={`space-y-6 ${className}`}>
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 flex items-center justify-center gap-2">
          <Gift className="h-8 w-8 text-red-600" /> العروض الخاصة
        </h2>
        <p className="text-gray-600 mt-2">اكتشف أفضل العروض والخصومات المتاحة</p>
      </div>

      {/* Platform offers first */}
      {platformOffers.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3">عروض المنصة</h3>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {platformOffers.map((o) => renderCard(o))}
          </div>
        </div>
      )}

      {/* Store offers */}
      {storeOffers.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3">عروض المتجر</h3>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {storeOffers.map((o) => renderCard(o, o.store?.name))}
          </div>
        </div>
      )}
    </section>
  )
}
