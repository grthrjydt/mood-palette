
import React from 'react';
import { format, endOfMonth, endOfWeek, addMonths, eachDayOfInterval, isSameMonth, isToday, getDay } from 'date-fns';
import { DiaryEntry, Mood, MoodColors } from '../types';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons';

interface CalendarProps {
  currentDate: Date;
  setCurrentDate: (date: Date) => void;
  onDateClick: (date: Date) => void;
  entries: Record<string, DiaryEntry>;
  isLoggedIn: boolean;
}

const Calendar: React.FC<CalendarProps> = ({ currentDate, setCurrentDate, onDateClick, entries, isLoggedIn }) => {
  const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const monthEnd = endOfMonth(monthStart);
  const startDate = new Date(monthStart);
  startDate.setDate(startDate.getDate() - getDay(startDate));
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getMoodColorClass = (mood: Mood) => {
    const color = MoodColors[mood];
    return `${color.light} ${color.dark}`;
  };

  return (
    <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-4 sm:p-6 transition-colors duration-300">
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => {
          const newDate = new Date(currentDate);
          newDate.setMonth(newDate.getMonth() - 1);
          setCurrentDate(newDate);
        }} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
          <ChevronLeftIcon className="w-6 h-6" />
        </button>
        <h2 className="text-xl font-bold text-center">
          {format(currentDate, 'MMMM yyyy')}
        </h2>
        <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
          <ChevronRightIcon className="w-6 h-6" />
        </button>
      </div>
      {!isLoggedIn && (
        <div className="text-center mb-4 p-3 bg-blue-100 dark:bg-blue-900/50 rounded-lg text-sm text-blue-700 dark:text-blue-200">
          로그인을 해주세요!
        </div>
      )}
      <div className="grid grid-cols-7 gap-1 text-center font-semibold text-sm text-gray-500 dark:text-gray-400 mb-2">
        {weekdays.map(day => <div key={day}>{day}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {days.map(day => {
          const dateKey = format(day, 'yyyy-MM-dd');
          const entry = entries[dateKey];
          const isCurrentMonth = isSameMonth(day, monthStart);
          const isTodaysDate = isToday(day);

          return (
            <div
              key={day.toString()}
              onClick={() => onDateClick(day)}
              className={`
                aspect-square rounded-lg p-2 flex flex-col cursor-pointer transition-all duration-200 ease-in-out
                ${isCurrentMonth ? 'bg-gray-50 dark:bg-gray-700/50' : 'bg-gray-100/50 dark:bg-gray-800/50 text-gray-400 dark:text-gray-500'}
                hover:shadow-md hover:scale-105
                ${entry ? getMoodColorClass(entry.mood) : ''}
              `}
            >
              <span className={`
                self-end flex items-center justify-center text-sm font-medium
                ${isTodaysDate ? 'bg-blue-500 text-white rounded-full w-7 h-7' : ''}
              `}>
                {format(day, 'd')}
              </span>
              {entry && (
                <div className="flex-grow flex items-center justify-center overflow-hidden">
                    <p className={`text-base font-bold text-center ${MoodColors[entry.mood].text}`}>
                    {entry.title.length > 20 ? `${entry.title.substring(0, 20)}...` : entry.title}
                    </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Calendar;