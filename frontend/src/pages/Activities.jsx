import { useEffect, useState, useCallback } from 'react'
import { api } from '../api/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Plus, CalendarDays, MapPin, User, ChevronLeft, ChevronRight } from 'lucide-react'

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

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
        </div>
      </div>
    </div>
  )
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
                    {upcoming.map(a => <ActivityCard key={a.id} a={a} today={today} />)}
                  </div>
                </div>
              )}
              {past.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Past Events ({past.length})</p>
                  <div className="space-y-2">
                    {past.map(a => <ActivityCard key={a.id} a={a} today={today} />)}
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
    </div>
  )
}
