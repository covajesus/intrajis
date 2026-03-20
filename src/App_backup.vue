<template>
  <div id="app">
    <RecoverPassword v-if="route.path === '/recover_password'" />
    <RouterView v-else-if="accessToken" />
    <Login v-else />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter, RouterView } from 'vue-router';
import Login from './views/Login.vue';
import RecoverPassword from './views/RecoverPassword.vue';

const route = useRoute();
const router = useRouter();

const accessToken = ref<string | null>(null);

onMounted(() => {
  // Get token from localStorage
  accessToken.value = localStorage.getItem('accessToken');
});
</script>

<style>
#app {
  height: 100vh;
}
</style>
