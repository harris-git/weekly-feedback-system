# 快速开发指南

本指南帮助开发者快速理解和启动开发。

## 🚀 零到运行 - 5分钟快速开始

### 步骤1：项目初始化

```bash
# 执行初始化脚本
bash init-project.sh

# 进入项目目录
cd weekly-feedback-system

# 安装依赖（选择你喜欢的包管理器）
npm install
# 或
pnpm install
# 或
yarn install
```

### 步骤2：配置环境

```bash
# 编辑 .env.local
cp .env.example .env.local
```

编辑 `.env.local` 文件：
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/weekly_feedback?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-a-random-string-here"  # 使用：openssl rand -base64 32
```

> **注意**：需要先创建PostgreSQL数据库

```bash
# 创建数据库（如果使用本地PostgreSQL）
createdb weekly_feedback
# 或使用psql
psql -c "CREATE DATABASE weekly_feedback;"
```

### 步骤3：数据库迁移

```bash
# 运行Prisma迁移
npm run db:migrate

# 启动Prisma Studio查看数据
npm run db:studio
```

### 步骤4：启动开发服务器

```bash
# 启动Next.js开发服务器
npm run dev

# 打开浏览器访问: http://localhost:3000
```

---

## 🏗️ 核心功能开发顺序

按照以下顺序开发可确保功能完整性：

### Day 1: 认证和基础页面

**目标**：完成用户认证系统

1. **配置Auth.js** ✅ (已完成)
   - `lib/auth-options.ts` 已经创建
   - 支持Credentials Provider

2. **创建登录页面**
   ```bash
   touch app/login/page.tsx
   ```

3. **创建注册页面**（如果需要）
   ```bash
   touch app/register/page.tsx
   ```

4. **添加认证中间件**
   ```bash
   touch middleware.ts
   ```

> **提示**：使用NextAuth默认的pages配置可以快速入手

### Day 2: 数据库和模型

**目标**：完善数据模型和Seeding数据

1. **创建Seed脚本** - `prisma/seed.ts`
   ```typescript
   // 创建测试用户和数据
   ```

2. **运行Seeding**
   ```bash
   npm run db:seed
   ```

### Day 3: 普通用户功能

**目标**：完成周总结CRUD

1. **创建周总结列表页面**
   ```bash
   touch app/dashboard/weekly-report/page.tsx
   ```

2. **创建提交表单**
   ```bash
   touch components/reports/WeeklyReportForm.tsx
   ```

3. **创建API路由**
   ```bash
   touch app/api/reports/route.ts
   ```

### Day 4: 角色和权限

**目标**：实现RBAC

1. **扩展User模型**（已添加role字段）
2. **创建权限守卫组件**
   ```bash
   touch components/auth/RequireRole.tsx
   ```

3. **保护管理员路由**
   ```bash
   touch app/admin/layout.tsx
   ```

### Day 5: 数据可视化

**目标**：添加图表和仪表板

1. **创建图表组件**使用Recharts
   ```bash
   touch components/charts/SubmissionChart.tsx
   ```

2. **实现个人仪表板**
   ```bash
   touch app/dashboard/page.tsx
   ```

3. **实现管理员分析页面**
   ```bash
   touch app/admin/analytics/page.tsx
   ```

---

## 📂 关键文件说明

### 配置文件

| 文件 | 说明 |
|------|------|
| `prisma/schema.prisma` | 数据库模型定义 |
| `lib/prisma.ts` | Prisma客户端单例 |
| `lib/auth-options.ts` | NextAuth配置 |
| `lib/utils.ts` | 工具函数 |
| `types/index.ts` | TypeScript类型定义 |
| `tailwind.config.ts` | Tailwind配置 |

### 页面文件

| 文件 | 说明 |
|------|------|
| `app/page.tsx` | 首页/登录页 |
| `app/dashboard/page.tsx` | 用户仪表板 |
| `app/(dashboard)/weekly-report/new/page.tsx` | 新建周报 |
| `app/(dashboard)/weekly-report/[id]/page.tsx` | 周报详情 |
| `app/admin/page.tsx` | 管理员仪表板 |
| `app/admin/users/page.tsx` | 用户管理 |
| `app/admin/analytics/page.tsx` | 数据分析 |

---

## 💡 开发技巧

### 1. 快速创建组件模板

使用Next.js 13+ Server Components：

```typescript
// 服务器组件（默认）
export default async function Page() {
  const data = await fetchData()
  return <div>{data}</div>
}

// 客户端组件（需要"use client"）
'use client'

import { useState } from 'react'

export default function ClientComponent() {
  const [state, setState] = useState()
  return <div>Client Component</div>
}
```

### 2. 使用React Server Actions

```typescript
// app/dashboard/actions.ts
'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/prisma'

export async function createReport(data: FormData) {
  const title = data.get('title') as string
  // ... 创建逻辑
  
  revalidatePath('/dashboard')
}

// 在表单中使用
<form action={createReport}>
  <input name="title" />
  <button type="submit">提交</button>
</form>
```

### 3. Prisma查询优化

```typescript
// 只获取需要的字段
const users = await db.user.findMany({
  select: {
    id: true,
    name: true,
    email: true,
    weeklyReports: {
      where: {
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // 最近7天
        }
      },
      select: {
        id: true,
        title: true,
        status: true
      }
    }
  }
})
```

### 4. 权限检查模式

```typescript
// lib/auth.ts
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth-options"
import { hasRole } from "@/lib/utils"

export async function requireAuth() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user) {
    throw new Error("Not authenticated")
  }
  
  return session
}

export async function requireRole(role: string) {
  const session = await requireAuth()
  
  if (!hasRole(session.user.role!, role)) {
    throw new Error("Insufficient permissions")
  }
  
  return session
}
```

### 5. 错误处理

```typescript
// components/ErrorBoundary.tsx
'use client'

import { useEffect } from 'react'

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error
  reset: () => void
}) {
  useEffect(() => {
    // 日志错误
    console.error('Error:', error)
  }, [error])

  return (
    <div>
      <h2>出错啦！</h2>
      <p>{error.message}</p>
      <button onClick={() => reset()}>重试</button>
    </div>
  )
}
```

---

## 🔧 数据库操作

### 添加新表

1. 编辑 `prisma/schema.prisma`
2. 运行迁移：
   ```bash
   npx prisma migrate dev --name add_new_table
   ```

### 添加新字段

```bash
# 修改schema.prisma后
npx prisma migrate dev --name add_user_field
```

### 查看数据

```bash
# 启动Prisma Studio
npm run db:studio

# 或直接在终端查询
npx prisma studio
```

### 重置数据库（开发环境）

```bash
# 警告：这会删除所有数据！
npx prisma migrate reset

# 然后重新运行seeding
npm run db:seed
```

---

## 🎨 UI开发指南

### 使用shadcn/ui

添加新组件：

```bash
# 添加按钮组件
npx shadcn-ui@latest add button

# 添加多个组件
npx shadcn-ui@latest add button card dialog

# 添加所有组件
npx shadcn-ui@latest add
```

### 组件结构

```typescript
// components/reports/ReportCard.tsx
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { formatDate } from "@/lib/utils"

interface ReportCardProps {
  report: WeeklyReport
}

export default function ReportCard({ report }: ReportCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{report.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p>{report.achievements}</p>
        <time>{formatDate(report.createdAt)}</time>
      </CardContent>
    </Card>
  )
}
```

### 响应式设计

使用Tailwind的响应式前缀：

```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* 在小屏幕1列，中等屏幕2列，大屏幕3列 */}
</div>
```

---

## 📊 数据可视化

### 使用Recharts快速创建图表

```typescript
// components/charts/WeeklySubmissionChart.tsx
'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface DataPoint {
  week: string
  submissions: number
}

interface Props {
  data: DataPoint[]
}

export default function WeeklySubmissionChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={400}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="week" />
        <YAxis />
        <Tooltip />
        <Bar dataKey="submissions" fill="#3b82f6" />
      </BarChart>
    </ResponsiveContainer>
  )
}
```

### 服务端获取数据

```typescript
// app/dashboard/page.tsx
import { WeeklySubmissionChart } from "@/components/charts/WeeklySubmissionChart"
import { db } from "@/lib/prisma"

async function getChartData() {
  const data = await db.weeklyReport.groupBy({
    by: ['createdAt'],
    _count: true,
    orderBy: {
      createdAt: 'desc'
    },
    take: 10
  })
  
  return data.map(item => ({
    week: item.createdAt.toISOString().split('T')[0],
    submissions: item._count
  }))
}

export default async function DashboardPage() {
  const data = await getChartData()
  
  return (
    <div>
      <h1>周报提交统计</h1>
      <WeeklySubmissionChart data={data} />
    </div>
  )
}
```

---

## 🚨 常见问题

### Q: 数据库连接失败？

**A:** 
1. 确保PostgreSQL服务已启动
2. 检查环境变量`DATABASE_URL`格式正确
3. 确保数据库已创建

### Q: TypeScript类型错误？

**A:**
1. 运行 `npx prisma generate` 生成Prisma类型
2. 运行 `npm run build` 检查编译错误
3. 确保导入路径使用别名（@/...）

### Q: 认证跳转失败？

**A:**
1. 检查NEXTAUTH_URL环境变量
2. 确保middleware.ts配置正确
3. 检查Auth.js配置中的页面路由

### Q: Tailwind样式不生效？

**A:**
1. 确保tailwind.config.ts包含正确的content路径
2. 运行 `npm run dev` 重启开发服务器
3. 检查是否正确导入globals.css

---

## 📚 参考资料

### 官方文档
- [Next.js 文档](https://nextjs.org/docs)
- [Prisma 文档](https://www.prisma.io/docs)
- [Auth.js 文档](https://authjs.dev/)
- [shadcn/ui 文档](https://ui.shadcn.com/)
- [Recharts 文档](https://recharts.org/)
- [Tailwind CSS 文档](https://tailwindcss.com/docs)

### 示例代码
- [Next.js App Router Examples](https://github.com/vercel/next.js/tree/canary/examples)
- [Prisma Next.js Examples](https://github.com/prisma/prisma-examples)
- [NextAuth.js Examples](https://github.com/nextauthjs/next-auth-examples)

---

## 🎯 下一步行动

完成本指南后：

1. ✅ 运行项目并访问 http://localhost:3000
2. ⏭️ 查看 PRD.md了解完整功能需求
3. ⏭️ 查看 tech-architecture.md了解架构细节
4. ⏭️ 开始实现核心功能（参考上面的开发顺序）

---

**文档版本**: v1.0  
**创建日期**: 2026-03-22  
**编写者**: AI开发团队