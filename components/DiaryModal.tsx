
import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { DiaryEntry, Mood, WeatherData } from '../types';
import useWeather from '../hooks/useWeather';
import { WeatherIcon, TrashIcon } from './Icons';

interface DiaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  date: Date;
  entry?: DiaryEntry;
  onSave: (entry: DiaryEntry) => void;
  onDelete: (dateKey: string) => void;
}

const moodButtons: { mood: Mood; emoji: string; color: string; hoverColor: string; text: string }[] = [
  { mood: Mood.Happy, emoji: '🥰', color: 'bg-pink-300', hoverColor: 'hover:bg-pink-400', text: '행복' },
  { mood: Mood.Sad, emoji: '🥲', color: 'bg-blue-300', hoverColor: 'hover:bg-blue-400', text: '우울' },
  { mood: Mood.Calm, emoji: '☺️', color: 'bg-green-300', hoverColor: 'hover:bg-green-400', text: '평온' },
  { mood: Mood.Joyful, emoji: '🤩', color: 'bg-yellow-300', hoverColor: 'hover:bg-yellow-400', text: '즐거움' },
  { mood: Mood.Trash, emoji: '🗑️', color: 'bg-gray-700', hoverColor: 'hover:bg-black', text: '쓰레기통' },
];

const DiaryModal: React.FC<DiaryModalProps> = ({ isOpen, onClose, date, entry, onSave, onDelete }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
  const [isLockedView, setIsLockedView] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const [unlockError, setUnlockError] = useState('');
  const [showPasswordPromptForLocking, setShowPasswordPromptForLocking] = useState(false);
  const { weather, loading, error } = useWeather();
  
  useEffect(() => {
    const isLocked = !!entry?.isLocked;
    setIsLockedView(isLocked);
    setIsUnlocked(!isLocked);

    if (entry) {
      setTitle(entry.title);
      setContent(entry.content);
      setSelectedMood(entry.mood);
    } else {
      setTitle('');
      setContent('');
      setSelectedMood(null);
    }
    setPassword('');
    setUnlockError('');
    setShowPasswordPromptForLocking(false);
  }, [entry, isOpen]);
  
  const handleSave = () => {
    if (selectedMood === Mood.Trash && (entry?.mood !== Mood.Trash || !entry.isLocked)) {
        setShowPasswordPromptForLocking(true);
        return;
    }

    if (title && content && selectedMood) {
        onSave({
            id: entry?.id || crypto.randomUUID(),
            date: format(date, 'yyyy-MM-dd'),
            title,
            content,
            mood: selectedMood,
            isLocked: selectedMood === Mood.Trash,
            password: selectedMood === Mood.Trash ? entry?.password : undefined,
        });
    }
  };

  const handleLockAndSave = () => {
    if (!password) {
        alert("비밀번호를 입력해주세요.");
        return;
    }
    if (title && content && selectedMood === Mood.Trash) {
        onSave({
            id: entry?.id || crypto.randomUUID(),
            date: format(date, 'yyyy-MM-dd'),
            title,
            content,
            mood: Mood.Trash,
            isLocked: true,
            password: password,
        });
    }
  };

  const handleUnlock = () => {
    if (entry?.password === password) {
      setIsLockedView(false);
      setIsUnlocked(true);
      setUnlockError('');
    } else {
      setUnlockError('비밀번호가 틀렸습니다.');
    }
  };

  const handleDelete = () => {
      if (window.confirm('일기를 지우시겠습니까')) {
          onDelete(format(date, 'yyyy-MM-dd'));
      }
  }

  if (!isOpen) return null;

  const renderContent = () => {
    if (isLockedView && !isUnlocked) {
      return (
        <div className="p-4 bg-gray-100 dark:bg-gray-700/50 rounded-lg space-y-3 animate-fadeIn text-center">
            <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-200">잠긴 일기</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">내용을 보려면 비밀번호를 입력하세요.</p>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              onKeyPress={(e) => e.key === 'Enter' && handleUnlock()}
              placeholder="비밀번호" 
              className="w-full max-w-xs mx-auto px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {unlockError && <p className="text-red-500 text-sm mt-1">{unlockError}</p>}
        </div>
      );
    }
    
    if (showPasswordPromptForLocking) {
        return (
            <div className="p-4 bg-blue-100 dark:bg-blue-900/50 rounded-lg space-y-3 animate-fadeIn text-center">
                <h3 className="font-semibold text-lg text-blue-800 dark:text-blue-200">일기 잠그기</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">이 일기를 잠그려면 비밀번호를 설정하세요.</p>
                <input 
                  type="password" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  onKeyPress={(e) => e.key === 'Enter' && handleLockAndSave()}
                  placeholder="새 비밀번호 설정" 
                  className="w-full max-w-xs mx-auto px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>
        );
    }

    return (
      <>
        <div className="grid grid-cols-5 gap-3">
           {moodButtons.map(item => (
              <button key={item.mood} onClick={() => setSelectedMood(item.mood)} className={`p-3 rounded-lg text-white font-semibold flex flex-col items-center justify-center gap-2 transition-transform duration-200 ${item.color} ${item.hoverColor} ${selectedMood === item.mood ? 'ring-4 ring-offset-2 dark:ring-offset-gray-800 ring-blue-500' : ''} hover:scale-105`}>
                 <span className="text-2xl">{item.emoji}</span>
                 <span>{item.text}</span>
              </button>
           ))}
        </div>
        <div className="space-y-4">
          <input type="text" placeholder="제목" value={title} onChange={e => setTitle(e.target.value)} className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"/>
          <textarea placeholder="내용" value={content} onChange={e => setContent(e.target.value)} rows={5} className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"></textarea>
        </div>
      </>
    );
  };
  
  const renderFooter = () => {
      if (isLockedView && !isUnlocked) {
          return <button onClick={handleUnlock} className="px-6 py-2 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600 transition-colors disabled:bg-blue-300" disabled={!password}>잠금 해제</button>;
      }
      if (showPasswordPromptForLocking) {
          return <button onClick={handleLockAndSave} className="px-6 py-2 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600 transition-colors disabled:bg-blue-300" disabled={!password}>확인 및 저장</button>;
      }
      return <button onClick={handleSave} className="px-6 py-2 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600 transition-colors disabled:bg-blue-300" disabled={!title || !content || !selectedMood}>등록</button>;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col animate-scaleIn">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{format(date, 'yyyy년 M월 d일')}</h2>
            <div className="flex items-center gap-2 mt-1 text-sm text-gray-500 dark:text-gray-400">
               {loading && <span>Loading weather...</span>}
               {error && <span>{error}</span>}
               {weather && (
                  <>
                     <WeatherIcon description={weather.description} className="w-5 h-5"/>
                     <span>{weather.temp}°C, {weather.description}</span>
                  </>
               )}
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-3xl">&times;</button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto">
          {renderContent()}
        </div>

        <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end items-center relative">
            {entry && isUnlocked && !showPasswordPromptForLocking && (
                 <button onClick={handleDelete} className="absolute left-6 p-2 text-gray-500 hover:text-red-500 hover:bg-red-100 dark:hover:bg-red-800/50 rounded-full transition-colors" aria-label="Delete entry">
                    <TrashIcon className="w-5 h-5"/>
                </button>
            )}
            {renderFooter()}
        </div>
      </div>
    </div>
  );
};

export default DiaryModal;
