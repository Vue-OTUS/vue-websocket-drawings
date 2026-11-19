<script setup>
import { io } from 'socket.io-client'
import ColorButton from './components/ColorButton.vue'
import { useKonva } from './composables/useKonva'

const socket = io('ws://127.0.0.1:3000')

const { lineColor, clearStage } = useKonva(socket)
</script>

<template>
  <div class="flex">
    <ColorButton color="red" v-model="lineColor"></ColorButton>
    <ColorButton color="green" v-model="lineColor"></ColorButton>
    <button @click="clearStage">Clear Stage</button>
  </div>
  <div id="drawing" class="rainbow-box"></div>
</template>

<style>
.flex {
  display: flex;
}
.rainbow-box canvas {
  border: 5px solid transparent !important;
  border-image: linear-gradient(
    to bottom right,
    #b827fc 0%,
    #2c90fc 25%,
    #b8fd33 50%,
    #fec837 75%,
    #fd1892 100%
  ) !important;
  border-image-slice: 1 !important;
}
</style>
