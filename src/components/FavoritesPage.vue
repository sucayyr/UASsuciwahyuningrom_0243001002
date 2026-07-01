<script setup>
import { onMounted } from 'vue';
import { useFavoritesStore } from '../stores/favorites';
import MovieGrid from './MovieGrid.vue';
import LoadingSpinner from './LoadingSpinner.vue';

const favorites = useFavoritesStore();
onMounted(() => { if (!favorites.loaded) favorites.load(); });
</script>

<template>
  <main>
    <h1 class="heading">Film Favorit</h1>
    <LoadingSpinner v-if="!favorites.loaded" />
    <p v-else-if="favorites.error" class="error">{{ favorites.error }}</p>
    <p v-else-if="!favorites.items.length" class="empty">Belum ada film favorit.</p>
    <MovieGrid
      v-else
      :movies="favorites.items.map((f) => ({ id: f.movieId, movieId: f.movieId, title: f.title, poster_path: f.posterPath }))"
    />
  </main>
</template>

<style scoped>
.heading { padding: 1rem 1rem 0; }
.empty { padding: 2rem; text-align: center; }
.error { padding: 2rem; text-align: center; color: #e50914; }
</style>
