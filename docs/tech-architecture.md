# 团队周工作总结反馈系统 - 技术架构设计

## 技术栈选择

### 前端框架：Next.js 14
- **选择理由**：
  - 支持App Router架构，提供服务器组件和流式渲染
  - 内置性能优化（图片优化、代码分割）
  - 优秀的开发体验和热更新
  - Vercel平台原生支持，部署便捷

### 数据库ORM：Prisma
- **选择理由**：
  - 类型安全的数据库访问
  - 优秀的迁移工具
  - 支持PostgreSQL等多种数据库
  - 强大的查询构建器和数据可视化

### 数据库：PostgreSQL
- **选择理由**：
  - 关系型数据库，适合结构化数据
  - 支持复杂查询和事务
  - Vercel提供的Serverless PostgreSQL无缝集成
  - 数据一致性和可靠性高

### 部署平台：Vercel
- **选择理由**：
  - 无服务器部署，自动扩展
  - 与Next.js深度集成
  - 全球CDN加速
  - 持续部署和预览环境

## 系统架构

### 整体架构图
```
┌─────────────────────────────────────────────────────────────┐
│                        Vercel Edge Network                     │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │                    Next.js 14 App                         │  │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  │  │
│  │  │  公共页  │  │ 认证页面│  │ 用户仪表板│  │ 管理后台 │   │  │  │
│  │  │ (静态)   │  │ (SSR)   │  │ (App R.)  │  │ (RBAC)  │  │  │
│  │  └─────────┘  └─────────┘  └─────────┘  └─────────┘  │  │
│  │              │                    │                    │  │
│  │              └────────────────────┴────────────────────┘  │  │
│  │                             │                              │  │
│  └─────────────────────────────┼──────────────────────────────┘  │
│                               │                                 │
│                    ┌──────────▼──────────┐                        │
│                    │  Next.js API Routes  │                        │
│                    │  (Server Actions)    │                        │
│                    └──────────┬───────────┘                        │
│                               │                                    │
│                    ┌──────────▼──────────┐                        │
│                    │    Prisma Client     │                        │
│                    │  (类型安全ORM层)      │                        │
│                    └──────────┬───────────┘                        │
│                               │                                    │
│              ┌────────────────┴────────────────┐                   │
│              │                                 │                   │
│      ┌───────▼───────┐              ┌────────▼────────┐            │
│      │   PostgreSQL   │              │   Auth.js       │            │
│      │ (Vercel DB)    │              │ (Auth Provider) │            │
│      └────────────────┘              └─────────────────┘            │
└─────────────────────────────────────────────────────────────────────┘
```

### 项目结构
```
weekly-feedback-system/
├── app/                          # App Router目录
│   ├── (auth)/                   # 认证相关页面
│   │   ├── login/                # 登录页面
│   │   ├── register/             # 注册页面（如果开放注册）
│   │   └── api/auth/             # Auth.js API路由
│   ├── (dashboard)/              # 用户仪表板
│   │   ├── layout.tsx            # 用户布局（需要认证）
│   │   ├── page.tsx              # 首页/仪表板
│   │   ├── weekly-report/new/    # 新建周总结
│   │   ├── weekly-report/[id]/   # 查看/编辑周总结
│   │   └── profile/              # 用户设置
│   ├── (admin)/                  # 管理后台
│   │   ├── layout.tsx            # 管理员布局
│   │   ├── page.tsx              # 管理员仪表板
│   │   ├── users/                # 用户管理
│   │   ├── reports/              # 查看/批量管理周总结
│   │   └── analytics/            # 数据分析和可视化
│   └── api/
│       ├── reports/              # 周总结相关API
│       ├── users/                # 用户管理API
│       └── admin/                # 管理员专用API
├── components/                   # 通用组件
│   ├── ui/                       # UI组件（shadcn/ui）
│   ├── auth/                     # 认证相关组件
│   ├── reports/                  # 周总结组件
│   └── charts/                   # 数据可视化组件
├── lib/                          # 工具库
│   ├── prisma.ts                 # Prisma客户端实例
│   ├── auth.ts                   # Auth.js配置
│   └── utils.ts                  # 通用工具函数
├── prisma/                       # Prisma相关
│   ├── schema.prisma             # 数据模型定义
│   └── migrations/               # 数据库迁移文件
├── types/                        # TypeScript类型定义
│   ├── next-auth.d.ts            # NextAuth类型声明
│   └── index.ts                  # 共享类型
├── middleware.ts                 # Next.js中间件（认证和权限）
└── package.json                  # 依赖包配置
```

## 数据模型设计

### 数据模型架构
```prisma
// prisma/schema.prisma

// 用户模型（扩展NextAuth的默认User模型）
model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime?
  image         String?
  password      String?   // 如果使用凭证登录
  
  // 自定义字段
  role          Role      @default(USER)
  department    String?   // 部门
  position      String?   // 职位
  isActive      Boolean   @default(true)
  
  // 关系
  accounts      Account[]
  sessions      Session[]
  weeklyReports WeeklyReport[]
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

// 角色枚举
enum Role {
  USER      // 普通用户
  MANAGER   // 部门经理
  ADMIN     // 系统管理员
}

// 周总结报告
model WeeklyReport {
  id          String   @id @default(cuid())
  title       String   // 周总结标题（第X周总结）
  weekNumber  Int?     // 周数（1-52）
  startDate   DateTime // 周开始日期
  endDate     DateTime // 周结束日期
  
  // 工作内容
  achievements String   @db.Text // 本周完成的工作和成果
  challenges   String?  @db.Text // 遇到的困难和挑战
  nextWeekPlan String?  @db.Text // 下周计划
  
  // 反馈和评论
  feedback    String?  @db.Text // 经理反馈
  status      ReportStatus @default(PENDING)
  
  // 关系
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@index([userId, createdAt])
  @@unique([userId, weekNumber])
}

// 报告状态枚举
enum ReportStatus {
  PENDING    // 待审核
  APPROVED   // 已通过
  NEEDS_IMPROVEMENT // 需要改进
}

// 部门
model Department {
  id          String   @id @default(cuid())
  name        String   @unique
  description String?
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

## 认证和授权策略

### 认证方案：Auth.js
- 支持多种认证方式：
  - OAuth 2.0（企业微信、飞书、邮箱OAuth等）
  - 凭证登录（邮箱+密码）
  - 可选LDAP/SSO集成

### 授权方案：基于角色的访问控制（RBAC）
- **USER角色**：
  - 创建和编辑自己的周总结
  - 查看个人提交历史
  - 查看经理反馈
  
- **MANAGER角色**：
  - USER角色的所有权限
  - 查看团队成员的周总结
  - 给团队成员提交反馈
  - 团队成员提交情况概览
  
- **ADMIN角色**：
  - 所有权限
  - 用户管理（创建、编辑、分配角色）
  - 数据导出和分析
  - 系统配置

### 权限守卫实现
```typescript
// middleware.ts
export { default } from "next-auth/middleware";

export const config = {
  matcher: [
    "/(dashboard|admin)/:path*", // 保护需要认证的页面
  ],
};

// lib/auth.ts
export async function redirectByRole() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    return redirect("/login");
  }
  
  // 根据角色重定向到相应的仪表板
  if (session.user.role === "ADMIN") {
    return redirect("/admin");
  }
  
  return redirect("/dashboard");
}
```

## 页面路由设计

### 公共页面
```
/                           # 首页和登录页面
/api/auth/*                 # Auth.js认证API
```

### 普通用户页面（需要认证）
```
/dashboard                  # 用户仪表板
/dashboard/weekly-report/new # 新建周总结
/dashboard/weekly-report/[id] # 查看/编辑周总结
/dashboard/profile          # 个人设置
```

### 管理员页面（需要ADMIN角色）
```
/admin                     # 管理员仪表板
/admin/users               # 用户列表和管理
/admin/reports             # 所有周总结管理
/admin/analytics           # 数据分析和可视化
```

### API路由
```
/api/reports               # 周总结CRUD
/api/users                 # 用户管理
/api/analytics             # 统计分析数据
/api/admin/*               # 管理员专用接口
```

## 状态管理策略

### 客户端状态管理：React Hooks + Context
- 使用React内置的useState、useEffect等Hooks
- 对于共享状态（如主题、用户偏好）使用Context

### 服务器状态管理：React Query (TanStack Query)
- 处理API请求和缓存
- 自动缓存、乐观更新、错误重试
- 适合管理服务器状态的同步

### 表单状态：React Hook Form
- 高性能表单处理
- 与Zod集成进行类型安全的表单验证

## UI/UX设计

### UI组件库：shadcn/ui + Tailwind CSS
- 基于Radix UI的可访问性组件
- 使用Tailwind CSS进行样式定制
- 支持深色模式

### 核心组件
- **表单组件**：周总结提交表单（富文本编辑器）
- **数据表格**：展示周总结列表，支持筛选和排序
- **图表组件**：数据可视化（Recharts）
- **反馈组件**：评论和反馈系统

### 交互设计
- **提交流程**：表单自动保存草稿，防止数据丢失
- **反馈机制**：实时通知和邮件提醒
- **数据导出**：支持Excel、PDF格式导出
- **移动端优化**：响应式设计，支持移动端操作

## 数据可视化

### 可视化图表类型
1. **提交情况概览**
   - 部门提交率（柱状图）
   - 个人提交时间线（折线图）
   - 完成状态分布（饼图）

2. **团队协作分析**
   - 团队成员活跃度（热力图）
   - 跨部门协作指标（雷达图）

3. **趋势分析**
   - 进度趋势（面积图）
   - 问题频次统计（条形图）

### 使用的库
- **Recharts**：基于React的图表库
- **Tremor.so**：快速构建仪表板的UI库

## 性能优化策略

### 1. 代码分割和懒加载
```typescript
// 动态导入非关键组件
const RichTextEditor = dynamic(
  () => import('@/components/reports/RichTextEditor'),
  { ssr: false, loading: () => <Skeleton /> }
);
```

### 2. 静态资源优化
- 图片使用Next.js的Image组件优化
- 字体使用next/font本地优化
- 启用gzip/brotli压缩

### 3. 数据查询优化
- 使用Prisma的select字段精简查询
- 合理使用关系查询（include）
- 添加数据库索引提升查询性能

### 4. 缓存策略
- 使用Next.js的revalidatePath进行数据缓存
- API请求使用React Query的缓存机制
- Redis缓存（可选，用于高频访问数据）

### 5. 数据库索引
```prisma
@@index([userId, createdAt])      // 用户报告查询
@@unique([userId, weekNumber])    // 防止重复提交
```

## 安全和隐私

### 安全措施
1. **认证安全**：
   - 使用NextAuth.js的安全默认配置
   - HTTPS强制访问
   - JWT令牌加密

2. **数据保护**：
   - 数据库连接字符串环境变量保护
   - API路由权限验证
   - 敏感字段屏蔽

3. **输入验证**：
   - 所有表单输入使用Zod进行验证
   - SQL注入防护（Prisma自动处理）
   - XSS攻击防护（React自动转义）

### 隐私合规
- 用户数据导出功能
- 数据删除功能（符合GDPR要求）
- 隐私设置和可见性控制

## 部署和运维

### 环境变量配置
```bash
# .env.local
DATABASE_URL="postgresql://..."          # PostgreSQL连接字符串
NEXTAUTH_URL="https://yourdomain.com"    # 应用URL
NEXTAUTH_SECRET="your-secret-key"        # 用于JWT签名

# OAuth提供商配置（可选）
GITHUB_CLIENT_ID="..."
GITHUB_CLIENT_SECRET="..."
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
```

### Vercel部署配置
```json
// vercel.json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "nextjs",
  "env": {
    "DATABASE_URL": "@database-url",
    "NEXTAUTH_SECRET": "@nextauth-secret"
  }
}
```

### CI/CD流程
```yaml
# .github/workflows/deploy.yml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run lint
      - run: npm run build
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

## 开发里程碑

### Phase 1：基础架构（2小时）
- [] 初始化Next.js项目
- [] 配置Prisma和PostgreSQL
- [] 设置Auth.js认证
- [] 创建基础页面结构

### Phase 2：核心功能（3小时）
- [] 用户管理功能
- [] 周总结CRUD操作
- [] 角色权限实现
- [] 基础UI组件

### Phase 3：增强功能（2小时）
- [] 数据可视化仪表板
- [] 高级筛选和搜索
- [] 数据导出功能
- [] 反馈系统

### Phase 4：优化和部署（1小时）
- [] 性能优化
- [] 测试和调试
- [] Vercel部署
- [] 文档完善

## 相关依赖

### 核心依赖
```json
{
  "next": "^14.0.0",
  "react": "^18.0.0",
  "react-dom": "^18.0.0",
  "next-auth": "^4.20.0",
  "@prisma/client": "^5.0.0",
  "prisma": "^5.0.0",
  "recharts": "^2.8.0",
  "@tanstack/react-query": "^5.0.0"
}
```

### UI和样式
```json
{
  "@radix-ui/react-accordion": "^1.1.0",
  "@radix-ui/react-dialog": "^1.0.0",
  "@radix-ui/react-dropdown-menu": "^2.0.0",
  "class-variance-authority": "^0.7.0",
  "clsx": "^2.0.0",
  "lucide-react": "^0.279.0",
  "tailwind-merge": "^1.14.0",
  "tailwindcss": "^3.3.0",
  "tailwindcss-animate": "^1.0.0"
}
```

### 开发工具
```json
{
  "typescript": "^5.0.0",
  "@types/node": "^20.0.0",
  "@types/react": "^18.0.0",
  "@types/react-dom": "^18.0.0",
  "eslint": "^8.0.0",
  "eslint-config-next": "^14.0.0"
}
```

## 预估时间线

| 阶段 | 任务 | 预计时间 |
|------|------|----------|
| 1 | 技术架构设计和项目初始化 | 30分钟 |
| 2 | 数据库建模和Prisma配置 | 20分钟 |
| 3 | 用户认证和授权实现 | 40分钟 |
| 4 | 周总结CRUD功能开发 | 60分钟 |
| 5 | 数据可视化和管理后台 | 60分钟 |
| 6 | 测试、优化和部署 | 30分钟 |
| **总计** | | **4小时** |

---

**文档版本**：v1.0  
**创建日期**：2026-03-22  
**技术架构师**：AI开发团队
