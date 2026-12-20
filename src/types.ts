export type NavPage =
  | 'home'
  | 'timesheet'
  | 'profile'
  | 'leave'
  | 'directory'
  | 'payroll'
  | 'helpdesk'
  | 'policies';

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  email: string;
}

export interface EmployeeSkill {
  id: string;
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credentialId?: string;
}

export interface ProfileAuditEntry {
  id: string;
  timestamp: string;
  section: string;
  summary: string;
}

export interface EmployeeProfile {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  preferredName: string;
  email: string;
  personalEmail: string;
  phone: string;
  avatarColor: string;
  avatarUrl?: string;
  jobTitle: string;
  department: string;
  team: string;
  managerName: string;
  managerId: string;
  location: string;
  workMode: 'Hybrid' | 'Remote' | 'On-site';
  timezone: string;
  startDate: string;
  employmentType: 'Full-Time' | 'Part-Time' | 'Contractor';
  dateOfBirth: string;
  pronouns: string;
  bio: string;
  address: {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  socials: {
    linkedin: string;
    github: string;
    slack: string;
  };
  emergencyContacts: EmergencyContact[];
  skills: EmployeeSkill[];
  certifications: Certification[];
  banking: {
    bankName: string;
    accountHolder: string;
    accountNumber: string;
    routingCode: string;
    taxStatus: string;
    paymentMethod: 'Direct Deposit' | 'Wire Transfer';
  };
  preferences: {
    emailNotifications: boolean;
    timesheetReminders: boolean;
    announcementDigest: boolean;
    showPhoneInDirectory: boolean;
    twoFactorEnabled: boolean;
  };
  auditLog: ProfileAuditEntry[];
}

export type TimesheetStatus = 'Draft' | 'Submitted' | 'Approved' | 'Rejected';

export interface TimesheetEntry {
  id: string;
  weekStart: string; // YYYY-MM-DD (Monday)
  date: string; // YYYY-MM-DD
  projectCode: string;
  projectName: string;
  task: string;
  hours: number;
  billable: boolean;
  notes: string;
}

export interface TimesheetWeekMeta {
  weekStart: string;
  status: TimesheetStatus;
  submittedAt?: string;
  approvedAt?: string;
  approverName?: string;
  reviewerNote?: string;
}

export type LeaveType = 'Annual Leave' | 'Sick Leave' | 'Personal Day' | 'Work From Abroad';
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';

export interface LeaveRequest {
  id: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  submittedAt: string;
  approverName: string;
}

export interface LeaveBalances {
  'Annual Leave': { total: number; used: number };
  'Sick Leave': { total: number; used: number };
  'Personal Day': { total: number; used: number };
  'Work From Abroad': { total: number; used: number };
}

export interface Announcement {
  id: string;
  title: string;
  summary: string;
  body: string;
  category: 'Company' | 'HR' | 'Engineering' | 'IT & Security' | 'Culture';
  author: string;
  authorRole: string;
  date: string;
  pinned?: boolean;
  acknowledged?: boolean;
}

export interface CompanyHoliday {
  id: string;
  name: string;
  date: string;
  type: 'Public Holiday' | 'Company Event' | 'Wellness Day';
}

export interface Colleague {
  id: string;
  employeeCode: string;
  name: string;
  role: string;
  department: string;
  team: string;
  email: string;
  phone: string;
  location: string;
  workMode: 'Hybrid' | 'Remote' | 'On-site';
  timezone: string;
  status: 'Active' | 'In a Meeting' | 'Out of Office' | 'Focus Time';
  avatarColor: string;
  manager: string;
  skills: string[];
  startDate: string;
}

export interface Payslip {
  id: string;
  period: string;
  payDate: string;
  grossPay: number;
  netPay: number;
  currency: string;
  earnings: { label: string; amount: number }[];
  deductions: { label: string; amount: number }[];
  status: 'Paid' | 'Processing';
}

export interface TicketMessage {
  id: string;
  sender: string;
  role: 'Employee' | 'Support';
  text: string;
  timestamp: string;
}

export interface HelpdeskTicket {
  id: string;
  ticketNumber: string;
  category: 'IT Support' | 'HR & Payroll' | 'Facilities' | 'Access & Security';
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  subject: string;
  description: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
  updatedAt: string;
  assignedTo: string;
  messages: TicketMessage[];
}

export interface PolicyDocument {
  id: string;
  title: string;
  category: 'HR & Leave' | 'Security & IT' | 'Workplace' | 'Finance & Travel';
  version: string;
  lastUpdated: string;
  summary: string;
  sections: { heading: string; content: string }[];
  acknowledged: boolean;
  bookmarked: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  targetPage: NavPage;
}

export interface AttendanceSession {
  checkedIn: boolean;
  checkInTime: string | null;
  checkOutTime: string | null;
  totalMinutesToday: number;
  checkInTimestamp?: number | null;
  workLocation?: 'Office' | 'Remote';
}

export interface CelebrationItem {
  id: string;
  colleagueName: string;
  role: string;
  avatarColor: string;
  dateLabel: string;
  kind: 'Birthday' | 'Work Anniversary';
  detail: string;
  wishesCount?: number;
}

export type KudosCategory = 'Teamwork' | 'Craft' | 'Ownership' | 'Mentorship';

export interface KudosItem {
  id: string;
  fromName: string;
  fromRole: string;
  toColleagueId: string;
  toName: string;
  toAvatarColor: string;
  category: KudosCategory;
  message: string;
  timestamp: string;
  cheers: number;
  cheeredByMe?: boolean;
}

export interface ProjectOption {
  code: string;
  name: string;
  client: string;
  defaultBillable: boolean;
}

export type StatusTone = 'positive' | 'warning' | 'danger' | 'info' | 'neutral';

export interface NavGroupItem {
  id: NavPage;
  label: string;
  badge?: string | number;
  badgeTone?: StatusTone;
}

export interface NavGroup {
  label: string;
  items: NavGroupItem[];
}
