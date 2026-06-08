import { useEffect, useState, useCallback } from 'react'
import { api } from '../api/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, Plus, Eye, Users, CheckCircle2, Clock, X, Upload } from 'lucide-react'

const COURSES = ['BSIT', 'BSCS', 'BSBA', 'BSED', 'BSN', 'BSA', 'BSCRIM', 'BSHRM', 'BSARCH']
const YEAR_LEVELS = ['1', '2', '3', '4']

function FormField({ label, id, type = 'text', required, form, errors, set }) {
  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
        {label}{required && <span className="text-destructive ml-0.5">*</span>}
      </label>
      <Input type={type} value={form[id]} onChange={e => set(id, e.target.value)}
        className={errors[id] ? 'border-destructive' : ''} />
      {errors[id] && <p className="text-xs text-destructive mt-1">{errors[id]}</p>}
    </div>
  )
}

const STATUS_PILL = {
  completed: 'bg-green-50 text-green-700 border-green-200',
  pending:   'bg-amber-50 text-amber-700 border-amber-200',
}

function TableSkeleton() {
  return [...Array(6)].map((_, i) => (
    <tr key={i} className="border-b border-border/40">
      {[...Array(6)].map((_, j) => (
        <td key={j} className="px-5 py-4"><Skeleton className="h-4 w-full" /></td>
      ))}
    </tr>
  ))
}

function StudentDetailModal({ student, onClose }) {
  if (!student) return null
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center font-bold text-primary text-sm">
              {student.first_name?.[0]}{student.last_name?.[0]}
            </div>
            <div>
              <p>{student.first_name} {student.last_name}</p>
              <p className="text-xs font-normal text-muted-foreground">{student.student_id}</p>
            </div>
          </DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 py-2">
          {[
            ['Course', student.course],
            ['Year Level', `${student.year_level}${['st','nd','rd','th'][student.year_level-1] || 'th'} Year`],
            ['Email', student.email || '—'],
            ['Phone', student.phone || '—'],
            ['Status', null],
            ['Address', student.address],
          ].map(([label, val]) => (
            <div key={label} className={label === 'Address' ? 'col-span-2' : ''}>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">{label}</p>
              {label === 'Status'
                ? <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${STATUS_PILL[student.status]}`}>
                    {student.status === 'completed' ? 'Completed' : 'Pending'}
                  </span>
                : <p className="text-sm text-foreground">{val}</p>
              }
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function AddStudentModal({ onClose, onSaved }) {
  const [form, setForm] = useState({
    student_id: '', first_name: '', last_name: '', middle_name: '',
    course: '', year_level: '', address: '', email: '', phone: '', status: 'pending',
  })
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.student_id.trim()) e.student_id = 'Required'
    if (!form.first_name.trim()) e.first_name = 'Required'
    if (!form.last_name.trim()) e.last_name = 'Required'
    if (!form.course) e.course = 'Required'
    if (!form.year_level) e.year_level = 'Required'
    if (!form.address.trim()) e.address = 'Required'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const e2 = validate()
    if (Object.keys(e2).length) { setErrors(e2); return }
    setSaving(true)
    try {
      await api.post('/students/', { ...form, year_level: Number(form.year_level) })
      onSaved()
      onClose()
    } catch {
      setErrors({ __root: 'Failed to save. Student ID may already exist.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Student</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {errors.__root && (
            <div className="bg-destructive/10 text-destructive text-sm rounded-lg px-4 py-3">{errors.__root}</div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Student ID" id="student_id" required form={form} errors={errors} set={set} />
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
                Status<span className="text-destructive ml-0.5">*</span>
              </label>
              <Select value={form.status} onValueChange={v => set('status', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <FormField label="First Name" id="first_name" required form={form} errors={errors} set={set} />
            <FormField label="Middle Name" id="middle_name" form={form} errors={errors} set={set} />
            <FormField label="Last Name" id="last_name" required form={form} errors={errors} set={set} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
                Course<span className="text-destructive ml-0.5">*</span>
              </label>
              <Select value={form.course} onValueChange={v => set('course', v)}>
                <SelectTrigger className={errors.course ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Select course" />
                </SelectTrigger>
                <SelectContent>
                  {COURSES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
              {errors.course && <p className="text-xs text-destructive mt-1">{errors.course}</p>}
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
                Year Level<span className="text-destructive ml-0.5">*</span>
              </label>
              <Select value={form.year_level} onValueChange={v => set('year_level', v)}>
                <SelectTrigger className={errors.year_level ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Select year" />
                </SelectTrigger>
                <SelectContent>
                  {YEAR_LEVELS.map(y => <SelectItem key={y} value={y}>{y}{['st','nd','rd','th'][y-1]} Year</SelectItem>)}
                </SelectContent>
              </Select>
              {errors.year_level && <p className="text-xs text-destructive mt-1">{errors.year_level}</p>}
            </div>
          </div>
          <FormField label="Address" id="address" required form={form} errors={errors} set={set} />
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Email" id="email" type="email" form={form} errors={errors} set={set} />
            <FormField label="Phone" id="phone" form={form} errors={errors} set={set} />
          </div>
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Add Student'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function ImportStudentsModal({ onClose, onImported }) {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file) {
      setError('Please choose a CSV file.')
      return
    }

    setUploading(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      const result = await api.post('/students/import/', formData)
      onImported(result)
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to import students.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Import Students</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="rounded-xl border border-border/60 bg-muted/30 p-4 text-sm space-y-3">
            <div className="space-y-1">
              <p className="font-medium text-foreground">Upload a UTF-8 CSV file.</p>
              <p className="text-xs text-muted-foreground">
                Column names are case-insensitive, and extra spaces are okay.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-border/60 bg-background/80 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                  Required
                </p>
                <p className="text-xs text-foreground leading-5">
                  <code className="rounded bg-muted px-1 py-0.5">student_id</code>,{' '}
                  <code className="rounded bg-muted px-1 py-0.5">first_name</code>,{' '}
                  <code className="rounded bg-muted px-1 py-0.5">last_name</code>,{' '}
                  <code className="rounded bg-muted px-1 py-0.5">course</code>,{' '}
                  <code className="rounded bg-muted px-1 py-0.5">year_level</code>,{' '}
                  <code className="rounded bg-muted px-1 py-0.5">address</code>
                </p>
              </div>
              <div className="rounded-lg border border-border/60 bg-background/80 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                  Optional
                </p>
                <p className="text-xs text-foreground leading-5">
                  <code className="rounded bg-muted px-1 py-0.5">email</code>,{' '}
                  <code className="rounded bg-muted px-1 py-0.5">phone</code>,{' '}
                  <code className="rounded bg-muted px-1 py-0.5">status</code>
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-background/70 px-3 py-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                CSV header
              </p>
              <p className="font-mono text-[11px] text-foreground break-all">
                student_id, first_name, last_name, course, year_level, address, email, phone, status
              </p>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
              CSV File
            </label>
            <Input
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            {file && <p className="text-xs text-muted-foreground mt-1">{file.name}</p>}
          </div>

          {error && (
            <div className="bg-destructive/10 text-destructive text-sm rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={uploading}>
              {uploading ? 'Importing…' : 'Import Students'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default function Students() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('all')
  const [selected, setSelected] = useState(null)
  const [showAdd, setShowAdd] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [importResult, setImportResult] = useState(null)

  const load = useCallback(() => {
    setLoading(true)
    const qs = search ? `?search=${encodeURIComponent(search)}` : ''
    api.get(`/students/${qs}`).then(d => setStudents(d.results ?? d)).finally(() => setLoading(false))
  }, [search])

  useEffect(() => { load() }, [load])

  const filtered = tab === 'all' ? students : students.filter(s => s.status === tab)
  const counts = {
    all: students.length,
    completed: students.filter(s => s.status === 'completed').length,
    pending: students.filter(s => s.status === 'pending').length,
  }

  return (
    <div className="p-6 space-y-5 max-w-screen-2xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Student Records</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage and view all enrolled student records</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setShowImport(true)} className="gap-2">
            <Upload className="w-4 h-4" /> Import Students
          </Button>
          <Button onClick={() => setShowAdd(true)} className="gap-2">
            <Plus className="w-4 h-4" /> Add Student
          </Button>
        </div>
      </div>

      {importResult && (
        <div className={`rounded-xl border px-4 py-3 text-sm ${
          importResult.has_errors
            ? 'border-amber-200 bg-amber-50 text-amber-800'
            : 'border-emerald-200 bg-emerald-50 text-emerald-800'
        }`}>
          <p className="font-medium">
            Imported {importResult.created} new student{importResult.created === 1 ? '' : 's'}
            {importResult.updated ? `, updated ${importResult.updated}` : ''}.
          </p>
          {importResult.has_errors && (
            <p className="mt-1 text-xs">
              Some rows were skipped. Check the CSV format and import again if needed.
            </p>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Students', value: counts.all, icon: Users, cls: 'bg-emerald-100 text-emerald-600' },
          { label: 'Completed', value: counts.completed, icon: CheckCircle2, cls: 'bg-green-100 text-green-600' },
          { label: 'Pending', value: counts.pending, icon: Clock, cls: 'bg-amber-100 text-amber-600' },
        ].map(({ label, value, icon: Icon, cls }) => (
          <Card key={label} className="shadow-none border-border/60">
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${cls}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Table card */}
      <Card className="shadow-none border-border/60">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="h-8">
                <TabsTrigger value="all" className="text-xs px-3">All ({counts.all})</TabsTrigger>
                <TabsTrigger value="completed" className="text-xs px-3">Completed ({counts.completed})</TabsTrigger>
                <TabsTrigger value="pending" className="text-xs px-3">Pending ({counts.pending})</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input placeholder="Search name, ID, course…" value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-8 h-8 text-sm" />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-0 pt-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/60">
                  {['Student ID', 'Name', 'Course', 'Year', 'Status', 'Action'].map(h => (
                    <th key={h} className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? <TableSkeleton /> : filtered.length === 0 ? (
                  <tr><td colSpan={6} className="px-5 py-12 text-center text-muted-foreground text-sm">
                    {search ? 'No students match your search.' : 'No students found.'}
                  </td></tr>
                ) : filtered.map((s, i) => (
                  <tr key={s.id} className={`border-b border-border/40 hover:bg-muted/40 transition-colors ${i % 2 !== 0 ? 'bg-muted/20' : ''}`}>
                    <td className="px-5 py-3.5 font-mono text-xs text-muted-foreground">{s.student_id}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-700 text-xs font-bold shrink-0">
                          {s.first_name?.[0]}{s.last_name?.[0]}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{s.first_name} {s.last_name}</p>
                          <p className="text-xs text-muted-foreground">{s.email || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-foreground/80">{s.course}</td>
                    <td className="px-5 py-3.5 text-foreground/80">{s.year_level}{['st','nd','rd','th'][s.year_level-1]} Yr</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${STATUS_PILL[s.status]}`}>
                        {s.status === 'completed' ? 'Completed' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs" onClick={() => setSelected(s)}>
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

      {selected && <StudentDetailModal student={selected} onClose={() => setSelected(null)} />}
      {showAdd && <AddStudentModal onClose={() => setShowAdd(false)} onSaved={load} />}
      {showImport && (
        <ImportStudentsModal
          onClose={() => setShowImport(false)}
          onImported={(result) => {
            setImportResult(result)
            load()
          }}
        />
      )}
    </div>
  )
}
