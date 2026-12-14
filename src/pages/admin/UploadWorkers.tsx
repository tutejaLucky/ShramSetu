import { useCallback, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/page';
import { Card, CardBody } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge, type Tone } from '@/components/ui/badge';
import { Segmented } from '@/components/ui/tabs';
import { Confirm } from '@/components/ui/confirm';
import { Spinner } from '@/components/ui/spinner';
import { DataTable, type Column } from '@/components/data-table';
import { EmptyState } from '@/components/states';
import { Icon } from '@/components/icons';
import { useToast } from '@/components/ui/toast';
import { errorText, post } from '@/lib/api';
import { num } from '@/lib/format';
import { cn } from '@/lib/utils';

// The columns the backend takes, and the header words that point to each (so small changes to headers still work).
const FIELDS = [
  ['fullName', /name/], ['phone', /mobile|phone|contact/], ['city', /city|town/], ['skills', /skill/], ['gender', /gender|sex/],
  ['dateOfBirth', /birth|dob/], ['email', /e-?mail/], ['pincode', /pin|postal|zip/], ['languages', /language/], ['about', /about|note/],
] as const;
type Field = (typeof FIELDS)[number][0];
type Row = { row: number } & Partial<Record<Field, string>>;
type Status = 'ok' | 'error' | 'exists' | 'created';
interface Result { row: number; name: string; phone: string; status: Status; message: string }
interface Response { dryRun: boolean; summary: { total: number; ready: number; created: number; exists: number; errors: number }; rows: Result[] }

const MAX = 1000;
const workers = (n: number) => `${num(n)} worker${n === 1 ? '' : 's'}`;
const STATUS: Record<Status, { label: string; tone: Tone }> = {
  ok: { label: 'Ready', tone: 'positive' }, created: { label: 'Added', tone: 'primary' }, exists: { label: 'Already registered', tone: 'warning' }, error: { label: 'Fix this', tone: 'negative' },
};

const pad = (n: number) => String(n).padStart(2, '0');
/** Excel cells come back as strings, numbers or dates; the backend wants text (dates as DD/MM/YYYY). */
function text(v: unknown, field: Field): string {
  if (v == null) return '';
  if (v instanceof Date) return field === 'dateOfBirth' ? `${pad(v.getUTCDate())}/${pad(v.getUTCMonth() + 1)}/${v.getUTCFullYear()}` : v.toISOString().slice(0, 10);
  if (typeof v === 'number') return field === 'phone' || field === 'pincode' ? String(Math.round(v)) : String(v);
  return String(v).trim();
}

async function readRows(file: File): Promise<{ rows: Row[]; missing: string[] }> {
  const { default: readXlsxFile } = await import('read-excel-file'); // loaded only on this page
  let sheet: unknown[][];
  try { sheet = await readXlsxFile(file); } catch {
    throw new Error('Could not read this file. Open it in Excel, save it as .xlsx, and try again.');
  }
  // The headings may sit below a title band (the template has the logo on top), so look for them in the first rows.
  const lower = (r: unknown[]) => r.map((h) => String(h ?? '').toLowerCase());
  let at = sheet.slice(0, 15).findIndex((r) => { const h = lower(r as unknown[]); return h.some((x) => /name/.test(x)) && h.some((x) => /mobile|phone|contact/.test(x)); });
  if (at < 0) at = 0;
  const header = lower((sheet[at] ?? []) as unknown[]);
  const index = Object.fromEntries(FIELDS.map(([f, re]) => [f, header.findIndex((h) => re.test(h))])) as Record<Field, number>;
  const missing = (['fullName', 'phone', 'city'] as Field[]).filter((f) => index[f] < 0);
  const rows: Row[] = [];
  sheet.slice(at + 1).forEach((cells, i) => {
    const r: Row = { row: at + i + 2 }; // the row number people see in Excel
    for (const [f] of FIELDS) if (index[f] >= 0) r[f] = text((cells as unknown[])[index[f]], f);
    if (!FIELDS.some(([f]) => r[f])) return; // blank line
    if (r.fullName === 'Ramesh Kumar' && r.phone === '9876543210') return; // the template's example row
    rows.push(r);
  });
  return { rows, missing };
}

function downloadProblems(results: Result[], source: Row[]) {
  const bad = results.filter((r) => r.status === 'error' || r.status === 'exists');
  const byRow = new Map(source.map((s) => [s.row, s]));
  const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const head = ['Row', 'Problem', 'Full name', 'Mobile number', 'City', 'Skills', 'Gender', 'Date of birth', 'Email', 'Pincode', 'Languages', 'About'];
  const lines = bad.map((r) => { const s = byRow.get(r.row) ?? { row: r.row };
    return [String(r.row), r.message, s.fullName ?? '', s.phone ?? '', s.city ?? '', s.skills ?? '', s.gender ?? '', s.dateOfBirth ?? '', s.email ?? '', s.pincode ?? '', s.languages ?? '', s.about ?? ''].map(esc).join(','); });
  const blob = new Blob(['﻿' + [head.join(','), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'workers-to-fix.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export default function UploadWorkers() {
  const toast = useToast();
  const qc = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [source, setSource] = useState<Row[]>([]);
  const [res, setRes] = useState<Response | null>(null);
  const [busy, setBusy] = useState<'' | 'reading' | 'checking' | 'importing'>('');
  const [drag, setDrag] = useState(false);
  const [filter, setFilter] = useState<'all' | Status>('all');
  const [confirm, setConfirm] = useState(false);

  const reset = () => { setFile(null); setSource([]); setRes(null); setFilter('all'); if (input.current) input.current.value = ''; };

  const pick = useCallback(async (f: File | undefined) => {
    if (!f) return;
    if (!/\.xlsx$/i.test(f.name)) return toast.error('Choose an Excel file (.xlsx). Use the template.');
    if (f.size > 5 * 1024 * 1024) return toast.error('The file is too large (5 MB at most).');
    setFile(f); setRes(null); setFilter('all');
    try {
      setBusy('reading');
      const { rows, missing } = await readRows(f);
      if (missing.length) throw new Error(`These columns are missing: ${missing.map((m) => ({ fullName: 'Full name', phone: 'Mobile number', city: 'City' }[m as 'fullName'])).join(', ')}. Use the template.`);
      if (!rows.length) throw new Error('The file has no workers. Add them below the headings.');
      if (rows.length > MAX) throw new Error(`The file has ${num(rows.length)} rows. Upload at most ${MAX} at a time.`);
      setSource(rows);
      setBusy('checking');
      setRes(await post<Response>('/admin/workers/import', { dryRun: true, rows }));
    } catch (e) {
      toast.error(e instanceof Error && !('status' in e) ? e.message : errorText(e));
      reset();
    } finally { setBusy(''); }
  }, [toast]);

  const runImport = async () => {
    setBusy('importing');
    try {
      const out = await post<Response>('/admin/workers/import', { dryRun: false, rows: source });
      setRes(out); setFilter('all');
      toast.success(`${workers(out.summary.created)} added.`);
      qc.invalidateQueries({ queryKey: ['admin'] });
    } catch (e) { toast.error(errorText(e)); } finally { setBusy(''); }
  };

  const byRow = useMemo(() => new Map(source.map((s) => [s.row, s])), [source]);
  const rows = useMemo(() => res?.rows.filter((r) => filter === 'all' || r.status === filter), [res, filter]);
  const columns = useMemo<Column<Result>[]>(() => [
    { key: 'row', header: 'Row', sort: (r) => r.row, cell: (r) => <span className="tabular-nums text-muted-foreground">{r.row}</span>, className: 'w-16' },
    { key: 'name', header: 'Worker', cell: (r) => <div><p className="font-medium">{r.name || '—'}</p><p className="text-xs text-muted-foreground">{r.phone || '—'}</p></div> },
    { key: 'city', header: 'City', hideBelow: 'md', cell: (r) => byRow.get(r.row)?.city || '—' },
    { key: 'skills', header: 'Skills', hideBelow: 'lg', cell: (r) => <span className="line-clamp-1 max-w-[220px] text-muted-foreground">{byRow.get(r.row)?.skills || '—'}</span> },
    { key: 'status', header: 'Status', sort: (r) => r.status, cell: (r) => (
      <div className="max-w-xs"><Badge tone={STATUS[r.status].tone} dot>{STATUS[r.status].label}</Badge>{r.message && <p className="mt-1 text-xs text-muted-foreground">{r.message}</p>}</div>
    ) },
  ], [byRow]);

  const s = res?.summary;
  const done = res && !res.dryRun;
  return (
    <>
      <Link to="/workers" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"><Icon name="ChevronLeft" size={18} />Workers</Link>
      <PageHeader title="Upload workers from Excel" icon="CloudUpload" description="Add many workers at once. Each worker then logs in to the app with their mobile number and finds the profile filled." />

      {/* Steps */}
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        {[
          { n: 1, title: 'Download the template', text: 'Fill one worker per row below the headings. Name, mobile and city are required.', icon: 'Download' as const,
            action: <Button asChild variant="tonal" size="sm"><a href="/worker-upload-template.xlsx" download><Icon name="Download" size={16} />Template (.xlsx)</a></Button> },
          { n: 2, title: 'Choose the file', text: 'We check every row first. Nothing is saved yet.', icon: 'CloudUpload' as const },
          { n: 3, title: 'Add the workers', text: 'Only rows marked Ready are added. Fix the rest and upload them again.', icon: 'TaskAlt' as const },
        ].map((st) => {
          const active = (st.n === 1 && !file) || (st.n === 2 && Boolean(file) && !res) || (st.n === 3 && Boolean(res));
          return (
            <Card key={st.n} className={cn('p-5 transition', active && 'border-primary/50 ring-1 ring-primary/30')}>
              <div className="flex items-start gap-3">
                <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold', active ? 'bg-primary text-primary-foreground' : 'bg-primary-soft text-primary')}>{st.n}</span>
                <div className="min-w-0"><p className="font-semibold">{st.title}</p><p className="mt-0.5 text-sm text-muted-foreground">{st.text}</p>{st.action && <div className="mt-3">{st.action}</div>}</div>
              </div>
            </Card>
          );
        })}
      </div>

      {!res ? (
        <Card>
          <CardBody className="p-5">
            <button type="button" onClick={() => input.current?.click()} disabled={Boolean(busy)}
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files?.[0]); }}
              className={cn('flex w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-14 text-center transition',
                drag ? 'border-primary bg-primary-soft/50' : 'hover:border-primary/50 hover:bg-accent/40')}>
              {busy ? (
                <><Spinner size={36} className="text-primary" /><p className="font-semibold">{busy === 'reading' ? `Reading ${file?.name}…` : `Checking ${num(source.length)} rows…`}</p></>
              ) : (
                <>
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary"><Icon name="CloudUpload" size={32} /></span>
                  <p className="text-base font-semibold">Drop the Excel file here, or click to choose</p>
                  <p className="text-sm text-muted-foreground">.xlsx · up to {MAX} workers · 5 MB</p>
                </>
              )}
            </button>
            <input ref={input} type="file" hidden accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={(e) => pick(e.target.files?.[0])} />
          </CardBody>
        </Card>
      ) : (
        <>
          {/* Summary */}
          <Card className={cn('mb-5 overflow-hidden', done && 'border-primary/40')}>
            <div className="flex flex-wrap items-center gap-4 p-5">
              <div className="flex min-w-[260px] flex-1 items-center gap-3">
                <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl', done ? 'bg-primary text-primary-foreground' : 'bg-primary-soft text-primary')}>
                  <Icon name={done ? 'TaskAlt' : 'Description'} size={26} /></span>
                <div className="min-w-0">
                  <p className="break-all font-semibold">{done ? `${workers(s!.created)} added` : file?.name}</p>
                  <p className="text-sm text-muted-foreground">{done ? 'They can now log in with their mobile number.' : `${num(s!.total)} rows checked`}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {!done && <Badge tone="positive" className="px-3 py-1 text-sm">{num(s!.ready)} ready</Badge>}
                {done && <Badge tone="primary" className="px-3 py-1 text-sm">{num(s!.created)} added</Badge>}
                {s!.exists > 0 && <Badge tone="warning" className="px-3 py-1 text-sm">{num(s!.exists)} already registered</Badge>}
                {s!.errors > 0 && <Badge tone="negative" className="px-3 py-1 text-sm">{num(s!.errors)} to fix</Badge>}
              </div>
              <div className="flex flex-wrap gap-2 sm:ml-auto">
                {(s!.errors > 0 || s!.exists > 0) && <Button variant="outline" icon="Download" onClick={() => downloadProblems(res.rows, source)}>Rows to fix (.csv)</Button>}
                <Button variant="ghost" icon="RestartAlt" onClick={reset} disabled={busy === 'importing'}>{done ? 'Upload another file' : 'Choose another file'}</Button>
                {!done && <Button icon="PersonAdd" disabled={!s!.ready} loading={busy === 'importing'} onClick={() => setConfirm(true)}>Add {workers(s!.ready)}</Button>}
                {done && <Button asChild><Link to="/workers"><Icon name="Engineering" size={18} />See workers</Link></Button>}
              </div>
            </div>
          </Card>

          <Card>
            <div className="border-b p-4">
              <Segmented label="Show" value={filter} onChange={setFilter} items={[
                { value: 'all', label: 'All', count: s!.total },
                ...(done ? [{ value: 'created' as const, label: 'Added', count: s!.created }] : [{ value: 'ok' as const, label: 'Ready', count: s!.ready }]),
                { value: 'exists', label: 'Already registered', count: s!.exists }, { value: 'error', label: 'To fix', count: s!.errors },
              ]} />
            </div>
            <DataTable rows={rows} columns={columns} rowKey={(r) => String(r.row)} pageSize={50}
              empty={<EmptyState icon="TaskAlt" title="Nothing here" className="py-10" />} />
          </Card>
        </>
      )}

      <Confirm open={confirm} onOpenChange={setConfirm} icon="PersonAdd" title={`Add ${workers(s?.ready ?? 0)}?`}
        body={<>Their accounts are created now. Each person can log in to the app with their mobile number.{(s?.errors ?? 0) + (s?.exists ?? 0) > 0 && <> The other {num((s?.errors ?? 0) + (s?.exists ?? 0))} rows are skipped.</>}</>}
        confirmLabel="Add workers" onConfirm={runImport} />
    </>
  );
}
