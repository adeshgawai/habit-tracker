export interface Habit {
  id: string;
  name: string;
  color: string;
  category?: string;
  createdAt: number;
}

export interface Completion {
  habitId: string;
  date: string; // YYYY-MM-DD
}
