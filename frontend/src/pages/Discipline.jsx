import { useEffect, useState, useCallback } from 'react'
import { api } from '../api/client'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, Plus, Eye, X, ShieldAlert, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react'

const SEV = {
  minor:    { label: 'Minor',    cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  moderate: { label: 'Moderate', cls: 'bg-orange-50 text-orange-700 border-orange-200' },
  major:    { label: 'Major',    cls: 'bg-red-50 text-red-700 border-red-200' },
}
const STA = {
  pending:      { label: 'Pending',      cls: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
  under_review: { label: 'Under Review', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  resolved:     { label: 'Resolved',     cls: 'bg-green-50 text-green-700 border-green-200' },
}

function fmt(d) {
  return new Date(d).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })
}

function CaseDetailModal({ c, onClose, onStatusChange }) {
  const [status, setStatus] = useState(c.status)
  const [saving, setSaving] = useState(false)

  const save = async () => {
    setSaving(true)
    try {
      await api.patch(`/discipline/cases/${c.id}/`, { status })
      onStatusChange()
      onClose()
    } finally { setSaving(false) }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-primary" />
            {c.case_number}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            {[
              ['Student', c.student_name],
              ['Student ID', c.student_id_display],
              ['Incident Date', fmt(c.incident_date)],
              ['Violation', c.violation],
            ].map(([label, val]) => (
              <div key={label}>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">{label}</p>
                <p className="text-sm text-foreground">{val}</p>
              </div>
            ))}
          </div>
          <div className="flex gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Severity</p>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${SEV[c.severity]?.cls}`}>
                {SEV[c.severity]?.label}
              </span>
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Update Status</p>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="under_review">Under Review</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Description</p>
            <p className="text-sm text-foreground bg-muted/40 rounded-lg p-3">{c.description}</p>
          </div>
          {c.sanction && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Sanction</p>
              <p className="text-sm text-foreground bg-muted/40 rounded-lg p-3">{c.sanction}</p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button onClick={save} disabled={saving || status === c.status}>
            {saving ? 'Saving…' : 'Update Status'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function AddCaseModal({ onClose, onSaved }) {
  const [students, setStudents] = useState([])
  const [form, setForm] = useState({
    student: '', incident_date: '', violation: '', description: '',
    severity: '', status: 'pending', sanction: '',
  })
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    api.get('/students/').then(d => setStudents(d.results ?? d))
  }, [])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.student) e.student = 'Required'
    if (!form.incident_date) e.incident_date = 'Required'
    if (!form.violation.trim()) e.violation = 'Required'
    if (!form.description.trim()) e.description = 'Required'
    if (!form.severity) e.severity = 'Required'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const e2 = validate()
    if (Object.keys(e2).length) { setErrors(e2); return }
    setSaving(true)
    try {
      await api.post('/discipline/cases/', form)
      onSaved(); onClose()
    } catch { setErrors({ __root: 'Failed to save case.' }) }
    finally { setSaving(false) }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Record Disciplinary Case</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {errors.__root && <div className="bg-destructive/10 text-destructive text-sm rounded-lg px-4 py-3">{errors.__root}</div>}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
              Student<span className="text-destructive ml-0.5">*</span>
            </label>
            <Select value={form.student} onValueChange={v => set('student', v)}>
              <SelectTrigger className={errors.student ? 'border-destructive' : ''}>
                <SelectValue placeholder="Select student" />
              </SelectTrigger>
              <SelectContent>
                {students.map(s => (
                  <SelectItem key={s.id} value={String(s.id)}>
                    {s.last_name}, {s.first_name} — {s.student_id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.student && <p className="text-xs text-destructive mt-1">{errors.student}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
                Incident Date<span className="text-destructive ml-0.5">*</span>
              </label>
              <Input type="date" value={form.incident_date} onChange={e => set('incident_date', e.target.value)}
                className={errors.incident_date ? 'border-destructive' : ''} />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
                Severity<span className="text-destructive ml-0.5">*</span>
              </label>
              <Select value={form.severity} onValueChange={v => set('severity', v)}>
                <SelectTrigger className={errors.severity ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Select severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="minor">Minor</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="major">Major</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
              Violation<span className="text-destructive ml-0.5">*</span>
            </label>
            <Input value={form.violation} onChange={e => set('violation', e.target.value)}
              placeholder="e.g. Tardiness, Cheating…"
              className={errors.violation ? 'border-destructive' : ''} />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
              Description<span className="text-destructive ml-0.5">*</span>
            </label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)}
              rows={3} placeholder="Describe the incident…"
              className={`w-full rounded-md border px-3 py-2 text-sm bg-background resize-none focus:outline-none focus:ring-2 focus:ring-ring ${errors.description ? 'border-destructive' : 'border-input'}`} />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">Sanction (optional)</label>
            <Input value={form.sanction} onChange={e => set('sanction', e.target.value)} placeholder="e.g. Warning letter, Suspension…" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Record Case'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default function Discipline() {
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('all')
  const [selected, setSelected] = useState(null)
  const [showAdd, setShowAdd] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    const qs = search ? `?search=${encodeURIComponent(search)}` : ''
    api.get(`/discipline/cases/${qs}`).then(d => setCases(d.results ?? d)).finally(() => setLoading(false))
  }, [search])

  useEffect(() => { load() }, [load])

  const filtered = tab === 'all' ? cases : cases.filter(c => c.status === tab)
  const counts = {
    all: cases.length,
    pending: cases.filter(c => c.status === 'pending').length,
    under_review: cases.filter(c => c.status === 'under_review').length,
    resolved: cases.filter(c => c.status === 'resolved').length,
  }

  return (
    <div className="p-6 space-y-5 max-w-screen-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Student Discipline</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Track and manage disciplinary cases</p>
        </div>
        <Button onClick={() => setShowAdd(true)} className="gap-2">
          <Plus className="w-4 h-4" /> Record Case
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Cases', value: counts.all, icon: ShieldAlert, cls: 'bg-slate-100 text-slate-600' },
          { label: 'Pending', value: counts.pending, icon: Clock, cls: 'bg-yellow-100 text-yellow-600' },
          { label: 'Under Review', value: counts.under_review, icon: AlertTriangle, cls: 'bg-emerald-100 text-emerald-600' },
          { label: 'Resolved', value: counts.resolved, icon: CheckCircle2, cls: 'bg-green-100 text-green-600' },
        ].map(({ label, value, icon: Icon, cls }) => (
          <Card key={label} className="shadow-none border-border/60">
            <CardContent className="p-5 flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${cls}`}>
                <Icon className="w-4.5 h-4.5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="shadow-none border-border/60">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="h-8">
                <TabsTrigger value="all" className="text-xs px-3">All ({counts.all})</TabsTrigger>
                <TabsTrigger value="pending" className="text-xs px-3">Pending ({counts.pending})</TabsTrigger>
                <TabsTrigger value="under_review" className="text-xs px-3">Under Review ({counts.under_review})</TabsTrigger>
                <TabsTrigger value="resolved" className="text-xs px-3">Resolved ({counts.resolved})</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input placeholder="Search case, student…" value={search} onChange={e => setSearch(e.target.value)} className="pl-8 h-8 text-sm" />
              {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"><X className="w-3.5 h-3.5" /></button>}
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-0 pt-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/60">
                  {['Case #', 'Student', 'Violation', 'Severity', 'Status', 'Date', ''].map(h => (
                    <th key={h} className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} className="border-b border-border/40">
                      {[...Array(7)].map((_, j) => <td key={j} className="px-5 py-4"><Skeleton className="h-4 w-full" /></td>)}
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={7} className="px-5 py-12 text-center text-muted-foreground text-sm">No cases found.</td></tr>
                ) : filtered.map((c, i) => (
                  <tr key={c.id} className={`border-b border-border/40 hover:bg-muted/40 transition-colors ${i % 2 !== 0 ? 'bg-muted/20' : ''}`}>
                    <td className="px-5 py-3.5 font-mono text-xs text-muted-foreground">{c.case_number}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-foreground">{c.student_name}</p>
                      <p className="text-xs text-muted-foreground">{c.student_id_display}</p>
                    </td>
                    <td className="px-5 py-3.5 text-foreground/80 max-w-[180px] truncate">{c.violation}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${SEV[c.severity]?.cls}`}>{SEV[c.severity]?.label}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${STA[c.status]?.cls}`}>{STA[c.status]?.label}</span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-muted-foreground whitespace-nowrap">{fmt(c.incident_date)}</td>
                    <td className="px-5 py-3.5">
                      <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs" onClick={() => setSelected(c)}>
                        <Eye className="w-3.5 h-3.5" /> View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {selected && <CaseDetailModal c={selected} onClose={() => setSelected(null)} onStatusChange={load} />}
      {showAdd && <AddCaseModal onClose={() => setShowAdd(false)} onSaved={load} />}
    </div>
  )
}
