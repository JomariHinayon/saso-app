import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { FileText, Download, Users, ShieldAlert, CalendarDays, TrendingUp } from 'lucide-react'

const CURRENT_YEAR = new Date().getFullYear()
const YEARS = [CURRENT_YEAR, CURRENT_YEAR - 1, CURRENT_YEAR - 2]
const MONTHS = ['All','January','February','March','April','May','June','July','August','September','October','November','December']

function SummaryRow({ label, value, sub }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-border/40 last:border-0">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </div>
      <span className="text-lg font-bold text-primary">{value}</span>
    </div>
  )
}

function ReportCard({ title, description, icon: Icon, iconCls, onGenerate, generating }) {
  return (
    <Card className="shadow-none border-border/60">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconCls}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
        <h3 className="font-semibold text-foreground text-sm mb-1">{title}</h3>
        <p className="text-xs text-muted-foreground mb-4 leading-relaxed">{description}</p>
        <Button size="sm" variant="outline" className="w-full gap-2 text-xs" onClick={onGenerate} disabled={generating}>
          <Download className="w-3.5 h-3.5" />
          {generating ? 'Generating…' : 'Generate Report'}
        </Button>
      </CardContent>
    </Card>
  )
}

export default function Reports() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [year, setYear] = useState(String(CURRENT_YEAR))
  const [month, setMonth] = useState('All')
  const [generating, setGenerating] = useState(null)

  useEffect(() => {
    api.get('/dashboard/stats/').then(setStats).finally(() => setLoading(false))
  }, [])

  const REPORT_URLS = {
    students:    `/api/reports/students/`,
    discipline:  `/api/reports/discipline/`,
    activities:  `/api/reports/activities/`,
    performance: `/api/reports/performance/`,
  }

  const handleGenerate = async (type) => {
    setGenerating(type)
    try {
      const res = await fetch(REPORT_URLS[type])
      if (!res.ok) throw new Error('Failed')
      const blob = await res.blob()
      const url  = URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href     = url
      a.download = res.headers.get('Content-Disposition')?.split('filename=')[1]?.replace(/"/g, '') || `${type}-report.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      alert('Failed to generate report. Make sure the backend is running.')
    } finally {
      setGenerating(null)
    }
  }

  return (
    <div className="p-6 space-y-6 max-w-screen-2xl">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Reports</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Generate and download official SASO reports</p>
      </div>

      {/* Filters */}
      <Card className="shadow-none border-border/60">
        <CardContent className="p-5">
          <div className="flex flex-wrap gap-4 items-end">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">Academic Year</label>
              <Select value={year} onValueChange={setYear}>
                <SelectTrigger className="w-36 h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {YEARS.map(y => <SelectItem key={y} value={String(y)}>{y}–{y + 1}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">Month</label>
              <Select value={month} onValueChange={setMonth}>
                <SelectTrigger className="w-36 h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {MONTHS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <p className="text-xs text-muted-foreground pb-1">
              Showing data for <span className="font-medium text-foreground">{month === 'All' ? 'all months' : month}</span>, {year}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Report cards */}
        <div className="lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Available Reports</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ReportCard
              title="Student Records Summary"
              description="Full list of enrolled students with clearance status, course, year level, and contact details."
              icon={Users} iconCls="bg-emerald-100 text-emerald-600"
              onGenerate={() => handleGenerate('students')}
              generating={generating === 'students'}
            />
            <ReportCard
              title="Disciplinary Cases Report"
              description="Summary of all disciplinary incidents categorized by severity (Minor, Moderate, Major) with sanctions."
              icon={ShieldAlert} iconCls="bg-red-100 text-red-600"
              onGenerate={() => handleGenerate('discipline')}
              generating={generating === 'discipline'}
            />
            <ReportCard
              title="Activity Participation Log"
              description="List of SASO-organized activities, events, and student participation records for the selected period."
              icon={CalendarDays} iconCls="bg-green-100 text-green-600"
              onGenerate={() => handleGenerate('activities')}
              generating={generating === 'activities'}
            />
            <ReportCard
              title="Office Performance Report"
              description="Analytics summary showing case resolution rates, student engagement, and overall office performance metrics."
              icon={TrendingUp} iconCls="bg-purple-100 text-purple-600"
              onGenerate={() => handleGenerate('performance')}
              generating={generating === 'performance'}
            />
          </div>
        </div>

        {/* Quick summary */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Current Summary</p>
          <Card className="shadow-none border-border/60">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" /> At a Glance
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {loading ? (
                [...Array(6)].map((_, i) => <Skeleton key={i} className="h-10 w-full mb-1" />)
              ) : stats ? (
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">Students</p>
                  <SummaryRow label="Total Enrolled" value={stats.students.total} />
                  <SummaryRow label="Clearance Completed" value={stats.students.completed}
                    sub={`${stats.students.total ? Math.round(stats.students.completed / stats.students.total * 100) : 0}%`} />
                  <SummaryRow label="Clearance Pending" value={stats.students.pending} />

                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mt-4 mb-2">Disciplinary Cases</p>
                  <SummaryRow label="Total Cases" value={stats.cases.total} />
                  <SummaryRow label="Resolved" value={stats.cases.resolved} />
                  <SummaryRow label="Pending / Under Review" value={stats.cases.pending + stats.cases.under_review} />

                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mt-4 mb-2">By Severity</p>
                  <SummaryRow label="Minor" value={stats.cases.minor} />
                  <SummaryRow label="Moderate" value={stats.cases.moderate} />
                  <SummaryRow label="Major" value={stats.cases.major} />
                </div>
              ) : <p className="text-sm text-muted-foreground">Failed to load data.</p>}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
