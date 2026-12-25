import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const STAFF = ['admin', 'operator'];
const EVERYONE = [...STAFF, 'citizen'];

const LINKS = [
  { id: 'home', to: '/dashboard', icon: 'home', en: 'Home', hi: 'मुख्यपृष्ठ', roles: STAFF },
  { id: 'live', to: '/live-translation', icon: 'translate', en: 'Live Translation', hi: 'लाइव अनुवाद', roles: EVERYONE },
  { id: 'learning', to: '/learning', icon: 'school', en: 'Learning', hi: 'सीखना', roles: EVERYONE },
  { id: 'practice', to: '/practice/1', icon: 'sign_language', en: 'Practice', hi: 'अभ्यास', roles: EVERYONE },
  { id: 'certificate', to: '/learning-complete', icon: 'workspace_premium', en: 'My Certificate', hi: 'मेरा प्रमाण पत्र', roles: EVERYONE },
  { id: 'reports', to: '/reports', icon: 'analytics', en: 'Reports', hi: 'रिपोर्ट', roles: STAFF },
  { id: 'profile', to: '/profile', icon: 'account_circle', en: 'Profile', hi: 'प्रोफ़ाइल', roles: EVERYONE },
];

const itemClass =
  'flex items-center justify-center lg:justify-start gap-md px-sm lg:px-md py-sm rounded-xl font-label-md text-label-md transition-colors';

// Small screens show icons only; screen readers still get the label
const labelClass = 'sr-only lg:not-sr-only';

/** Side menu shared by the signed-in pages. */
export default function PortalSidebar({ active, lang }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav
      aria-label={lang === 'en' ? 'Main menu' : 'मुख्य मेनू'}
      className="bg-surface-container-low border-r border-outline-variant fixed left-0 top-0 h-full w-16 lg:w-64 flex flex-col z-50 select-none"
    >
      <Link to="/" className="p-md lg:p-lg justify-center lg:justify-start border-b border-outline-variant flex items-center gap-sm hover:opacity-90">
        <span className="material-symbols-outlined text-primary text-3xl" aria-hidden="true">sign_language</span>
        <span className={labelClass}>
          <span className="block font-headline-md text-headline-md font-black text-on-surface leading-tight">
            {lang === 'en' ? 'GodSign' : 'गॉडसाइन'}
          </span>
          <span className="block font-label-sm text-label-sm text-on-surface-variant">
            {lang === 'en' ? 'Indian Sign Language' : 'भारतीय सांकेतिक भाषा'}
          </span>
        </span>
      </Link>

      <div className="flex-1 py-md flex flex-col gap-xs px-sm overflow-y-auto">
        {LINKS.filter((link) => link.roles.includes(user?.role)).map((link) => (
          <Link
            key={link.id}
            to={link.to}
            aria-current={link.id === active ? 'page' : undefined}
            className={`${itemClass} ${
              link.id === active
                ? 'bg-secondary-container text-on-secondary-container font-bold'
                : 'text-on-surface-variant hover:bg-surface-container-highest'
            }`}
          >
            <span className="material-symbols-outlined" aria-hidden="true">{link.icon}</span>
            <span className={labelClass}>{link[lang]}</span>
          </Link>
        ))}
      </div>

      <div className="p-sm border-t border-outline-variant">
        <button
          type="button"
          onClick={handleLogout}
          className={`${itemClass} w-full text-on-surface-variant hover:bg-red-50 hover:text-red-700`}
        >
          <span className="material-symbols-outlined" aria-hidden="true">logout</span>
          <span className={labelClass}>{lang === 'en' ? 'Logout' : 'लॉग आउट'}</span>
        </button>
      </div>
    </nav>
  );
}
