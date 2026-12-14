import { useEffect, useState } from 'react';
import { Input } from './ui/input';
import { Icon } from './icons';

/** Search box that reports its value after the person stops typing (300 ms). */
export function SearchInput({ value, onChange, placeholder = 'Search', className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  useEffect(() => {
    if (text === value) return;
    const t = setTimeout(() => onChange(text.trim()), 300);
    return () => clearTimeout(t);
  }, [text, value, onChange]);
  return (
    <div className={className}>
      <div className="relative">
        <Input icon="Search" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="pr-9 [&::-webkit-search-cancel-button]:hidden" />
        {text && (
          <button type="button" onClick={() => { setText(''); onChange(''); }} aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-accent"><Icon name="Close" size={16} /></button>
        )}
      </div>
    </div>
  );
}
