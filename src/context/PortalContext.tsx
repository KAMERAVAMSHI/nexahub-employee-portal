import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  Announcement,
  AttendanceSession,
  CelebrationItem,
  Colleague,
  CompanyHoliday,
  EmployeeProfile,
  HelpdeskTicket,
  KudosCategory,
  KudosItem,
  LeaveBalances,
  LeaveRequest,
  NavPage,
  NotificationItem,
  Payslip,
  PolicyDocument,
  TimesheetEntry,
  TimesheetStatus,
  TimesheetWeekMeta,
} from '../types';
import {
  INITIAL_ANNOUNCEMENTS,
  INITIAL_CELEBRATIONS,
  INITIAL_COLLEAGUES,
  INITIAL_HOLIDAYS,
  INITIAL_KUDOS,
  INITIAL_LEAVE_BALANCES,
  INITIAL_LEAVE_REQUESTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYSLIPS,
  INITIAL_POLICIES,
  INITIAL_PROFILE,
  INITIAL_TICKETS,
  INITIAL_TIMESHEET_ENTRIES,
  INITIAL_WEEK_META,
} from '../data/seedData';
import { addDays, getMondayOfWeek } from '../utils/dates';

const STORAGE_KEY = 'nexahub_employee_portal_state_v1';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
}

interface PersistedState {
  profile: EmployeeProfile;
  timesheetEntries: TimesheetEntry[];
  weekMeta: Record<string, TimesheetWeekMeta>;
  leaveBalances: LeaveBalances;
  leaveRequests: LeaveRequest[];
  announcements: Announcement[];
  holidays: CompanyHoliday[];
  colleagues: Colleague[];
  payslips: Payslip[];
  tickets: HelpdeskTicket[];
  policies: PolicyDocument[];
  notifications: NotificationItem[];
  attendance: AttendanceSession;
  darkMode: boolean;
  payMasked?: boolean;
  kudos?: KudosItem[];
  wishedCelebrationIds?: string[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.profile && parsed.timesheetEntries && parsed.profile.firstName !== 'Aarav') {
        return {
          profile: parsed.profile,
          timesheetEntries: parsed.timesheetEntries,
          weekMeta: parsed.weekMeta ?? INITIAL_WEEK_META,
          leaveBalances: parsed.leaveBalances ?? INITIAL_LEAVE_BALANCES,
          leaveRequests: parsed.leaveRequests ?? INITIAL_LEAVE_REQUESTS,
          announcements: parsed.announcements ?? INITIAL_ANNOUNCEMENTS,
          holidays: parsed.holidays ?? INITIAL_HOLIDAYS,
          colleagues: parsed.colleagues ?? INITIAL_COLLEAGUES,
          payslips: parsed.payslips ?? INITIAL_PAYSLIPS,
          tickets: parsed.tickets ?? INITIAL_TICKETS,
          policies: parsed.policies ?? INITIAL_POLICIES,
          notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
          attendance: parsed.attendance ?? {
            checkedIn: false,
            checkInTime: null,
            checkOutTime: null,
            totalMinutesToday: 0,
            checkInTimestamp: null,
            workLocation: 'Office',
          },
          darkMode: Boolean(parsed.darkMode),
          payMasked: parsed.payMasked ?? false,
          kudos: parsed.kudos ?? INITIAL_KUDOS,
          wishedCelebrationIds: parsed.wishedCelebrationIds ?? [],
        };
      }
    }
  } catch {
    // Fallback to seed data
  }
  return {
    profile: INITIAL_PROFILE,
    timesheetEntries: INITIAL_TIMESHEET_ENTRIES,
    weekMeta: INITIAL_WEEK_META,
    leaveBalances: INITIAL_LEAVE_BALANCES,
    leaveRequests: INITIAL_LEAVE_REQUESTS,
    announcements: INITIAL_ANNOUNCEMENTS,
    holidays: INITIAL_HOLIDAYS,
    colleagues: INITIAL_COLLEAGUES,
    payslips: INITIAL_PAYSLIPS,
    tickets: INITIAL_TICKETS,
    policies: INITIAL_POLICIES,
    notifications: INITIAL_NOTIFICATIONS,
    attendance: {
      checkedIn: false,
      checkInTime: null,
      checkOutTime: null,
      totalMinutesToday: 0,
      checkInTimestamp: null,
      workLocation: 'Office',
    },
    darkMode: false,
    payMasked: false,
    kudos: INITIAL_KUDOS,
    wishedCelebrationIds: [],
  };
}

interface PortalContextValue extends PersistedState {
  celebrations: CelebrationItem[];
  kudos: KudosItem[];
  wishedCelebrationIds: string[];
  sendCelebrationWish: (celebrationId: string) => void;
  giveKudos: (input: { toColleagueId: string; category: KudosCategory; message: string }) => void;
  toggleKudosCheer: (kudosId: string) => void;
  payMasked: boolean;
  togglePayMasked: () => void;
  setWorkLocation: (location: 'Office' | 'Remote') => void;
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  focusedEntityId: string | null;
  navigateTo: (page: NavPage, focusId?: string) => void;
  clearFocusedEntity: () => void;
  toasts: ToastMessage[];
  pushToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  toggleDarkMode: () => void;
  toggleCheckIn: () => void;
  updateProfile: (updated: Partial<EmployeeProfile>, sectionLabel: string, summary: string) => void;
  addTimesheetEntry: (entry: Omit<TimesheetEntry, 'id'>) => void;
  updateTimesheetEntry: (id: string, patch: Partial<TimesheetEntry>) => void;
  deleteTimesheetEntry: (id: string) => void;
  setWeekStatus: (weekStart: string, status: TimesheetStatus, note?: string) => void;
  copyPreviousWeek: (targetWeekStart: string) => void;
  fillStandardWeek: (targetWeekStart: string) => void;
  submitLeaveRequest: (req: Omit<LeaveRequest, 'id' | 'status' | 'submittedAt' | 'approverName'>) => void;
  updateLeaveStatus: (id: string, status: LeaveRequest['status']) => void;
  acknowledgeAnnouncement: (id: string) => void;
  createAnnouncement: (ann: Omit<Announcement, 'id' | 'date' | 'acknowledged'>) => void;
  createTicket: (ticket: Omit<HelpdeskTicket, 'id' | 'ticketNumber' | 'status' | 'createdAt' | 'updatedAt' | 'assignedTo' | 'messages'>) => void;
  replyTicket: (ticketId: string, text: string) => void;
  resolveTicket: (ticketId: string) => void;
  togglePolicyAcknowledge: (id: string) => void;
  togglePolicyBookmark: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export const PortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activePage, setActivePage] = useState<NavPage>('home');
  const [focusedEntityId, setFocusedEntityId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const navigateTo = useCallback((page: NavPage, focusId?: string) => {
    setActivePage(page);
    setFocusedEntityId(focusId ?? null);
  }, []);

  const clearFocusedEntity = useCallback(() => {
    setFocusedEntityId(null);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  const pushToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addNotification = (
    notifications: NotificationItem[],
    title: string,
    message: string,
    targetPage: NavPage
  ): NotificationItem[] => {
    const item: NotificationItem = {
      id: `not-${Date.now()}`,
      title,
      message,
      timestamp: 'Just now',
      read: false,
      targetPage,
    };
    return [item, ...notifications].slice(0, 20);
  };

  const toggleDarkMode = useCallback(() => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const togglePayMasked = useCallback(() => {
    setState((prev) => ({ ...prev, payMasked: !prev.payMasked }));
  }, []);

  const sendCelebrationWish = useCallback(
    (celebrationId: string) => {
      const target = INITIAL_CELEBRATIONS.find((c) => c.id === celebrationId);
      const already = (state.wishedCelebrationIds ?? []).includes(celebrationId);
      setState((prev) => {
        const list = prev.wishedCelebrationIds ?? [];
        const next = list.includes(celebrationId)
          ? list.filter((id) => id !== celebrationId)
          : [...list, celebrationId];
        return { ...prev, wishedCelebrationIds: next };
      });
      if (target && !already) {
        pushToast(`Sent warm wishes to ${target.colleagueName}!`, 'success');
      }
    },
    [pushToast, state.wishedCelebrationIds]
  );

  const giveKudos = useCallback(
    (input: { toColleagueId: string; category: KudosCategory; message: string }) => {
      const recipient = state.colleagues.find((c) => c.id === input.toColleagueId);
      if (!recipient) return;
      const newItem: KudosItem = {
        id: `kud-${Date.now()}`,
        fromName: `${state.profile.firstName} ${state.profile.lastName}`.trim(),
        fromRole: state.profile.jobTitle,
        toColleagueId: recipient.id,
        toName: recipient.name,
        toAvatarColor: recipient.avatarColor,
        category: input.category,
        message: input.message.trim(),
        timestamp: 'Just now',
        cheers: 1,
        cheeredByMe: true,
      };
      setState((prev) => ({ ...prev, kudos: [newItem, ...(prev.kudos ?? INITIAL_KUDOS)] }));
      pushToast(`Kudos sent to ${recipient.name}!`, 'success');
    },
    [pushToast, state.colleagues, state.profile.firstName, state.profile.jobTitle, state.profile.lastName]
  );

  const toggleKudosCheer = useCallback((kudosId: string) => {
    setState((prev) => ({
      ...prev,
      kudos: (prev.kudos ?? INITIAL_KUDOS).map((k) => {
        if (k.id !== kudosId) return k;
        const nextCheered = !k.cheeredByMe;
        return {
          ...k,
          cheeredByMe: nextCheered,
          cheers: Math.max(0, k.cheers + (nextCheered ? 1 : -1)),
        };
      }),
    }));
  }, []);

  const setWorkLocation = useCallback((workLocation: 'Office' | 'Remote') => {
    setState((prev) => ({
      ...prev,
      attendance: { ...prev.attendance, workLocation },
    }));
  }, []);

  const toggleCheckIn = useCallback(() => {
    const now = Date.now();
    const nowStr = new Date(now).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const wasCheckedIn = state.attendance.checkedIn;
    const loc = state.attendance.workLocation ?? 'Office';
    setState((prev) => {
      if (!prev.attendance.checkedIn) {
        return {
          ...prev,
          attendance: {
            ...prev.attendance,
            checkedIn: true,
            checkInTime: nowStr,
            checkOutTime: null,
            checkInTimestamp: now,
            workLocation: prev.attendance.workLocation ?? 'Office',
          },
        };
      }
      const elapsedMins = prev.attendance.checkInTimestamp
        ? Math.max(1, Math.round((now - prev.attendance.checkInTimestamp) / 60000))
        : 1;
      return {
        ...prev,
        attendance: {
          ...prev.attendance,
          checkedIn: false,
          checkOutTime: nowStr,
          checkInTimestamp: null,
          totalMinutesToday: prev.attendance.totalMinutesToday + elapsedMins,
        },
      };
    });
    pushToast(
      wasCheckedIn ? `Clocked out at ${nowStr}` : `Clocked in (${loc}) at ${nowStr}`,
      'info'
    );
  }, [pushToast, state.attendance.checkedIn, state.attendance.workLocation]);

  const updateProfile = useCallback(
    (updated: Partial<EmployeeProfile>, sectionLabel: string, summary: string) => {
      const ts = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
      setState((prev) => {
        const nextProfile: EmployeeProfile = {
          ...prev.profile,
          ...updated,
          auditLog: [
            {
              id: `aud-${Date.now()}`,
              timestamp: ts,
              section: sectionLabel,
              summary,
            },
            ...prev.profile.auditLog,
          ].slice(0, 25),
        };
        const fullName = `${nextProfile.firstName} ${nextProfile.lastName}`.trim();
        const nextColleagues = prev.colleagues.map((c) =>
          c.id === nextProfile.id
            ? {
                ...c,
                name: fullName,
                role: nextProfile.jobTitle,
                department: nextProfile.department,
                team: nextProfile.team,
                email: nextProfile.email,
                phone: nextProfile.phone,
                location: nextProfile.location,
                workMode: nextProfile.workMode,
                skills: nextProfile.skills.map((s) => s.name),
              }
            : c
        );
        return {
          ...prev,
          profile: nextProfile,
          colleagues: nextColleagues,
          notifications: addNotification(
            prev.notifications,
            'Profile Updated',
            `${sectionLabel}: ${summary}`,
            'profile'
          ),
        };
      });
      pushToast(`Saved ${sectionLabel} successfully`);
    },
    [pushToast]
  );

  const addTimesheetEntry = useCallback(
    (entry: Omit<TimesheetEntry, 'id'>) => {
      const id = `ts-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setState((prev) => ({
        ...prev,
        timesheetEntries: [...prev.timesheetEntries, { ...entry, id }],
        weekMeta: {
          ...prev.weekMeta,
          [entry.weekStart]: prev.weekMeta[entry.weekStart] ?? {
            weekStart: entry.weekStart,
            status: 'Draft',
          },
        },
      }));
      pushToast(`Logged ${entry.hours}h on ${entry.projectCode}`);
    },
    [pushToast]
  );

  const updateTimesheetEntry = useCallback(
    (id: string, patch: Partial<TimesheetEntry>) => {
      setState((prev) => ({
        ...prev,
        timesheetEntries: prev.timesheetEntries.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      }));
      pushToast('Timesheet entry updated');
    },
    [pushToast]
  );

  const deleteTimesheetEntry = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        timesheetEntries: prev.timesheetEntries.filter((e) => e.id !== id),
      }));
      pushToast('Timesheet entry removed', 'info');
    },
    [pushToast]
  );

  const setWeekStatus = useCallback(
    (weekStart: string, status: TimesheetStatus, note?: string) => {
      const nowLabel = new Date().toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
      setState((prev) => {
        const existing = prev.weekMeta[weekStart] ?? { weekStart, status: 'Draft' };
        const updatedMeta: TimesheetWeekMeta = {
          ...existing,
          status,
          approverName: prev.profile.managerName,
          ...(status === 'Submitted' ? { submittedAt: nowLabel } : {}),
          ...(status === 'Approved' ? { approvedAt: nowLabel, reviewerNote: note ?? 'Approved via portal.' } : {}),
          ...(status === 'Draft' ? { submittedAt: undefined, approvedAt: undefined } : {}),
        };
        return {
          ...prev,
          weekMeta: { ...prev.weekMeta, [weekStart]: updatedMeta },
          notifications: addNotification(
            prev.notifications,
            `Timesheet ${status}`,
            `Week of ${weekStart} is now ${status}.`,
            'timesheet'
          ),
        };
      });
      pushToast(`Timesheet marked as ${status}`);
    },
    [pushToast]
  );

  const copyPreviousWeek = useCallback(
    (targetWeekStart: string) => {
      const prevStart = addDays(targetWeekStart, -7);
      setState((prev) => {
        const source = prev.timesheetEntries.filter((e) => e.weekStart === prevStart);
        if (source.length === 0) {
          return prev;
        }
        const cloned: TimesheetEntry[] = source.map((e, idx) => {
          const offsetMs = new Date(e.date).getTime() - new Date(prevStart).getTime();
          const dayOffset = Math.round(offsetMs / (1000 * 60 * 60 * 24));
          return {
            ...e,
            id: `ts-copy-${Date.now()}-${idx}`,
            weekStart: targetWeekStart,
            date: addDays(targetWeekStart, Math.max(0, Math.min(6, dayOffset))),
          };
        });
        return {
          ...prev,
          timesheetEntries: [...prev.timesheetEntries, ...cloned],
        };
      });
      pushToast('Copied entries from previous week', 'info');
    },
    [pushToast]
  );

  const fillStandardWeek = useCallback(
    (targetWeekStart: string) => {
      setState((prev) => {
        const existingDays = new Set(
          prev.timesheetEntries.filter((e) => e.weekStart === targetWeekStart).map((e) => e.date)
        );
        const added: TimesheetEntry[] = [];
        for (let i = 0; i < 5; i++) {
          const d = addDays(targetWeekStart, i);
          if (!existingDays.has(d)) {
            added.push({
              id: `ts-std-${Date.now()}-${i}`,
              weekStart: targetWeekStart,
              date: d,
              projectCode: 'NX-CORE',
              projectName: 'NexaCloud Core Platform',
              task: 'Core engineering sprint tasks',
              hours: 8,
              billable: true,
              notes: 'Auto-filled standard workday.',
            });
          }
        }
        if (added.length === 0) return prev;
        return {
          ...prev,
          timesheetEntries: [...prev.timesheetEntries, ...added],
        };
      });
      pushToast('Filled missing weekdays with standard 8h entries');
    },
    [pushToast]
  );

  const submitLeaveRequest = useCallback(
    (req: Omit<LeaveRequest, 'id' | 'status' | 'submittedAt' | 'approverName'>) => {
      const id = `lv-${Date.now()}`;
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => {
        const nextReq: LeaveRequest = {
          ...req,
          id,
          status: 'Pending',
          submittedAt: today,
          approverName: prev.profile.managerName,
        };
        const bal = prev.leaveBalances[req.type];
        return {
          ...prev,
          leaveRequests: [nextReq, ...prev.leaveRequests],
          leaveBalances: {
            ...prev.leaveBalances,
            [req.type]: { ...bal, used: bal.used + req.days },
          },
          notifications: addNotification(
            prev.notifications,
            'Leave Request Submitted',
            `${req.type} (${req.days}d) sent to ${prev.profile.managerName} for approval.`,
            'leave'
          ),
        };
      });
      pushToast(`Submitted ${req.type} request (${req.days} day${req.days > 1 ? 's' : ''})`);
    },
    [pushToast]
  );

  const updateLeaveStatus = useCallback(
    (id: string, status: LeaveRequest['status']) => {
      setState((prev) => {
        const target = prev.leaveRequests.find((r) => r.id === id);
        if (!target) return prev;
        let nextBalances = prev.leaveBalances;
        if (
          (status === 'Cancelled' || status === 'Rejected') &&
          (target.status === 'Pending' || target.status === 'Approved')
        ) {
          const bal = prev.leaveBalances[target.type];
          nextBalances = {
            ...prev.leaveBalances,
            [target.type]: { ...bal, used: Math.max(0, bal.used - target.days) },
          };
        }
        return {
          ...prev,
          leaveBalances: nextBalances,
          leaveRequests: prev.leaveRequests.map((r) => (r.id === id ? { ...r, status } : r)),
        };
      });
      pushToast(`Leave request marked as ${status}`, 'info');
    },
    [pushToast]
  );

  const acknowledgeAnnouncement = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        announcements: prev.announcements.map((a) =>
          a.id === id ? { ...a, acknowledged: true } : a
        ),
      }));
      pushToast('Announcement acknowledged', 'info');
    },
    [pushToast]
  );

  const createAnnouncement = useCallback(
    (ann: Omit<Announcement, 'id' | 'date' | 'acknowledged'>) => {
      const dateStr = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      setState((prev) => ({
        ...prev,
        announcements: [
          { ...ann, id: `ann-${Date.now()}`, date: dateStr, acknowledged: false },
          ...prev.announcements,
        ],
      }));
      pushToast('Announcement published to company feed');
    },
    [pushToast]
  );

  const createTicket = useCallback(
    (
      ticket: Omit<
        HelpdeskTicket,
        'id' | 'ticketNumber' | 'status' | 'createdAt' | 'updatedAt' | 'assignedTo' | 'messages'
      >
    ) => {
      const prefix =
        ticket.category === 'IT Support'
          ? 'IT'
          : ticket.category === 'HR & Payroll'
            ? 'HR'
            : ticket.category === 'Facilities'
              ? 'FAC'
              : 'SEC';
      const num = Math.floor(4100 + Math.random() * 800);
      const todayStr = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      const assignee =
        ticket.category === 'HR & Payroll'
          ? 'Nadia Patel (People & Payroll)'
          : ticket.category === 'Facilities'
            ? 'SF Workplace Ops'
            : 'Devon Brooks (IT & Security)';

      setState((prev) => {
        const newTicket: HelpdeskTicket = {
          ...ticket,
          id: `tkt-${Date.now()}`,
          ticketNumber: `${prefix}-${num}`,
          status: 'Open',
          createdAt: todayStr,
          updatedAt: todayStr,
          assignedTo: assignee,
          messages: [
            {
              id: `m-${Date.now()}`,
              sender: `${prev.profile.firstName} ${prev.profile.lastName}`,
              role: 'Employee',
              text: ticket.description,
              timestamp: 'Just now',
            },
          ],
        };
        return {
          ...prev,
          tickets: [newTicket, ...prev.tickets],
          notifications: addNotification(
            prev.notifications,
            `Ticket ${newTicket.ticketNumber} Created`,
            `Assigned to ${assignee}.`,
            'helpdesk'
          ),
        };
      });
      pushToast(`Support ticket ${prefix}-${num} created`);
    },
    [pushToast]
  );

  const replyTicket = useCallback(
    (ticketId: string, text: string) => {
      setState((prev) => ({
        ...prev,
        tickets: prev.tickets.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                updatedAt: 'Just now',
                messages: [
                  ...t.messages,
                  {
                    id: `m-${Date.now()}`,
                    sender: `${prev.profile.firstName} ${prev.profile.lastName}`,
                    role: 'Employee',
                    text,
                    timestamp: 'Just now',
                  },
                ],
              }
            : t
        ),
      }));
      pushToast('Reply posted to ticket');
    },
    [pushToast]
  );

  const resolveTicket = useCallback(
    (ticketId: string) => {
      setState((prev) => ({
        ...prev,
        tickets: prev.tickets.map((t) =>
          t.id === ticketId ? { ...t, status: 'Resolved', updatedAt: 'Just now' } : t
        ),
      }));
      pushToast('Ticket marked as Resolved', 'info');
    },
    [pushToast]
  );

  const togglePolicyAcknowledge = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        policies: prev.policies.map((p) =>
          p.id === id ? { ...p, acknowledged: !p.acknowledged } : p
        ),
      }));
      pushToast('Policy acknowledgment updated', 'info');
    },
    [pushToast]
  );

  const togglePolicyBookmark = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      policies: prev.policies.map((p) => (p.id === id ? { ...p, bookmarked: !p.bookmarked } : p)),
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      profile: INITIAL_PROFILE,
      timesheetEntries: INITIAL_TIMESHEET_ENTRIES,
      weekMeta: INITIAL_WEEK_META,
      leaveBalances: INITIAL_LEAVE_BALANCES,
      leaveRequests: INITIAL_LEAVE_REQUESTS,
      announcements: INITIAL_ANNOUNCEMENTS,
      holidays: INITIAL_HOLIDAYS,
      colleagues: INITIAL_COLLEAGUES,
      payslips: INITIAL_PAYSLIPS,
      tickets: INITIAL_TICKETS,
      policies: INITIAL_POLICIES,
      notifications: INITIAL_NOTIFICATIONS,
      attendance: {
        checkedIn: false,
        checkInTime: null,
        checkOutTime: null,
        totalMinutesToday: 0,
      },
      darkMode: state.darkMode,
    });
    pushToast('Portal data reset to defaults', 'info');
  }, [pushToast, state.darkMode]);

  // Immutable weekMeta fallback so current week always has a valid status entry
  const resolvedWeekMeta = useMemo(() => {
    const currentWeekKey = getMondayOfWeek(new Date());
    if (state.weekMeta[currentWeekKey]) {
      return state.weekMeta;
    }
    return {
      ...state.weekMeta,
      [currentWeekKey]: { weekStart: currentWeekKey, status: 'Draft' as const },
    };
  }, [state.weekMeta]);

  return (
    <PortalContext.Provider
      value={{
        ...state,
        celebrations: INITIAL_CELEBRATIONS,
        kudos: state.kudos ?? INITIAL_KUDOS,
        wishedCelebrationIds: state.wishedCelebrationIds ?? [],
        sendCelebrationWish,
        giveKudos,
        toggleKudosCheer,
        payMasked: Boolean(state.payMasked),
        togglePayMasked,
        setWorkLocation,
        weekMeta: resolvedWeekMeta,
        activePage,
        setActivePage,
        focusedEntityId,
        navigateTo,
        clearFocusedEntity,
        toasts,
        pushToast,
        dismissToast,
        toggleDarkMode,
        toggleCheckIn,
        updateProfile,
        addTimesheetEntry,
        updateTimesheetEntry,
        deleteTimesheetEntry,
        setWeekStatus,
        copyPreviousWeek,
        fillStandardWeek,
        submitLeaveRequest,
        updateLeaveStatus,
        acknowledgeAnnouncement,
        createAnnouncement,
        createTicket,
        replyTicket,
        resolveTicket,
        togglePolicyAcknowledge,
        togglePolicyBookmark,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
};

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used within PortalProvider');
  return ctx;
}
