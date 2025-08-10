import { create } from "zustand";
import { persist } from "zustand/middleware";
import { UserService } from "../../features/user/application/services/UserService";
import type { User, UserState } from "../../features/user/domain/User";

interface UserStore extends UserState {
  logout: () => Promise<void>;
  setUser: (user: User) => void;
  removeUser: () => void;
  setLoading: (loading: boolean) => void;
  loadUser: () => Promise<void>;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      loadUser: async () => {
        try {
          set({ isLoading: true });
          const userService = UserService.getInstance();
          const user = await userService.getCurrentUser();
          set({ user, isAuthenticated: true });
        } catch (error) {
          console.error("Failed to load user:", error);
          get().removeUser();
        } finally {
          set({ isLoading: false });
        }
      },

      setUser: (user: User) => {
        set({ user, isAuthenticated: true });
      },

      removeUser: () => {
        set({ user: null, isAuthenticated: false });
      },

      logout: async () => {
        set({ isLoading: true });

        try {
          // UserService를 통한 로그아웃 호출
          const userService = UserService.getInstance();
          await userService.logout();
        } catch (error) {
          console.warn("Logout service failed:", error);
        } finally {
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
