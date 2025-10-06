"use client"

import type React from "react"

// Adapted from https://github.com/shadcn-ui/ui/blob/main/apps/www/registry/default/ui/use-toast.ts
import { useState, useEffect } from "react"

const TOAST_LIMIT = 5
const TOAST_REMOVE_DELAY = 1000000

type ToastActionElement = React.ReactNode

export type Toast = {
  id: string
  title?: string
  description?: string
  action?: ToastActionElement
  variant?: "default" | "destructive"
  duration?: number
}

let count = 0

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString()
}

type ToasterToast = Toast & {
  id: string
  title?: string
  description?: string
  action?: ToastActionElement
  duration?: number
}

const actionTypes = {
  ADD_TOAST: "ADD_TOAST",
  UPDATE_TOAST: "UPDATE_TOAST",
  DISMISS_TOAST: "DISMISS_TOAST",
  REMOVE_TOAST: "REMOVE_TOAST",
} as const

let memoryState: {
  toasts: ToasterToast[]
} = {
  toasts: [],
}

function dispatch(action: any) {
  memoryState = reducer(memoryState, action)
}

interface Action {
  type: keyof typeof actionTypes
  toast?: ToasterToast
  toastId?: string
}

function reducer(state: typeof memoryState, action: Action): typeof memoryState {
  switch (action.type) {
    case "ADD_TOAST":
      return {
        ...state,
        toasts: [action.toast!, ...state.toasts].slice(0, TOAST_LIMIT),
      }

    case "UPDATE_TOAST":
      return {
        ...state,
        toasts: state.toasts.map((t) => (t.id === action.toast!.id ? { ...t, ...action.toast } : t)),
      }

    case "DISMISS_TOAST": {
      const { toastId } = action

      // ! Side effects ! - This could be extracted into a dismissToast() action,
      // but I'll keep it here for simplicity
      if (toastId) {
        setTimeout(() => {
          dispatch({
            type: "REMOVE_TOAST",
            toastId: toastId,
          })
        }, TOAST_REMOVE_DELAY)
      }

      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === toastId || toastId === undefined
            ? {
                ...t,
                open: false,
              }
            : t,
        ),
      }
    }
    case "REMOVE_TOAST":
      if (action.toastId === undefined) {
        return {
          ...state,
          toasts: [],
        }
      }
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId),
      }
  }
}

export function toast({ title, description, action, variant, duration = 5000 }: Omit<ToasterToast, "id">) {
  const id = genId()

  const update = (props: ToasterToast) =>
    dispatch({
      type: "UPDATE_TOAST",
      toast: { ...props, id },
    })
  const dismiss = () => dispatch({ type: "DISMISS_TOAST", toastId: id })

  dispatch({
    type: "ADD_TOAST",
    toast: {
      id,
      title,
      description,
      action,
      variant,
      duration,
      open: true,
    },
  })

  return {
    id: id,
    dismiss,
    update,
  }
}

export function useToast() {
  const [state, setState] = useState<{
    toasts: ToasterToast[]
  }>({
    toasts: [],
  })

  useEffect(() => {
    // Simple implementation to show toasts
    const handleToast = (toast: ToasterToast) => {
      // Create a div for the toast
      const toastElement = document.createElement("div")
      toastElement.className = "fixed bottom-4 right-4 bg-white shadow-lg rounded-lg p-4 max-w-md z-50"

      // Add variant styling
      if (toast.variant === "destructive") {
        toastElement.classList.add("border-l-4", "border-red-500")
      } else {
        toastElement.classList.add("border-l-4", "border-green-500")
      }

      // Create toast content
      toastElement.innerHTML = `
        ${toast.title ? `<h3 class="font-medium">${toast.title}</h3>` : ""}
        ${toast.description ? `<p class="text-sm text-gray-500">${toast.description}</p>` : ""}
      `

      // Add to DOM
      document.body.appendChild(toastElement)

      // Remove after duration
      setTimeout(() => {
        toastElement.classList.add("opacity-0", "transition-opacity")
        setTimeout(() => {
          document.body.removeChild(toastElement)
        }, 300)
      }, toast.duration || 5000)
    }

    // Update state when memory state changes
    setState(memoryState)

    // Show new toasts
    memoryState.toasts.forEach((toast) => {
      if (toast.open) {
        handleToast(toast)
      }
    })
  }, [memoryState.toasts])

  return {
    ...state,
    toast,
    dismiss: (toastId?: string) => dispatch({ type: "DISMISS_TOAST", toastId }),
  }
}

