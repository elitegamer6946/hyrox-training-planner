import * as SecureStore from "expo-secure-store";

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";
const TOKEN_KEY = "hyrox_auth_token";
const USER_KEY = "hyrox_auth_user";

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Exercise {
  name: string;
  sets?: number;
  reps?: string;
  duration?: string;
  distance?: string;
  notes?: string;
}

export interface Workout {
  id: string;
  title: string;
  description: string;
  scheduledDate: string;
  workoutType: string;
  estimatedMinutes: number;
  intensity: string;
  completed: boolean;
  exercises: Exercise[];
  weekNumber: number;
  notes?: string | null;
  rating?: number | null;
}

class ApiClient {
  private token: string | null = null;

  async init() {
    this.token = await SecureStore.getItemAsync(TOKEN_KEY);
  }

  async setSession(token: string, user: User) {
    this.token = token;
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
  }

  async clearToken() {
    this.token = null;
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
  }

  async getStoredUser(): Promise<User | null> {
    const raw = await SecureStore.getItemAsync(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }

  async getMe() {
    return this.request<{ user: User }>("/api/auth/mobile/me");
  }

  getToken() {
    return this.token;
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error ?? `Request failed (${response.status})`);
    }

    return data as T;
  }

  async login(email: string, password: string) {
    const data = await this.request<{ token: string; user: User }>("/api/auth/mobile/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    await this.setSession(data.token, data.user);
    return data.user;
  }

  async register(name: string, email: string, password: string) {
    const data = await this.request<{ token: string; user: User }>("/api/auth/mobile/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
    await this.setSession(data.token, data.user);
    return data.user;
  }

  async getDashboard() {
    return this.request<{
      needsOnboarding: boolean;
      profile?: { fitnessLevel: string; raceDate: string };
      plan?: { phase: string; raceDate: string; daysToRace: number };
      stats?: { completed: number; total: number; completionRate: number; missed: number };
      todaysWorkout?: Workout | null;
      upcoming?: Workout[];
      notifications?: Array<{ id: string; title: string; message: string }>;
    }>("/api/dashboard");
  }

  async submitOnboarding(payload: Record<string, unknown>) {
    return this.request<{ planId: string; workoutCount: number }>("/api/onboarding", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async getWorkouts() {
    return this.request<{ workouts: Workout[] }>("/api/workouts");
  }

  async completeWorkout(id: string, notes?: string, rating?: number) {
    return this.request<Workout>(`/api/workouts/${id}/complete`, {
      method: "POST",
      body: JSON.stringify({ notes, rating }),
    });
  }

  async getProgress() {
    return this.request<{
      weeklyProgress: Array<{ week: string; completed: number; scheduled: number; rate: number }>;
      typeBreakdown: Array<{ type: string; completed: number; scheduled: number }>;
      completedWorkouts: Array<{ date: string; title: string; rating: number | null; type: string }>;
      avgRating: string | null;
      totalCompleted: number;
    }>("/api/progress");
  }

  async getCoachMessages() {
    return this.request<{ messages: Array<{ id: string; role: string; content: string }> }>(
      "/api/coach"
    );
  }

  async sendCoachMessage(message: string) {
    return this.request<{ reply: string }>("/api/coach", {
      method: "POST",
      body: JSON.stringify({ message }),
    });
  }
}

export const api = new ApiClient();
