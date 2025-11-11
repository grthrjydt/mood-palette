export enum Mood {
  Happy = 'Happy',
  Sad = 'Sad',
  Calm = 'Calm',
  Joyful = 'Joyful',
  Trash = 'Trash',
}

export const MoodColors: Record<Mood, { light: string; dark: string; text: string }> = {
  [Mood.Happy]: { light: 'bg-pink-200', dark: 'dark:bg-pink-800/70', text: 'text-pink-800 dark:text-pink-200' },
  [Mood.Sad]: { light: 'bg-blue-200', dark: 'dark:bg-blue-800/70', text: 'text-blue-800 dark:text-blue-200' },
  [Mood.Calm]: { light: 'bg-green-200', dark: 'dark:bg-green-800/70', text: 'text-green-800 dark:text-green-200' },
  [Mood.Joyful]: { light: 'bg-yellow-200', dark: 'dark:bg-yellow-800/70', text: 'text-yellow-800 dark:text-yellow-200' },
  [Mood.Trash]: { light: 'bg-gray-400', dark: 'dark:bg-gray-600', text: 'text-gray-800 dark:text-gray-100' },
};

export const MoodHexColors: Record<Mood, string> = {
  [Mood.Happy]: '#f472b6',
  [Mood.Sad]: '#60a5fa',
  [Mood.Calm]: '#4ade80',
  [Mood.Joyful]: '#facc15',
  [Mood.Trash]: '#9ca3af',
};

export interface DiaryEntry {
  id: string;
  user_id?: string;
  date: string;
  title: string;
  content: string;
  mood: Mood;
  isLocked?: boolean;
  password?: string;
  deleted_at?: string | null;
}

export interface DeletedDiaryEntry extends DiaryEntry {
  deleted_at: string; 
}

export interface WeatherData {
  temp: number;
  description: string;
  icon: string;
}
