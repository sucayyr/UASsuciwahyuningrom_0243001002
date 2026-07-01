<script setup>
import { ref, onMounted } from 'vue';
import { moviesApi } from '../services/api';
import MovieGrid from './MovieGrid.vue';
import Pagination from './Pagination.vue';
import LoadingSpinner from './LoadingSpinner.vue';

const genres = ref([]);
const genre = ref('');
const sort = ref('popularity.desc');
const year = ref('');
const movies = ref([]);
const page = ref(1);
const totalPages = ref(1);
const loading = ref(false);
const error = ref('');

const sorts = [
  { value: 'popularity.desc', label: 'Popularitas' },
  { value: 'vote_average.desc', label: 'Rating' },
  { value: 'primary_release_date.desc', label: 'Terbaru' },
  { value: 'revenue.desc', label: 'Pendapatan' },
];

async function run(p = 1) {
  loading.value = true;
  error.value = '';
  const res = await moviesApi.discover({ genre: genre.value, sort: sort.value, year: year.value, page: p });
  if (res.ok) {
    movies.value = res.data.results;
    page.value = res.data.page;
    totalPages.value = res.data.total_pages;
  } else {
    error.value = res.message;
  }
  loading.value = false;
}

function apply() { run(1); }
function change(p) { run(p); window.scrollTo(0, 0); }

onMounted(async () => {
  const g = await moviesApi.genres();
  if (g.ok) genres.value = g.data.genres;
  run(1);
});
</script>

<template>
  <main>
    <div class="filters">
      <select v-model="genre" @change="apply">
        <option value="">Semua genre</option>
        <option v-for="g in genres" :key="g.id" :value="g.id">{{ g.name }}</option>
      </select>
      <select v-model="sort" @change="apply">
        <option v-for="s in sorts" :key="s.value" :value="s.value">{{ s.label }}</option>
      </select>
      <input v-model="year" type="number" placeholder="Tahun" min="1900" max="2100" @change="apply" />
    </div>
    <LoadingSpinner v-if="loading" />
    <p v-else-if="error" class="error">{{ error }}</p>
    <p v-else-if="!movies.length" class="empty">Tidak ada film.</p>
    <template v-else>
      <MovieGrid :movies="movies" />
      <Pagination :page="page" :total-pages="totalPages" @change="change" />
    </template>
  </main>
</template>

<style scoped>
.filters { display: flex; gap: 0.75rem; padding: 1rem; flex-wrap: wrap; }
.filters select, .filters input { padding: 0.4rem 0.6rem; }
.error, .empty { padding: 2rem; text-align: center; }
.error { color: #e50914; }
</style>
