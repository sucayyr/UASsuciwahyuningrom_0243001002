<template>
  <div class="spinner-wrap"><div class="spinner"></div></div>
</template>

<style scoped>
.spinner-wrap { display: flex; justify-content: center; padding: 2rem; }
.spinner { width: 36px; height: 36px; border: 4px solid #333; border-top-color: #f5c518; border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
