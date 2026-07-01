<script setup>
import MovieCard from './MovieCard.vue';
defineProps({ movies: { type: Array, default: () => [] } });
</script>

<template>
  <div class="grid">
    <MovieCard v-for="m in movies" :key="m.id ?? m.movieId" :movie="m" />
  </div>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 1rem; padding: 1rem; }
.grid > * { min-width: 0; }
</style>
