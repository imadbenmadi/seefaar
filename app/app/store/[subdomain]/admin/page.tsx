"use client"

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

export default function StoreAdminPage() {
  const router = useRouter();
  const params = useParams();
  const subdomain = params.subdomain as string;

  useEffect(() => {
    if (subdomain) {
      router.replace(`/store/${subdomain}/admin/dashboard`);
    }
  }, [router, subdomain]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600">Redirecting to dashboard...</p>
      </div>
    </div>
  );
} 