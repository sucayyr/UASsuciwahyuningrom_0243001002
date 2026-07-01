<script setup>
const props = defineProps({
  modelValue: { type: Number, default: 0 },
  readonly: { type: Boolean, default: false },
  max: { type: Number, default: 5 },
});
const emit = defineEmits(['update:modelValue']);
function set(n) { if (!props.readonly) emit('update:modelValue', n); }
</script>

<template>
  <div class="stars" :class="{ readonly }">
    <span
      v-for="n in max" :key="n"
      class="star" :class="{ filled: n <= modelValue }"
      @click="set(n)"
    >★</span>
  </div>
</template>

<style scoped>
.stars { display: inline-flex; gap: 2px; font-size: 1.4rem; color: #555; }
.star { cursor: pointer; }
.stars.readonly .star { cursor: default; }
.star.filled { color: #f5c518; }
</style>
