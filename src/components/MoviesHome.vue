<script setup>
import { ref, onMounted } from 'vue';
import { moviesApi } from '../services/api';
import { useFavoritesStore } from '../stores/favorites';
import MovieRow from './MovieRow.vue';
import LoadingSpinner from './LoadingSpinner.vue';

const popular = ref([]);
const topRated = ref([]);
const nowPlaying = ref([]);
const loading = ref(true);
const error = ref('');

onMounted(async () => {
  useFavoritesStore().load();
  const [p, t, n] = await Promise.all([
    moviesApi.popular(),
    moviesApi.topRated(),
    moviesApi.nowPlaying(),
  ]);
  if (p.ok) popular.value = p.data.results;
  if (t.ok) topRated.value = t.data.results;
  if (n.ok) nowPlaying.value = n.data.results;
  if (!p.ok && !t.ok && !n.ok) error.value = p.message;
  loading.value = false;
});
</script>

<template>
  <main>
    <LoadingSpinner v-if="loading" />
    <p v-else-if="error" class="error">{{ error }}</p>
    <template v-else>
      <MovieRow title="Populer" :movies="popular" />
      <MovieRow title="Rating Tertinggi" :movies="topRated" />
      <MovieRow title="Sedang Tayang" :movies="nowPlaying" />
    </template>
  </main>
</template>

<style scoped>
.error { padding: 2rem; text-align: center; color: #e50914; }
</style>
