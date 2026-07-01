<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { authApi } from '../services/api';
import { rules, validate } from '../utils/validation';

const router = useRouter();

const form = reactive({ username: '', email: '', password: '', confirmPassword: '' });
const errors = reactive({ username: '', email: '', password: '', confirmPassword: '' });
const alert = ref(null);
const loading = ref(false);

async function handleRegister() {
  alert.value = null;
  const result = validate({
    username: () => rules.username(form.username),
    email: () => rules.email(form.email),
    password: () => rules.password(form.password),
    confirmPassword: () => rules.confirm(form.confirmPassword, form.password),
  });
  Object.assign(errors, { username: '', email: '', password: '', confirmPassword: '' }, result.errors);
  if (!result.valid) return;

  loading.value = true;
  const res = await authApi.register({ ...form });
  loading.value = false;

  if (!res.ok) {
    if (res.errors) Object.assign(errors, res.errors);
    alert.value = { type: 'error', message: res.message };
    return;
  }

  alert.value = { type: 'success', message: `${res.message} Mengarahkan ke login...` };
  setTimeout(() => router.push('/login'), 1200);
}
</script>

<template>
  <div class="auth-card">
    <h2>Register</h2>

    <p v-if="alert" :class="`form-alert form-alert--${alert.type}`">{{ alert.message }}</p>

    <form @submit.prevent="handleRegister">
      <div class="form-group">
        <label for="username">Username</label>
        <input id="username" v-model.trim="form.username" type="text" autocomplete="username" />
        <span class="error-msg">{{ errors.username }}</span>
      </div>

      <div class="form-group">
        <label for="email">Email</label>
        <input id="email" v-model.trim="form.email" type="email" autocomplete="email" />
        <span class="error-msg">{{ errors.email }}</span>
      </div>

      <div class="form-group">
        <label for="password">Password</label>
        <input id="password" v-model="form.password" type="password" autocomplete="new-password" />
        <span class="error-msg">{{ errors.password }}</span>
      </div>

      <div class="form-group">
        <label for="confirm-password">Confirm Password</label>
        <input id="confirm-password" v-model="form.confirmPassword" type="password" autocomplete="new-password" />
        <span class="error-msg">{{ errors.confirmPassword }}</span>
      </div>

      <button class="btn-primary" type="submit" :disabled="loading">
        {{ loading ? 'Memproses...' : 'Register' }}
      </button>

      <span class="auth-links">
        Sudah punya akun? <RouterLink to="/login">Login</RouterLink>
      </span>
    </form>
  </div>
</template>
