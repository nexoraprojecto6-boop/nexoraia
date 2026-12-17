import { useEffect, useRef, useState } from 'react'
import Chart from 'chart.js/auto'
import type { ChartConfiguration } from 'chart.js'
import { api } from '../lib/api'
import type { MarkupStatisticsData, MarkupCommissionShare } from '../lib/api'

export const SHARE_COLORS = ['#6b9bff', '#0ecb81', '#f5a623']
const TEXT = '#a5adbb'
const GRID = 'rgba(255,255,255,.08)'

function Graph({ title, config }: { title: string; config: ChartConfiguration }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const chart = new Chart(ref.current!, config)
    return () => chart.destroy()
  }, [config])
  return (
    <div style={{ flex: '1 1 260px', minWidth: 0 }}>
      <p style={{ color: 'var(--text-dim)', fontSize: 12, fontWeight: 600, marginBottom: 8 }}>{title}</p>
      <div style={{ position: 'relative', height: 240 }}><canvas ref={ref} /></div>
    </div>
  )
}

interface Month { label: string; shares: MarkupCommissionShare[] }

export default function CommissionCharts({ data }: { data: MarkupStatisticsData }) {
  const [months, setMonths] = useState<Month[]>([])
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let alive = true
    ;(async () => {
      const now = new Date()
      const result: Month[] = []
      try {
        for (let i = 5; i >= 0; i--) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
          const r = await api.getMarkupStatistics({ month: d.getMonth() + 1, year: d.getFullYear() })
          result.push({ label: d.toLocaleDateString('pt-PT', { month: 'short', year: '2-digit' }), shares: r.commission_split })
        }
        if (alive) setMonths(result)
      } catch {
        if (alive) setFailed(true)
      }
    })()
    return () => { alive = false }
  }, [])

  const base = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' as const, labels: { color: TEXT } } },
  }
  const split = data.commission_split
  const doughnut: ChartConfiguration = {
    type: 'doughnut',
    data: {
      labels: split.map((s) => `${s.name} (${s.pct}%)`),
      datasets: [{ data: split.map((s) => s.amount), backgroundColor: SHARE_COLORS, borderWidth: 0 }],
    },
    options: base,
  }
  const bars: ChartConfiguration = {
    type: 'bar',
    data: {
      labels: months.map((m) => m.label),
      datasets: split.map((s, i) => ({
        label: s.name,
        data: months.map((m) => m.shares[i]?.amount ?? 0),
        backgroundColor: SHARE_COLORS[i],
      })),
    },
    options: {
      ...base,
      scales: {
        x: { stacked: true, ticks: { color: TEXT }, grid: { display: false } },
        y: { stacked: true, beginAtZero: true, ticks: { color: TEXT }, grid: { color: GRID } },
      },
    },
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginBottom: 16 }}>
      <Graph title="Divisão no período (USD)" config={doughnut} />
      {months.length > 0
        ? <Graph title="Últimos 6 meses (USD)" config={bars} />
        : <p style={{ flex: '1 1 260px', color: 'var(--text-faint)', fontSize: 12 }}>
            {failed ? 'Não foi possível carregar o histórico.' : 'A carregar histórico…'}
          </p>}
    </div>
  )
}
