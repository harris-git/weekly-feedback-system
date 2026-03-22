import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth-options"
import { redirect } from "next/navigation"
import { FunctionComponent, ComponentClass } from "react"

type WithPageParams<P = {}> = {
  (props: P): JSX.Element
  defaultProps?: any
  displayName?: string
} | typeof ComponentClass<P> | FunctionComponent<P>

export function withAuth<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  allowedRoles: string[] = []
) {
  const WithAuthComponent: WithPageParams<P> = async (props: P) => {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      redirect("/login")
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(session.user.role || "USER")) {
      redirect("/dashboard")
    }

    return <WrappedComponent {...props} />
  }

  WithAuthComponent.displayName = `withAuth(${WrappedComponent.displayName || WrappedComponent.name || "Component"})`

  return WithAuthComponent
}

// 权限检查工具函数
export function canAccess(userRole: string, requiredRole: string): boolean {
  const roleHierarchy: Record<string, number> = {
    'USER': 1,
    'MANAGER': 2,
    'ADMIN': 3
  }
  
  return roleHierarchy[userRole] >= roleHierarchy[requiredRole]
}

// 管理员权限守卫
export function adminGuard<P extends object>(Component: React.ComponentType<P>) {
  return withAuth(Component, ['ADMIN'])
}

// 经理及以上权限守卫
export function managerGuard<P extends object>(Component: React.ComponentType<P>) {
  return withAuth(Component, ['ADMIN', 'MANAGER'])
}

// 认证守卫（仅需要登录）
export function authGuard<P extends object>(Component: React.ComponentType<P>) {
  return withAuth(Component)
}