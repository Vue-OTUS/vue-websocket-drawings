<template>
  <button @click="colorModel = color"></button>
</template>

<style scoped>
button {
  border-radius: 50%;
  border: 5px solid transparent;
  border-color: v-bind('borderColor');
  background: v-bind('color');
  width: 3rem;
  height: 3rem;
  display: inline-block;
}
</style>

<script setup>
import { computed } from 'vue'

const props = defineProps(['color'])
const colorModel = defineModel()

const borderColor = computed(() => (colorModel.value === props.color ? 'black' : 'transparent'))
</script>
