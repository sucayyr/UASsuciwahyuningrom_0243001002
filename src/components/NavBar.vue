<script setup>
import { ref } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const auth = useAuthStore();
const q = ref('');
const menuOpen = ref(false);

function submitSearch() {
  const query = q.value.trim();
  if (query) {
    router.push({ name: 'search', query: { q: query } });
    menuOpen.value = false;
  }
}
function logout() {
  auth.logout();
  router.push({ name: 'login' });
}
function closeMenu() {
  menuOpen.value = false;
}
</script>

<template>
  <nav class="navbar">
    <div class="bar">
      <RouterLink to="/movies" class="brand" @click="closeMenu">🎬 MovieDB</RouterLink>
      <form class="search" @submit.prevent="submitSearch">
        <input v-model="q" type="search" placeholder="Cari film..." />
      </form>
      <button
        class="hamburger"
        :aria-expanded="menuOpen"
        aria-label="Menu"
        @click="menuOpen = !menuOpen"
      >
        <span></span><span></span><span></span>
      </button>
      <div class="links">
        <RouterLink to="/movies">Beranda</RouterLink>
        <RouterLink to="/movies/browse">Jelajah</RouterLink>
        <RouterLink to="/favorites">Favorit</RouterLink>
        <span class="user">{{ auth.username }}</span>
        <button class="logout" @click="logout">Keluar</button>
      </div>
    </div>

    <div class="links links-mobile" :class="{ open: menuOpen }">
      <RouterLink to="/movies" @click="closeMenu">Beranda</RouterLink>
      <RouterLink to="/movies/browse" @click="closeMenu">Jelajah</RouterLink>
      <RouterLink to="/favorites" @click="closeMenu">Favorit</RouterLink>
      <span class="user">{{ auth.username }}</span>
      <button class="logout" @click="logout">Keluar</button>
    </div>
  </nav>
</template>

<style scoped>
.navbar { background: #111; color: #fff; position: sticky; top: 0; z-index: 10; padding: 0.75rem 1rem; }
.bar { display: flex; align-items: center; gap: 1rem; }
.brand { font-weight: bold; text-decoration: none; color: #f5c518; white-space: nowrap; }
.search { flex: 1; min-width: 0; }
.search input { width: 100%; max-width: 400px; padding: 0.4rem 0.6rem; border-radius: 6px; border: 1px solid #333; background: #222; color: #fff; }
.links { display: flex; align-items: center; gap: 1rem; }
.links a { color: #ddd; text-decoration: none; white-space: nowrap; }
.links a.router-link-active { color: #fff; font-weight: 600; }
.user { color: #888; white-space: nowrap; }
button { cursor: pointer; padding: 0.35rem 0.7rem; }
.logout { background: #222; color: #fff; border: 1px solid #333; border-radius: 6px; }

/* hamburger hidden on desktop */
.hamburger { display: none; flex-direction: column; justify-content: center; gap: 4px; background: none; border: none; padding: 0.4rem; }
.hamburger span { display: block; width: 22px; height: 2px; background: #fff; border-radius: 2px; }

/* mobile dropdown hidden on desktop */
.links-mobile { display: none; }

@media (max-width: 768px) {
  .bar .links { display: none; }
  .hamburger { display: flex; }
  .links-mobile { display: flex; flex-direction: column; align-items: flex-start; gap: 0.75rem; overflow: hidden; max-height: 0; transition: max-height 0.25s ease, margin 0.25s ease; }
  .links-mobile.open { max-height: 320px; margin-top: 0.75rem; }
  .links-mobile .logout { align-self: stretch; text-align: left; }
}

@media (max-width: 480px) {
  .search input { max-width: none; }
  .brand { font-size: 0.95rem; }
}
</style>
