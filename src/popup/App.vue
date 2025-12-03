
<script setup lang="ts">
import { ref } from 'vue';



const startValue = ref(1);
const endValue = ref(10);
const intervalType = ref('minute'); // 'second' or 'minute'
const autoRun = ref(true);

// Load options from chrome.storage when popup opens
if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
  chrome.storage.local.get(['startValue', 'endValue', 'intervalType', 'autoRun'], (result) => {
    if (typeof result.startValue === 'number') startValue.value = result.startValue;
    if (typeof result.endValue === 'number') endValue.value = result.endValue;
    if (typeof result.intervalType === 'string') intervalType.value = result.intervalType;
    if (typeof result.autoRun === 'boolean') autoRun.value = result.autoRun;
  });
}

function saveOptions() {
  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage && chrome.storage && chrome.storage.local) {
    chrome.storage.local.set({
      startValue: startValue.value,
      endValue: endValue.value,
      intervalType: intervalType.value,
      autoRun: autoRun.value
    }, () => {
      chrome.runtime.sendMessage({
        type: 'SET_INTERVAL_RANGE',
        start: startValue.value,
        end: endValue.value,
        unit: intervalType.value,
        autoRun: autoRun.value
      }, () => {
        window.close();
      });
    });
  } else {
    alert('Extension messaging not available.');
  }
}
</script>

<template>
  <div class="options-container">
    <label>
      <input type="checkbox" v-model="autoRun" /> Auto Run
    </label>
    <label>
      Start:
      <input type="number" v-model="startValue" min="1" />
    </label>
    <label>
      End:
      <input type="number" v-model="endValue" :min="startValue" />
    </label>
    <label>
      Unit:
      <select v-model="intervalType">
        <option value="second">sec</option>
        <option value="minute">min</option>
      </select>
    </label>
    <div class="button-row">
      <button @click="saveOptions">Save</button>
    </div>
  </div>
</template>

<style scoped>
.options-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 8px;
  max-width: 220px;
}
label {
  font-size: 0.95em;
  display: flex;
  align-items: center;
  gap: 10px;
}
input[type="number"], select {
  width: 60px;
  padding: 2px;
  font-size: 0.95em;
}
button {
  align-self: flex-start;
  padding: 0.2em 0.8em;
  font-size: 0.95em;
  margin-top: 10px;
}
</style>
