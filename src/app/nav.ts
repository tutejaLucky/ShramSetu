import type { IconName } from '@/components/icons';
import type { Hue } from '@/lib/palette';
import type { Role } from '@/lib/types';

export interface NavItem {
  to: string; label: string; icon: IconName; badge?: 'pendingJobs' | 'pendingVerifications' | 'openComplaints';
  /** Other words people may type in the header search (English and Hindi). */
  keywords?: string;
}
/** `hue` colours the group's icons in the sidebar and in search. */
export interface NavGroup { title?: string; hue: Hue; items: NavItem[] }

export const NAV: Record<'admin' | 'company', NavGroup[]> = {
  admin: [
    { hue: 'teal', items: [{ to: '/', label: 'Dashboard', icon: 'Dashboard', keywords: 'home overview stats summary' }] },
    {
      title: 'Jobs', hue: 'orange',
      items: [
        { to: '/jobs/review', label: 'Jobs to review', icon: 'FactCheck', badge: 'pendingJobs', keywords: 'approve approval pending reject naukri kaam' },
        { to: '/jobs', label: 'All jobs', icon: 'Work', keywords: 'vacancy posts naukri kaam' },
        { to: '/categories', label: 'Job categories', icon: 'Category', keywords: 'category trade skill type' },
      ],
    },
    {
      title: 'People', hue: 'blue',
      items: [
        { to: '/workers', label: 'Workers', icon: 'Engineering', keywords: 'labour labor shramik mazdoor karigar staff' },
        { to: '/users', label: 'All users', icon: 'Groups', keywords: 'accounts people block members' },
        { to: '/verifications', label: 'ID verification', icon: 'VerifiedUser', badge: 'pendingVerifications', keywords: 'kyc aadhaar document verify' },
      ],
    },
    {
      title: 'Employers', hue: 'violet',
      items: [
        { to: '/companies', label: 'Client companies', icon: 'Business', keywords: 'employers clients company' },
        { to: '/company-master', label: 'Company master', icon: 'Domain', keywords: 'companies list master data' },
      ],
    },
    {
      title: 'Support', hue: 'rose',
      items: [
        { to: '/complaints', label: 'Complaints', icon: 'ReportProblem', badge: 'openComplaints', keywords: 'issues tickets support shikayat' },
        { to: '/broadcasts', label: 'Push messages', icon: 'Campaign', keywords: 'broadcast notification announce send message' },
        { to: '/crash-reports', label: 'Crash reports', icon: 'BugReport', keywords: 'errors bugs app crash' },
        { to: '/app-versions', label: 'App versions', icon: 'PhoneAndroid', keywords: 'update release android version' },
      ],
    },
  ],
  company: [
    { hue: 'teal', items: [{ to: '/', label: 'Dashboard', icon: 'Dashboard', keywords: 'home overview stats summary' }] },
    {
      title: 'Hiring', hue: 'orange',
      items: [
        { to: '/jobs', label: 'My jobs', icon: 'Work', keywords: 'vacancy posts naukri kaam' },
        { to: '/jobs/new', label: 'Post a job', icon: 'PostAdd', keywords: 'new job create add vacancy naukri' },
        { to: '/applicants', label: 'Applicants', icon: 'HowToReg', keywords: 'candidates applications hire interview shortlist' },
      ],
    },
    {
      title: 'Company', hue: 'violet',
      items: [
        { to: '/company', label: 'Company profile', icon: 'Business', keywords: 'company details logo gst' },
        { to: '/branches', label: 'Branches', icon: 'Store', keywords: 'office location site' },
        { to: '/team', label: 'Team', icon: 'Groups', keywords: 'members recruiters managers invite staff' },
      ],
    },
  ],
};

export const roleLabel = (r: Role) => (r === 'admin' ? 'Admin' : r === 'company' ? 'Employer' : 'Worker');
