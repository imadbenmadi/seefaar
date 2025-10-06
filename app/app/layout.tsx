import { Cairo } from "next/font/google"
import { cookies } from "next/headers"
import { AuthProvider } from "@/components/auth/AuthContext"
import MobileFloatingNav from "@/components/mobile-floating-nav"
import { Toaster } from "react-hot-toast"
import { ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import "../styles/globals.css"
import { StoreProvider } from "@/components/providers/StoreContext"
import { prisma } from "@/lib/prisma"

const cairo = Cairo({
  subsets: ["arabic"],
  display: "swap",
})

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = cookies()
  const sessionCookie = cookieStore.get("user_session")?.value
  let store = null

  if (sessionCookie) {
    try {
      const session = JSON.parse(sessionCookie)
      if (session && session.storeId) {
        store = await prisma.store.findUnique({
          where: { id: session.storeId },
        })
      }
    } catch (error) {
      console.error("Failed to parse session cookie or fetch store:", error)
    }
  }

  return (
    <html lang="ar" dir="ltr">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        
        <title>Seefaar</title>

      </head>
      <body className={cairo.className}>
        <AuthProvider>
          <StoreProvider initialStore={store}>
            <div className="pb-20 md:pb-0">
              {children}
            </div>
            <MobileFloatingNav cartItemCount={0} />
            <Toaster />
            <ToastContainer
              position="top-right"
              autoClose={3000}
              hideProgressBar={false}
              newestOnTop
              closeOnClick
              rtl={true}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="light"
            />
          </StoreProvider>
        </AuthProvider>
      </body>
    </html>
  )
}