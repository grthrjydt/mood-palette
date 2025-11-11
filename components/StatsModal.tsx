import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { DiaryEntry, Mood, MoodHexColors } from '../types';
import { format, isSameMonth, addMonths } from 'date-fns';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons';

interface StatsPageProps {
  entries: DiaryEntry[];
  onBack: () => void;
  initialDate: Date;
}

const StatsPage: React.FC<StatsPageProps> = ({ entries, onBack, initialDate }) => {
  const [currentDate, setCurrentDate] = useState(initialDate);
  const monthEntries = entries.filter(entry => {
    const parts = entry.date.split('-').map(Number);
    const entryDate = new Date(parts[0], parts[1] - 1, parts[2]);
    return isSameMonth(entryDate, currentDate);
  });

  const moodCounts = monthEntries.reduce((acc, entry) => {
    acc[entry.mood] = (acc[entry.mood] || 0) + 1;
    return acc;
  }, {} as Record<Mood, number>);

  const data = Object.values(Mood).map(mood => ({
    name: mood,
    count: moodCounts[mood] || 0,
    color: MoodHexColors[mood],
  }));
  
  const hasData = monthEntries.length > 0;

  return (
    <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-4 sm:p-6 transition-colors duration-300 animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 text-sm font-semibold">
          <ChevronLeftIcon className="w-5 h-5" />
          <span>뒤로</span>
        </button>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">월간 감정 통계</h2>
        <div className="w-24"></div>
      </div>

      <div className="flex items-center justify-center mb-4">
        <button onClick={() => {
          const newDate = new Date(currentDate);
          newDate.setMonth(newDate.getMonth() - 1);
          setCurrentDate(newDate);
        }} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
          <ChevronLeftIcon className="w-6 h-6" />
        </button>
        <h3 className="text-xl font-bold text-center mx-4 w-48">
          {format(currentDate, 'yyyy년 MMMM')}
        </h3>
        <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
          <ChevronRightIcon className="w-6 h-6" />
        </button>
      </div>

      <div className="h-96">
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <XAxis dataKey="name" stroke={document.documentElement.classList.contains('dark') ? '#9ca3af' : '#4b5563'}/>
              <YAxis allowDecimals={false} stroke={document.documentElement.classList.contains('dark') ? '#9ca3af' : '#4b5563'}/>
              <Tooltip
                  cursor={{ fill: 'rgba(128, 128, 128, 0.1)' }}
                  contentStyle={{
                      backgroundColor: document.documentElement.classList.contains('dark') ? '#374151' : '#ffffff',
                      borderColor: document.documentElement.classList.contains('dark') ? '#4b5563' : '#d1d5db',
                      borderRadius: '0.5rem'
                  }}
              />
              <Bar dataKey="count">
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
            <p>이번 달에 기록된 감정이 없습니다.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatsPage;