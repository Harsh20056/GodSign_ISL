import { useState } from 'react';

/** Rounds the top of the axis up to 4 equal steps of 1, 2, 5, 10, 20, 50... */
const getAxisStep = (highest) => {
  const rough = Math.max(1, highest / 4);
  const power = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 5, 10].map((n) => n * power).find((step) => step >= rough);
};

/** Bar chart of messages per month. months: [{ month: '2026-12', count: 12 }] */
export default function MonthlyChart({ months, lang, labels }) {
  const [active, setActive] = useState(null);
  const step = getAxisStep(Math.max(...months.map((item) => item.count)));
  const top = step * 4;
  const ticks = [4, 3, 2, 1, 0].map((n) => n * step);

  const formatMonth = (month, style = 'short') =>
    new Date(`${month}-01T00:00:00`).toLocaleDateString(lang === 'en' ? 'en-IN' : 'hi-IN', {
      month: style,
      ...(style === 'long' && { year: 'numeric' }),
    });

  return (
    <div>
      <div className="flex gap-sm" role="group" aria-label={labels.title}>
        <div aria-hidden="true" className="relative h-48 w-8 text-xs leading-none text-on-surface-variant tabular-nums">
          {ticks.map((tick) => (
            <span key={tick} className="absolute right-0 translate-y-1/2" style={{ bottom: `${(tick / top) * 100}%` }}>
              {tick}
            </span>
          ))}
        </div>

        <div className="flex-1">
          <div className="relative h-48">
            {ticks.map((tick) => (
              <div
                key={tick}
                aria-hidden="true"
                className={`absolute inset-x-0 border-t ${tick === 0 ? 'border-outline' : 'border-[#e6e8f1]'}`}
                style={{ bottom: `${(tick / top) * 100}%` }}
              />
            ))}

            <div className="absolute inset-0 flex">
              {months.map((item, index) => {
                const height = `${(item.count / top) * 100}%`;
                const showValue = active === index || (active === null && index === months.length - 1);
                return (
                  <button
                    key={item.month}
                    type="button"
                    aria-label={`${formatMonth(item.month, 'long')}: ${item.count} ${labels.unit}`}
                    onMouseEnter={() => setActive(index)}
                    onMouseLeave={() => setActive(null)}
                    onFocus={() => setActive(index)}
                    onBlur={() => setActive(null)}
                    className="relative flex-1 h-full cursor-default rounded hover:bg-surface-container-low"
                  >
                    <span
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 rounded-t bg-primary"
                      style={{ height }}
                    />
                    {showValue && (
                      <span
                        className="absolute left-1/2 -translate-x-1/2 mb-1 px-1 rounded bg-white text-sm font-semibold text-on-surface"
                        style={{ bottom: height }}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div aria-hidden="true" className="flex mt-sm text-xs text-on-surface-variant">
            {months.map((item) => (
              <span key={item.month} className="flex-1 text-center">{formatMonth(item.month)}</span>
            ))}
          </div>
        </div>
      </div>

      <details className="mt-md text-sm">
        <summary className="cursor-pointer text-primary font-semibold">{labels.table}</summary>
        <table className="mt-sm w-full">
          <tbody>
            {months.map((item) => (
              <tr key={item.month} className="border-t border-outline-variant">
                <th scope="row" className="py-xs text-left font-normal">{formatMonth(item.month, 'long')}</th>
                <td className="py-xs text-right tabular-nums">{item.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
