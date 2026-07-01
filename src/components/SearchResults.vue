<script setup>
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { moviesApi } from '../services/api';
import MovieGrid from './MovieGrid.vue';
import Pagination from './Pagination.vue';
import LoadingSpinner from './LoadingSpinner.vue';

const route = useRoute();
const movies = ref([]);
const page = ref(1);
const totalPages = ref(1);
const loading = ref(false);
const error = ref('');

async function run(q, p) {
  loading.value = true;
  error.value = '';
  const res = await moviesApi.search(q, p);
  if (res.ok) {
    movies.value = res.data.results;
    page.value = res.data.page;
    totalPages.value = res.data.total_pages;
  } else {
    error.value = res.message;
  }
  loading.value = false;
}

watch(() => route.query.q, (q) => { if (q) run(q, 1); }, { immediate: true });
function change(p) { run(route.query.q, p); window.scrollTo(0, 0); }
</script>

<template>
  <main>
    <h1 class="heading">Hasil pencarian: "{{ route.query.q }}"</h1>
    <LoadingSpinner v-if="loading" />
    <p v-else-if="error" class="error">{{ error }}</p>
    <p v-else-if="!movies.length" class="empty">Tidak ada film ditemukan.</p>
    <template v-else>
      <MovieGrid :movies="movies" />
      <Pagination :page="page" :total-pages="totalPages" @change="change" />
    </template>
  </main>
</template>

<style scoped>
.heading { padding: 1rem 1rem 0; }
.error, .empty { padding: 2rem; text-align: center; }
.error { color: #e50914; }
</style>
