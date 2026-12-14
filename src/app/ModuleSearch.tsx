import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import * as D from '@radix-ui/react-dialog';
import { Icon, type IconName } from '@/components/icons';
import { HUE, type Hue } from '@/lib/palette';
import { cn } from '@/lib/utils';
import { useVisibleNav } from './useVisibleNav';

interface Page { id: string; to: string; label: string; icon: IconName; trail: string; keywords: string; hue: Hue }

/** Pages that are not in the sidebar but can be opened from search. */
const EXTRA: Record<'admin' | 'company', Omit<Page, 'id'>[]> = {
  admin: [
    { to: '/workers/upload', label: 'Upload workers', icon: 'CloudUpload', trail: 'People › Workers', keywords: 'excel import bulk sheet add workers', hue: 'blue' },
    { to: '/profile', label: 'My profile', icon: 'ManageAccounts', trail: 'Account', keywords: 'account password photo name me settings', hue: 'teal' },
  ],
  company: [
    { to: '/profile', label: 'My profile', icon: 'ManageAccounts', trail: 'Account', keywords: 'account password photo name me settings', hue: 'teal' },
  ],
};

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();

/** Best matches first: label start, then a word in the label, then anywhere else. Every typed word must match. */
function rank(p: Page, q: string) {
  const label = norm(p.label);
  const rest = norm(`${p.trail} ${p.keywords} ${p.to}`);
  const words = q.split(' ');
  if (!words.every((w) => label.includes(w) || rest.includes(w) || p.id.startsWith(w))) return -1;
  if (p.id === q) return 0;
  if (label.startsWith(q)) return 1;
  if (label.includes(` ${q}`)) return 2;
  if (label.includes(q)) return 3;
  return 4;
}

function Highlight({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q) : -1;
  if (i < 0) return <>{text}</>;
  return <>{text.slice(0, i)}<mark className="rounded-sm bg-primary-soft text-accent-foreground">{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}

const isTyping = (t: EventTarget | null) => {
  const el = t as HTMLElement | null;
  return Boolean(el && (/^(input|textarea|select)$/i.test(el.tagName) || el.isContentEditable));
};

/** Header search: find any page of the panel by name, menu group, other words or its number. Opens with / or Ctrl+K. */
export function ModuleSearch() {
  const { role, groups } = useVisibleNav();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);

  // Numbered like the menu: group 2, item 1 is "21".
  const pages = useMemo<Page[]>(() => {
    const out: Page[] = [];
    groups.forEach((g, gi) => g.items.forEach((it, ii) => out.push({
      id: `${gi + 1}${ii + 1}`, to: it.to, label: it.label, icon: it.icon, trail: g.title ?? 'Home', keywords: it.keywords ?? '', hue: g.hue,
    })));
    EXTRA[role].forEach((p, i) => out.push({ ...p, id: `${groups.length + 1}${i + 1}` }));
    return out;
  }, [groups, role]);

  const q = norm(query);
  const results = useMemo(() => (q
    ? pages.map((p) => ({ p, r: rank(p, q) })).filter((x) => x.r >= 0).sort((a, b) => a.r - b.r).map((x) => x.p)
    : pages), [pages, q]);

  useEffect(() => { setActive(0); }, [q]);
  useEffect(() => { list.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' }); }, [active]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const slash = e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !isTyping(e.target);
      const k = e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey);
      if (slash || k) { e.preventDefault(); setOpen(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const change = (o: boolean) => { setOpen(o); if (!o) setQuery(''); };
  const go = (p: Page) => { change(false); if (p.to !== pathname) navigate(p.to); };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => (results.length ? (i + 1) % results.length : 0)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => (results.length ? (i - 1 + results.length) % results.length : 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (results[active]) go(results[active]); }
  };
  const optionId = (i: number) => `module-search-${i}`;

  return (
    <D.Root open={open} onOpenChange={change}>
      <D.Trigger asChild>
        <button type="button" aria-label="Search pages" aria-keyshortcuts="/ Control+K"
          className="flex h-10 items-center gap-2.5 rounded-full p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:w-full sm:max-w-md sm:border sm:border-input sm:bg-background/70 sm:px-4 sm:hover:border-primary/50 sm:hover:bg-card">
          <Icon name="Search" size={20} />
          <span className="hidden flex-1 text-left text-sm sm:block">Search pages…</span>
          <kbd className="hidden h-6 min-w-6 items-center justify-center rounded-md border bg-card px-1.5 font-sans text-xs font-semibold sm:inline-flex">/</kbd>
        </button>
      </D.Trigger>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 bg-brand-deep/35 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <D.Content aria-describedby={undefined}
          onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).querySelector('input')?.focus(); }}
          className="fixed left-1/2 top-[10vh] z-50 flex max-h-[75dvh] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl focus:outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:slide-in-from-top-2">
          <D.Title className="sr-only">Search pages</D.Title>
          <div className="flex items-center gap-3 border-b px-4">
            <Icon name="Search" size={22} className="text-muted-foreground" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={onKeyDown} placeholder="Search by page name, word or number"
              role="combobox" aria-expanded aria-controls="module-search-list" aria-autocomplete="list"
              aria-activedescendant={results[active] ? optionId(active) : undefined}
              className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground/70 focus-visible:ring-0 focus-visible:ring-offset-0" />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="rounded-full p-1.5 text-muted-foreground hover:bg-accent">
                <Icon name="Close" size={18} />
              </button>
            )}
          </div>

          {results.length ? (
            <ul ref={list} id="module-search-list" role="listbox" aria-label="Pages" className="scrollbar-thin flex-1 overflow-y-auto p-2">
              {results.map((p, i) => {
                const current = p.to === pathname;
                return (
                  <li key={p.to} id={optionId(i)} data-index={i} role="option" aria-selected={i === active}
                    onMouseMove={() => setActive(i)} onClick={() => go(p)}
                    className={cn('flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5', i === active && 'bg-primary-soft/70')}>
                    <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', i === active ? HUE[p.hue].tile : HUE[p.hue].soft)}>
                      <Icon name={p.icon} size={20} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 truncate font-semibold">
                        <Highlight text={p.label} q={q} />
                        {current && <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">You are here</span>}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">{p.trail} · <span className="text-primary">{p.to}</span></span>
                    </span>
                    <span className="shrink-0 text-xs font-semibold tabular-nums text-primary">ID {p.id}</span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
              <Icon name="Search" size={32} className="text-muted-foreground/60" />
              <p className="font-medium">No page found for “{query.trim()}”</p>
              <p className="text-sm text-muted-foreground">Try another word, like “jobs”, “workers” or “team”.</p>
            </div>
          )}

          <div className="hidden items-center gap-4 border-t bg-background/60 px-4 py-2.5 text-xs text-muted-foreground sm:flex">
            <span><kbd className="font-sans font-semibold">↑ ↓</kbd> Move</span>
            <span><kbd className="font-sans font-semibold">Enter</kbd> Open</span>
            <span><kbd className="font-sans font-semibold">Esc</kbd> Close</span>
            <span className="ml-auto"><kbd className="font-sans font-semibold">/</kbd> or <kbd className="font-sans font-semibold">Ctrl K</kbd> to search</span>
          </div>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
