const LANGUAGES = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'hi', label: 'हिं', name: 'हिन्दी' },
];

export default function LanguageToggle({ lang, onChange }) {
  return (
    <div className="flex items-center bg-surface-container-high rounded-full p-1 border border-outline-variant/30">
      {LANGUAGES.map(({ code, label, name }) => (
        <button
          key={code}
          type="button"
          onClick={() => onChange(code)}
          aria-pressed={lang === code}
          aria-label={name}
          className={`px-3 py-1 rounded-full font-label-sm text-label-sm font-semibold transition-colors ${
            lang === code ? 'bg-[#0B3D62] text-white' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
