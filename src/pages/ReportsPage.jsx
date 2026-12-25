import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import LanguageToggle from '../components/LanguageToggle';
import MonthlyChart from '../components/MonthlyChart';
import PortalSidebar from '../components/PortalSidebar';
import { DEPARTMENTS, getDepartment } from '../data/departments';
import { LETTERS } from '../data/letters';
import { DEPARTMENT_MESSAGES, MESSAGES } from '../data/messages';
import { apiRequest } from '../utils/api';

// Every letter in Practice and every message video in Learning
const LESSONS_IN_COURSE = LETTERS.length + DEPARTMENT_MESSAGES.police.length;

const translations = {
  en: {
    title: 'Reports',
    allDepartments: 'All departments',
    sample: 'Sample data. This is a demo login, so these numbers and names are made up.',
    loading: 'Loading the report…',
    error: 'The report could not be loaded.',
    retry: 'Try again',
    thisMonth: 'Messages this month',
    allTime: (count) => `${count} in total`,
    rating: 'Average rating',
    ratings: (count) => (count === 1 ? 'From 1 visitor' : `From ${count} visitors`),
    noRatings: 'No visitor has rated yet',
    topMessage: 'Most sent message',
    timesSent: (count) => (count === 1 ? 'Sent once' : `Sent ${count} times`),
    noMessages: 'No message sent yet',
    chart: { title: 'Messages sent to the kiosk each month', unit: 'messages', table: 'Show as a table' },
    chartEmpty: 'Messages you send to the kiosk from the dashboard will be counted here.',
    training: 'Staff training',
    trainingDone: (done, total) => `${done} of ${total} staff have finished the course`,
    search: 'Search by name',
    name: 'Name',
    department: 'Department',
    lessons: 'Lessons',
    lastActive: 'Last lesson',
    status: 'Status',
    completed: 'Completed',
    inProgress: 'In progress',
    notStarted: 'Not started',
    today: 'Today',
    never: '—',
    noStaff: 'No staff accounts yet.',
    noMatch: 'No one with that name.',
  },
  hi: {
    title: 'रिपोर्ट',
    allDepartments: 'सभी विभाग',
    sample: 'नमूना डेटा। यह डेमो लॉगिन है, इसलिए ये संख्याएं और नाम काल्पनिक हैं।',
    loading: 'रिपोर्ट लोड हो रही है…',
    error: 'रिपोर्ट लोड नहीं हो सकी।',
    retry: 'पुनः प्रयास करें',
    thisMonth: 'इस महीने के संदेश',
    allTime: (count) => `कुल ${count}`,
    rating: 'औसत रेटिंग',
    ratings: (count) => `${count} आगंतुकों से`,
    noRatings: 'अभी तक किसी ने रेटिंग नहीं दी',
    topMessage: 'सबसे अधिक भेजा गया संदेश',
    timesSent: (count) => `${count} बार भेजा गया`,
    noMessages: 'अभी तक कोई संदेश नहीं भेजा गया',
    chart: { title: 'हर महीने किओस्क पर भेजे गए संदेश', unit: 'संदेश', table: 'तालिका में देखें' },
    chartEmpty: 'डैशबोर्ड से किओस्क पर भेजे गए संदेश यहाँ गिने जाएंगे।',
    training: 'कर्मचारी प्रशिक्षण',
    trainingDone: (done, total) => `${total} में से ${done} कर्मचारियों ने कोर्स पूरा किया`,
    search: 'नाम से खोजें',
    name: 'नाम',
    department: 'विभाग',
    lessons: 'पाठ',
    lastActive: 'पिछला पाठ',
    status: 'स्थिति',
    completed: 'पूर्ण',
    inProgress: 'जारी है',
    notStarted: 'शुरू नहीं किया',
    today: 'आज',
    never: '—',
    noStaff: 'अभी तक कोई कर्मचारी खाता नहीं है।',
    noMatch: 'इस नाम का कोई नहीं है।',
  },
};

const STATUS_STYLES = {
  completed: { icon: 'check_circle', className: 'text-green-800' },
  inProgress: { icon: 'timelapse', className: 'text-primary' },
  notStarted: { icon: 'radio_button_unchecked', className: 'text-on-surface-variant' },
};

const getStatus = ({ lessonsDone }) => {
  if (lessonsDone >= LESSONS_IN_COURSE) return 'completed';
  return lessonsDone > 0 ? 'inProgress' : 'notStarted';
};

const formatLastActive = (date, lang, t) => {
  if (!date) return t.never;
  const day = new Date(date);
  if (day.toDateString() === new Date().toDateString()) return t.today;
  return day.toLocaleDateString(lang === 'en' ? 'en-IN' : 'hi-IN', { day: 'numeric', month: 'short' });
};

const cardClass = 'bg-white rounded-xl border border-[#D1E4F8] p-lg';

function StatTile({ label, value, note }) {
  return (
    <section className={cardClass}>
      <h2 className="text-sm text-on-surface-variant">{label}</h2>
      <p className="mt-xs text-2xl font-semibold text-on-surface">{value}</p>
      <p className="mt-xs text-sm text-on-surface-variant">{note}</p>
    </section>
  );
}

function StaffTable({ staff, showDepartment, lang, t }) {
  const [search, setSearch] = useState('');
  const found = staff.filter((person) => person.name.toLowerCase().includes(search.trim().toLowerCase()));
  const finished = staff.filter((person) => getStatus(person) === 'completed').length;

  return (
    <section className={cardClass}>
      <div className="flex flex-wrap items-center justify-between gap-md">
        <div>
          <h2 className="font-bold text-navy">{t.training}</h2>
          <p className="text-sm text-on-surface-variant">{t.trainingDone(finished, staff.length)}</p>
        </div>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label={t.search}
          placeholder={t.search}
          className="px-md py-sm rounded-lg border border-outline-variant"
        />
      </div>

      {found.length === 0 ? (
        <p className="mt-lg text-on-surface-variant">{staff.length === 0 ? t.noStaff : t.noMatch}</p>
      ) : (
        <div className="mt-md overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-on-surface-variant">
              <tr>
                {[t.name, showDepartment && t.department, t.lessons, t.lastActive, t.status].filter(Boolean).map((heading) => (
                  <th key={heading} scope="col" className="py-sm pr-md font-semibold whitespace-nowrap">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {found.map((person, index) => {
                const status = getStatus(person);
                const { icon, className } = STATUS_STYLES[status];
                return (
                  <tr key={`${person.name}-${index}`} className="border-t border-outline-variant">
                    <th scope="row" className="py-sm pr-md font-semibold">
                      {person.name}
                      {person.role && <span className="block font-normal text-on-surface-variant">{person.role}</span>}
                    </th>
                    {showDepartment && <td className="py-sm pr-md">{DEPARTMENTS[person.department]?.[lang]}</td>}
                    <td className="py-sm pr-md tabular-nums whitespace-nowrap">
                      {person.lessonsDone} / {LESSONS_IN_COURSE}
                    </td>
                    <td className="py-sm pr-md whitespace-nowrap">{formatLastActive(person.lastActive, lang, t)}</td>
                    <td className="py-sm whitespace-nowrap">
                      <span className={`inline-flex items-center gap-xs font-semibold ${className}`}>
                        <span aria-hidden="true" className="material-symbols-outlined text-[18px]">{icon}</span>
                        {t[status]}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Report({ report, showDepartment, lang, t }) {
  const { months, totalMessages, topMessage, rating, staff } = report;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
      <StatTile label={t.thisMonth} value={months.at(-1).count} note={t.allTime(totalMessages)} />
      <StatTile
        label={t.rating}
        value={rating.count > 0 ? `${rating.average.toFixed(1)} / 5` : '—'}
        note={rating.count > 0 ? t.ratings(rating.count) : t.noRatings}
      />
      <StatTile
        label={t.topMessage}
        value={topMessage ? (MESSAGES[topMessage.messageId]?.[lang] ?? topMessage.messageId) : '—'}
        note={topMessage ? t.timesSent(topMessage.count) : t.noMessages}
      />

      <section className={`${cardClass} md:col-span-3`}>
        <h2 className="font-bold text-navy mb-lg">{t.chart.title}</h2>
        {totalMessages > 0 ? (
          <MonthlyChart months={months} lang={lang} labels={t.chart} />
        ) : (
          <p className="text-on-surface-variant">{t.chartEmpty}</p>
        )}
      </section>

      <div className="md:col-span-3">
        <StaffTable staff={staff} showDepartment={showDepartment} lang={lang} t={t} />
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const { user } = useAuth();
  const [lang, setLang] = useState('en');
  const [report, setReport] = useState(null);
  const [failed, setFailed] = useState(false);
  const t = translations[lang];
  const isAdmin = user?.role === 'admin';

  const load = useCallback(async () => {
    setFailed(false);
    try {
      setReport(await apiRequest('/api/reports/summary'));
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="bg-[#EAF3FC] font-body-md text-on-surface min-h-screen">
      <PortalSidebar active="reports" lang={lang} />

      <div className="ml-16 lg:ml-64">
        <header className="bg-surface border-b border-outline-variant flex justify-between items-center gap-md px-lg py-sm min-h-16">
          <div>
            <h1 className="font-headline-md text-headline-md font-bold text-navy">{t.title}</h1>
            <p className="font-label-sm text-label-sm text-on-surface-variant">
              {isAdmin ? t.allDepartments : getDepartment(user)?.[lang]}
            </p>
          </div>
          <LanguageToggle lang={lang} onChange={setLang} />
        </header>

        <main className="max-w-[1100px] mx-auto p-lg">
          {report?.isDemo && (
            <p className="mb-lg px-md py-sm rounded-lg border border-amber-400 bg-amber-50 text-amber-950 text-sm">{t.sample}</p>
          )}
          {failed ? (
            <div role="alert" className={cardClass}>
              <p>{t.error}</p>
              <button type="button" onClick={load} className="mt-md px-md py-sm rounded-lg bg-primary text-white font-semibold">
                {t.retry}
              </button>
            </div>
          ) : report ? (
            <Report report={report} showDepartment={isAdmin} lang={lang} t={t} />
          ) : (
            <p role="status">{t.loading}</p>
          )}
        </main>
      </div>
    </div>
  );
}
