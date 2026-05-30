<template>
  <div class="grid grid-cols-1 md:grid-cols-4 gap-4 w-full">
    <div 
      v-for="(stat, index) in stats" 
      :key="index" 
      class="p-6 bg-white border border-neutral-200 shadow-sm flex flex-col justify-center min-h-[100px]"
    >
      <span class="text-[10px] tracking-[0.2em] text-neutral-400 font-bold uppercase mb-1">
        {{ stat.title }}
      </span>
      
      <span class="text-xl font-black tracking-wide text-black">
        {{ stat.value }}
      </span>
    </div>
  </div>
</template>

<script setup>
import { defineProps } from 'vue';

defineProps({
  stats: {
    type: Array,
    required: true
  }
});
</script>