import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  CalendarDays,
  Clock,
  CreditCard,
  Home,
  LifeBuoy,
  Menu,
  Moon,
  Play,
  RotateCcw,
  Search,
  Square,
  Sun,
  UserCircle2,
  Users,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { NavPage } from '../types';
import { Avatar } from './Avatar';
import { ToastContainer } from './Toast';
import { getMondayOfWeek } from '../utils/dates';

interface NavItem {
  id: NavPage;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: string | number }>;
  badge?: string | number;
  badgeTone?: 'warning' | 'neutral';
}

interface SidebarGroup {
  label: string;
  items: NavItem[];
}

const PAGE_TITLES: Record<NavPage, string> = {
  home: 'Home',
  timesheet: 'Timesheet',
  leave: 'Leave & PTO',
  payroll: 'Payslips & benefits',
  profile: 'My profile',
  directory: 'Directory',
  helpdesk: 'IT & HR helpdesk',
  policies: 'Company policies',
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activePage,
    setActivePage,
    navigateTo,
    profile,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    darkMode,
    toggleDarkMode,
    attendance,
    toggleCheckIn,
    colleagues,
    announcements,
    policies,
    tickets,
    weekMeta,
    resetDemoData,
  } = usePortal();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const openTicketsCount = tickets.filter((t) => t.status !== 'Resolved').length;
  const unackPoliciesCount = policies.filter((p) => !p.acknowledged).length;
  const currentWeek = getMondayOfWeek(new Date());
  const currentWeekStatus = weekMeta[currentWeek]?.status ?? 'Draft';

  const navGroups: SidebarGroup[] = [
    {
      label: 'Daily work',
      items: [
        { id: 'home', label: 'Home', icon: Home },
        {
          id: 'timesheet',
          label: 'Timesheet',
          icon: Clock,
          badge: currentWeekStatus === 'Draft' ? 'Draft' : undefined,
          badgeTone: 'warning',
        },
        { id: 'leave', label: 'Leave & PTO', icon: CalendarDays },
      ],
    },
    {
      label: 'Pay & profile',
      items: [
        { id: 'payroll', label: 'Payslips & benefits', icon: CreditCard },
        { id: 'profile', label: 'My profile', icon: UserCircle2 },
      ],
    },
    {
      label: 'Organization',
      items: [
        { id: 'directory', label: 'Directory', icon: Users },
        {
          id: 'helpdesk',
          label: 'IT & HR helpdesk',
          icon: LifeBuoy,
          badge: openTicketsCount > 0 ? openTicketsCount : undefined,
          badgeTone: 'neutral',
        },
        {
          id: 'policies',
          label: 'Company policies',
          icon: BookOpen,
          badge: unackPoliciesCount > 0 ? unackPoliciesCount : undefined,
          badgeTone: 'neutral',
        },
      ],
    },
  ];

  const allNavItems = useMemo(() => navGroups.flatMap((g) => g.items), [
    currentWeekStatus,
    openTicketsCount,
    unackPoliciesCount,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    } else {
      setSearchQuery('');
    }
  }, [searchOpen]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { type: string; title: string; subtitle: string; page: NavPage; focusId?: string }[] = [];

    allNavItems.forEach((n) => {
      if (n.label.toLowerCase().includes(q)) {
        results.push({ type: 'Module', title: n.label, subtitle: 'Open section', page: n.id });
      }
    });
    colleagues.forEach((c) => {
      if (
        c.name.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q)
      ) {
        results.push({
          type: 'People',
          title: c.name,
          subtitle: `${c.role} · ${c.department}`,
          page: 'directory',
          focusId: c.id,
        });
      }
    });
    announcements.forEach((a) => {
      if (a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q)) {
        results.push({
          type: 'Notice',
          title: a.title,
          subtitle: `${a.category} · ${a.date}`,
          page: 'home',
          focusId: a.id,
        });
      }
    });
    policies.forEach((p) => {
      if (p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q)) {
        results.push({
          type: 'Policy',
          title: p.title,
          subtitle: `${p.category} · ${p.version}`,
          page: 'policies',
          focusId: p.id,
        });
      }
    });
    return results.slice(0, 8);
  }, [searchQuery, allNavItems, colleagues, announcements, policies]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [searchQuery, searchOpen]);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (searchResults.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => (i + 1) % searchResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => (i - 1 + searchResults.length) % searchResults.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = searchResults[selectedIndex] ?? searchResults[0];
      if (target) {
        navigateTo(target.page, target.focusId);
        setSearchOpen(false);
      }
    }
  };

  const fullName = `${profile.firstName} ${profile.lastName}`.trim();

  const handleNavClick = (page: NavPage) => {
    setActivePage(page);
    setMobileOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-[#f1f5f9] text-slate-900 dark:bg-navy-950 dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Contrasting Deep Midnight-Slate Sidebar (Keka / HiBob PeopleOS Rail) */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-slate-800/80 bg-navy-900 text-slate-300 transition-transform duration-200 ease-smooth dark:bg-navy-950 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-5">
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white shadow-sm">
              N
            </div>
            <div>
              <div className="text-[15px] font-bold leading-none tracking-[-0.01em] text-white">
                NexaHub
              </div>
              <div className="mt-1 text-[11px] font-medium leading-none text-slate-400">
                NexaCore PeopleOS
              </div>
            </div>
          </button>
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          {navGroups.map((group, groupIndex) => (
            <div key={group.label} className={groupIndex > 0 ? 'mt-6' : ''}>
              <div className="px-3 pb-2 text-[11px] font-semibold tracking-wide text-slate-400/90">
                {group.label}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item.id)}
                      className={`group relative flex h-10 w-full items-center justify-between rounded-xl px-3 text-sm transition-colors duration-150 ${
                        active
                          ? 'bg-brand-500/15 font-semibold text-white'
                          : 'font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      {active && (
                        <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-brand-400" />
                      )}
                      <span className="flex items-center gap-3">
                        <Icon
                          className={`h-[18px] w-[18px] shrink-0 ${
                            active
                              ? 'text-brand-400'
                              : 'text-slate-400 group-hover:text-slate-200'
                          }`}
                          strokeWidth={1.75}
                        />
                        <span>{item.label}</span>
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                            item.badgeTone === 'warning'
                              ? 'bg-amber-400/15 text-amber-300'
                              : 'bg-white/10 text-slate-200'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Employee Card */}
        <div className="border-t border-white/[0.08] p-3">
          <button
            onClick={() => handleNavClick('profile')}
            className="flex w-full items-center gap-3 rounded-xl bg-white/[0.04] p-2.5 text-left transition-colors hover:bg-white/[0.08]"
          >
            <Avatar
              name={fullName}
              avatarUrl={profile.avatarUrl}
              gradient={profile.avatarColor}
              status={attendance.checkedIn ? 'Active' : undefined}
              size="sm"
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-white">{fullName}</div>
              <div className="truncate text-xs text-slate-400">{profile.jobTitle}</div>
            </div>
          </button>
          <button
            onClick={resetDemoData}
            className="mt-2 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 text-xs font-medium text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            Reset demo data
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md dark:border-white/[0.08] dark:bg-navy-900/85 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-white/10"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            </button>

            <div className="hidden items-center gap-2 text-sm sm:flex">
              <span className="font-semibold text-slate-900 dark:text-white">
                {PAGE_TITLES[activePage]}
              </span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-600 dark:bg-white/[0.06] dark:text-slate-400">
                {profile.employeeCode}
              </span>
            </div>

            <button
              onClick={() => setSearchOpen(true)}
              className="flex h-9 w-44 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/90 px-3 text-sm text-slate-500 transition-colors hover:border-slate-300 hover:bg-white sm:w-72 dark:border-white/10 dark:bg-navy-850 dark:text-slate-400 dark:hover:border-white/20"
            >
              <Search className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={1.75} />
              <span className="flex-1 truncate text-left">Search people, policies...</span>
              <kbd className="hidden rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-500 sm:inline dark:border-white/10 dark:bg-navy-900 dark:text-slate-400">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Clock In / Out */}
            <button
              onClick={toggleCheckIn}
              className={`hidden h-9 items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors sm:inline-flex ${
                attendance.checkedIn
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100 dark:border-brand-500/30 dark:bg-brand-500/15 dark:text-brand-300'
              }`}
              title={
                attendance.checkedIn
                  ? `Clocked in at ${attendance.checkInTime}. Click to clock out`
                  : 'Clock in for today'
              }
            >
              {attendance.checkedIn ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="tabular-nums">In since {attendance.checkInTime}</span>
                  <Square className="h-3 w-3" strokeWidth={1.75} />
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 fill-current" strokeWidth={1.75} />
                  <span>Clock in</span>
                </>
              )}
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleDarkMode}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
              aria-label="Toggle theme"
              title="Toggle light/dark mode"
            >
              {darkMode ? <Sun className="h-[18px] w-[18px]" strokeWidth={1.75} /> : <Moon className="h-[18px] w-[18px]" strokeWidth={1.75} />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((v) => !v)}
                className="relative flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                aria-label="Notifications"
              >
                <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-navy-900">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-float sm:w-96 dark:border-white/10 dark:bg-navy-850">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-white/[0.08]">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllNotificationsRead}
                        className="text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto dark:divide-white/[0.06]">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-sm text-slate-500">
                        You are all caught up
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            markNotificationRead(n.id);
                            setActivePage(n.targetPage);
                            setNotifOpen(false);
                          }}
                          className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.04] ${
                            !n.read ? 'bg-brand-50/50 dark:bg-brand-500/10' : ''
                          }`}
                        >
                          <span
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                              n.read ? 'bg-transparent' : 'bg-brand-600 dark:bg-brand-400'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold text-slate-900 dark:text-white">
                              {n.title}
                            </div>
                            <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                              {n.message}
                            </div>
                            <div className="mt-1 text-[11px] text-slate-400">{n.timestamp}</div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Button */}
            <button
              onClick={() => setActivePage('profile')}
              className="flex items-center gap-2 rounded-xl px-1.5 py-1 transition-colors hover:bg-slate-100 dark:hover:bg-white/10"
              title="View and edit profile"
            >
              <Avatar
                name={fullName}
                avatarUrl={profile.avatarUrl}
                gradient={profile.avatarColor}
                size="xs"
              />
              <span className="hidden text-xs font-semibold text-slate-700 md:inline dark:text-slate-200">
                {profile.preferredName || profile.firstName}
              </span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-7">{children}</main>
      </div>

      {/* Global Search Modal */}
      {searchOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 p-4 pt-20 backdrop-blur-sm"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-float dark:border-white/10 dark:bg-navy-850"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5 dark:border-white/[0.08]">
              <Search className="h-4 w-4 text-slate-400" strokeWidth={1.75} />
              <input
                ref={searchInputRef}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search colleagues, modules, notices, policies..."
                className="flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
              />
              <button
                onClick={() => setSearchOpen(false)}
                className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-white/10"
                aria-label="Close search"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {searchQuery.trim() === '' ? (
                <div className="p-4 text-center text-xs text-slate-500 dark:text-slate-400">
                  Type to search — use ↑↓ arrows and Enter to jump right in
                </div>
              ) : searchResults.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                  No matches for “{searchQuery}”
                </div>
              ) : (
                searchResults.map((r, i) => (
                  <button
                    key={`${r.type}-${i}`}
                    onMouseEnter={() => setSelectedIndex(i)}
                    onClick={() => {
                      navigateTo(r.page, r.focusId);
                      setSearchOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors ${
                      selectedIndex === i
                        ? 'bg-brand-50 text-brand-900 dark:bg-brand-500/15 dark:text-white'
                        : 'hover:bg-slate-50 dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="min-w-0 pr-3">
                      <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {r.title}
                      </div>
                      <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {r.subtitle}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                      {r.type}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
};
