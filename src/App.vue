<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from './stores/auth';
import NavBar from './components/NavBar.vue';

const route = useRoute();
const auth = useAuthStore();
const showNav = computed(() => auth.isAuthenticated && route.meta.requiresAuth);
</script>

<template>
  <NavBar v-if="showNav" />
  <RouterView />
</template>
