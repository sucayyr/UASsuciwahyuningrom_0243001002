<script setup>
const props = defineProps({ page: Number, totalPages: Number });
const emit = defineEmits(['change']);
// TMDB caps paging at 500.
const cap = (n) => Math.min(n, 500);
function go(p) { if (p >= 1 && p <= cap(props.totalPages) && p !== props.page) emit('change', p); }
</script>

<template>
  <div class="pagination" v-if="totalPages > 1">
    <button :disabled="page <= 1" @click="go(page - 1)">‹ Sebelumnya</button>
    <span>Halaman {{ page }} / {{ cap(totalPages) }}</span>
    <button :disabled="page >= cap(totalPages)" @click="go(page + 1)">Berikutnya ›</button>
  </div>
</template>

<style scoped>
.pagination { display: flex; gap: 1rem; align-items: center; justify-content: center; padding: 1.5rem 0; }
button { padding: 0.4rem 0.8rem; cursor: pointer; }
button:disabled { opacity: 0.4; cursor: default; }
</style>
