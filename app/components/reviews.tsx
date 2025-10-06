"use client"

import { useState, useEffect } from "react"
import { Star, User, CheckCircle, MessageSquare } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import { useAuth } from "@/components/auth/AuthContext"
import { cn } from "@/lib/utils"

interface Review {
  id: string
  rating: number
  comment: string
  isVerified: boolean
  createdAt: string
  user?: {
    name: string
  }
  guestName?: string
}

interface ReviewsData {
  reviews: Review[]
  totalReviews: number
  averageRating: number
}

interface ReviewsProps {
  productId: string
  className?: string
}

export default function Reviews({ productId, className }: ReviewsProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [reviewsData, setReviewsData] = useState<ReviewsData>({
    reviews: [],
    totalReviews: 0,
    averageRating: 0,
  })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [newReview, setNewReview] = useState({
    rating: 0,
    comment: "",
    guestName: "",
    guestEmail: "",
  })

  useEffect(() => {
    fetchReviews()
  }, [productId])

  const fetchReviews = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/reviews?productId=${productId}`)
      const data = await response.json()
      
      if (response.ok) {
        setReviewsData(data)
      } else {
        console.error("Error fetching reviews:", data.error)
      }
    } catch (error) {
      console.error("Error fetching reviews:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (newReview.rating === 0) {
      toast({
        title: "Error",
        description: "Please select a rating",
        variant: "destructive",
      })
      return
    }

    if (!newReview.comment.trim()) {
      toast({
        title: "Error",
        description: "Please write a comment",
        variant: "destructive",
      })
      return
    }

    if (!user && (!newReview.guestName.trim() || !newReview.guestEmail.trim())) {
      toast({
        title: "Error",
        description: "Please provide your name and email",
        variant: "destructive",
      })
      return
    }

    try {
      setSubmitting(true)
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId,
          userId: user?.id,
          guestName: user ? undefined : newReview.guestName,
          guestEmail: user ? undefined : newReview.guestEmail,
          rating: newReview.rating,
          comment: newReview.comment,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Success",
          description: "Your review has been submitted successfully!",
        })
        setNewReview({
          rating: 0,
          comment: "",
          guestName: "",
          guestEmail: "",
        })
        setShowReviewForm(false)
        fetchReviews() // Refresh reviews
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to submit review",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error submitting review:", error)
      toast({
        title: "Error",
        description: "Failed to submit review",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  const renderStars = (rating: number, interactive = false, onRatingChange?: (rating: number) => void) => {
    return (
      <div className="flex">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={cn(
              "h-5 w-5",
              interactive ? "cursor-pointer hover:scale-110 transition-transform" : "",
              i < rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
            )}
            onClick={interactive && onRatingChange ? () => onRatingChange(i + 1) : undefined}
          />
        ))}
      </div>
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  if (loading) {
    return (
      <div className={cn("py-8", className)}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="border rounded-lg p-4">
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("py-6", className)}>
      {/* Reviews Summary */}
      <div className="text-center mb-8">
        <h3 className="text-lg font-medium mb-4">التقييمات</h3>
        <div className="flex justify-center mb-4">
          {renderStars(Math.floor(reviewsData.averageRating))}
        </div>
        <p className="text-xl font-bold px-2">{reviewsData.averageRating} من 5</p>
        <p className="text-gray-500">من {reviewsData.totalReviews} تقييم</p>
      </div>

      {/* Write Review Button */}
      <div className="mb-6 text-center">
        <Button
          onClick={() => setShowReviewForm(!showReviewForm)}
          variant="outline"
          className="mb-4"
        >
          <MessageSquare className="h-4 w-4 mr-2" />
          اكتب تقييم
        </Button>
      </div>

      {/* Review Form */}
      {showReviewForm && (
        <div className="border rounded-lg p-6 mb-6 bg-gray-50">
          <h4 className="text-lg font-medium mb-4">اكتب تقييمك</h4>
          <form onSubmit={handleSubmitReview} className="space-y-4">
            {/* Rating */}
            <div>
              <Label className="text-sm font-medium mb-2 block">التقييم *</Label>
              {renderStars(newReview.rating, true, (rating) =>
                setNewReview({ ...newReview, rating })
              )}
            </div>

            {/* Guest Info (if not logged in) */}
            {!user && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="guestName" className="text-sm font-medium">
                    اسمك *
                  </Label>
                  <Input
                    id="guestName"
                    value={newReview.guestName}
                    onChange={(e) =>
                      setNewReview({ ...newReview, guestName: e.target.value })
                    }
                    placeholder="اكتب اسمك"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="guestEmail" className="text-sm font-medium">
                    البريد الإلكتروني *
                  </Label>
                  <Input
                    id="guestEmail"
                    type="email"
                    value={newReview.guestEmail}
                    onChange={(e) =>
                      setNewReview({ ...newReview, guestEmail: e.target.value })
                    }
                    placeholder="اكتب البريد الإلكتروني"
                    required
                  />
                </div>
              </div>
            )}

            {/* Comment */}
            <div>
              <Label htmlFor="comment" className="text-sm font-medium">
                تقييمك *
              </Label>
              <Textarea
                id="comment"
                value={newReview.comment}
                onChange={(e) =>
                  setNewReview({ ...newReview, comment: e.target.value })
                }
                placeholder="شارك تجربتك مع هذا المنتج..."
                rows={4}
                required
              />
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-2">
              <Button type="submit" disabled={submitting}>
                {submitting ? "جاري الإرسال..." : "إرسال تقييم"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowReviewForm(false)}
              >
                إلغاء
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        {reviewsData.reviews.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>لا يوجد تقييمات بعد. كن أول من يقيم هذا المنتج!</p>
          </div>
        ) : (
          reviewsData.reviews.map((review) => (
            <div key={review.id} className="border rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5 text-gray-400" />
                  <span className="font-medium">
                    {review.user?.name || review.guestName}
                  </span>
                  {review.isVerified && (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  )}
                </div>
                <span className="text-sm text-gray-500">
                  {formatDate(review.createdAt)}
                </span>
              </div>
              
              <div className="mb-2">
                {renderStars(review.rating)}
              </div>
              
              <p className="text-gray-700">{review.comment}</p>
            </div>
          ))
        )}
      </div>
    </div>
  )
} 