import { create } from "zustand";

interface VideoCallState {
  token: string | null;

  setToken: (token: string) => void;
  removeToken: () => void;
}

export const useVideoCallStore = create<VideoCallState>((set, get) => ({
  token: null,
  setToken: (token: string) => set({ token }),
  removeToken: () => set({ token: null }),
}));
