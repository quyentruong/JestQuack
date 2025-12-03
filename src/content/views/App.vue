<script setup lang="ts">
import DuckAnimation from '@/components/DuckAnimation.vue';
</script>

<template>
  <div class="popup-container">    
    <DuckAnimation />
  </div>
</template>

<style scoped>
.duck-animation {
  width: 120px;
  height: 40px;
  margin-top: 1rem;
  display: flex;
  align-items: center;
  justify-content: flex-start;
}
.popup-container {
  position: fixed;
  left: 0;
  bottom: 0;
  margin: 2.25rem;
}

</style>
