<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { authApi } from '../services/api';
import { rules, validate } from '../utils/validation';

const router = useRouter();

const form = reactive({ email: '', newPassword: '', confirmPassword: '' });
const errors = reactive({ email: '', newPassword: '', confirmPassword: '' });
const alert = ref(null);
const loading = ref(false);

async function handleResetPassword() {
  alert.value = null;
  const result = validate({
    email: () => rules.email(form.email),
    newPassword: () => rules.password(form.newPassword),
    confirmPassword: () => rules.confirm(form.confirmPassword, form.newPassword),
  });
  Object.assign(errors, { email: '', newPassword: '', confirmPassword: '' }, result.errors);
  if (!result.valid) return;

  loading.value = true;
  const res = await authApi.resetPassword({ ...form });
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
    <h2>Reset Password</h2>

    <p v-if="alert" :class="`form-alert form-alert--${alert.type}`">{{ alert.message }}</p>

    <form @submit.prevent="handleResetPassword">
      <div class="form-group">
        <label for="email">Email</label>
        <input id="email" v-model.trim="form.email" type="email" placeholder="Email terdaftar" autocomplete="email" />
        <span class="error-msg">{{ errors.email }}</span>
      </div>

      <div class="form-group">
        <label for="new-password">New Password</label>
        <input id="new-password" v-model="form.newPassword" type="password" placeholder="Password baru" autocomplete="new-password" />
        <span class="error-msg">{{ errors.newPassword }}</span>
      </div>

      <div class="form-group">
        <label for="confirm-password">Confirm Password</label>
        <input id="confirm-password" v-model="form.confirmPassword" type="password" autocomplete="new-password" />
        <span class="error-msg">{{ errors.confirmPassword }}</span>
      </div>

      <button class="btn-primary" type="submit" :disabled="loading">
        {{ loading ? 'Memproses...' : 'Reset Password' }}
      </button>

      <span class="auth-links">
        <RouterLink to="/login">Kembali ke login</RouterLink>
      </span>
    </form>
  </div>
</template>
