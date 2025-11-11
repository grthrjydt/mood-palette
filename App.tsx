import React, { useState, useEffect, useCallback } from 'react';
import { DiaryEntry, DeletedDiaryEntry } from './types';
import Calendar from './components/Calendar';
import DiaryModal from './components/DiaryModal';
import StatsPage from './components/StatsModal';
import TrashPage from './components/TrashModal';
import LoginModal from './components/LoginModal';
import Header from './components/Header';
import { format } from 'date-fns';
import { supabase } from './services/supabaseClient';
import type { Session } from '@supabase/supabase-js';

const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [diaryEntries, setDiaryEntries] = useState<Record<string, DiaryEntry>>({});
  const [deletedEntries, setDeletedEntries] = useState<DeletedDiaryEntry[]>([]);
  const [isDiaryModalOpen, setDiaryModalOpen] = useState(false);
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [page, setPage] = useState<'calendar' | 'stats' | 'trash'>('calendar');
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchEntries = useCallback(async () => {
    if (!session?.user) return;

    const { data, error } = await supabase
      .from('diary_entries')
      .select('*')
      .eq('user_id', session.user.id);

    if (error) {
      console.error('Error fetching entries:', error);
      alert(`일기를 불러오는 중 오류가 발생했습니다: ${error.message}`);
      return;
    }

    const activeEntries: Record<string, DiaryEntry> = {};
    const trashedEntries: DeletedDiaryEntry[] = [];

    data.forEach(entry => {
      if (entry.deleted_at) {
        trashedEntries.push({ ...entry, deleted_at: entry.deleted_at });
      } else {
        activeEntries[entry.date] = entry;
      }
    });

    setDiaryEntries(activeEntries);
    setDeletedEntries(trashedEntries);
  }, [session]);
  
  useEffect(() => {
    if (session) {
      fetchEntries();
    } else {
      setDiaryEntries({});
      setDeletedEntries([]);
    }
  }, [session, fetchEntries]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const handleDateClick = (date: Date) => {
    if (!session) {
      setLoginModalOpen(true);
      return;
    }
    setSelectedDate(date);
    setDiaryModalOpen(true);
  };

  const handleSaveEntry = async (entry: DiaryEntry) => {
    if (!session?.user) return;
    
    const entryToSave = { ...entry, user_id: session.user.id };
    
    const { data, error } = await supabase
      .from('diary_entries')
      .upsert(entryToSave, { onConflict: 'date, user_id' })
      .select()
      .single();

    if (error) {
      console.error('Error saving entry:', error);
      alert(`일기 저장 중 오류가 발생했습니다: ${error.message}`);
    } else if (data) {
      setDiaryEntries(prev => ({ ...prev, [data.date]: data }));
    }
    setDiaryModalOpen(false);
    setSelectedDate(null);
  };

  const handleDeleteEntry = async (dateKey: string) => {
    const entryToDelete = diaryEntries[dateKey];
    if (entryToDelete && session?.user) {
        const deleted_at = new Date().toISOString();
        const { data, error } = await supabase
            .from('diary_entries')
            .update({ deleted_at })
            .eq('id', entryToDelete.id)
            .select()
            .single();

        if (error) {
            console.error('Error deleting entry:', error);
            alert(`일기 삭제 중 오류가 발생했습니다: ${error.message}`);
        } else if (data) {
            setDeletedEntries(prev => [...prev, { ...data, deleted_at }]);
            const newEntries = { ...diaryEntries };
            delete newEntries[dateKey];
            setDiaryEntries(newEntries);
        }
    }
    setDiaryModalOpen(false);
    setSelectedDate(null);
  };

  const handleRestoreEntry = async (entryId: string) => {
    const entryToRestore = deletedEntries.find(entry => entry.id === entryId);
    if (entryToRestore && session?.user) {
      const { data, error } = await supabase
        .from('diary_entries')
        .update({ deleted_at: null })
        .eq('id', entryId)
        .select()
        .single();
      
      if (error) {
        console.error('Error restoring entry:', error);
        alert(`일기 복구 중 오류가 발생했습니다: ${error.message}`);
      } else if (data) {
        setDiaryEntries(prev => ({ ...prev, [data.date]: data }));
        setDeletedEntries(prev => prev.filter(entry => entry.id !== entryId));
      }
    }
  };

  const handlePermanentlyDeleteEntry = async (entryId: string) => {
    if (window.confirm('이 일기를 영구적으로 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
        if (session?.user) {
            const { error } = await supabase
                .from('diary_entries')
                .delete()
                .eq('id', entryId);
            
            if (error) {
                console.error('Error permanently deleting entry:', error);
                alert(`영구 삭제 중 오류가 발생했습니다: ${error.message}`);
            } else {
                setDeletedEntries(prev => prev.filter(entry => entry.id !== entryId));
            }
        }
    }
  };

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };
  
  const handleLogout = async () => {
    await supabase.auth.signOut();
    setPage('calendar');
  }

  const cleanupDeletedEntries = useCallback(async () => {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const entriesToDelete = deletedEntries.filter(entry => new Date(entry.deleted_at) < new Date(thirtyDaysAgo));
    
    if (entriesToDelete.length === 0 || !session?.user) return;

    const idsToDelete = entriesToDelete.map(e => e.id);
    const { error } = await supabase
        .from('diary_entries')
        .delete()
        .in('id', idsToDelete);
    
    if (error) {
        console.error("Error cleaning up old entries: ", error);
    } else {
        setDeletedEntries(prev => prev.filter(entry => !idsToDelete.includes(entry.id)));
    }
  }, [deletedEntries, session]);

  useEffect(() => {
    const interval = setInterval(cleanupDeletedEntries, 60 * 60 * 1000); // Check every hour
    return () => clearInterval(interval);
  }, [cleanupDeletedEntries]);

  const renderContent = () => {
    if (loading) {
      return <div className="text-center p-10">로딩 중...</div>;
    }
    switch(page) {
      case 'stats':
        return <StatsPage entries={Object.values(diaryEntries)} onBack={() => setPage('calendar')} initialDate={currentDate} />;
      case 'trash':
        return (
          <TrashPage 
            deletedEntries={deletedEntries} 
            onBack={() => setPage('calendar')} 
            onRestore={handleRestoreEntry}
            onPermanentlyDelete={handlePermanentlyDeleteEntry}
          />
        );
      default:
        return (
          <Calendar
            currentDate={currentDate}
            setCurrentDate={setCurrentDate}
            onDateClick={handleDateClick}
            entries={diaryEntries}
            isLoggedIn={!!session}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans transition-colors duration-300">
      <Header
        onLoginClick={() => setLoginModalOpen(true)}
        onStatsClick={() => { if (session) setPage('stats'); else setLoginModalOpen(true); }}
        onTrashClick={() => { if (session) setPage('trash'); else setLoginModalOpen(true); }}
        onTitleClick={() => setPage('calendar')}
        toggleTheme={toggleTheme}
        theme={theme}
        session={session}
        onLogout={handleLogout}
      />
      <main className="p-4 sm:p-6 md:p-8">
        {renderContent()}
      </main>
      
      {isDiaryModalOpen && selectedDate && (
        <DiaryModal
          isOpen={isDiaryModalOpen}
          onClose={() => setDiaryModalOpen(false)}
          date={selectedDate}
          entry={diaryEntries[format(selectedDate, 'yyyy-MM-dd')]}
          onSave={handleSaveEntry}
          onDelete={handleDeleteEntry}
        />
      )}
      {!session && isLoginModalOpen && (
        <LoginModal 
          isOpen={isLoginModalOpen} 
          onClose={() => setLoginModalOpen(false)} 
        />
      )}

    </div>
  );
};

export default App;