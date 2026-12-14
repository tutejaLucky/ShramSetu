import { memo } from 'react';
import { Icon, type IconName } from './icons';

// Same icons and colours as the Android app (ui/components/AppArt.kt), so a category looks the same everywhere.
export const CATEGORY_ICONS: Record<string, IconName> = {
  helper: 'Engineering', driver: 'LocalShipping', electrician: 'ElectricalServices', plumber: 'Plumbing', security: 'Security',
  cleaning: 'CleaningServices', delivery: 'DeliveryDining', cook: 'Restaurant', mason: 'Construction', operator: 'Factory',
  carpenter: 'Carpenter', painter: 'FormatPaint', welder: 'Whatshot', tailor: 'ContentCut', warehouse: 'Warehouse',
  office: 'BusinessCenter', farming: 'Agriculture', other: 'Work',
};
const HUES: Record<string, string> = {
  helper: '#2E7D6B', driver: '#1E6FD9', electrician: '#E0A100', plumber: '#0A8FB8', security: '#3949AB', cleaning: '#00A383',
  delivery: '#E8590C', cook: '#D6336C', mason: '#B5651D', operator: '#5F6B7A', carpenter: '#8D5524', painter: '#9C36B5',
  welder: '#D9480F', tailor: '#C2255C', warehouse: '#5C7CFA', office: '#4263EB', farming: '#2F9E44', other: '#0F766E',
};

export const CategoryArt = memo(function CategoryArt({ icon, size = 44 }: { icon: string; size?: number }) {
  const hue = HUES[icon] ?? HUES.other;
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-xl" style={{ width: size, height: size, background: `${hue}1f`, color: hue }}>
      <Icon name={CATEGORY_ICONS[icon] ?? 'Work'} size={Math.round(size * 0.55)} />
    </span>
  );
});
