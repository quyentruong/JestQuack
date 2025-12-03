<template>
  <div class="duck-animation">
    <img :src="duckGifUrl" alt="Duck Animation" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';

const duckGifUrl = ref('');

onMounted(() => {
  // Use chrome.runtime.getURL for extension asset loading
  duckGifUrl.value = chrome.runtime.getURL('img/duckrun.gif');
});
</script>

<style scoped>
.duck-animation {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}
.duck-animation img {
  max-width: 80px;
  height: auto;
}
</style>
