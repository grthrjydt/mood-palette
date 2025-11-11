
import React from 'react';
import { DeletedDiaryEntry, MoodColors } from '../types';
import { formatDistanceToNow } from 'date-fns';
import { ko } from 'date-fns/locale';
import { ChevronLeftIcon, RestoreIcon, XIcon } from './Icons';

interface TrashPageProps {
  deletedEntries: DeletedDiaryEntry[];
  onBack: () => void;
  onRestore: (entryId: string) => void;
  onPermanentlyDelete: (entryId: string) => void;
}

const TrashPage: React.FC<TrashPageProps> = ({ deletedEntries, onBack, onRestore, onPermanentlyDelete }) => {
  return (
    <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-4 sm:p-6 transition-colors duration-300 animate-fadeIn">
       <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 text-sm font-semibold">
          <ChevronLeftIcon className="w-5 h-5" />
          <span>뒤로</span>
        </button>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">지운 일기</h2>
        <div className="w-24"></div> {/* Spacer */}
      </div>
      <div className="space-y-4 max-h-[70vh] overflow-y-auto">
        {deletedEntries.length > 0 ? (
          deletedEntries
            .sort((a, b) => new Date(b.deleted_at).getTime() - new Date(a.deleted_at).getTime())
            .map(entry => (
              <div key={entry.id} className={`p-4 rounded-lg flex justify-between items-center ${MoodColors[entry.mood].light} ${MoodColors[entry.mood].dark}`}>
                <div className="flex-1">
                  <p className={`font-bold ${MoodColors[entry.mood].text}`}>{entry.title}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {entry.date} &middot; {formatDistanceToNow(new Date(entry.deleted_at), { addSuffix: true, locale: ko })} 삭제됨
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => onRestore(entry.id)} className="p-2 rounded-full hover:bg-gray-500/20 transition-colors" aria-label="Restore entry">
                    <RestoreIcon className="w-5 h-5 text-gray-700 dark:text-gray-200"/>
                  </button>
                  <button onClick={() => onPermanentlyDelete(entry.id)} className="p-2 rounded-full hover:bg-red-500/20 transition-colors" aria-label="Permanently delete entry">
                    <XIcon className="w-5 h-5 text-red-600 dark:text-red-400"/>
                  </button>
                </div>
              </div>
            ))
        ) : (
          <div className="flex flex-col items-center justify-center h-48 text-gray-500 dark:text-gray-400">
            <p>지운 일기가 없습니다.</p>
            <div className="mt-4 border border-gray-400 dark:border-gray-600 rounded-md px-4 py-2">
                <p className="text-sm">30일 후 영구 삭제됩니다</p>
            </div>
          </div>
        )}
      </div>
      {deletedEntries.length > 0 && (
        <div className="mt-6 p-4 bg-pink-100 dark:bg-pink-900/30 rounded-lg text-center">
            <p className="text-sm font-medium text-pink-700 dark:text-pink-300">
              휴지통의 일기는 30일 후 영구적으로 삭제됩니다.
            </p>
        </div>
      )}
    </div>
  );
};

export default TrashPage;