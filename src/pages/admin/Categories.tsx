import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/page';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { Confirm } from '@/components/ui/confirm';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Menu } from '@/components/ui/menu';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/states';
import { CategoryArt } from '@/components/category-art';
import { useAction } from '@/app/queries';
import { del, get, post, put } from '@/lib/api';
import { titleCase } from '@/lib/format';
import { cn } from '@/lib/utils';

interface Category { id: string; nameEn: string; nameHi: string; icon: string; keywords: string[]; sortOrder: number; isActive: boolean }
type Form = Omit<Category, 'id'>;
const KEY = ['admin', 'categories'];
const blank: Form = { nameEn: '', nameHi: '', icon: 'other', keywords: [], sortOrder: 0, isActive: true };

export default function Categories() {
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: KEY, queryFn: () => get<{ items: Category[]; icons: string[] }>('/admin/categories') });
  const [editing, setEditing] = useState<Category | 'new' | null>(null);
  const [form, setForm] = useState<Form>(blank);
  const [kw, setKw] = useState('');
  const [removing, setRemoving] = useState<Category | null>(null);
  const save = useAction((f: Form) => (editing && editing !== 'new' ? put(`/admin/categories/${editing.id}`, f) : post('/admin/categories', f)), { success: 'Category saved.', invalidate: [KEY] });
  const remove = useAction((c: Category) => del(`/admin/categories/${c.id}`), { success: 'Category deleted. Its jobs are kept.', invalidate: [KEY] });
  const toggle = useAction((c: Category) => put(`/admin/categories/${c.id}`, { ...c, isActive: !c.isActive }), { invalidate: [KEY] });

  const open = (c: Category | 'new') => {
    setEditing(c); setKw('');
    setForm(c === 'new' ? { ...blank, sortOrder: (data?.items.length ?? 0) * 10 } : { nameEn: c.nameEn, nameHi: c.nameHi, icon: c.icon, keywords: c.keywords, sortOrder: c.sortOrder, isActive: c.isActive });
  };
  const addKw = () => {
    const k = kw.trim();
    if (k.length >= 2 && !form.keywords.includes(k) && form.keywords.length < 15) setForm({ ...form, keywords: [...form.keywords, k] });
    setKw('');
  };

  return (
    <>
      <PageHeader title="Job categories" icon="Category" description="Categories show on the app's home screen. Jobs match a category by choice or by keyword."
        actions={<Button icon="Add" onClick={() => open('new')}>New category</Button>} />
      {isError ? <Card><ErrorState error={error} onRetry={() => refetch()} /></Card>
        : isLoading ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
        : !data?.items.length ? <Card><EmptyState icon="Category" title="No categories yet" action={<Button icon="Add" onClick={() => open('new')}>New category</Button>} /></Card>
        : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {data.items.map((c) => (
              <Card key={c.id} className={cn('flex items-center gap-4 p-4 transition-opacity', !c.isActive && 'opacity-60')}>
                <CategoryArt icon={c.icon} size={48} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{c.nameEn} {c.nameHi && <span className="font-normal text-muted-foreground">· {c.nameHi}</span>}</p>
                  <p className="truncate text-xs text-muted-foreground">{c.keywords.length ? c.keywords.join(', ') : 'No keywords'}</p>
                  {!c.isActive && <Badge className="mt-1">Hidden</Badge>}
                </div>
                <Switch checked={c.isActive} onCheckedChange={() => toggle.mutate(c)} aria-label={`Show ${c.nameEn} in the app`} />
                <Menu items={[{ label: 'Edit', icon: 'Edit', onSelect: () => open(c) }, { label: 'Delete', icon: 'Delete', danger: true, onSelect: () => setRemoving(c) }]} />
              </Card>
            ))}
          </div>
        )}

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)} title={editing === 'new' ? 'New category' : 'Edit category'} width="max-w-xl"
        footer={<><Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
          <Button loading={save.isPending} disabled={form.nameEn.trim().length < 2} onClick={() => save.mutate(form, { onSuccess: () => setEditing(null) })}>Save</Button></>}>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name (English)"><Input value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} maxLength={40} /></Field>
            <Field label="Name (Hindi)" optional><Input value={form.nameHi} onChange={(e) => setForm({ ...form, nameHi: e.target.value })} maxLength={40} lang="hi" /></Field>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium">Icon</p>
            <div className="grid grid-cols-6 gap-2 sm:grid-cols-9" role="radiogroup" aria-label="Icon">
              {(data?.icons ?? []).map((i) => (
                <button key={i} type="button" role="radio" aria-checked={form.icon === i} title={titleCase(i)} onClick={() => setForm({ ...form, icon: i })}
                  className={cn('flex items-center justify-center rounded-xl p-1 ring-offset-2 transition', form.icon === i ? 'ring-2 ring-primary' : 'hover:bg-accent')}>
                  <CategoryArt icon={i} size={40} />
                </button>
              ))}
            </div>
          </div>
          <Field label="Keywords" hint="A job without a category joins this one when its title or skills contain a keyword.">
            <Input value={kw} onChange={(e) => setKw(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addKw(); } }}
              onBlur={addKw} placeholder="Type a keyword and press Enter" maxLength={40} />
          </Field>
          {form.keywords.length > 0 && (
            <div className="-mt-2 flex flex-wrap gap-1.5">
              {form.keywords.map((k) => (
                <button key={k} type="button" onClick={() => setForm({ ...form, keywords: form.keywords.filter((x) => x !== k) })}
                  className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-accent-foreground hover:bg-negative-soft hover:text-negative" aria-label={`Remove ${k}`}>
                  {k} ×
                </button>
              ))}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Order" hint="Smaller numbers show first."><Input type="number" min={0} max={999} value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Math.max(0, Math.min(999, Number(e.target.value) || 0)) })} /></Field>
            <label className="flex items-center gap-3 self-end pb-2 text-sm font-medium"><Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} />Show in the app</label>
          </div>
        </div>
      </Dialog>

      <Confirm open={Boolean(removing)} onOpenChange={(o) => !o && setRemoving(null)} tone="danger" icon="Delete" title={`Delete ${removing?.nameEn}?`}
        body="Jobs in this category are kept; they just lose the category. To hide it for a while, turn it off instead." confirmLabel="Delete"
        onConfirm={() => removing && remove.mutateAsync(removing)} />
    </>
  );
}
