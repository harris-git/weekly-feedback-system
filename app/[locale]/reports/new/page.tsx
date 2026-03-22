'use client'

import { notFound, useRouter, useParams } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/components/toast-provider'
import { useTranslations } from 'next-intl'
import { getWeekStart, getWeekEnd, getWeekNumber } from '@/lib/utils'

export default function NewReportPage() {
  const router = useRouter()
  const { locale } = useParams()
  const { success, error } = useToast()
  const t = useTranslations('reports.create')
  
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    achievements: '',
    challenges: '',
    nextWeekPlan: ''
  })

  const weekStart = getWeekStart()
  const weekEnd = getWeekEnd()
  const weekNumber = getWeekNumber(new Date())

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.title || !formData.achievements) {
      error('请填写必填字段')
      return
    }

    setLoading(true)

    try {
      // 实际应用中，这里应该调用API保存数据
      console.log('Submitting report:', { ...formData, weekStart, weekEnd, weekNumber })
      
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      success('周报提交成功！')
      
      setTimeout(() => {
        router.push(`/${locale}/dashboard`)
      }, 1000)
    } catch (err) {
      console.error('Error submitting report:', err)
      error('提交失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card>
          <CardHeader>
            <CardTitle>{t('title')}</CardTitle>
            <CardDescription>
              第{weekNumber}周 ({weekStart.toLocaleDateString()} - {weekEnd.toLocaleDateString()})
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">标题 *</Label>
                <Input
                  id="title"
                  name="title"
                  placeholder={t('title_placeholder')}
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="achievements">本周成就 *</Label>
                <Textarea
                  id="achievements"
                  name="achievements"
                  placeholder={t('achievements_placeholder')}
                  value={formData.achievements}
                  onChange={handleChange}
                  rows={6}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="challenges">遇到的挑战</Label>
                <Textarea
                  id="challenges"
                  name="challenges"
                  placeholder={t('challenges_placeholder')}
                  value={formData.challenges}
                  onChange={handleChange}
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="nextWeekPlan">下周计划</Label>
                <Textarea
                  id="nextWeekPlan"
                  name="nextWeekPlan"
                  placeholder={t('next_week_plan_placeholder')}
                  value={formData.nextWeekPlan}
                  onChange={handleChange}
                  rows={4}
                />
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button type="button" variant="outline" onClick={() => router.back()}>
                {t('cancel')}
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? '提交中...' : t('submit')}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  )
}