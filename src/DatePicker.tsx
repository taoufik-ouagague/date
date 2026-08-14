import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { isISODate } from './lib/dates';

type Props = {
  value: string; // ISO YYYY-MM-DD
  min?: string; // ISO YYYY-MM-DD (earliest selectable)
  onChange: (iso: string) => void;
};

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function iso(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export default function DatePicker({ value, min, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const selected = isISODate(value) ? value : '';
  const initial = useMemo(() => {
    const base = isISODate(value) ? value : iso(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
    const [y, m] = base.split('-').map(Number);
    return { y, m: m - 1 };
  }, [value]);

  const [view, setView] = useState(initial);
  useEffect(() => setView(initial), [initial]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const todayISO = iso(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());

  const firstDay = new Date(view.y, view.m, 1);
  const offset = (firstDay.getDay() + 6) % 7; // Monday-first
  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const label = isISODate(value)
    ? new Date(view.y, view.m, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : `${MONTHS[view.m]} ${view.y}`;

  const displayValue = (() => {
    if (!selected) return 'Pick a date';
    const [sy, sm, sd] = selected.split('-').map(Number);
    return new Date(sy, sm - 1, sd).toLocaleDateString('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
    });
  })();

  const prevMonth = () => setView((v) => (v.m === 0 ? { y: v.y - 1, m: 11 } : { y: v.y, m: v.m - 1 }));
  const nextMonth = () => setView((v) => (v.m === 11 ? { y: v.y + 1, m: 0 } : { y: v.y, m: v.m + 1 }));

  const pick = (d: number) => {
    onChange(iso(view.y, view.m, d));
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative flex-1">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 text-left"
      >
        <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-rose-100 text-rose-500 shrink-0">
          <Calendar size={22} />
        </div>
        <span className="flex-1 text-lg font-semibold text-gray-800">{displayValue}</span>
      </button>

      {open && (
        <div className="absolute left-0 bottom-full z-30 mb-3 w-[19rem] rounded-2xl border border-amber-100 bg-white p-4 shadow-2xl shadow-rose-200/40">
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={prevMonth}
              className="flex h-9 w-9 items-center justify-center rounded-full text-rose-500 transition hover:bg-amber-50"
              aria-label="Previous month"
            >
              <ChevronLeft size={20} />
            </button>
            <span className="font-serif text-lg font-semibold text-gray-800">{label}</span>
            <button
              type="button"
              onClick={nextMonth}
              className="flex h-9 w-9 items-center justify-center rounded-full text-rose-500 transition hover:bg-amber-50"
              aria-label="Next month"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="mb-1 grid grid-cols-7 gap-1">
            {WEEKDAYS.map((w) => (
              <div key={w} className="text-center text-xs font-medium uppercase text-gray-400">
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((d, i) => {
              if (d === null) return <div key={`e${i}`} />;
              const cur = iso(view.y, view.m, d);
              const isSelected = cur === selected;
              const isToday = cur === todayISO;
              const disabled = min ? cur < min : false;
              return (
                <button
                  key={cur}
                  type="button"
                  disabled={disabled}
                  onClick={() => pick(d)}
                  className={[
                    'flex h-9 w-9 items-center justify-center rounded-full text-sm font-medium transition',
                    disabled ? 'cursor-not-allowed text-gray-300' : 'text-gray-700 hover:bg-amber-100',
                    isSelected ? 'bg-gradient-to-br from-rose-500 to-amber-400 text-white hover:from-rose-500 hover:to-amber-400' : '',
                    !isSelected && isToday ? 'ring-1 ring-amber-300' : '',
                  ].join(' ')}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
