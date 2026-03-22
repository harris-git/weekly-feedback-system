import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { db } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = session.user.id

    // 获取用户统计信息
    const [totalReports, pendingReports, approvedReports, submittedThisWeek] = await Promise.all([
      db.weeklyReport.count({ where: { userId } }),
      db.weeklyReport.count({ where: { userId, status: 'PENDING' } }),
      db.weeklyReport.count({ where: { userId, status: 'APPROVED' } }),
      db.weeklyReport.count({
        where: {
          userId,
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        }
      })
    ])

    // 获取最近的周报
    const recentReports = await db.weeklyReport.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: {
        stats: {
          totalReports,
          pendingReports,
          approvedReports,
          submittedThisWeek
        },
        recentReports
      }
    })
  } catch (error) {
    console.error('Dashboard API error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}