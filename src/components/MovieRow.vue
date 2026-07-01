<script setup>
import MovieCard from './MovieCard.vue';
defineProps({ title: String, movies: { type: Array, default: () => [] } });
</script>

<template>
  <section class="row">
    <h2>{{ title }}</h2>
    <div class="track">
      <div class="cell" v-for="m in movies" :key="m.id"><MovieCard :movie="m" /></div>
    </div>
  </section>
</template>

<style scoped>
.row { padding: 1rem; }
.row h2 { margin: 0 0 0.75rem; font-size: 1.25rem; }
.track { display: flex; gap: 1rem; overflow-x: auto; padding-bottom: 0.5rem; }
.cell { flex: 0 0 150px; min-width: 0; }
</style>
