import { format } from 'date-fns';
import { useAppStore } from '../../store/appStore';

export default function Toolbar() {
  const { view, currentDate, setView, navPrev, navNext, navToday } = useAppStore(s => ({
    view: s.view,
    currentDate: s.currentDate,
    setView: s.setView,
    navPrev: s.navPrev,
    navNext: s.navNext,
    navToday: s.navToday,
  }));

  const title =
    view === 'week'
      ? `Week of ${format(currentDate, 'MMM d, yyyy')}`
      : format(currentDate, 'MMMM yyyy');

  return (
    <div className="flex items-center gap-3 px-4 py-2 border-b border-gray-200 bg-white flex-shrink-0">
      {/* Nav */}
      <div className="flex items-center gap-1">
        <button
          onClick={navToday}
          className="px-3 py-1.5 text-sm border border-gray-300 rounded font-semibold hover:bg-gray-50"
        >
          Today
        </button>
        <button
          onClick={navPrev}
          className="p-1.5 rounded hover:bg-gray-100 text-gray-600"
          aria-label="Previous"
        >
          ‹
        </button>
        <button
          onClick={navNext}
          className="p-1.5 rounded hover:bg-gray-100 text-gray-600"
          aria-label="Next"
        >
          ›
        </button>
      </div>

      <h2 className="text-lg font-semibold flex-1">{title}</h2>

      {/* View switcher */}
      <div className="flex rounded border border-gray-300 overflow-hidden text-sm">
        {(['month', 'week', 'agenda'] as const).map(v => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`px-3 py-1.5 font-medium capitalize transition-colors ${
              view === v ? 'bg-brand-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}
