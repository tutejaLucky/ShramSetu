import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Icon } from '@/components/icons';
import { PageHeader } from '@/components/page';
import { Card, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { Dialog } from '@/components/ui/dialog';
import { Select } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { SearchInput } from '@/components/search-input';
import { ChipPicker } from '@/components/chip-picker';
import { DataTable, type Column } from '@/components/data-table';
import { EmptyState, ErrorState } from '@/components/states';
import { WorkerProfileView } from '@/components/worker-profile';
import { get } from '@/lib/api';
import { num } from '@/lib/format';
import type { NameCount, WorkerRow } from '@/lib/types';

const AVAIL: Record<string, { label: string; tone: 'positive' | 'warning' | 'neutral' }> = {
  available: { label: 'Available', tone: 'positive' }, busy: { label: 'Busy', tone: 'warning' }, not_looking: { label: 'Not looking', tone: 'neutral' },
};

export default function Workers() {
  const [skills, setSkills] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [verified, setVerified] = useState('');
  const [source, setSource] = useState('');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<WorkerRow | null>(null);
  const [showAll, setShowAll] = useState(false);

  const summary = useQuery({ queryKey: ['admin', 'workers', 'summary'], queryFn: () => get<{ total: number; skills: NameCount[]; cities: NameCount[] }>('/admin/workers/summary') });
  const list = useQuery({
    queryKey: ['admin', 'workers', 'list', skills, cities, verified, source, q],
    queryFn: ({ signal }) => get<{ total: number; items: WorkerRow[] }>('/admin/workers', { skills, cities, verified, source, q }, signal),
    placeholderData: keepPreviousData,
  });

  const columns = useMemo<Column<WorkerRow>[]>(() => [
    {
      key: 'name', header: 'Worker', sort: (w) => w.name.toLowerCase(),
      cell: (w) => (
        <div className="flex items-center gap-3">
          <Avatar name={w.name} size={36} />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 font-semibold">{w.name || 'No name'}{w.isBlocked && <Badge tone="negative">Blocked</Badge>}{w.isUploaded && <Badge tone="outline">Uploaded</Badge>}</p>
            <p className="text-xs text-muted-foreground">{w.phone || '—'}</p>
          </div>
        </div>
      ),
    },
    { key: 'city', header: 'City', sort: (w) => w.city, cell: (w) => w.city || '—', hideBelow: 'sm' },
    {
      key: 'skills', header: 'Skills', hideBelow: 'md',
      cell: (w) => (
        <div className="flex max-w-xs flex-wrap gap-1">
          {w.skills.slice(0, 3).map((s) => <Badge key={s} tone="outline">{s}</Badge>)}
          {w.skills.length > 3 && <Badge tone="outline">+{w.skills.length - 3}</Badge>}
        </div>
      ),
    },
    { key: 'avail', header: 'Availability', cell: (w) => { const a = AVAIL[w.availability]; return a ? <Badge tone={a.tone} dot>{a.label}</Badge> : '—'; }, hideBelow: 'lg' },
    { key: 'ver', header: 'ID', cell: (w) => (w.isVerified ? <Badge tone="primary">Verified</Badge> : <span className="text-xs text-muted-foreground">Not verified</span>) },
  ], []);

  const filtered = skills.length || cities.length || verified || source || q;
  const skillOpts = summary.data?.skills.slice(0, showAll ? 60 : 14).map((s) => ({ name: s.name, count: s.workers })) ?? [];

  return (
    <>
      <PageHeader title="Workers" icon="Engineering"
        description={summary.data ? `${num(summary.data.total)} workers. Filter by skill and city to find the right people.` : 'Find workers by skill and city.'}
        actions={<Button asChild><Link to="/workers/upload"><Icon name="CloudUpload" size={18} />Upload from Excel</Link></Button>} />

      <Card className="mb-5">
        <CardBody className="space-y-4 pt-5">
          <div>
            <p className="mb-2 text-sm font-semibold">Skills</p>
            {summary.isLoading ? <div className="flex flex-wrap gap-2">{Array.from({ length: 10 }, (_, i) => <Skeleton key={i} className="h-8 w-24 rounded-full" />)}</div> : (
              <>
                <ChipPicker label="Skills" options={skillOpts} selected={skills} onChange={setSkills} />
                {(summary.data?.skills.length ?? 0) > 14 && (
                  <Button variant="link" size="sm" className="mt-2" onClick={() => setShowAll((s) => !s)}>{showAll ? 'Show fewer' : `Show all ${summary.data!.skills.length} skills`}</Button>
                )}
              </>
            )}
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">Cities</p>
            {summary.isLoading ? <Skeleton className="h-8 w-2/3 rounded-full" /> : (
              <ChipPicker label="Cities" options={summary.data?.cities.slice(0, 14).map((c) => ({ name: c.name, count: c.workers })) ?? []} selected={cities} onChange={setCities} />
            )}
          </div>
        </CardBody>
      </Card>

      <Card>
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center">
          <SearchInput value={q} onChange={setQ} placeholder="Search name, mobile or email" className="sm:w-80" />
          <Select value={verified} onChange={(e) => setVerified(e.target.value)} aria-label="ID verification" className="sm:w-48">
            <option value="">Any ID status</option><option value="true">ID verified</option><option value="false">Not verified</option>
          </Select>
          <Select value={source} onChange={(e) => setSource(e.target.value)} aria-label="How they joined" className="sm:w-48">
            <option value="">Joined any way</option><option value="app">Signed up in the app</option><option value="uploaded">Uploaded by admin</option>
          </Select>
          <div className="flex-1" />
          {list.data && <p className="text-sm text-muted-foreground">{num(list.data.total)} found{list.data.total > 200 ? ' (showing newest 200)' : ''}</p>}
          {filtered && <Button variant="ghost" size="sm" icon="RestartAlt" onClick={() => { setSkills([]); setCities([]); setVerified(''); setSource(''); setQ(''); }}>Clear filters</Button>}
        </div>
        {list.isError ? <ErrorState error={list.error} onRetry={() => list.refetch()} /> : (
          <DataTable rows={list.data?.items} columns={columns} rowKey={(w) => w.id} loading={list.isLoading} onRowClick={setOpen}
            empty={<EmptyState icon="Engineering" title="No workers match" text="Try fewer filters." />} />
        )}
      </Card>

      <Dialog open={Boolean(open)} onOpenChange={(o) => !o && setOpen(null)} variant="side" title={open?.name || 'Worker'} description="Worker profile">
        {open && <WorkerProfileView id={open.id} />}
      </Dialog>
    </>
  );
}
