import { LETTERS } from '../data/letters';

/** A–Z buttons. Letters in `done` are shown with a tick. */
export default function LetterPicker({ selected, done, onSelect, label }) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-7 gap-xs">
      {LETTERS.map((letter) => (
        <button
          key={letter}
          type="button"
          onClick={() => onSelect(letter)}
          aria-pressed={letter === selected}
          className={`py-xs rounded-lg border font-semibold ${
            done.has(letter) ? 'bg-green-100 border-green-600 text-green-900' : 'border-outline-variant'
          } ${letter === selected ? 'ring-2 ring-primary' : ''}`}
        >
          {letter}
          {done.has(letter) && ' ✓'}
        </button>
      ))}
    </div>
  );
}
