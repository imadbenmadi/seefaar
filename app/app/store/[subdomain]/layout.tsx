import { StoreProvider } from "@/components/providers/StoreContext"

interface StoreLayoutProps {
  children: React.ReactNode
  params: {
    subdomain: string
  }
}

export default function StoreLayout({ children, params }: StoreLayoutProps) {
  return (
    <StoreProvider subdomain={params.subdomain}>
      <div className="min-h-screen">
        {children}
      </div>
    </StoreProvider>
  )
} 