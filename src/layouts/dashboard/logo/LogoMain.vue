<template>
  <div class="logo justify-center">
    <RouterLink to="/" aria-label="logo">
      <img src="../../../assets/images/logo.png" height="50">
    </RouterLink>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink } from 'vue-router';
const primary = ref('rgb(var(--v-theme-primary))');
</script>
