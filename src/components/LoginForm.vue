<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { authApi } from '../services/api';
import { rules, validate } from '../utils/validation';

const router = useRouter();
const authStore = useAuthStore();

const form = reactive({ username: '', password: '' });
const errors = reactive({ username: '', password: '' });
const alert = ref(null); // { type: 'error' | 'success', message }
const loading = ref(false);

async function handleLogin() {
  alert.value = null;
  const result = validate({
    username: () => rules.username(form.username),
    password: () => rules.password(form.password),
  });
  Object.assign(errors, { username: '', password: '' }, result.errors);
  if (!result.valid) return;

  loading.value = true;
  const res = await authApi.login({ username: form.username, password: form.password });
  loading.value = false;

  if (!res.ok) {
    alert.value = { type: 'error', message: res.message };
    return;
  }

  authStore.login(res.data.user);
  router.push({ name: 'movies' });
}
</script>

<template>
  <div class="auth-card">
    <h2>Login</h2>

    <p v-if="alert" :class="`form-alert form-alert--${alert.type}`">{{ alert.message }}</p>

    <form @submit.prevent="handleLogin">
      <div class="form-group">
        <label for="username">Username</label>
        <input id="username" v-model.trim="form.username" type="text" autocomplete="username" />
        <span class="error-msg">{{ errors.username }}</span>
      </div>

      <div class="form-group">
        <label for="password">Password</label>
        <input id="password" v-model="form.password" type="password" autocomplete="current-password" />
        <span class="error-msg">{{ errors.password }}</span>
      </div>

      <button class="btn-primary" type="submit" :disabled="loading">
        {{ loading ? 'Memproses...' : 'Login' }}
      </button>

      <span class="auth-links">
        Belum punya akun? <RouterLink to="/register">Register</RouterLink>
      </span>
      <span class="auth-links">
        <RouterLink to="/forgot-password">Lupa password?</RouterLink>
      </span>
    </form>
  </div>
</template>
