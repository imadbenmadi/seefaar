"use client"

import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  Star,
  ChevronRight,
  PlayCircle,
  Store,
  CreditCard,
  Truck,
  TrendingUp,
  Palette,
  LayoutGrid,
  LifeBuoy,
  Globe,
  Check,
  Phone,
  Mail,
  ShoppingBag,
  Share2,
  BarChart2,
  Users,
  Smartphone,
  CheckCircle,
  Video,
} from "lucide-react"
import { useEffect } from "react"
import { useRouter } from "next/navigation"

import { useAuth } from "@/components/auth/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import LandingHeader from "@/components/layout/landing-header"
import OffersSection from "@/components/OffersSection"

// Who it's for (concise and specific)
const audience = [
  {
    title: "رواد الأعمال",
    description: "أطلق مشروعك الأول خلال يوم واحد مع أدوات جاهزة من الدفع للشحن.",
  },
  {
    title: "متاجر قائمة",
    description: "انقل عملياتك لـ POS + أونلاين بمخزون موحّد وتتبع للطلبات.",
  },
  {
    title: "متاجر تقليدية",
    description: "حوّل فرعك القادم إلى فرع إلكتروني بدون فريق تقني.",
  },
  {
    title: "فرق التسويق",
    description: "إطلاق حملات، قسّم العملاء، وتتبع الأثر على المبيعات لحظة بلحظة.",
  },
]

// Key product capabilities (short, credible copy)
const mainFeatures = [
  {
    icon: Store,
    title: "إنشاء متجر خلال دقائق",
    description: "نماذج جاهزة، دومين فرعي فوري، ولوحة تحكم مبسطة لإدارة المنتجات والمخزون.",
    image: "/assets/3rd.jpg"
  },
  {
    icon: CreditCard,
    title: "الدفع",
    description: "تكاملات دفع محلية وعالمية وإدارة مدفوعات داخل اللوحة.",
    image: "/assets/4rth.jpg"
  },
  {
    icon: Truck,
    title: "الشحن والتوصيل",
    description: "ربط سريع مع شركات الشحن وتتبع حالات الطلبات حتى باب العميل.",
    image: "/assets/4rth.jpg"
  },
  {
    icon: TrendingUp,
    title: "التحليلات والنمو",
    description: "تقارير المبيعات، معدل التحويل، ومؤشرات الأداء في مكان واحد.",
    image: "/assets/4rth.jpg"
  },
  {
    icon: Palette,
    title: "التصميم",
    description: "قوالب قابلة للتخصيص مع ألوان وهوية علامتك التجارية.",
    image: "/assets/4rth.jpg"
  },
  {
    icon: LayoutGrid,
    title: "نقاط البيع POS",
    description: "مخزون موحَّد بين الفروع والمتجر الإلكتروني.",
    image: "/assets/4rth.jpg"
  },
  {
    icon: LifeBuoy,
    title: "دعم حقيقي",
    description: "قنوات دعم واضحة ورسائل استباقية في حالات الفشل.",
    image: "/assets/4rth.jpg"
  },
  {
    icon: Globe,
    title: "جاهزية للنمو",
    description: "قابلية للتوسع، مستخدمون غير محدودين، وصلاحيات مفصلة.",
    image: "/assets/4rth.jpg"
  },
]

// Case studies style (no star spam)
const caseStudies = [
  {
    company: "متجر إلكترونيات",
    summary: "انتقل من جداول يدوية إلى مخزون موحد بين الفرع والمتجر الأونلاين.",
    result: "+28% مبيعات خلال 90 يوم",
  },
  {
    company: "علامة أزياء محلية",
    summary: "إطلاق متجر وتسويق بالقسائم وتتبع التحويل من حملة مؤثرة.",
    result: "+3.2x عائد الحملة",
  },
]

const allInOneFeatures = [
  {
    icon: ShoppingBag,
    title: "متجر تطبيقات متكامل",
    description: "تطبيقات تسويق، وخدمات شحن، ونقاط بيع، وأكثر لتسهيل تجارتك.",
  },
  {
    icon: Share2,
    title: "ربط الخدمات",
    description: "اربط خدماتك المفضلة مثل واتساب، تيليجرام، فيسبوك وغيرها.",
  },
  {
    icon: Users,
    title: "دعم فني متكامل",
    description: "خبراء في خدمتك لمساعدتك على النمو وتحقيق أهدافك.",
  },
  {
    icon: Smartphone,
    title: "من جهازك الجوال",
    description: "تطبيق خاص لإدارة متجرك ومتابعة مبيعاتك من أي مكان.",
  },
]

const successPartners = [
  {
    icon: CreditCard,
    title: "عمليات تحويل أموالك",
    description: "بشكل دوري ومباشر لحسابك البنكي.",
  },
  {
    icon: TrendingUp,
    title: "خدمات تسويق احترافية",
    description: "باقات تسويقية متنوعة، وإدارة حملاتك، وتحسين ظهور متجرك.",
  },
  {
    icon: Truck,
    title: "علاقات الشحن",
    description: "أفضل الأسعار مع شركات الشحن، وتوصيل سريع، وتغطية واسعة.",
  },
  {
    icon: Palette,
    title: "تصميم متجرك",
    description: "خدمات التصميم الاحترافي، وتصوير المنتجات، والمحتوى التسويقي.",
  }
];

const tools = [
  { icon: Truck, title: "ربط مع شركات الشحن" },
  { icon: BarChart2, title: "تحليلات وتقارير" },
  { icon: Users, title: "استهداف العملاء" },
  { icon: Share2, title: "أدوات تسويق" }
]

export default function LandingPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      if ((user as any).role === 'SUPER_ADMIN') {
        router.push('/super-admin/dashboard')
      } else if ((user as any).role === 'ADMIN') {
        router.push('/admin')
      } else {
        router.push('/')
      }
    }
  }, [user, loading, router])

  if (loading || user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-solid border-primary border-t-transparent"></div>
      </div>
    );
  }
  
  return (
    <div className="bg-white text-gray-800" dir="rtl">
      <LandingHeader />

      {/* Hero Section */}
      <section className="relative min-h-[68vh] text-white flex items-center justify-center isolate">
        <video
            src="/hero.mp4"
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 w-full h-full object-cover -z-10"
        />
        <div className="absolute inset-0 bg-black/60 -z-10"></div>
        <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-6xl font-extrabold mb-4 p-4">
              منصة تجارة إلكترونية متكاملة — من إطلاق المتجر حتى أول طلب
            </h1>
            <p className="text-lg md:text-xl text-gray-200 max-w-3xl mx-auto mb-8">
              Seefaar تجمع بين إنشاء المتجر، الدفع، الشحن، والتحليلات في نظام واحد جاهز للعمل.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button size="lg" className="text-lg px-8 py-6 bg-green-600 hover:bg-green-700 text-white rounded-md" asChild>
                <Link href="/create-store">ابدأ مجانًا</Link>
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-8 py-6 bg-white/10 border-white text-white hover:bg-white/20" asChild>
                <Link href="#how-it-works">كيف تعمل المنصة؟</Link>
              </Button>
            </div>
        </div>
      </section>
      
      {/* Proof/KPIs */}
      <section className="py-10 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[{
              label: "متاجر أُطلقت",
              value: "+120",
              icon: Store
            },{
              label: "طلبات عولجت",
              value: "+35K",
              icon: ShoppingBag
            },{
              label: "توافر",
              value: "99.9%",
              icon: CheckCircle
            },{
              label: "تكاملات",
              value: "+20",
              icon: Share2
            }].map((kpi, i) => (
              <div key={i} className="p-6 rounded-xl border bg-gray-50">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <kpi.icon className="w-5 h-5 text-green-600" />
                  <span className="text-sm text-gray-600">{kpi.label}</span>
                </div>
                <div className="text-2xl md:text-3xl font-extrabold">{kpi.value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Audience Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">مين المنصة هذه تفيد؟</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {audience.map((item, index) => (
              <Card key={index} className="text-center shadow-sm">
                <CardContent className="p-6">
                  <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                  <p className="text-gray-600 text-sm leading-7">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Special Offers */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <OffersSection maxOffers={6} />
        </div>
      </section>

      {/* Main Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <p className="text-green-600 font-semibold">قدرات المنصة</p>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">كل ما تحتاجه لإطلاق ونمو تجارتك</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {mainFeatures.map((feature, index) => (
              <Card key={index} className="p-6 h-full">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                    <feature.icon className="w-5 h-5 text-green-600" />
                  </div>
                  <h3 className="text-xl font-bold">{feature.title}</h3>
                </div>
                <p className="text-gray-600 leading-7">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold">كيف تعمل المنصة؟</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[{
              icon: Store,
              title: "أنشئ متجرك",
              desc: "اسم المتجر، الدومين الفرعي، وتخصيص القالب خلال دقائق.",
            },{
              icon: LayoutGrid,
              title: "أضف منتجاتك",
              desc: "استيراد عبر ملف CSV أو إضافة يدوية مع صور وأسعار ومخزون.",
            },{
              icon: Truck,
              title: "افتح البيع",
              desc: "فعّل الدفع والشحن وتابع الطلبات من لوحة التحكم.",
            }].map((step, i) => (
              <Card key={i} className="p-6 text-center">
                <div className="mx-auto w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center mb-3">
                  <step.icon className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="font-bold mb-1">{i + 1}. {step.title}</h3>
                <p className="text-gray-600 text-sm leading-7">{step.desc}</p>
              </Card>
            ))}
          </div>
          <div className="text-center mt-8">
            <Button asChild size="lg" className="bg-green-600 hover:bg-green-700 text-white">
              <Link href="/create-store">جرّبه الآن مجانًا</Link>
            </Button>
          </div>
        </div>
      </section>
      
      {/* Case studies */}
      <section id="testimonials" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">نتائج حقيقية</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {caseStudies.map((cs, index) => (
              <Card key={index} className="p-8 rounded-2xl shadow-sm">
                <h3 className="text-xl font-bold mb-2">{cs.company}</h3>
                <p className="text-gray-700 mb-4">{cs.summary}</p>
                <div className="inline-flex items-center gap-2 text-green-700 font-bold">
                  <TrendingUp className="w-5 h-5" /> {cs.result}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>
      
      {/* All in one features */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
            <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold mb-4">تكاملات أساسية لأعمالك</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {allInOneFeatures.map((feature, index) => (
                    <Card key={index} className="p-6 text-center shadow-lg hover:shadow-xl transition-shadow">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <feature.icon className="w-8 h-8 text-green-600" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                        <p className="text-gray-600">{feature.description}</p>
                    </Card>
                ))}
            </div>
        </div>
      </section>

      {/* Trust & Security */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-10 items-start">
            <div>
              <h3 className="text-3xl font-bold mb-3">الأمان والموثوقية</h3>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start gap-2"><Check className="w-5 h-5 text-green-600 mt-1"/> تشفير TLS، نسخ احتياطي يومي، وتوافر 99.9%.</li>
                <li className="flex items-start gap-2"><Check className="w-5 h-5 text-green-600 mt-1"/> سجل تدقيق للطلبات والمدفوعات داخل اللوحة.</li>
                <li className="flex items-start gap-2"><Check className="w-5 h-5 text-green-600 mt-1"/> صلاحيات مفصلة للأعضاء وفصل بين البيئات.</li>
              </ul>
            </div>
            <div className="bg-gray-50 p-6 rounded-2xl">
              <h4 className="font-bold mb-2">أدوات إضافية</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-4">
                {tools.map((tool, index) => (
                  <div key={index} className="flex flex-col items-center gap-3 text-center">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow">
                      <tool.icon className="w-6 h-6 text-green-600" />
                    </div>
                    <p className="text-sm font-medium">{tool.title}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section id="contact" className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="bg-green-50 p-8 rounded-2xl">
              <h3 className="text-3xl font-bold mb-4">ندعمك لين توصل!</h3>
              <p className="text-gray-600 mb-6">فريقنا جاهز لمساعدتك في كل خطوة. املأ النموذج وسنتواصل معك في أقرب وقت.</p>
              <form className="space-y-4">
                <Input type="text" placeholder="اسم المستفيد" className="bg-white" />
                <Input type="tel" placeholder="هاتف المستفيد" className="bg-white" />
                <Input type="text" placeholder="حجم القدرة (اختياري)" className="bg-white" />
                <Button type="submit" size="lg" className="w-full bg-green-600 text-white hover:bg-green-700">
                    إرسال الطلب
                </Button>
              </form>
            </div>
            <div className="bg-gray-100 p-8 rounded-2xl">
              <h3 className="text-3xl font-bold mb-4">جاهز تبدأ؟</h3>
              <div className="space-y-4">
                {successPartners.map((partner, index) => (
                  <Card key={index} className="p-4 flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <partner.icon className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h4 className="font-bold">{partner.title}</h4>
                      <p className="text-sm text-gray-600">{partner.description}</p>
                    </div>
                    <CheckCircle className="w-6 h-6 text-green-500 ml-auto" />
                  </Card>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
                <Button asChild className="bg-green-600 hover:bg-green-700 text-white">
                  <Link href="/create-store">ابدأ مجانًا الآن</Link>
                </Button>
                <Button asChild variant="outline" className="border-green-600 text-green-600 hover:bg-green-100 hover:text-green-700">
                  <Link href="/help">تواصل مع فريقنا</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white pt-20 pb-8">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold mb-4">ابدأ اليوم — أول متجر لك خلال يوم واحد</h3>
            <div className="flex justify-center">
              <Button asChild className="bg-green-600 hover:bg-green-700 text-white">
                <Link href="/create-store">إنشاء متجر مجاني</Link>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 text-center md:text-right">
            <div>
              <h4 className="font-bold mb-4 text-gray-200">عن سيفار</h4>
              <ul className="space-y-3 text-gray-400">
                <li><Link href="#" className="hover:text-white transition-colors">من نحن</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">الوظائف</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-gray-200">المنتجات</h4>
              <ul className="space-y-3 text-gray-400">
                <li><Link href="#" className="hover:text-white transition-colors">الأسعار</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">صانع التطبيقات</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-gray-200">شركاء النجاح</h4>
              <ul className="space-y-3 text-gray-400">
                <li><Link href="#" className="hover:text-white transition-colors">التسويق بالعمولة</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">برنامج الشركاء</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-gray-200">الدعم</h4>
              <ul className="space-y-3 text-gray-400">
                <li><Link href="#" className="hover:text-white transition-colors">مركز المساعدة</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">الأسئلة الشائعة</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-gray-200">المصادر</h4>
              <ul className="space-y-3 text-gray-400">
                <li><Link href="#" className="hover:text-white transition-colors">المدونة</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">قصص النجاح</Link></li>
              </ul>
            </div>
            <div className="col-span-2 md:col-span-3 lg:col-span-1 flex flex-col items-center md:items-end">
              <h4 className="font-bold mb-4 text-gray-200">حمل التطبيق</h4>
              <div className="flex flex-col space-y-2">
                <Image src="/placeholder.svg" alt="Google Play" width={120} height={40}/>
                <Image src="/placeholder.svg" alt="App Store" width={120} height={40}/>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center text-gray-400">
            <div className="flex items-center space-x-4 space-x-reverse mb-4 md:mb-0">
              <Link href="#">الشروط والأحكام</Link>
              <Link href="#">سياسة الخصوصية</Link>
            </div>
            <p>&copy; {new Date().getFullYear()} Seefaar. جميع الحقوق محفوظة.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

