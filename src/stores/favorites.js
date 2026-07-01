import { defineStore } from 'pinia';
import { favoritesApi } from '../services/api';
import { useAuthStore } from './auth';

export const useFavoritesStore = defineStore('favorites', {
  state: () => ({ ids: new Set(), items: [], loaded: false, error: '' }),
  getters: {
    isFavorite: (state) => (movieId) => state.ids.has(Number(movieId)),
  },
  actions: {
    async load() {
      const auth = useAuthStore();
      if (!auth.user) return;
      this.error = '';
      const res = await favoritesApi.list(auth.user.id);
      if (res.ok) {
        this.items = res.data.favorites;
        this.ids = new Set(this.items.map((f) => f.movieId));
      } else {
        this.error = res.message;
      }
      this.loaded = true;
    },
    async toggle(movie) {
      const auth = useAuthStore();
      if (!auth.user) return;
      const id = Number(movie.id ?? movie.movieId);
      if (this.ids.has(id)) {
        const res = await favoritesApi.remove(id, auth.user.id);
        if (res.ok) {
          this.ids.delete(id);
          this.items = this.items.filter((f) => f.movieId !== id);
        } else {
          this.error = res.message;
        }
      } else {
        const res = await favoritesApi.add({
          userId: auth.user.id,
          movieId: id,
          title: movie.title,
          posterPath: movie.poster_path ?? movie.posterPath ?? null,
        });
        if (res.ok) {
          this.ids.add(id);
          this.items.unshift(res.data.favorite);
        } else {
          this.error = res.message;
        }
      }
    },
  },
});
