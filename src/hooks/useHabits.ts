'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/utils/supabase';
import { Habit, Completion } from '@/types';
import { calculateStreaks } from '@/utils/streak';
import { formatDate } from '@/utils/date';
import { User } from '@supabase/supabase-js';

const COLORS = [
  '#F43F5E', // Rose
  '#8B5CF6', // Violet
  '#06B6D4', // Cyan
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#6366F1', // Indigo
  '#EC4899', // Pink
];

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isAddingHabit, setIsAddingHabit] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const fetchLocalData = useCallback(() => {
    try {
      const localHabits = localStorage.getItem('guest_habits');
      const localCompletions = localStorage.getItem('guest_completions');

      if (localHabits) {
        const parsed = JSON.parse(localHabits);
        if (Array.isArray(parsed)) {
          const validated = parsed.filter(h => 
            h && 
            typeof h.id === 'string' && 
            typeof h.name === 'string' && 
            typeof h.color === 'string' && 
            typeof h.createdAt === 'number'
          );
          setHabits(validated);
        } else {
          localStorage.removeItem('guest_habits');
        }
      }

      if (localCompletions) {
        const parsed = JSON.parse(localCompletions);
        if (Array.isArray(parsed)) {
          const validated = parsed.filter(c => 
            c && 
            typeof c.habitId === 'string' && 
            typeof c.date === 'string' && 
            /^\d{4}-\d{2}-\d{2}$/.test(c.date)
          );
          setCompletions(validated);
        } else {
          localStorage.removeItem('guest_completions');
        }
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Error parsing local habit data:', error);
      }
    } finally {
      setIsInitialized(true);
    }
  }, []);

  const saveLocalData = useCallback((newHabits: Habit[], newCompletions: Completion[]) => {
    try {
      localStorage.setItem('guest_habits', JSON.stringify(newHabits));
      localStorage.setItem('guest_completions', JSON.stringify(newCompletions));
    } catch (error) {
      console.error('Error saving local habit data:', error);
    }
  }, []);

  const fetchData = useCallback(async () => {
    try {
      console.log('Fetching data from Supabase...');
      const [habitsRes, completionsRes] = await Promise.all([
        supabase.from('habits').select('*').order('created_at', { ascending: true }),
        supabase.from('completions').select('*')
      ]);

      if (habitsRes.error) console.error('Error fetching habits:', habitsRes.error);
      if (completionsRes.error) console.error('Error fetching completions:', completionsRes.error);

      if (habitsRes.data) {
        setHabits(habitsRes.data.map(h => ({
          id: h.id,
          name: h.name,
          color: h.color,
          category: h.category,
          createdAt: new Date(h.created_at).getTime()
        })));
      }

      if (completionsRes.data) {
        setCompletions(completionsRes.data.map(c => ({
          habitId: c.habit_id,
          date: c.date
        })));
      }
      
      setIsInitialized(true);
    } catch (error) {
      console.error('Unexpected error fetching data:', error);
      setIsInitialized(true);
    }
  }, []);

  useEffect(() => {
    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchData();
      } else {
        fetchLocalData();
      }
    }).catch(err => {
      console.error('Supabase session error:', err);
      fetchLocalData();
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchData();
      } else {
        // Switch back to local data on logout
        fetchLocalData();
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchData, fetchLocalData]);

  const addHabit = async (name: string) => {
    const trimmedName = name.trim();
    if (!trimmedName || trimmedName.length > 100) return;

    setIsAddingHabit(true);
    try {
      const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
      
      if (user) {
        const { data, error } = await supabase
          .from('habits')
          .insert([{ name: trimmedName, color: randomColor, user_id: user.id }])
          .select()
          .single();

        if (error && process.env.NODE_ENV === 'development') {
          console.error('Error adding habit:', error);
        }

        if (!error && data) {
          const newHabit: Habit = {
            id: data.id,
            name: data.name,
            color: data.color,
            category: data.category,
            createdAt: new Date(data.created_at).getTime(),
          };
          setHabits([...habits, newHabit]);
        }
      } else {
        const newHabit: Habit = {
          id: crypto.randomUUID(),
          name: trimmedName,
          color: randomColor,
          createdAt: Date.now(),
        };
        const updatedHabits = [...habits, newHabit];
        setHabits(updatedHabits);
        saveLocalData(updatedHabits, completions);
      }
    } finally {
      setIsAddingHabit(false);
    }
  };

  const deleteHabit = async (habitId: string) => {
    if (user) {
      const { error } = await supabase.from('habits').delete().eq('id', habitId);
      if (error && process.env.NODE_ENV === 'development') {
        console.error('Error deleting habit:', error);
      }
      if (!error) {
        setHabits(habits.filter((h) => h.id !== habitId));
        setCompletions(completions.filter((c) => c.habitId !== habitId));
      }
    } else {
      const updatedHabits = habits.filter((h) => h.id !== habitId);
      const updatedCompletions = completions.filter((c) => c.habitId !== habitId);
      setHabits(updatedHabits);
      setCompletions(updatedCompletions);
      saveLocalData(updatedHabits, updatedCompletions);
    }
  };

  const toggleCompletion = async (habitId: string, date: string) => {
    const today = formatDate(new Date());
    if (date > today) return; // Prevent future tracking

    const exists = completions.find((c) => c.habitId === habitId && c.date === date);

    if (user) {
      if (exists) {
        const { error } = await supabase
          .from('completions')
          .delete()
          .eq('habit_id', habitId)
          .eq('date', date);

        if (error && process.env.NODE_ENV === 'development') {
          console.error('Error deleting completion:', error);
        }

        if (!error) {
          setCompletions(prev => prev.filter((c) => !(c.habitId === habitId && c.date === date)));
        }
      } else {
        const { error } = await supabase
          .from('completions')
          .insert([{ habit_id: habitId, date, user_id: user.id }]);

        if (error && process.env.NODE_ENV === 'development') {
          console.error('Error adding completion:', error);
        }

        if (!error) {
          setCompletions(prev => [...prev, { habitId, date }]);
        }
      }
    } else {
      let updatedCompletions;
      if (exists) {
        updatedCompletions = completions.filter((c) => !(c.habitId === habitId && c.date === date));
      } else {
        updatedCompletions = [...completions, { habitId, date }];
      }
      setCompletions(updatedCompletions);
      saveLocalData(habits, updatedCompletions);
    }
  };

  const isCompleted = (habitId: string, date: string) => {
    return completions.some((c) => c.habitId === habitId && c.date === date);
  };

  const getStreaks = (habitId: string, relativeTo?: Date) => {
    return calculateStreaks(habitId, completions, relativeTo);
  };

  const getMomentum = (habitId: string, relativeTo?: Date) => {
    // If a reference date is provided (e.g., viewing a past month), calculate momentum
    // based on the entire month rather than just the last 7 days of that month.
    // If no reference date, stick to the last 7 days for the current live view.
    if (relativeTo) {
      const year = relativeTo.getFullYear();
      const month = relativeTo.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      
      const allMonthDays = Array.from({ length: daysInMonth }, (_, i) => {
        const d = new Date(year, month, i + 1);
        return formatDate(d);
      });

      const count = allMonthDays.filter(date => isCompleted(habitId, date)).length;
      return Math.round((count / daysInMonth) * 100);
    } else {
      const baseDate = new Date();
      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(baseDate);
        d.setDate(d.getDate() - i);
        return formatDate(d);
      });
      
      const count = last7Days.filter(date => isCompleted(habitId, date)).length;
      return Math.round((count / 7) * 100);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  return {
    habits,
    user,
    logout,
    addHabit,
    isAddingHabit,
    deleteHabit,
    toggleCompletion,
    isCompleted,
    getStreaks,
    getMomentum,
    isInitialized,
  };
}
