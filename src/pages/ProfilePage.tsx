import React, { useEffect, useState } from 'react';
import {
  Award,
  Briefcase,
  Building2,
  Camera,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  History,
  Mail,
  MapPin,
  Phone,
  Plus,
  Save,
  Shield,
  Trash2,
  User,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { Avatar } from '../components/Avatar';
import { Certification, EmergencyContact, EmployeeSkill } from '../types';
import { formatShortDate, formatTenure } from '../utils/dates';
import { StatusBadge } from '../components/StatusBadge';
import { ProgressRing } from '../components/ProgressRing';

type ProfileTab = 'overview' | 'personal' | 'emergency' | 'skills' | 'banking' | 'preferences';

const AVATAR_TONES = [
  { id: 'tone-emerald', label: 'Teal', swatch: 'bg-brand-600' },
  { id: 'tone-cobalt', label: 'Sky', swatch: 'bg-sky-600' },
  { id: 'tone-ink', label: 'Navy', swatch: 'bg-slate-800' },
  { id: 'tone-amber', label: 'Amber', swatch: 'bg-amber-500' },
  { id: 'tone-rose', label: 'Rose', swatch: 'bg-rose-500' },
  { id: 'tone-stone', label: 'Slate', swatch: 'bg-slate-500' },
];

const INPUT_CLASS =
  'mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white';
const LABEL_CLASS = 'block text-xs font-semibold text-slate-600 dark:text-slate-300';

export const ProfilePage: React.FC = () => {
  const { profile, updateProfile, pushToast } = usePortal();
  const [tab, setTab] = useState<ProfileTab>('overview');

  // Personal & Contact editable state
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [preferredName, setPreferredName] = useState(profile.preferredName);
  const [phone, setPhone] = useState(profile.phone);
  const [personalEmail, setPersonalEmail] = useState(profile.personalEmail);
  const [dateOfBirth, setDateOfBirth] = useState(profile.dateOfBirth);
  const [pronouns, setPronouns] = useState(profile.pronouns);
  const [bio, setBio] = useState(profile.bio);
  const [workMode, setWorkMode] = useState(profile.workMode);
  const [location, setLocation] = useState(profile.location);
  const [timezone, setTimezone] = useState(profile.timezone);
  const [street, setStreet] = useState(profile.address.street);
  const [city, setCity] = useState(profile.address.city);
  const [stateName, setStateName] = useState(profile.address.state);
  const [postalCode, setPostalCode] = useState(profile.address.postalCode);
  const [country, setCountry] = useState(profile.address.country);
  const [linkedin, setLinkedin] = useState(profile.socials.linkedin);
  const [github, setGithub] = useState(profile.socials.github);
  const [slack, setSlack] = useState(profile.socials.slack);

  // Emergency contacts
  const [ecName, setEcName] = useState('');
  const [ecRel, setEcRel] = useState('');
  const [ecPhone, setEcPhone] = useState('');
  const [ecEmail, setEcEmail] = useState('');

  // Skills & Certs
  const [skillName, setSkillName] = useState('');
  const [skillLevel, setSkillLevel] = useState<EmployeeSkill['level']>('Advanced');
  const [certName, setCertName] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certDate, setCertDate] = useState('');
  const [certId, setCertId] = useState('');

  // Banking
  const [bankName, setBankName] = useState(profile.banking.bankName);
  const [accountHolder, setAccountHolder] = useState(profile.banking.accountHolder);
  const [accountNumber, setAccountNumber] = useState(profile.banking.accountNumber);
  const [routingCode, setRoutingCode] = useState(profile.banking.routingCode);
  const [taxStatus, setTaxStatus] = useState(profile.banking.taxStatus);
  const [paymentMethod, setPaymentMethod] = useState(profile.banking.paymentMethod);
  const [showAcct, setShowAcct] = useState(false);

  // Preferences
  const [prefs, setPrefs] = useState(profile.preferences);

  useEffect(() => {
    setFirstName(profile.firstName);
    setLastName(profile.lastName);
    setPreferredName(profile.preferredName);
    setPhone(profile.phone);
    setPersonalEmail(profile.personalEmail);
    setDateOfBirth(profile.dateOfBirth);
    setPronouns(profile.pronouns);
    setBio(profile.bio);
    setWorkMode(profile.workMode);
    setLocation(profile.location);
    setTimezone(profile.timezone);
    setStreet(profile.address.street);
    setCity(profile.address.city);
    setStateName(profile.address.state);
    setPostalCode(profile.address.postalCode);
    setCountry(profile.address.country);
    setLinkedin(profile.socials.linkedin);
    setGithub(profile.socials.github);
    setSlack(profile.socials.slack);
    setBankName(profile.banking.bankName);
    setAccountHolder(profile.banking.accountHolder);
    setAccountNumber(profile.banking.accountNumber);
    setRoutingCode(profile.banking.routingCode);
    setTaxStatus(profile.banking.taxStatus);
    setPaymentMethod(profile.banking.paymentMethod);
    setPrefs(profile.preferences);
  }, [profile]);

  const fullName = `${profile.firstName} ${profile.lastName}`.trim();

  // Compute profile completeness
  const completeness = (() => {
    let score = 0;
    if (profile.firstName && profile.lastName) score += 15;
    if (profile.phone && profile.personalEmail) score += 15;
    if (profile.bio.trim().length > 10) score += 15;
    if (profile.address.street && profile.address.city) score += 15;
    if (profile.emergencyContacts.length > 0) score += 15;
    if (profile.skills.length >= 3) score += 15;
    if (profile.banking.accountNumber) score += 10;
    return Math.min(100, score);
  })();

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      pushToast('Please choose an image smaller than 2 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateProfile({ avatarUrl: reader.result }, 'Profile Photo', 'Uploaded new profile avatar');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSavePersonal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      pushToast('First and last name are required.', 'error');
      return;
    }
    updateProfile(
      {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        preferredName: preferredName.trim() || firstName.trim(),
        phone: phone.trim(),
        personalEmail: personalEmail.trim(),
        dateOfBirth,
        pronouns: pronouns.trim(),
        bio: bio.trim(),
        workMode,
        location: location.trim(),
        timezone: timezone.trim(),
        address: {
          street: street.trim(),
          city: city.trim(),
          state: stateName.trim(),
          postalCode: postalCode.trim(),
          country: country.trim(),
        },
        socials: {
          linkedin: linkedin.trim(),
          github: github.trim(),
          slack: slack.trim(),
        },
      },
      'Personal & Contact Details',
      'Updated contact info, address, and bio'
    );
  };

  const handleAddEmergencyContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ecName.trim() || !ecPhone.trim()) return;
    const next: EmergencyContact[] = [
      ...profile.emergencyContacts,
      {
        id: `ec-${Date.now()}`,
        name: ecName.trim(),
        relationship: ecRel.trim() || 'Family',
        phone: ecPhone.trim(),
        email: ecEmail.trim(),
      },
    ];
    updateProfile({ emergencyContacts: next }, 'Emergency Contacts', `Added ${ecName.trim()}`);
    setEcName('');
    setEcRel('');
    setEcPhone('');
    setEcEmail('');
  };

  const handleRemoveEmergencyContact = (id: string, name: string) => {
    const next = profile.emergencyContacts.filter((c) => c.id !== id);
    updateProfile({ emergencyContacts: next }, 'Emergency Contacts', `Removed ${name}`);
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillName.trim()) return;
    const next: EmployeeSkill[] = [
      ...profile.skills,
      { id: `sk-${Date.now()}`, name: skillName.trim(), level: skillLevel },
    ];
    updateProfile({ skills: next }, 'Skills & Certifications', `Added skill ${skillName.trim()}`);
    setSkillName('');
  };

  const handleRemoveSkill = (id: string, name: string) => {
    updateProfile(
      { skills: profile.skills.filter((s) => s.id !== id) },
      'Skills & Certifications',
      `Removed skill ${name}`
    );
  };

  const handleAddCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certName.trim() || !certIssuer.trim()) return;
    const next: Certification[] = [
      ...profile.certifications,
      {
        id: `cert-${Date.now()}`,
        name: certName.trim(),
        issuer: certIssuer.trim(),
        date: certDate || new Date().toISOString().slice(0, 10),
        credentialId: certId.trim() || undefined,
      },
    ];
    updateProfile(
      { certifications: next },
      'Skills & Certifications',
      `Added certification ${certName.trim()}`
    );
    setCertName('');
    setCertIssuer('');
    setCertDate('');
    setCertId('');
  };

  const handleSaveBanking = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(
      {
        banking: {
          bankName: bankName.trim(),
          accountHolder: accountHolder.trim(),
          accountNumber: accountNumber.trim(),
          routingCode: routingCode.trim(),
          taxStatus: taxStatus.trim(),
          paymentMethod,
        },
      },
      'Payroll & Banking',
      `Updated ${paymentMethod} details (${bankName.trim()})`
    );
  };

  const handleSavePreferences = () => {
    updateProfile(
      { preferences: prefs },
      'Preferences & Security',
      'Updated notification and privacy preferences'
    );
  };

  const maskedAccount =
    accountNumber.length > 4
      ? `${'•'.repeat(accountNumber.length - 4)}${accountNumber.slice(-4)}`
      : accountNumber;

  const tabs: { id: ProfileTab; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: string | number }> }[] =
    [
      { id: 'overview', label: 'Overview', icon: User },
      { id: 'personal', label: 'Personal & contact', icon: Briefcase },
      { id: 'emergency', label: 'Emergency contacts', icon: Phone },
      { id: 'skills', label: 'Skills & certs', icon: Award },
      { id: 'banking', label: 'Banking & tax', icon: CreditCard },
      { id: 'preferences', label: 'Preferences', icon: Shield },
    ];

  return (
    <div className="space-y-6">
      {/* Structured Employee Identity Header */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
        <div className="h-1.5 bg-brand-600 dark:bg-brand-500" />
        <div className="px-6 pt-6 pb-2">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative inline-block shrink-0">
                <Avatar
                  name={fullName}
                  avatarUrl={profile.avatarUrl}
                  gradient={profile.avatarColor}
                  size="xl"
                  className="ring-4 ring-slate-100 dark:ring-navy-900"
                />
                <label
                  className="absolute -bottom-1 -right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-navy-800 dark:text-slate-200"
                  title="Upload profile photo"
                >
                  <Camera className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {fullName}
                  </h1>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
                    {profile.employeeCode}
                  </span>
                  <StatusBadge label={profile.employmentType} tone="positive" />
                  <StatusBadge label={`Tenure: ${formatTenure(profile.startDate)}`} tone="info" />
                </div>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {profile.jobTitle} · {profile.team} ({profile.department})
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Avatar tone:</span>
                  {AVATAR_TONES.map((tone) => (
                    <button
                      key={tone.id}
                      onClick={() =>
                        updateProfile(
                          { avatarColor: tone.id, avatarUrl: undefined },
                          'Profile appearance',
                          `Updated avatar tone to ${tone.label}`
                        )
                      }
                      className={`h-4 w-4 rounded-full ${tone.swatch} ${
                        profile.avatarColor === tone.id && !profile.avatarUrl
                          ? 'ring-2 ring-brand-600 ring-offset-2 dark:ring-brand-400 dark:ring-offset-navy-850'
                          : ''
                      }`}
                      aria-label={`Select ${tone.label} avatar tone`}
                      title={tone.label}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-2.5 dark:border-white/[0.06] dark:bg-navy-900/60">
              <ProgressRing
                value={completeness}
                max={100}
                size={52}
                strokeWidth={5}
                indicatorClass="text-brand-600 dark:text-brand-400"
                centerLabel={`${completeness}%`}
              />
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Profile strength
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {completeness === 100 ? 'All details complete' : 'Add details to reach 100%'}
                </div>
              </div>
            </div>
          </div>

          {/* Underlined Tabs */}
          <div className="mt-6 flex flex-wrap gap-1 border-t border-slate-100 pt-1 dark:border-white/[0.08]">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-2 border-b-2 px-3 py-2.5 text-xs transition-colors sm:text-sm ${
                    active
                      ? 'border-brand-600 font-semibold text-brand-700 dark:border-brand-400 dark:text-brand-300'
                      : 'border-transparent font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      active ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400'
                    }`}
                    strokeWidth={1.75}
                  />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* TAB: OVERVIEW */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">About</h2>
                <button
                  onClick={() => setTab('personal')}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
                >
                  Edit details
                </button>
              </div>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {profile.bio}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 dark:border-white/[0.06]">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 text-slate-400" strokeWidth={1.75} />
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Work email</div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">{profile.email}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 text-slate-400" strokeWidth={1.75} />
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Phone</div>
                    <div className="text-xs font-semibold tabular-nums text-slate-900 dark:text-white">{profile.phone}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 text-slate-400" strokeWidth={1.75} />
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Location & work mode</div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {profile.location} · {profile.workMode}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Building2 className="mt-0.5 h-4 w-4 text-slate-400" strokeWidth={1.75} />
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Reporting manager</div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">{profile.managerName}</div>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Skills & certifications
                </h2>
                <button
                  onClick={() => setTab('skills')}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
                >
                  Manage
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {profile.skills.map((s) => (
                  <span
                    key={s.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 text-xs text-slate-800 dark:border-white/10 dark:bg-navy-900 dark:text-slate-200"
                  >
                    <span className="font-semibold">{s.name}</span>
                    <span className="text-slate-400">· {s.level}</span>
                  </span>
                ))}
              </div>
              <div className="mt-5 divide-y divide-slate-100 border-t border-slate-100 pt-2 dark:divide-white/[0.06] dark:border-white/[0.06]">
                {profile.certifications.map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">{c.name}</div>
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {c.issuer} · Issued <span className="tabular-nums">{formatShortDate(c.date)}</span>
                        {c.credentialId ? <span className="font-mono"> · {c.credentialId}</span> : null}
                      </div>
                    </div>
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" strokeWidth={2} />
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Employment Summary & Audit Log */}
          <div className="space-y-5 lg:col-span-4">
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Employment details</h2>
              <div className="mt-3 divide-y divide-slate-100 text-sm dark:divide-white/[0.06]">
                <div className="flex justify-between py-2.5">
                  <span className="text-slate-500 dark:text-slate-400">Employee ID</span>
                  <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white">{profile.employeeCode}</span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-slate-500 dark:text-slate-400">Start date</span>
                  <span className="text-xs font-semibold tabular-nums text-slate-900 dark:text-white">{formatShortDate(profile.startDate)}</span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-slate-500 dark:text-slate-400">Timezone</span>
                  <span className="text-right text-xs font-semibold text-slate-900 dark:text-white">{profile.timezone}</span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-slate-500 dark:text-slate-400">Pronouns</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{profile.pronouns}</span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-slate-500 dark:text-slate-400">Slack</span>
                  <span className="font-mono text-xs font-semibold text-brand-600 dark:text-brand-400">{profile.socials.slack}</span>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-slate-400" strokeWidth={1.75} />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent updates</h2>
              </div>
              <div className="mt-4 space-y-3">
                {profile.auditLog.slice(0, 5).map((log) => (
                  <div key={log.id} className="space-y-0.5 border-l-2 border-brand-500/40 pl-3 text-xs">
                    <div className="font-semibold text-slate-900 dark:text-white">{log.section}</div>
                    <div className="text-slate-600 dark:text-slate-300">{log.summary}</div>
                    <div className="text-[11px] text-slate-400">{log.timestamp}</div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB: PERSONAL & CONTACT */}
      {tab === 'personal' && (
        <form
          onSubmit={handleSavePersonal}
          className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-bento dark:border-white/[0.08] dark:bg-navy-850"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-white/[0.08]">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Personal & contact details
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Changes sync with the company directory and HR records
              </p>
            </div>
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
            >
              <Save className="h-4 w-4" strokeWidth={2} />
              Save changes
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className={LABEL_CLASS}>First name</label>
              <input required value={firstName} onChange={(e) => setFirstName(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Last name</label>
              <input required value={lastName} onChange={(e) => setLastName(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Preferred name</label>
              <input value={preferredName} onChange={(e) => setPreferredName(e.target.value)} className={INPUT_CLASS} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className={LABEL_CLASS}>Phone number</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Personal email</label>
              <input type="email" value={personalEmail} onChange={(e) => setPersonalEmail(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Date of birth</label>
              <input type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className={LABEL_CLASS}>Work mode</label>
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value as 'Hybrid' | 'Remote' | 'On-site')}
                className={INPUT_CLASS}
              >
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
                <option value="On-site">On-site</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Office or location</label>
              <input value={location} onChange={(e) => setLocation(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Timezone</label>
              <input value={timezone} onChange={(e) => setTimezone(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Pronouns</label>
              <input value={pronouns} onChange={(e) => setPronouns(e.target.value)} className={INPUT_CLASS} />
            </div>
          </div>

          <div>
            <label className={LABEL_CLASS}>Short bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
            />
          </div>

          <div className="border-t border-slate-100 pt-4 dark:border-white/[0.06]">
            <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">Home address</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={LABEL_CLASS}>Street address</label>
                <input value={street} onChange={(e) => setStreet(e.target.value)} className={INPUT_CLASS} />
              </div>
              <div>
                <label className={LABEL_CLASS}>City</label>
                <input value={city} onChange={(e) => setCity(e.target.value)} className={INPUT_CLASS} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={LABEL_CLASS}>State</label>
                  <input value={stateName} onChange={(e) => setStateName(e.target.value)} className={INPUT_CLASS} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Postal code</label>
                  <input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Country</label>
                  <input value={country} onChange={(e) => setCountry(e.target.value)} className={INPUT_CLASS} />
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 dark:border-white/[0.06]">
            <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">Links & handles</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className={LABEL_CLASS}>Slack handle</label>
                <input value={slack} onChange={(e) => setSlack(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
              </div>
              <div>
                <label className={LABEL_CLASS}>LinkedIn</label>
                <input value={linkedin} onChange={(e) => setLinkedin(e.target.value)} className={INPUT_CLASS} />
              </div>
              <div>
                <label className={LABEL_CLASS}>GitHub</label>
                <input value={github} onChange={(e) => setGithub(e.target.value)} className={INPUT_CLASS} />
              </div>
            </div>
          </div>
        </form>
      )}

      {/* TAB: EMERGENCY CONTACTS */}
      {tab === 'emergency' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Saved emergency contacts
            </h2>
            {profile.emergencyContacts.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">No emergency contacts added</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {profile.emergencyContacts.map((ec) => (
                  <div key={ec.id} className="flex items-start justify-between py-3.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          {ec.name}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                          {ec.relationship}
                        </span>
                      </div>
                      <div className="mt-1 text-xs font-medium tabular-nums text-slate-600 dark:text-slate-300">
                        {ec.phone}
                      </div>
                      {ec.email && (
                        <div className="text-xs text-slate-500 dark:text-slate-400">{ec.email}</div>
                      )}
                    </div>
                    <button
                      onClick={() => handleRemoveEmergencyContact(ec.id, ec.name)}
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                      title="Remove contact"
                      aria-label={`Remove ${ec.name}`}
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <form
            onSubmit={handleAddEmergencyContact}
            className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-bento dark:border-white/[0.08] dark:bg-navy-850"
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Add emergency contact
            </h2>
            <div>
              <label className={LABEL_CLASS}>Full name</label>
              <input required value={ecName} onChange={(e) => setEcName(e.target.value)} placeholder="Jordan Lee" className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Relationship</label>
              <input value={ecRel} onChange={(e) => setEcRel(e.target.value)} placeholder="Spouse, Parent, Sibling" className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Phone number</label>
              <input required value={ecPhone} onChange={(e) => setEcPhone(e.target.value)} placeholder="+1 (555) 234-5678" className={`${INPUT_CLASS} font-mono`} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Email</label>
              <input type="email" value={ecEmail} onChange={(e) => setEcEmail(e.target.value)} placeholder="contact@example.com" className={INPUT_CLASS} />
            </div>
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              Add contact
            </button>
          </form>
        </div>
      )}

      {/* TAB: SKILLS & CERTIFICATIONS */}
      {tab === 'skills' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <section className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((s) => (
                <span
                  key={s.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 text-xs text-slate-800 dark:border-white/10 dark:bg-navy-900 dark:text-slate-200"
                >
                  <span className="font-semibold">{s.name}</span>
                  <span className="text-slate-400">· {s.level}</span>
                  <button
                    onClick={() => handleRemoveSkill(s.id, s.name)}
                    className="ml-1 text-slate-400 transition-colors hover:text-rose-600 dark:hover:text-rose-400"
                    aria-label={`Remove ${s.name}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <form onSubmit={handleAddSkill} className="flex flex-wrap gap-2 pt-2">
              <input
                required
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                placeholder="Add a skill (e.g. GraphQL)"
                className="h-10 min-w-[160px] flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
              />
              <select
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value as EmployeeSkill['level'])}
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
              <button
                type="submit"
                className="h-10 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
              >
                Add
              </button>
            </form>
          </section>

          <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Certifications</h2>
            <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
              {profile.certifications.map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">{c.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {c.issuer} · <span className="tabular-nums">{formatShortDate(c.date)}</span>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      updateProfile(
                        { certifications: profile.certifications.filter((x) => x.id !== c.id) },
                        'Skills & certifications',
                        `Removed certification ${c.name}`
                      )
                    }
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                    aria-label={`Remove ${c.name}`}
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddCert} className="space-y-3 border-t border-slate-100 pt-4 dark:border-white/[0.06]">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300">Add certification</div>
              <input required value={certName} onChange={(e) => setCertName(e.target.value)} placeholder="Certification name" className={INPUT_CLASS} />
              <div className="grid grid-cols-2 gap-3">
                <input required value={certIssuer} onChange={(e) => setCertIssuer(e.target.value)} placeholder="Issuing organization" className={INPUT_CLASS} />
                <input type="date" value={certDate} onChange={(e) => setCertDate(e.target.value)} className={`${INPUT_CLASS} tabular-nums`} />
              </div>
              <input value={certId} onChange={(e) => setCertId(e.target.value)} placeholder="Credential ID (optional)" className={`${INPUT_CLASS} font-mono`} />
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
              >
                <Plus className="h-4 w-4" strokeWidth={2} />
                Add certification
              </button>
            </form>
          </section>
        </div>
      )}

      {/* TAB: BANKING & TAX */}
      {tab === 'banking' && (
        <form
          onSubmit={handleSaveBanking}
          className="max-w-2xl space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-bento dark:border-white/[0.08] dark:bg-navy-850"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Payroll & direct deposit
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Encrypted routing details used for monthly salary disbursements
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAcct((v) => !v)}
              className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10"
            >
              {showAcct ? <EyeOff className="h-3.5 w-3.5" strokeWidth={1.75} /> : <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />}
              {showAcct ? 'Mask account' : 'Reveal account'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLASS}>Bank name</label>
              <input value={bankName} onChange={(e) => setBankName(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Account holder</label>
              <input value={accountHolder} onChange={(e) => setAccountHolder(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Account number</label>
              <input
                value={showAcct ? accountNumber : maskedAccount}
                onChange={(e) => {
                  if (showAcct) setAccountNumber(e.target.value);
                }}
                readOnly={!showAcct}
                className={`${INPUT_CLASS} font-mono read-only:bg-slate-50 dark:read-only:bg-navy-900/60`}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Routing / IFSC code</label>
              <input value={routingCode} onChange={(e) => setRoutingCode(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Payment method</label>
              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as 'Direct Deposit' | 'Wire Transfer')
                }
                className={INPUT_CLASS}
              >
                <option value="Direct Deposit">Direct Deposit (ACH)</option>
                <option value="Wire Transfer">Wire Transfer</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Tax withholding profile</label>
              <input value={taxStatus} onChange={(e) => setTaxStatus(e.target.value)} className={INPUT_CLASS} />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
          >
            <Save className="h-4 w-4" strokeWidth={2} />
            Save banking details
          </button>
        </form>
      )}

      {/* TAB: PREFERENCES */}
      {tab === 'preferences' && (
        <section className="max-w-2xl space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Notification & privacy preferences
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {[
              {
                key: 'emailNotifications' as const,
                title: 'Email notifications',
                desc: 'Receive email alerts for leave approvals, payslips, and IT tickets.',
              },
              {
                key: 'timesheetReminders' as const,
                title: 'Friday timesheet reminders',
                desc: 'Remind me on Friday at 2:00 PM if my weekly timesheet is still in Draft.',
              },
              {
                key: 'announcementDigest' as const,
                title: 'Weekly company digest',
                desc: 'Summary of pinned notices and upcoming holidays every Monday.',
              },
              {
                key: 'showPhoneInDirectory' as const,
                title: 'Show phone number in directory',
                desc: 'Allow colleagues in the directory to view my work phone number.',
              },
              {
                key: 'twoFactorEnabled' as const,
                title: 'Hardware MFA (FIDO2 / YubiKey)',
                desc: 'Require phishing-resistant multi-factor authentication on sign-in.',
              },
            ].map((item) => {
              const checked = prefs[item.key];
              return (
                <div key={item.key} className="flex items-center justify-between gap-4 py-3.5">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    aria-label={item.title}
                    onClick={() => setPrefs((p) => ({ ...p, [item.key]: !p[item.key] }))}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                      checked ? 'bg-brand-600' : 'bg-slate-200 dark:bg-navy-900'
                    }`}
                  >
                    <span
                      className={`mt-0.5 inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                        checked ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
          <button
            onClick={handleSavePreferences}
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
          >
            <Save className="h-4 w-4" strokeWidth={2} />
            Save preferences
          </button>
        </section>
      )}
    </div>
  );
};
