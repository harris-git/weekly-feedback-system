import React, { useEffect, useState } from "react"
import * as RadixToast from "@radix-ui/react-toast"
import { cn } from "@/lib/utils"

type ToastProps = {
  title?: string
  description?: string
  duration?: number
  variant?: "success" | "error" | "info" | "warning"
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastProps[]>([])

  const show = (props: ToastProps) => {
    const toast = { duration: 3000, ...props }
    setToasts((prev) => [...prev, toast])
    
    setTimeout(() => {
      setToasts((prev) => prev.filter((_, index) => index > 0))
    }, toast.duration)
  }

  const success = (title: string, description?: string) => {
    show({ title, description, variant: "success" })
  }

  const error = (title: string, description?: string) => {
    show({ title, description, variant: "error" })
  }

  const info = (title: string, description?: string) => {
    show({ title, description, variant: "info" })
  }

  return { show, success, error, info, toasts }
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { toasts } = useToast()

  return (
    <RadixToast.Provider swipeDirection="right" duration={3000}>
      {children}
      {toasts.map((toast, index) => (
        <Toast key={index} {...toast} />
      ))}
      <RadixToast.Viewport className="fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]" />
    </RadixToast.Provider>
  )
}

function Toast({ title, description, variant = "info", duration = 3000 }: ToastProps) {
  const [open, setOpen] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setOpen(false), duration)
    return () => clearTimeout(timer)
  }, [duration])

  if (!open) return null

  const variantClasses = {
    success: "bg-green-500 border-green-600",
    error: "bg-red-500 border-red-600",
    info: "bg-blue-500 border-blue-600",
    warning: "bg-yellow-500 border-yellow-600",
  }

  return (
    <RadixToast.Root
      open={open}
      onOpenChange={setOpen}
      className={cn(
        "grid grid-cols-[auto_max-content] items-center gap-x-[15px] rounded-md p-4 shadow-lg border",
        "data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[state=open]:animate-slideIn data-[state=closed]:animate-hide",
        variantClasses[variant]
      )}
    >
      <div className="flex flex-col gap-1">
        {title && <RadixToast.Title className="text-sm font-medium text-white">{title}</RadixToast.Title>}
        {description && <RadixToast.Description className="text-xs text-white/90">{description}</RadixToast.Description>}
      </div>
    </RadixToast.Root>
  )
}

export default ToastProvider