'use client'

import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { format } from 'date-fns'
import { uk } from 'date-fns/locale'

interface Stats {
  totalViews: number
  audioPlays: number
  linkClicks: number
  viewsByDay: { day: string; count: number }[]
  topSources: { referrer: string; count: number }[]
  topPosts: { id: string; title: string; slug: string; views: number; category: { name: string; slug: string } }[]
}

export default function AnalyticsDashboard() {
  const [days, setDays] = useState(30)
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/analytics/stats?days=${days}`)
      .then((r) => r.json())
      .then((data) => {
        setStats(data)
        setLoading(false)
      })
  }, [days])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-neutral-500">
        Завантаження...
      </div>
    )
  }

  if (!stats) return null

  return (
    <div className="space-y-8">
      {/* Period selector */}
      <div className="flex items-center gap-2">
        {[7, 14, 30, 90].map((d) => (
          <button
            key={d}
            onClick={() => setDays(d)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
              days === d
                ? 'bg-indigo-600 text-white'
                : 'bg-neutral-800 text-neutral-400 hover:text-white'
            }`}
          >
            {d} днів
          </button>
        ))}
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Перегляди" value={stats.totalViews} />
        <StatCard label="Програвань аудіо" value={stats.audioPlays} />
        <StatCard label="Кліків по посиланнях" value={stats.linkClicks} />
      </div>

      {/* Traffic chart */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
        <h2 className="text-white font-semibold mb-4">Перегляди по днях</h2>
        {stats.viewsByDay.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={stats.viewsByDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
              <XAxis
                dataKey="day"
                tick={{ fill: '#737373', fontSize: 12 }}
                tickFormatter={(v) => format(new Date(v), 'd MMM', { locale: uk })}
              />
              <YAxis tick={{ fill: '#737373', fontSize: 12 }} />
              <Tooltip
                contentStyle={{ background: '#171717', border: '1px solid #404040', borderRadius: 8 }}
                labelStyle={{ color: '#a3a3a3' }}
                itemStyle={{ color: '#818cf8' }}
                labelFormatter={(v) => format(new Date(v), 'd MMMM yyyy', { locale: uk })}
              />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#6366f1"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-neutral-500 text-sm text-center py-8">Даних ще немає</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Top sources */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
          <h2 className="text-white font-semibold mb-4">Джерела трафіку</h2>
          {stats.topSources.length > 0 ? (
            <div className="space-y-2">
              {stats.topSources.map((src) => (
                <div key={src.referrer} className="flex items-center justify-between py-1.5 border-b border-neutral-800 last:border-0">
                  <span className="text-neutral-300 text-sm truncate max-w-[200px]" title={src.referrer}>
                    {src.referrer || 'Прямий перехід'}
                  </span>
                  <span className="text-indigo-400 text-sm font-medium">{src.count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-neutral-500 text-sm">Даних ще немає</p>
          )}
        </div>

        {/* Top posts */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
          <h2 className="text-white font-semibold mb-4">Топ постів</h2>
          {stats.topPosts.length > 0 ? (
            <div className="space-y-2">
              {stats.topPosts.map((post) => (
                <div key={post.id} className="flex items-center justify-between py-1.5 border-b border-neutral-800 last:border-0">
                  <span className="text-neutral-300 text-sm truncate max-w-[200px]" title={post.title}>
                    {post.title}
                  </span>
                  <span className="text-indigo-400 text-sm font-medium">{post.views}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-neutral-500 text-sm">Постів ще немає</p>
          )}
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
      <p className="text-neutral-400 text-sm">{label}</p>
      <p className="text-3xl font-bold text-white mt-1">{value.toLocaleString()}</p>
    </div>
  )
}
