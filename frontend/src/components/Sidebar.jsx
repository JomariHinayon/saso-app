import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard, Users, Scale, CalendarDays,
  FileText, UserCog, LogOut,
} from 'lucide-react'
import octLogo from '@/assets/oct-logo.png'
import { useAuth } from '@/context/AuthContext'

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/students', label: 'Student Records', icon: Users },
  { to: '/discipline', label: 'Discipline', icon: Scale },
  { to: '/activities', label: 'Activities', icon: CalendarDays },
  { to: '/reports', label: 'Reports', icon: FileText },
]

const ROLE_LABELS = {
  super_admin: 'Super Administrator',
  admin: 'Administrator',
  assistant: 'Assistant',
  staff: 'Staff',
}

export default function Sidebar() {
  const { user, logout } = useAuth()

  return (
    <aside className="w-64 h-screen sticky top-0 bg-sidebar text-sidebar-foreground flex flex-col shrink-0 border-r border-sidebar-border overflow-hidden">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <img src={octLogo} alt="OCT Logo" className="w-11 h-11 rounded-full shrink-0 object-cover" />
          <div>
            <p className="text-[12px] font-bold text-sidebar-foreground leading-tight">Olivarez College</p>
            <p className="text-[11px] text-sidebar-foreground/60 leading-tight">Tagaytay</p>
          </div>
        </div>
        <div className="mt-3 px-1">
          <p className="text-[11px] font-semibold text-sidebar-primary uppercase tracking-wider leading-none">SASO</p>
          <p className="text-[10px] text-sidebar-foreground/50 leading-snug mt-0.5">Student Affairs and Services Office</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-4 space-y-0.5">
        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/40">Menu</p>
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-sidebar-primary text-white shadow-sm'
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
              )
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </NavLink>
        ))}

        {['super_admin', 'admin'].includes(user?.role) && (
          <>
            <p className="px-3 pt-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/40">
              Administration
            </p>
            <NavLink
              to="/users"
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-sidebar-primary text-white shadow-sm'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
                )
              }
            >
              <UserCog className="w-4 h-4 shrink-0" />
              User Management
            </NavLink>
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-sidebar-border">
        {user && (
          <div className="mb-3">
            <p className="text-[12px] font-semibold text-sidebar-foreground leading-tight truncate">
              {user.first_name && user.last_name
                ? `${user.first_name} ${user.last_name}`
                : user.username}
            </p>
            <p className="text-[11px] text-sidebar-foreground/50 leading-snug mt-0.5">
              {ROLE_LABELS[user.role] ?? user.role}
            </p>
          </div>
        )}
        <button
          onClick={logout}
          className="flex items-center gap-2 text-[12px] font-medium text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Logout
        </button>
      </div>
    </aside>
  )
}
