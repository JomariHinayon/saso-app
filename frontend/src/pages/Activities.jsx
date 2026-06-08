import { useEffect, useMemo, useState, useCallback } from 'react'
import { api } from '../api/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Plus, CalendarDays, MapPin, User, ChevronLeft, ChevronRight, Users, Search, CheckCircle2, XCircle, Clock3 } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const COURSES = ['BSIT', 'BSCS', 'BSBA', 'BSED', 'BSN', 'BSA', 'BSCRIM', 'BSHRM', 'BSARCH']
const YEAR_LEVELS = ['1', '2', '3', '4']

function fmt(d) {
  return new Date(d).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })
}

function ActivityField({ label, id, type = 'text', required, half, form, set }) {
  return (
    <div className={half ? '' : 'col-span-2'}>
      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
        {label}{required && <span className="text-destructive ml-0.5">*</span>}
      </label>
      <Input type={type} value={form[id]} onChange={e => set(id, e.target.value)} />
    </div>
  )
}

function ActivityCard({ a, today }) {
  const d = new Date(a.event_date)
  const isPast = d < today
  return (
    <div className={`flex gap-4 p-4 rounded-xl border transition-colors ${isPast ? 'border-border/40 bg-muted/20' : 'border-border/60 bg-card hover:bg-muted/30'}`}>
      <div className={`shrink-0 w-12 rounded-xl text-center py-2 ${isPast ? 'bg-muted text-muted-foreground' : 'bg-primary/10 text-primary'}`}>
        <p className="text-[10px] font-bold uppercase">{d.toLocaleDateString('en-PH', { month: 'short' })}</p>
        <p className="text-xl font-bold leading-tight">{d.getDate()}</p>
      </div>
      <div className="flex-1 min-w-0">
        <p className={`font-semibold text-sm ${isPast ? 'text-muted-foreground' : 'text-foreground'}`}>{a.title}</p>
        {a.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{a.description}</p>}
        <div className="flex items-center gap-3 mt-1.5 flex-wrap">
          {a.location && <span className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="w-3 h-3" />{a.location}</span>}
          {a.organizer && <span className="flex items-center gap-1 text-xs text-muted-foreground"><User className="w-3 h-3" />{a.organizer}</span>}
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="w-3 h-3" />
            {a.participation_count ?? 0} students
          </span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <CheckCircle2 className="w-3 h-3" />
            {a.attendance_rate ?? 0}% attended
          </span>
        </div>
      </div>
    </div>
  )
}

function attendanceLabel(status) {
  return {
    invited: 'Invited',
    present: 'Present',
    absent: 'Absent',
    excused: 'Excused',
  }[status] ?? status
}

function attendanceStyle(status) {
  return {
    invited: 'bg-muted text-muted-foreground border-border',
    present: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    absent: 'bg-rose-50 text-rose-700 border-rose-200',
    excused: 'bg-amber-50 text-amber-700 border-amber-200',
  }[status] ?? 'bg-muted text-muted-foreground border-border'
}

function AddActivityModal({ onClose, onSaved }) {
  const [form, setForm] = useState({ title: '', description: '', event_date: '', end_date: '', location: '', organizer: '' })
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.event_date) { setErrors({ __root: 'Title and event date are required.' }); return }
    setSaving(true)
    try {
      await api.post('/activities/activities/', form)
      onSaved(); onClose()
    } catch { setErrors({ __root: 'Failed to save activity.' }) }
    finally { setSaving(false) }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>Add Activity</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {errors.__root && <div className="bg-destructive/10 text-destructive text-sm rounded-lg px-4 py-3">{errors.__root}</div>}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">Title<span className="text-destructive ml-0.5">*</span></label>
              <Input value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Leadership Training Seminar" />
            </div>
            <ActivityField label="Event Date" id="event_date" type="date" required half form={form} set={set} />
            <ActivityField label="End Date" id="end_date" type="date" half form={form} set={set} />
            <ActivityField label="Location" id="location" half form={form} set={set} />
            <ActivityField label="Organizer" id="organizer" half form={form} set={set} />
            <div className="col-span-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">Description</label>
              <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3}
                className="w-full rounded-md border border-input px-3 py-2 text-sm bg-background resize-none focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Add Activity'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function AttendanceModal({ activity, onClose, onSaved }) {
  const [students, setStudents] = useState([])
  const [roster, setRoster] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [courseFilter, setCourseFilter] = useState('all')
  const [yearFilter, setYearFilter] = useState('all')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [savingId, setSavingId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    setMessage('')
    try {
      const [studentData, activityData] = await Promise.all([
        api.get('/students/?ordering=last_name'),
        api.get(`/activities/activities/${activity.id}/`),
      ])
      setStudents(studentData.results ?? studentData)
      setRoster(activityData.participations ?? [])
    } catch (err) {
      setError(err.message || 'Failed to load attendance roster.')
    } finally {
      setLoading(false)
    }
  }, [activity.id])

  useEffect(() => {
    load()
  }, [load])

  const rosterByStudentId = useMemo(() => {
    const map = new Map()
    roster.forEach((row) => {
      map.set(row.student_detail?.student_id, row)
    })
    return map
  }, [roster])

  const rosterStats = useMemo(() => {
    const present = roster.filter((row) => row.attendance_status === 'present').length
    const invited = roster.filter((row) => row.attendance_status === 'invited').length
    const absent = roster.filter((row) => row.attendance_status === 'absent').length
    const excused = roster.filter((row) => row.attendance_status === 'excused').length
    const attendanceRate = roster.length ? Math.round((present / roster.length) * 100) : 0

    return { present, invited, absent, excused, attendanceRate }
  }, [roster])

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase()
    return students.filter((student) => {
      const matchesCourse = courseFilter === 'all' || student.course === courseFilter
      const matchesYear = yearFilter === 'all' || String(student.year_level) === yearFilter
      if (!matchesCourse || !matchesYear) return false
      if (!term) return true
      const haystack = [
        student.student_id,
        student.first_name,
        student.last_name,
        student.course,
        student.email,
      ].join(' ').toLowerCase()
      return haystack.includes(term)
    })
  }, [search, courseFilter, yearFilter, students])

  const addMatchingStudents = async () => {
    setSavingId('bulk')
    setError('')
    setMessage('')
    try {
      const result = await api.post('/activities/participations/bulk-add/', {
        activity: activity.id,
        course: courseFilter !== 'all' ? courseFilter : '',
        year_level: yearFilter !== 'all' ? yearFilter : '',
      })
      await load()
      onSaved?.()
      setMessage(`Added ${result.created} students. Skipped ${result.skipped} already on the roster.`)
    } catch (err) {
      setError(err.message || 'Failed to bulk add students.')
    } finally {
      setSavingId(null)
    }
  }

  const addStudent = async (student) => {
    setSavingId(student.student_id)
    setError('')
    try {
      await api.post('/activities/participations/', {
        student: student.id,
        activity: activity.id,
        attendance_status: 'invited',
        role: '',
        attendance_note: '',
      })
      await load()
      onSaved?.()
    } catch (err) {
      setError(err.message || 'Failed to add student to roster.')
    } finally {
      setSavingId(null)
    }
  }

  const updateStatus = async (participationId, attendance_status) => {
    setSavingId(participationId)
    setError('')
    try {
      await api.patch(`/activities/participations/${participationId}/`, { attendance_status })
      await load()
      onSaved?.()
    } catch (err) {
      setError(err.message || 'Failed to update attendance.')
    } finally {
      setSavingId(null)
    }
  }

  const removeParticipation = async (participationId) => {
    setSavingId(participationId)
    setError('')
    try {
      await api.delete(`/activities/participations/${participationId}/`)
      await load()
      onSaved?.()
    } catch (err) {
      setError(err.message || 'Failed to remove participant.')
    } finally {
      setSavingId(null)
    }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="w-[min(96vw,92rem)] max-w-none max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Attendance Roster — {activity.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-border/60 bg-muted/30 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">Roster</p>
              <p className="text-2xl font-bold text-foreground">{roster.length}</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-muted/30 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">Present</p>
              <p className="text-2xl font-bold text-emerald-600">{rosterStats.present}</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-muted/30 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">Attendance</p>
              <p className="text-2xl font-bold text-foreground">{rosterStats.attendanceRate}%</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {[
              ['Invited', rosterStats.invited, 'bg-muted text-muted-foreground'],
              ['Present', rosterStats.present, 'bg-emerald-50 text-emerald-700'],
              ['Absent', rosterStats.absent, 'bg-rose-50 text-rose-700'],
              ['Excused', rosterStats.excused, 'bg-amber-50 text-amber-700'],
            ].map(([label, value, className]) => (
              <div key={label} className={`rounded-lg border px-3 py-2 text-center ${className}`}>
                <p className="text-[11px] font-semibold uppercase tracking-wider opacity-80">{label}</p>
                <p className="text-lg font-bold leading-tight">{value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
                Course
              </label>
              <Select value={courseFilter} onValueChange={setCourseFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All courses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All courses</SelectItem>
                  {COURSES.map((course) => (
                    <SelectItem key={course} value={course}>{course}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block mb-1.5">
                Year level
              </label>
              <Select value={yearFilter} onValueChange={setYearFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All years" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All years</SelectItem>
                  {YEAR_LEVELS.map((year) => (
                    <SelectItem key={year} value={year}>{year} Year</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button
                type="button"
                variant="outline"
                className="w-full justify-between gap-2 px-3"
                onClick={addMatchingStudents}
                disabled={savingId === 'bulk' || loading || filteredStudents.length === 0}
              >
                {savingId === 'bulk' ? (
                  'Adding…'
                ) : (
                  <>
                    <span>Add</span>
                    <span className="shrink-0 inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                      {filteredStudents.length}
                    </span>
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by student ID, name, course, or email"
              className="pl-9"
            />
          </div>

          {error && (
            <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {message && !error && (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
              {message}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Available Students</p>
              <div className="max-h-[46vh] overflow-y-auto space-y-2 pr-1">
                {loading ? (
                  <Skeleton className="h-24 w-full rounded-xl" />
                ) : (
                  filteredStudents.map((student) => {
                    const existing = rosterByStudentId.get(student.student_id)
                    return (
                      <div key={student.id} className="rounded-xl border border-border/60 bg-card p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-medium text-foreground truncate">{student.first_name} {student.last_name}</p>
                            <p className="text-xs text-muted-foreground truncate">{student.student_id} · {student.course}</p>
                          </div>
                          {existing ? (
                            <span className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${attendanceStyle(existing.attendance_status)}`}>
                              {attendanceLabel(existing.attendance_status)}
                            </span>
                          ) : (
                            <Button size="sm" variant="outline" onClick={() => addStudent(student)} disabled={savingId === student.student_id}>
                              {savingId === student.student_id ? 'Adding…' : 'Add'}
                            </Button>
                          )}
                        </div>
                      </div>
                    )
                  })
                )}
                {!loading && filteredStudents.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-8">No students matched your search.</p>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Marked Roster</p>
              <div className="max-h-[46vh] overflow-y-auto space-y-2 pr-1">
                {roster.length === 0 && !loading ? (
                  <div className="rounded-xl border border-dashed border-border/60 p-6 text-center text-sm text-muted-foreground">
                    Add students from the left panel to start tracking attendance.
                  </div>
                ) : roster.map((row) => (
                  <div key={row.id} className="rounded-xl border border-border/60 bg-card p-3 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-foreground truncate">{row.student_detail?.first_name} {row.student_detail?.last_name}</p>
                        <p className="text-xs text-muted-foreground truncate">{row.student_detail?.student_id} · {row.student_detail?.course}</p>
                      </div>
                      <button
                        type="button"
                        className="text-xs font-medium text-destructive hover:underline"
                        onClick={() => removeParticipation(row.id)}
                        disabled={savingId === row.id}
                      >
                        Remove
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {['invited', 'present', 'absent', 'excused'].map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => updateStatus(row.id, status)}
                          disabled={savingId === row.id}
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                            row.attendance_status === status ? attendanceStyle(status) : 'bg-background text-muted-foreground border-border hover:bg-muted'
                          }`}
                        >
                          {status === 'present' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                          {status === 'absent' && <XCircle className="w-3 h-3 mr-1" />}
                          {status === 'invited' && <Clock3 className="w-3 h-3 mr-1" />}
                          {attendanceLabel(status)}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function MiniCalendar({ activities, year, month, onPrev, onNext }) {
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const today = new Date()
  const activityDates = new Set(
    activities.map(a => {
      const d = new Date(a.event_date)
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
    })
  )

  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  return (
    <Card className="shadow-none border-border/60">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold">{MONTHS[month]} {year}</CardTitle>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="w-7 h-7" onClick={onPrev}><ChevronLeft className="w-3.5 h-3.5" /></Button>
            <Button variant="ghost" size="icon" className="w-7 h-7" onClick={onNext}><ChevronRight className="w-3.5 h-3.5" /></Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-7 mb-2">
          {DAYS.map(d => <div key={d} className="text-center text-[10px] font-semibold text-muted-foreground py-1">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-0.5">
          {cells.map((day, i) => {
            if (!day) return <div key={i} />
            const key = `${year}-${month}-${day}`
            const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === day
            const hasEvent = activityDates.has(key)
            return (
              <div key={i} className="relative flex flex-col items-center">
                <div className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-medium transition-colors
                  ${isToday ? 'bg-primary text-primary-foreground font-bold' : 'hover:bg-muted text-foreground'}`}>
                  {day}
                </div>
                {hasEvent && <span className="w-1 h-1 rounded-full bg-primary/70 mt-0.5 absolute bottom-0" />}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

export default function Activities() {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [attendanceActivity, setAttendanceActivity] = useState(null)
  const [calYear, setCalYear] = useState(new Date().getFullYear())
  const [calMonth, setCalMonth] = useState(new Date().getMonth())

  const load = useCallback(() => {
    setLoading(true)
    api.get('/activities/activities/').then(d => setActivities(d.results ?? d)).finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const today = new Date()
  const upcoming = activities.filter(a => new Date(a.event_date) >= today).sort((a, b) => new Date(a.event_date) - new Date(b.event_date))
  const past = activities.filter(a => new Date(a.event_date) < today).sort((a, b) => new Date(b.event_date) - new Date(a.event_date))

  const prevMonth = () => { if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1) } else setCalMonth(m => m - 1) }
  const nextMonth = () => { if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1) } else setCalMonth(m => m + 1) }

  return (
    <div className="p-6 space-y-5 max-w-screen-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Calendar Activities</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Schedule and track SASO events and activities</p>
        </div>
        <Button onClick={() => setShowAdd(true)} className="gap-2">
          <Plus className="w-4 h-4" /> Add Activity
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="space-y-4">
          <MiniCalendar activities={activities} year={calYear} month={calMonth} onPrev={prevMonth} onNext={nextMonth} />
          <Card className="shadow-none border-border/60">
            <CardContent className="p-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div><p className="text-2xl font-bold text-foreground">{activities.length}</p><p className="text-xs text-muted-foreground">Total</p></div>
                <div><p className="text-2xl font-bold text-primary">{upcoming.length}</p><p className="text-xs text-muted-foreground">Upcoming</p></div>
                <div><p className="text-2xl font-bold text-muted-foreground">{past.length}</p><p className="text-xs text-muted-foreground">Past</p></div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Event list */}
        <div className="lg:col-span-2 space-y-5">
          {loading ? (
            [...Array(4)].map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)
          ) : (
            <>
              {upcoming.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-2">
                    <CalendarDays className="w-3.5 h-3.5" /> Upcoming ({upcoming.length})
                  </p>
                  <div className="space-y-2">
                    {upcoming.map(a => (
                      <div key={a.id} className="space-y-2">
                        <ActivityCard a={a} today={today} />
                        <div className="flex justify-end">
                          <Button variant="outline" size="sm" onClick={() => setAttendanceActivity(a)}>
                            Track Attendance
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {past.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Past Events ({past.length})</p>
                  <div className="space-y-2">
                    {past.map(a => (
                      <div key={a.id} className="space-y-2">
                        <ActivityCard a={a} today={today} />
                        <div className="flex justify-end">
                          <Button variant="outline" size="sm" onClick={() => setAttendanceActivity(a)}>
                            View Attendance
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {activities.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <CalendarDays className="w-10 h-10 text-muted-foreground/40 mb-3" />
                  <p className="text-sm text-muted-foreground">No activities scheduled yet.</p>
                  <Button variant="outline" size="sm" className="mt-3" onClick={() => setShowAdd(true)}>Add First Activity</Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {showAdd && <AddActivityModal onClose={() => setShowAdd(false)} onSaved={load} />}
      {attendanceActivity && (
        <AttendanceModal
          activity={attendanceActivity}
          onClose={() => setAttendanceActivity(null)}
          onSaved={load}
        />
      )}
    </div>
  )
}
