<script setup>
import { ref, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import { moviesApi, reviewsApi } from '../services/api';
import { posterUrl, backdropUrl } from '../config';
import { useAuthStore } from '../stores/auth';
import { useFavoritesStore } from '../stores/favorites';
import RatingStars from './RatingStars.vue';
import LoadingSpinner from './LoadingSpinner.vue';

const route = useRoute();
const auth = useAuthStore();
const favorites = useFavoritesStore();

const movie = ref(null);
const reviews = ref([]);
const loading = ref(true);
const error = ref('');

const myRating = ref(0);
const myComment = ref('');
const saving = ref(false);

const trailer = computed(() => {
  const vids = movie.value?.videos?.results || [];
  return vids.find((v) => v.site === 'YouTube' && v.type === 'Trailer')
    || vids.find((v) => v.site === 'YouTube');
});
const cast = computed(() => (movie.value?.credits?.cast || []).slice(0, 10));
const myReview = computed(() => reviews.value.find((r) => r.user?.id === auth.user?.id));

async function loadReviews(id) {
  const res = await reviewsApi.forMovie(id);
  if (res.ok) {
    reviews.value = res.data.reviews;
    const mine = reviews.value.find((r) => r.user?.id === auth.user?.id);
    myRating.value = mine?.rating || 0;
    myComment.value = mine?.comment || '';
  }
}

async function load(id) {
  loading.value = true;
  error.value = '';
  const res = await moviesApi.detail(id);
  if (res.ok) {
    movie.value = res.data;
    await loadReviews(id);
  } else {
    error.value = res.message;
  }
  loading.value = false;
}

async function saveReview() {
  if (!myRating.value) { error.value = 'Pilih rating dulu.'; return; }
  saving.value = true;
  const res = await reviewsApi.save({
    userId: auth.user.id,
    movieId: movie.value.id,
    rating: myRating.value,
    comment: myComment.value,
    title: movie.value.title,
    posterPath: movie.value.poster_path,
  });
  if (res.ok) await loadReviews(movie.value.id);
  else error.value = res.message;
  saving.value = false;
}

async function deleteReview() {
  const res = await reviewsApi.remove(movie.value.id, auth.user.id);
  if (res.ok) {
    myRating.value = 0;
    myComment.value = '';
    await loadReviews(movie.value.id);
  } else error.value = res.message;
}

watch(() => route.params.id, (id) => load(id), { immediate: true });
</script>

<template>
  <main>
    <LoadingSpinner v-if="loading" />
    <p v-else-if="error && !movie" class="error">{{ error }}</p>
    <template v-else-if="movie">
      <div
        class="hero"
        :style="movie.backdrop_path ? { backgroundImage: `url(${backdropUrl(movie.backdrop_path)})` } : {}"
      >
        <div class="hero-inner">
          <img class="poster" :src="posterUrl(movie.poster_path)" :alt="movie.title" />
          <div class="info">
            <h1>{{ movie.title }}
              <span class="year" v-if="movie.release_date">({{ movie.release_date.slice(0, 4) }})</span>
            </h1>
            <p class="tagline" v-if="movie.tagline">{{ movie.tagline }}</p>
            <p class="genres">{{ (movie.genres || []).map((g) => g.name).join(', ') }}</p>
            <p class="tmdb-rating" v-if="movie.vote_average">
              ★ {{ movie.vote_average.toFixed(1) }} <small>({{ movie.vote_count }} suara)</small>
            </p>
            <button class="fav" :class="{ active: favorites.isFavorite(movie.id) }" @click="favorites.toggle(movie)">
              {{ favorites.isFavorite(movie.id) ? '♥ Favorit' : '♡ Tambah favorit' }}
            </button>
            <p class="overview">{{ movie.overview }}</p>
          </div>
        </div>
      </div>

      <section class="block" v-if="trailer">
        <h2>Trailer</h2>
        <div class="video">
          <iframe :src="`https://www.youtube.com/embed/${trailer.key}`" allowfullscreen frameborder="0"></iframe>
        </div>
      </section>

      <section class="block" v-if="cast.length">
        <h2>Pemeran</h2>
        <div class="cast">
          <div class="cast-item" v-for="c in cast" :key="c.id">
            <img :src="posterUrl(c.profile_path, 'w185')" :alt="c.name" />
            <span class="name">{{ c.name }}</span>
            <span class="char">{{ c.character }}</span>
          </div>
        </div>
      </section>

      <section class="block">
        <h2>Ulasan Anda</h2>
        <div class="my-review">
          <RatingStars v-model="myRating" />
          <textarea v-model="myComment" placeholder="Tulis ulasan (opsional)..." rows="3"></textarea>
          <div class="actions">
            <button @click="saveReview" :disabled="saving">{{ myReview ? 'Perbarui' : 'Kirim' }} ulasan</button>
            <button v-if="myReview" class="del" @click="deleteReview">Hapus</button>
          </div>
          <p v-if="error" class="error">{{ error }}</p>
        </div>
      </section>

      <section class="block" v-if="reviews.length">
        <h2>Ulasan komunitas ({{ reviews.length }})</h2>
        <div class="review" v-for="r in reviews" :key="r.id">
          <div class="review-head">
            <strong>{{ r.user?.username || 'Anonim' }}</strong>
            <RatingStars :model-value="r.rating" readonly />
          </div>
          <p v-if="r.comment">{{ r.comment }}</p>
        </div>
      </section>
    </template>
  </main>
</template>

<style scoped>
.hero { background-size: cover; background-position: center; }
.hero-inner { display: flex; gap: 1.5rem; padding: 2rem 1rem; background: rgba(0, 0, 0, 0.75); flex-wrap: wrap; color: #fff; }
.poster { width: 220px; border-radius: 8px; }
.info { flex: 1; min-width: 260px; }
.info h1 { margin: 0 0 0.25rem; }
.year { color: #aaa; font-weight: normal; }
.tagline { font-style: italic; color: #ccc; }
.tmdb-rating { color: #f5c518; }
.fav { cursor: pointer; padding: 0.5rem 1rem; margin: 0.5rem 0; border: none; border-radius: 6px; background: #333; color: #fff; }
.fav.active { background: #e50914; }
.overview { line-height: 1.5; }
.block { padding: 1.5rem 1rem; }
.block h2 { margin: 0 0 0.75rem; }
.video { position: relative; padding-top: 56.25%; }
.video iframe { position: absolute; inset: 0; width: 100%; height: 100%; }
.cast { display: flex; gap: 1rem; overflow-x: auto; }
.cast-item { flex: 0 0 100px; display: flex; flex-direction: column; font-size: 0.8rem; }
.cast-item img { width: 100px; height: 150px; object-fit: cover; border-radius: 6px; }
.name { font-weight: 600; margin-top: 4px; }
.char { color: #888; }
.my-review { display: flex; flex-direction: column; gap: 0.5rem; max-width: 500px; }
.my-review textarea { padding: 0.5rem; }
.actions { display: flex; gap: 0.5rem; }
.actions button { cursor: pointer; padding: 0.4rem 0.9rem; }
.del { background: #822; color: #fff; border: none; border-radius: 4px; }
.review { border-top: 1px solid #333; padding: 0.75rem 0; }
.review-head { display: flex; gap: 1rem; align-items: center; }
.error { color: #e50914; }
</style>
