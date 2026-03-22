// 数据库种子文件
import { prisma } from '../lib/prisma'
import { hash } from 'bcryptjs'

async function main() {
  console.log('Seeding database...')

  // 创建管理员用户
  const adminPassword = await hash('admin123', 12)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: '系统管理员',
      password: adminPassword,
      role: 'ADMIN',
      department: 'IT部',
      position: '系统管理员',
      isActive: true,
    },
  })

  // 创建经理用户
  const managerPassword = await hash('manager123', 12)
  const manager = await prisma.user.upsert({
    where: { email: 'manager@example.com' },
    update: {},
    create: {
      email: 'manager@example.com',
      name: '张经理',
      password: managerPassword,
      role: 'MANAGER',
      department: '产品部',
      position: '产品经理',
      isActive: true,
    },
  })

  // 创建普通用户
  const userPassword = await hash('user123', 12)
  const user1 = await prisma.user.upsert({
    where: { email: 'user1@example.com' },
    update: {},
    create: {
      email: 'user1@example.com',
      name: '李小明',
      password: userPassword,
      role: "USER",
      department: '开发部',
      position: '前端工程师',
      isActive: true,
    },
  })

  const user2 = await prisma.user.upsert({
    where: { email: 'user2@example.com' },
    update: {},
    create: {
      email: 'user2@example.com',
      name: '王小红',
      password: userPassword,
      role: "USER",
      department: '设计部',
      position: 'UI设计师',
      isActive: true,
    },
  })

  const user3 = await prisma.user.upsert({
    where: { email: 'user3@example.com' },
    update: {},
    create: {
      email: 'user3@example.com',
      name: '刘小刚',
      password: userPassword,
      role: "USER",
      department: '测试部',
      position: '测试工程师',
      isActive: true,
    },
  })

  // 创建一些示例周报数据
  const now = new Date()
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay())
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekStart.getDate() + 6)

  const report1 = await prisma.weeklyReport.upsert({
    where: {
      userId_startDate_endDate: {
        userId: user1.id,
        startDate: weekStart,
        endDate: weekEnd,
      },
    },
    update: {},
    create: {
      title: '前端开发周报',
      weekNumber: getWeekNumber(weekStart),
      startDate: weekStart,
      endDate: weekEnd,
      achievements: '- 完成了首页重构\n- 优化了加载性能\n- 修复了3个用户反馈的Bug',
      challenges: '- 第三方API响应较慢，需要增加缓存机制',
      nextWeekPlan: '- 开始移动端适配\n- 集成新的UI组件库',
      status: 'PENDING',
      userId: user1.id,
    },
  })

  const report2 = await prisma.weeklyReport.upsert({
    where: {
      userId_startDate_endDate: {
        userId: user2.id,
        startDate: weekStart,
        endDate: weekEnd,
      },
    },
    update: {},
    create: {
      title: 'UI设计周报',
      weekNumber: getWeekNumber(weekStart),
      startDate: weekStart,
      endDate: weekEnd,
      achievements: '- 完成了新版本的设计稿\n- 制定了设计规范\n- 与开发团队进行了设计评审',
      challenges: '- 时间紧张，部分细节需要进一步完善',
      nextWeekPlan: '- 完成响应式设计\n- 准备设计规范文档',
      status: 'APPROVED',
      userId: user2.id,
    },
  })

  console.log('✅ Database seeded successfully!')
  console.log('👤 Created users:')
  console.log(`   - admin@example.com (Admin) - password: admin123`)
  console.log(`   - manager@example.com (Manager) - password: manager123`)
  console.log(`   - user1@example.com (User) - password: user123`)
  console.log(`   - user2@example.com (User) - password: user123`)
  console.log(`   - user3@example.com (User) - password: user123`)
}

function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil((((+d - +yearStart) / 86400000) + 1) / 7)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })