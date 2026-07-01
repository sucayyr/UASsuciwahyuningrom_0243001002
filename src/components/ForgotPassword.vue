<script setup>
import { reactive, ref } from 'vue';
import { authApi } from '../services/api';
import { rules, validate } from '../utils/validation';

const form = reactive({ email: '' });
const errors = reactive({ email: '' });
const alert = ref(null);
const loading = ref(false);

async function handleForgotPassword() {
  alert.value = null;
  const result = validate({ email: () => rules.email(form.email) });
  Object.assign(errors, { email: '' }, result.errors);
  if (!result.valid) return;

  loading.value = true;
  const res = await authApi.forgotPassword({ email: form.email });
  loading.value = false;

  alert.value = { type: res.ok ? 'success' : 'error', message: res.message };
}
</script>

<template>
  <div class="auth-card">
    <h2>Forgot Password</h2>

    <p v-if="alert" :class="`form-alert form-alert--${alert.type}`">{{ alert.message }}</p>

    <form @submit.prevent="handleForgotPassword">
      <div class="form-group">
        <label for="email">Email</label>
        <input id="email" v-model.trim="form.email" type="email" placeholder="Email terdaftar" autocomplete="email" />
        <span class="error-msg">{{ errors.email }}</span>
      </div>

      <button class="btn-primary" type="submit" :disabled="loading">
        {{ loading ? 'Mengirim...' : 'Kirim Tautan Reset' }}
      </button>

      <span class="auth-links">
        <RouterLink to="/login">Kembali ke login</RouterLink>
      </span>
    </form>
  </div>
</template>
