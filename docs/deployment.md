# 部署指南

本指南介绍如何将团队周工作总结反馈系统部署到生产环境。

## 📋 部署前检查列表

在部署前，请确保：

- [ ] 已完成所有功能开发和测试
- [ ] 已配置正确的环境变量
- [ ] 已运行数据库迁移
- [ ] 已验证应用可以成功构建
- [ ] 已在`.gitignore`中添加环境变量文件

## 🎯 部署选项

### 选项1：Vercel（推荐）

Vercel 提供与 Next.js 的无缝集成和全球 CDN。

#### 使用 Vercel CLI 部署

```bash
# 1. 安装 Vercel CLI（如果尚未安装）
npm i -g vercel

# 2. 登录 Vercel
vercel login

# 3. 构建项目（可选，验证无错误）
npm run build

# 4. 部署项目
vercel
```

首次部署时，Vercel CLI 将询问以下问题：

```
? Set up and deploy? → Y
? Which scope do you want to deploy to? → 选择你的账户
? Link to existing project? → N (首次部署)
? What's your project's name? → weekly-feedback-system
? In which directory? → ./ (当前目录)
```

#### 使用 Vercel Dashboard 部署

1. **推送代码到 GitHub/GitLab**
   ```bash
   git add .
   git commit -m "Initial commit: Weekly Feedback System"
   git push origin main
   ```

2. **在 Vercel 中导入项目**
   - 访问 [vercel.com/new](https://vercel.com/new)
   - 选择你的 Git 提供商
   - 导入 `weekly-feedback-system` 仓库

3. **配置环境变量**
   在 Vercel 项目设置中添加：
   
   ```
   DATABASE_URL = postgresql://...
   NEXTAUTH_URL = https://your-project.vercel.app
   NEXTAUTH_SECRET = your-random-secret
   ```

4. **访问项目**
   - 部署完成后，访问 `https://your-project.vercel.app`
   - Vercel 会自动为你的项目分配一个 `.vercel.app` 域名
   - 可选：配置自定义域名

#### Vercel PostgreSQL 设置

推荐使用 Vercel 的 Serverless PostgreSQL：

1. 在 Vercel Dashboard 中，进入你的项目
2. 点击 **Storage** → **Create Database**
3. 选择 **PostgreSQL**
4. 连接数据库到项目
5. Vercel 会自动设置 `DATABASE_URL` 环境变量
6. 进入项目目录，运行数据库迁移：
   ```bash
   vercel env pull  # 拉取环境变量
   npx prisma migrate deploy  # 使用此命令在生产环境
   ```

### 选项2：Docker 部署

#### 创建 Dockerfile

在项目根目录创建 `Dockerfile`：

```dockerfile
# 阶段1：依赖安装
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --only=production && npm cache clean --force

# 阶段2：构建应用
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED 1
RUN npm run build

# 阶段3：运行应用
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

#### 创建 .dockerignore

```bash
# .dockerignore
node_modules
npm-debug.log
.git
.gitignore
README.md
.dockerignore
Dockerfile
.env
.env.local
```

#### 部署步骤

1. **构建镜像**
   ```bash
   docker build -t weekly-feedback-system .
   ```

2. **运行容器**
   ```bash
   docker run -p 3000:3000 \
     -e DATABASE_URL="postgresql://..." \
     -e NEXTAUTH_URL="http://localhost:3000" \
     -e NEXTAUTH_SECRET="your-secret" \
     weekly-feedback-system
   ```

3. **使用 docker-compose**
   
   创建 `docker-compose.yml`：
   
   ```yaml
   version: '3.8'
   
   services:
     postgres:
       image: postgres:15
       environment:
         POSTGRES_DB: weekly_feedback
         POSTGRES_USER: postgres
         POSTGRES_PASSWORD: password
       volumes:
         - postgres_data:/var/lib/postgresql/data
       ports:
         - "5432:5432"
     
     app:
       build: .
       ports:
         - "3000:3000"
       environment:
         DATABASE_URL: postgresql://postgres:password@postgres:5432/weekly_feedback
         NEXTAUTH_URL: http://localhost:3000
         NEXTAUTH_SECRET: your-random-secret-key
       depends_on:
         - postgres
   
   volumes:
     postgres_data:
   ```
   
   运行：
   ```bash
   docker-compose up -d
   ```

### 选项3：传统服务器部署

适用于自有服务器或云服务（如 AWS EC2、阿里云等）。

#### 前置条件

- Node.js 18+ 已安装
- PostgreSQL 数据库
- PM2（用于进程管理）
- Nginx（用于反向代理）

#### 部署步骤

1. **服务器环境准备**
   ```bash
   # 安装 Node.js 18+
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   
   # 安装 PM2
   npm i -g pm2
   
   # 安装 Nginx
   sudo apt-get install -y nginx
   ```

2. **代码部署**
   ```bash
   # 克隆代码
   git clone <repository-url> /var/www/weekly-feedback-system
   cd /var/www/weekly-feedback-system
   
   # 安装依赖
   npm ci --only=production
   
   # 构建项目
   npm run build
   
   # 配置环境变量
   cp .env.example .env.production
   # 编辑 .env.production
   ```

3. **数据库迁移**
   ```bash
   # 运行迁移
   npx prisma migrate deploy
   ```

4. **PM2 配置**
   
   创建 `ecosystem.config.js`：
   
   ```javascript
   module.exports = {
     apps: [{
       name: 'weekly-feedback-system',
       script: 'node_modules/next/dist/bin/next',
       args: 'start',
       instances: 'max',
       exec_mode: 'cluster',
       env_production: {
         NODE_ENV: 'production',
         PORT: 3000
       }
     }]
   }
   ```
   
   启动应用：
   ```bash
   pm2 start ecosystem.config.js --env production
   pm2 save
   pm2 startup
   ```

5. **Nginx 配置**
   
   创建 `/etc/nginx/sites-available/weekly-feedback-system`：
   
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
   
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```
   
   启用配置：
   ```bash
   sudo ln -s /etc/nginx/sites-available/weekly-feedback-system /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

6. **SSL 证书（使用 Let's Encrypt）**
   ```bash
   sudo apt-get install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

## 🔧 生产环境优化

### 环境变量安全

1. **不要提交 `.env.local` 到 Git**
   ```bash
   # .gitignore 中应包含
   .env
   .env.local
   .env.production
   ```

2. **使用安全的密钥生成**
   ```bash
   # 生成随机密钥
   openssl rand -base64 32
   ```

### 性能优化

1. **启用 Next.js 生产模式**
   ```bash
   npm run build
   npm start
   ```

2. **数据库性能**
   - 为常用查询添加索引（Prisma schema已定义）
   ```prisma
   @@index([userId, createdAt])
   ```

3. **使用 CDN**
   - 静态资源（图片、字体）使用 CDN 服务
   - Vercel 自动提供全球 CDN

4. **缓存策略**
   ```typescript
   // 使用 Next.js 缓存
   export const revalidate = 3600 // 1小时
   
   // 或使用 fetch 缓存
   const data = await fetch('...', { next: { revalidate: 3600 } })
   ```

### 监控和日志

1. **Vercel Analytics**
   - 在 Vercel Dashboard 中启用 Analytics
   - 监控性能指标

2. **错误跟踪**
   - 推荐：Sentry、LogRocket
   - 在 `next.config.js` 中配置：
   ```javascript
   const { withSentryConfig } = require('@sentry/nextjs')
   
   module.exports = withSentryConfig(
     nextConfig,
     {
       silent: true,
       org: "your-org",
       project: "weekly-feedback-system",
     }
   )
   ```

## 📋 部署后验证

部署完成后，验证以下功能：

- [ ] 网站可访问
- [ ] 登录功能正常
- [ ] 数据库连接成功
- [ ] 周报提交功能可用
- [ ] 管理员功能正常
- [ ] 数据分析图表显示正确
- [ ] 移动端显示正常
- [ ] 速度性能良好（加载 < 2秒）

## 🆘 故障排除

### 数据库连接失败

**症状**: `Error connecting to database`

**解决方案**: 
- 检查 `DATABASE_URL` 格式
- 验证数据库服务正常运行
- 检查白名单 IP（如果是云数据库）
- 在本地运行：`npx prisma db push` 验证连接

### 认证重定向循环

**症状**: 登录后不断重定向

**解决方案**:
- 检查 `NEXTAUTH_URL` 与实际域名一致
- 验证 `NEXTAUTH_SECRET` 已设置
- 检查 OAuth 提供商配置（如果使用）

### 构建失败

**症状**: `npm run build` 报错

**解决方案**:
```bash
# 清除缓存
rm -rf .next node_modules
npm ci
npm run build
```

### 静态资源 404

**症状**: 图片、字体等资源 404

**解决方案**:
- 确保资源在 `public/` 目录
- 检查 `next.config.js` 中的 assetPrefix
- Vercel：检查 `vercel.json` 配置

## 📞 支持

遇到部署问题？

1. 查看 [Vercel 文档](https://vercel.com/docs)
2. 查看 [Next.js 部署文档](https://nextjs.org/docs/deployment)
3. 创建 GitHub Issue
4. 联系开发团队

---

**文档版本**: v1.0  
**最后更新**: 2026-03-22  
**编写者**: AI开发团队