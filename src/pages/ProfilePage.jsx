import { useState } from 'react';
import { Link } from 'react-router-dom';
import LanguageToggle from '../components/LanguageToggle';
import PortalSidebar from '../components/PortalSidebar';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { getDepartment } from '../data/departments';
import { getMessagesFor } from '../data/messages';
import { summarizeProgress } from '../utils/progress';

const translations = {
  en: {
    title: 'My Profile',
    name: 'Name',
    email: 'Email',
    role: 'Role',
    roles: { admin: 'Administrator', operator: 'Officer', citizen: 'Citizen' },
    department: 'Department',
    allDepartments: 'All departments',
    joined: 'Member since',
    demo: 'This is a shared demo account. Its details and progress are sample data.',
    fixed: 'Your role and department are set by the administrator.',
    learning: 'My learning',
    letters: 'Letters passed',
    videos: 'Message videos watched',
    complete: (percentage) => `${percentage}% complete`,
    continue: 'Continue learning',
    certificate: 'Get my certificate',
  },
  hi: {
    title: 'मेरी प्रोफ़ाइल',
    name: 'नाम',
    email: 'ईमेल',
    role: 'भूमिका',
    roles: { admin: 'प्रशासक', operator: 'अधिकारी', citizen: 'नागरिक' },
    department: 'विभाग',
    allDepartments: 'सभी विभाग',
    joined: 'सदस्य बने',
    demo: 'यह एक साझा डेमो खाता है। इसका विवरण और प्रगति नमूना डेटा है।',
    fixed: 'आपकी भूमिका और विभाग प्रशासक तय करते हैं।',
    learning: 'मेरी शिक्षा',
    letters: 'पास किए गए अक्षर',
    videos: 'देखे गए संदेश वीडियो',
    complete: (percentage) => `${percentage}% पूर्ण`,
    continue: 'सीखना जारी रखें',
    certificate: 'मेरा प्रमाण पत्र पाएं',
  },
};

const cardClass = 'bg-surface-container-lowest border border-outline-variant rounded-xl p-lg';

const getInitials = (name) =>
  name.trim().split(/\s+/).map((word) => word[0]).join('').slice(0, 2).toUpperCase();

function Detail({ label, children }) {
  return (
    <div className="py-sm sm:grid sm:grid-cols-[160px_1fr] gap-md border-b border-outline-variant last:border-b-0">
      <dt className="text-on-surface-variant">{label}</dt>
      <dd className="font-semibold text-on-surface break-words min-w-0">{children}</dd>
    </div>
  );
}

/** Shows the signed-in person's own details. Nothing can be edited: roles are given by an administrator. */
export default function ProfilePage() {
  const { user } = useAuth();
  const { items } = useProgress();
  const [lang, setLang] = useState('en');
  const t = translations[lang];

  const progress = summarizeProgress(items, getMessagesFor(user).map((message) => message.id));
  const isStaff = user.role !== 'citizen';
  const department = user.role === 'admin' ? t.allDepartments : getDepartment(user)?.[lang];
  const joined = new Date(user.created_at).toLocaleDateString(lang === 'en' ? 'en-IN' : 'hi-IN', { dateStyle: 'long' });

  return (
    <div className="bg-custom-bg font-body-md text-on-surface min-h-screen">
      <PortalSidebar active="profile" lang={lang} />

      <div className="ml-16 lg:ml-64">
        <header className="bg-surface border-b border-outline-variant flex justify-between items-center gap-md px-lg py-sm min-h-16">
          <h1 className="font-headline-md text-headline-md font-bold text-navy">{t.title}</h1>
          <LanguageToggle lang={lang} onChange={setLang} />
        </header>

        <main className="max-w-[760px] mx-auto p-lg flex flex-col gap-lg">
          {user.isDemo && (
            <p className="px-md py-sm rounded-lg border border-amber-400 bg-amber-50 text-amber-950 text-sm">{t.demo}</p>
          )}

          <section className={cardClass}>
            <div className="flex items-center gap-md mb-md">
              <div
                aria-hidden="true"
                className="w-16 h-16 shrink-0 rounded-full bg-primary/10 text-primary text-2xl font-bold flex items-center justify-center"
              >
                {getInitials(user.name)}
              </div>
              <div className="min-w-0">
                <h2 className="font-headline-md text-headline-md font-bold text-navy break-words">{user.name}</h2>
                <p className="text-on-surface-variant">{t.roles[user.role]}</p>
              </div>
            </div>

            <dl>
              <Detail label={t.name}>{user.name}</Detail>
              <Detail label={t.email}>{user.email}</Detail>
              <Detail label={t.role}>{t.roles[user.role]}</Detail>
              {isStaff && <Detail label={t.department}>{department}</Detail>}
              <Detail label={t.joined}>{joined}</Detail>
            </dl>
            {isStaff && <p className="mt-md text-sm text-on-surface-variant">{t.fixed}</p>}
          </section>

          <section className={cardClass}>
            <div className="flex justify-between items-baseline gap-md mb-sm">
              <h2 className="font-headline-md text-headline-md font-bold text-navy">{t.learning}</h2>
              <span className="font-semibold text-primary whitespace-nowrap">{t.complete(progress.percentage)}</span>
            </div>
            <div className="h-2 rounded-full bg-surface-container-high overflow-hidden" aria-hidden="true">
              <div className="h-full bg-primary" style={{ width: `${progress.percentage}%` }} />
            </div>
            <dl className="mt-md">
              <Detail label={t.letters}>{progress.completedCount} / {progress.totalLessons}</Detail>
              <Detail label={t.videos}>{progress.watchedIds.length} / {progress.totalMessages}</Detail>
            </dl>
            <Link
              to={progress.isCourseComplete ? '/learning-complete' : '/learning'}
              className="mt-md inline-block px-md py-sm rounded-lg bg-primary text-white font-semibold"
            >
              {progress.isCourseComplete ? t.certificate : t.continue}
            </Link>
          </section>
        </main>
      </div>
    </div>
  );
}
