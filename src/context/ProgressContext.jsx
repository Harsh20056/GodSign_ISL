import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { apiRequest } from '../utils/api';
import { mergeItems } from '../utils/progress';

const ProgressContext = createContext(null);

const loadProgress = async () => {
  const { letters, messages } = await apiRequest('/api/progress');
  return [
    ...letters.map((id) => ({ kind: 'letter', itemId: String(id) })),
    ...messages.map((id) => ({ kind: 'message', itemId: id })),
  ];
};

// Progress that has not reached the server yet is kept here, so a lost connection loses nothing
const unsavedKey = (userId) => `unsavedProgress_${userId}`;
const readUnsaved = (userId) => JSON.parse(localStorage.getItem(unsavedKey(userId)) ?? '[]');
const writeUnsaved = (userId, items) => localStorage.setItem(unsavedKey(userId), JSON.stringify(items));

const saveUnsaved = async (userId) => {
  const items = readUnsaved(userId);
  if (items.length === 0) return;
  await apiRequest('/api/progress', { method: 'POST', body: { items } });

  // Something new may have been added while this was being sent
  const isSaved = (item) => items.some((sent) => sent.kind === item.kind && sent.itemId === item.itemId);
  writeUnsaved(userId, readUnsaved(userId).filter((item) => !isSaved(item)));
};

/** The signed-in learner's progress. It belongs to the account, so it follows them to any computer. */
export function ProgressProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id;
  const [items, setItems] = useState([]);
  const [failed, setFailed] = useState(false);
  const currentUser = useRef(userId);

  const refresh = useCallback(async () => {
    if (!userId) return;
    try {
      await saveUnsaved(userId);
      const saved = await loadProgress();
      if (currentUser.current !== userId) return;
      setItems((current) => mergeItems(current, saved));
      setFailed(false);
    } catch {
      if (currentUser.current !== userId) return;
      setItems((current) => mergeItems(current, readUnsaved(userId)));
      setFailed(true);
    }
  }, [userId]);

  useEffect(() => {
    currentUser.current = userId;
    setItems([]);
    setFailed(false);
    refresh();
  }, [userId, refresh]);

  const complete = useCallback(
    async (newItems) => {
      setItems((current) => mergeItems(current, newItems));
      writeUnsaved(userId, mergeItems(readUnsaved(userId), newItems));
      try {
        await saveUnsaved(userId);
        if (currentUser.current === userId) setFailed(false);
      } catch {
        if (currentUser.current === userId) setFailed(true);
      }
    },
    [userId]
  );

  /** Demo logins only: puts all sample data back to how it started. */
  const restoreSample = useCallback(async () => {
    try {
      await apiRequest('/api/progress', { method: 'DELETE' });
      writeUnsaved(userId, []);
      setItems(await loadProgress());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [userId]);

  const value = useMemo(() => ({ items, complete, restoreSample }), [items, complete, restoreSample]);

  return (
    <ProgressContext.Provider value={value}>
      {children}
      {failed && (
        <div
          role="alert"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[100] w-max max-w-[92vw] flex items-center gap-md px-md py-sm rounded-lg bg-[#410002] text-white shadow-lg"
        >
          <p>
            Your progress could not be synced. / आपकी प्रगति सहेजी नहीं जा सकी।
          </p>
          <button type="button" onClick={refresh} className="underline font-semibold whitespace-nowrap">
            Try again / पुनः प्रयास करें
          </button>
        </div>
      )}
    </ProgressContext.Provider>
  );
}

export const useProgress = () => useContext(ProgressContext);
