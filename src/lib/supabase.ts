import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "Supabase environment variables are not set. " +
    "Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file."
  );
}

export const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "placeholder-key"
);

export type Database = {
  public: {
    Tables: {
      workouts: {
        Row: {
          id: string;
          user_id: string;
          exercise: string;
          muscle_group: string;
          sets: number;
          reps: number;
          weight: number;
          day_of_week: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          exercise: string;
          muscle_group: string;
          sets: number;
          reps: number;
          weight: number;
          day_of_week: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          exercise?: string;
          muscle_group?: string;
          sets?: number;
          reps?: number;
          weight?: number;
          day_of_week?: string;
          created_at?: string;
        };
      };
    };
  };
};

export type Workout = Database["public"]["Tables"]["workouts"]["Row"];
export type WorkoutInsert = Database["public"]["Tables"]["workouts"]["Insert"];
export type WorkoutUpdate = Database["public"]["Tables"]["workouts"]["Update"];
