<script setup>

import { ref, onMounted, watch } from 'vue'
const theme = ref(localStorage.getItem('theme') || 'light')

onMounted(() => {
  document.documentElement.setAttribute('data-bs-theme', theme.value)
})

watch(theme, (val) => {
  document.documentElement.setAttribute('data-bs-theme', val)
  localStorage.setItem('theme', val)
})

function toggleTheme() {
  theme.value = theme.value === 'light' ? 'dark' : 'light'
}

</script>

<template>
<div class="p-3">
  <button class="btn btn-outline-primary" @click="toggleTheme">
    <i v-if="theme === 'light'" class="bi bi-moon-fill me-2" aria-hidden="true"></i>
    <i v-else class="bi bi-sun-fill me-2" aria-hidden="true"></i>
    {{ theme === 'light' ? 'Oscuro' : 'Claro' }}
  </button>
</div>

</template>