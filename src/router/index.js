import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import LoginForm from '../components/LoginForm.vue';
import RegisterForm from '../components/RegisterForm.vue';
import ForgotPassword from '../components/ForgotPassword.vue';
import ResetPassword from '../components/ResetPassword.vue';
import MoviesHome from '../components/MoviesHome.vue';
import SearchResults from '../components/SearchResults.vue';
import BrowsePage from '../components/BrowsePage.vue';
import MovieDetail from '../components/MovieDetail.vue';
import FavoritesPage from '../components/FavoritesPage.vue';

const routes = [
  { path: '/', redirect: '/movies' },
  { path: '/login', name: 'login', component: LoginForm },
  { path: '/register', name: 'register', component: RegisterForm },
  { path: '/forgot-password', name: 'forgot-password', component: ForgotPassword },
  { path: '/reset-password', name: 'reset-password', component: ResetPassword },
  { path: '/movies', name: 'movies', component: MoviesHome, meta: { requiresAuth: true } },
  { path: '/movies/search', name: 'search', component: SearchResults, meta: { requiresAuth: true } },
  { path: '/movies/browse', name: 'browse', component: BrowsePage, meta: { requiresAuth: true } },
  { path: '/movies/:id', name: 'movie-detail', component: MovieDetail, meta: { requiresAuth: true } },
  { path: '/favorites', name: 'favorites', component: FavoritesPage, meta: { requiresAuth: true } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  const authStore = useAuthStore();
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'login' };
  }
  if (to.name === 'login' && authStore.isAuthenticated) {
    return { name: 'movies' };
  }
  return true;
});

export default router;
