# 团队周工作总结反馈系统

一个基于 Next.js 14 + Prisma + PostgreSQL 构建的团队周工作总结反馈系统，支持用户认证、角色管理、周报提交、数据可视化和管理后台。

## 🚀 技术栈

- **前端框架**: Next.js 14 (App Router)
- **样式**: Tailwind CSS + shadcn/ui
- **数据库**: PostgreSQL
- **ORM**: Prisma
- **认证**: Auth.js (NextAuth.js)
- **图表**: Recharts
- **部署**: Vercel
- **语言**: TypeScript

## 📁 项目结构

```
├── app/                          # App Router
│   ├── (auth)/                   # 认证页面
│   ├── (dashboard)/              # 用户仪表板
│   ├── (admin)/                  # 管理后台
│   └── api/                      # API路由
├── components/                   # 组件
│   ├── ui/                       # UI组件
│   ├── auth/                     # 认证组件
│   ├── reports/                  # 周报组件
│   └── charts/                   # 图表组件
├── lib/                          # 工具库
├── prisma/                       # Prisma配置
├── types/                        # TypeScript类型
└── docs/                         # 文档
```

## 🛠️ 初始化步骤

### 方法1：使用初始化脚本（推荐）

```bash
# 执行初始化脚本
bash init-project.sh

# 进入项目目录
cd weekly-feedback-system

# 配置环境变量
cp .env.example .env.local
# 编辑 .env.local，配置 DATABASE_URL 和 NEXTAUTH_SECRET

# 安装依赖
npm install

# 运行数据库迁移
npm run db:migrate

# 启动开发服务器
npm run dev
```

### 方法2：手动初始化

1. **克隆仓库**
   ```bash
   git clone <repository-url>
   cd weekly-feedback-system
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **配置环境变量**
   ```bash
   cp .env.example .env.local
   ```
   
   编辑 `.env.local` 文件，配置以下内容：
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/weekly_feedback"
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-random-secret-key"
   ```

4. **数据库设置**
   ```bash
   # 创建数据库
   createdb weekly_feedback
   
   # 运行数据库迁移
   npx prisma migrate dev --name init
   
   # 生成Prisma客户端
   npx prisma generate
   ```

5. **启动开发服务器**
   ```bash
   npm run dev
   ```

6. **访问应用**
   打开浏览器访问 [http://localhost:3000](http://localhost:3000)

## 📊 数据库查看

Prisma Studio 提供了图形化数据库管理界面：

```bash
npm run db:studio
```

访问 [http://localhost:5555](http://localhost:5555)

## 📝 开发指南

### 创建新组件

使用 shadcn/ui 快速创建组件：

```bash
npx shadcn-ui@latest add button card
```

### 数据库迁移

1. 修改 `prisma/schema.prisma`
2. 创建迁移：
   ```bash
   npm run db:migrate
   ```

### 代码风格

使用 ESLint 和 Prettier 保持代码风格一致：

```bash
npm run lint
```

## 🚀 部署到 Vercel

### 使用 Vercel CLI（推荐）

```bash
# 安装 Vercel CLI
npm i -g vercel

# 登录 Vercel
vercel login

# 部署项目
vercel
```

在部署过程中，Vercel CLI 会询问：
- **Set up and deploy?** → Y
- **Which scope?** → 选择你的团队或个人账户
- **Link to existing project?** → N (第一次部署)
- **What's your project's name?** → weekly-feedback-system
- **In which directory?** → ./ (或 project-name)

### 配置环境变量

在 Vercel 控制台中添加以下环境变量：

1. **DATABASE_URL**: PostgreSQL 连接字符串（使用 Vercel PostgreSQL）
2. **NEXTAUTH_SECRET**: 随机生成的密钥
3. **NEXTAUTH_URL**: 你的域名 (https://your-project.vercel.app)

### 数据库连接

推荐使用 Vercel 的 Serverless PostgreSQL：

1. 在 Vercel Dashboard 中创建 PostgreSQL 数据库
2. 连接数据库到你的项目
3. Vercel 会自动设置 `DATABASE_URL` 环境变量
4. 部署后运行数据库迁移：
   ```bash
   vercel env add DATABASE_URL
   vercel --prod
   ```

## 🔑 环境变量

### 必需变量

```env
DATABASE_URL="postgresql://..."          # PostgreSQL连接字符串
NEXTAUTH_URL="https://yourdomain.com"    # 应用URL
NEXTAUTH_SECRET="your-secret-key"        # 用于JWT签名
```

### 可选变量

```env
# OAuth Providers
GITHUB_CLIENT_ID="..."
GITHUB_CLIENT_SECRET="..."
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."

# Email (for notifications)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="app-password"
SMTP_FROM="noreply@yourdomain.com"

# App Configuration
APP_URL="https://yourdomain.com"
```

## 📖 文档

- [技术架构设计](./docs/tech-architecture.md) - 详细的技术架构说明
- [产品需求文档](./docs/PRD.md) - 功能需求和产品规划
- [API文档](./docs/api.md) - API接口说明
- [部署指南](./docs/deployment.md) - 部署和运维指南

## 🤝 贡献

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add some amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 打开 Pull Request

## 📄 许可证

本项目基于 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详细信息

## 👥 团队成员

- AI开发团队

## 🙏 致谢

- [Next.js](https://nextjs.org/)
- [Prisma](https://www.prisma.io/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Auth.js](https://authjs.dev/)
- [Vercel](https://vercel.com/)

---

## 📞 支持

如有问题或建议，请创建 Issue 或联系开发团队。

**版本**: 1.0.0  
**最后更新**: 2026-03-22
