import * as S from '@radix-ui/react-switch';
import { cn } from '@/lib/utils';

export function Switch({ checked, onCheckedChange, disabled, id, className }: { checked: boolean; onCheckedChange: (v: boolean) => void; disabled?: boolean; id?: string; className?: string }) {
  return (
    <S.Root id={id} checked={checked} onCheckedChange={onCheckedChange} disabled={disabled}
      className={cn('inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent bg-input transition-colors data-[state=checked]:bg-primary disabled:opacity-50', className)}>
      <S.Thumb className="block h-5 w-5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0" />
    </S.Root>
  );
}
