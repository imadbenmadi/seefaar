"use client"

import Link from "next/link"
import { useAuth } from "@/components/auth/AuthContext"

export default function ProfileDropdown({ onClose }: { onClose?: () => void }) {
  const { user, logout } = useAuth()

  if (!user) return null

  const handleLogout = async () => {
    await logout()
    if (onClose) onClose()
  }

  return (
    <div className="bg-white rounded-md shadow-lg py-2 min-w-[200px]">
      <div className="px-4 py-2 border-b border-gray-100">
        <div className="font-medium">{user.email}</div>
        <div className="text-sm text-gray-500">{user.firstName} {user.lastName}</div>
      </div>
      
      <div className="py-1">
        <Link
          href="/profile"
          className="block px-4 py-2 hover:bg-gray-100"
          onClick={onClose}
        >
          Profile
        </Link>
        
        <Link
          href="/orders"
          className="block px-4 py-2 hover:bg-gray-100"
          onClick={onClose}
        >
          My Orders
        </Link>
      </div>
      
      <div className="border-t border-gray-100 mt-1">
        <button
          onClick={handleLogout}
          className="block w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100"
        >
          Logout
        </button>
      </div>
    </div>
  )
} 