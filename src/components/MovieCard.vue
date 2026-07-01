<script setup>
import { RouterLink } from 'vue-router';
import { posterUrl } from '../config';
import { useFavoritesStore } from '../stores/favorites';

const props = defineProps({ movie: { type: Object, required: true } });
const favorites = useFavoritesStore();
const id = props.movie.id ?? props.movie.movieId;

function toggle(e) {
  e.preventDefault();
  favorites.toggle(props.movie);
}
</script>

<template>
  <RouterLink :to="`/movies/${id}`" class="card">
    <img :src="posterUrl(movie.poster_path ?? movie.posterPath)" :alt="movie.title" loading="lazy" />
    <button class="fav" :class="{ active: favorites.isFavorite(id) }" @click="toggle" title="Favorit">♥</button>
    <div class="meta">
      <span class="title">{{ movie.title }}</span>
      <span class="rating" v-if="movie.vote_average">★ {{ movie.vote_average.toFixed(1) }}</span>
    </div>
  </RouterLink>
</template>

<style scoped>
.card { position: relative; display: block; min-width: 0; text-decoration: none; color: inherit; border-radius: 8px; overflow: hidden; background: #1a1a1a; }
.card img { width: 100%; max-width: 100%; height: auto; aspect-ratio: 2/3; object-fit: cover; display: block; }
.fav { position: absolute; top: 8px; right: 8px; border: none; background: rgba(0,0,0,0.6); color: #fff; border-radius: 50%; width: 32px; height: 32px; cursor: pointer; font-size: 1rem; }
.fav.active { color: #e50914; }
.meta { display: flex; justify-content: space-between; gap: 4px; padding: 0.5rem; font-size: 0.85rem; color: #eee; }
.title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rating { color: #f5c518; white-space: nowrap; }
</style>
