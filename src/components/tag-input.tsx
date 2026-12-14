import { useId, useMemo, useState } from 'react';
import { Input } from './ui/input';
import { Icon } from './icons';

/** Type and press Enter to add; click a chip to remove. Suggestions appear while typing. */
export function TagInput({ value, onChange, suggestions = [], max = 15, placeholder, maxLength = 40, invalid }: {
  value: string[]; onChange: (v: string[]) => void; suggestions?: string[]; max?: number; placeholder?: string; maxLength?: number; invalid?: boolean;
}) {
  const [text, setText] = useState('');
  const listId = useId();
  const add = (raw: string) => {
    const t = raw.trim().replace(/\s+/g, ' ');
    if (t && value.length < max && !value.some((v) => v.toLowerCase() === t.toLowerCase())) onChange([...value, t]);
    setText('');
  };
  const matches = useMemo(() => {
    const q = text.trim().toLowerCase();
    if (!q) return [];
    return suggestions.filter((s) => s.toLowerCase().includes(q) && !value.includes(s)).slice(0, 8);
  }, [text, suggestions, value]);
  return (
    <div>
      <div className="relative">
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder={value.length >= max ? `Up to ${max}` : placeholder} maxLength={maxLength}
          disabled={value.length >= max} aria-invalid={invalid || undefined} aria-controls={listId}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(matches[0] && text.length > 1 && matches[0].toLowerCase().startsWith(text.toLowerCase()) ? matches[0] : text); } else if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1)); }}
          onBlur={() => setTimeout(() => text && add(text), 150)} />
        {matches.length > 0 && (
          <ul id={listId} role="listbox" className="absolute z-20 mt-1 w-full overflow-hidden rounded-md border bg-card shadow-lift">
            {matches.map((m) => <li key={m}><button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => add(m)} className="w-full px-3 py-2 text-left text-sm hover:bg-accent">{m}</button></li>)}
          </ul>
        )}
      </div>
      {value.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {value.map((v) => (
            <button key={v} type="button" onClick={() => onChange(value.filter((x) => x !== v))} aria-label={`Remove ${v}`}
              className="group inline-flex items-center gap-1 rounded-full bg-primary-soft py-1 pl-3 pr-1.5 text-sm font-medium text-accent-foreground hover:bg-negative-soft hover:text-negative">
              {v}<Icon name="Close" size={15} className="opacity-60 group-hover:opacity-100" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
