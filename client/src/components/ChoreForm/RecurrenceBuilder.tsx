import { RRule, Weekday } from 'rrule';

const WEEKDAYS: { label: string; value: Weekday; short: string }[] = [
  { label: 'Sunday',    value: RRule.SU, short: 'Su' },
  { label: 'Monday',    value: RRule.MO, short: 'Mo' },
  { label: 'Tuesday',   value: RRule.TU, short: 'Tu' },
  { label: 'Wednesday', value: RRule.WE, short: 'We' },
  { label: 'Thursday',  value: RRule.TH, short: 'Th' },
  { label: 'Friday',    value: RRule.FR, short: 'Fr' },
  { label: 'Saturday',  value: RRule.SA, short: 'Sa' },
];

type Frequency = 'none' | 'daily' | 'weekly' | 'monthly';
type EndCondition = 'never' | 'count' | 'until';

interface RecurrenceValue {
  rrule: string | null;
  endDate: string | null;
}

interface Props {
  value: RecurrenceValue;
  onChange: (v: RecurrenceValue) => void;
}

interface State {
  freq: Frequency;
  weekdays: number[]; // indices into WEEKDAYS array
  endCondition: EndCondition;
  count: number;
  until: string;
}

function parseState(rruleStr: string | null): State {
  if (!rruleStr) return { freq: 'none', weekdays: [], endCondition: 'never', count: 10, until: '' };
  try {
    const rule = RRule.fromString(`DTSTART:20200101T000000Z\nRRULE:${rruleStr}`);
    const opts = rule.options;
    let freq: Frequency = 'none';
    if (opts.freq === RRule.DAILY) freq = 'daily';
    else if (opts.freq === RRule.WEEKLY) freq = 'weekly';
    else if (opts.freq === RRule.MONTHLY) freq = 'monthly';

    const weekdays =
      opts.byweekday?.map(d => {
        const n = typeof d === 'number' ? d : (d as Weekday).weekday;
        return n;
      }) ?? [];

    const endCondition: EndCondition = opts.count ? 'count' : opts.until ? 'until' : 'never';
    const count = opts.count ?? 10;
    const until = opts.until ? opts.until.toISOString().slice(0, 10) : '';
    return { freq, weekdays, endCondition, count, until };
  } catch {
    return { freq: 'none', weekdays: [], endCondition: 'never', count: 10, until: '' };
  }
}

function buildRRule(s: State): string | null {
  if (s.freq === 'none') return null;
  const parts: string[] = [];
  if (s.freq === 'daily') parts.push('FREQ=DAILY');
  else if (s.freq === 'weekly') {
    parts.push('FREQ=WEEKLY');
    if (s.weekdays.length > 0) {
      const days = s.weekdays.map(i => WEEKDAYS[i].value.toString()).join(',');
      parts.push(`BYDAY=${days}`);
    }
  } else if (s.freq === 'monthly') {
    parts.push('FREQ=MONTHLY');
  }
  if (s.endCondition === 'count' && s.count > 0) parts.push(`COUNT=${s.count}`);
  if (s.endCondition === 'until' && s.until) {
    const d = s.until.replace(/-/g, '');
    parts.push(`UNTIL=${d}T000000Z`);
  }
  return parts.join(';');
}

function humanText(rruleStr: string | null): string {
  if (!rruleStr) return 'Does not repeat';
  try {
    const rule = RRule.fromString(`DTSTART:20200101T000000Z\nRRULE:${rruleStr}`);
    const text = rule.toText();
    return text.charAt(0).toUpperCase() + text.slice(1);
  } catch {
    return rruleStr;
  }
}

export default function RecurrenceBuilder({ value, onChange }: Props) {
  const state = parseState(value.rrule);

  const update = (partial: Partial<State>) => {
    const next = { ...state, ...partial };
    onChange({ rrule: buildRRule(next), endDate: next.endCondition === 'until' ? next.until : null });
  };

  const toggleWeekday = (i: number) => {
    const next = state.weekdays.includes(i)
      ? state.weekdays.filter(x => x !== i)
      : [...state.weekdays, i].sort();
    update({ weekdays: next });
  };

  return (
    <div className="space-y-3">
      {/* Frequency */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
          Repeat
        </label>
        <select
          value={state.freq}
          onChange={e => update({ freq: e.target.value as Frequency })}
          className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="none">Never</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>
      </div>

      {/* Weekday picker (only for weekly) */}
      {state.freq === 'weekly' && (
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
            On days
          </label>
          <div className="flex gap-1">
            {WEEKDAYS.map((wd, i) => (
              <button
                key={wd.short}
                type="button"
                onClick={() => toggleWeekday(i)}
                className={`w-9 h-9 rounded-full text-xs font-semibold transition-colors ${
                  state.weekdays.includes(i)
                    ? 'bg-brand-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {wd.short}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* End condition (only when repeating) */}
      {state.freq !== 'none' && (
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
            Ends
          </label>
          <div className="space-y-2">
            {(['never', 'count', 'until'] as EndCondition[]).map(ec => (
              <label key={ec} className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="radio"
                  name="endCondition"
                  value={ec}
                  checked={state.endCondition === ec}
                  onChange={() => update({ endCondition: ec })}
                  className="accent-brand-500"
                />
                {ec === 'never' && 'Never'}
                {ec === 'count' && (
                  <span className="flex items-center gap-1">
                    After
                    <input
                      type="number"
                      min={1}
                      max={999}
                      value={state.count}
                      onChange={e => update({ count: Number(e.target.value) })}
                      onClick={() => update({ endCondition: 'count' })}
                      className="w-16 border border-gray-300 rounded px-2 py-0.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500"
                    />
                    occurrences
                  </span>
                )}
                {ec === 'until' && (
                  <span className="flex items-center gap-1">
                    On date
                    <input
                      type="date"
                      value={state.until}
                      onChange={e => update({ until: e.target.value })}
                      onClick={() => update({ endCondition: 'until' })}
                      className="border border-gray-300 rounded px-2 py-0.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500"
                    />
                  </span>
                )}
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Human-readable summary */}
      <p className="text-xs text-brand-500 font-medium italic">{humanText(value.rrule)}</p>
    </div>
  );
}
