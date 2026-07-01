import { defineStore } from 'pinia';

const STORAGE_KEY = 'auth:user';

function loadUser() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: loadUser(),
  }),
  getters: {
    isAuthenticated: (state) => state.user !== null,
    username: (state) => state.user?.username || '',
  },
  actions: {
    login(user) {
      this.user = user;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    },
    logout() {
      this.user = null;
      localStorage.removeItem(STORAGE_KEY);
    },
  },
});
