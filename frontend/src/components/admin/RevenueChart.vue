<template>
  <div class="w-full bg-neutral-50 p-6 border border-neutral-200 mt-4 overflow-hidden">
    <div class="flex items-end justify-between h-56 pt-8 pb-2 px-2 gap-3 border-b border-neutral-200 overflow-hidden">
      <div 
        v-for="(value, index) in chartData" 
        :key="index"
        class="flex flex-col items-center flex-1 group relative h-full justify-end"
      >
        <div class="absolute -top-6 bg-black text-white text-[9px] px-2 py-0.5 hidden group-hover:block whitespace-nowrap z-10 transition-all">
          Rp {{ formatCurrency(value) }}
        </div>
        
        <div 
          class="w-full bg-emerald-500 hover:bg-emerald-600 transition-all duration-700 ease-out min-h-[2px]"
          :style="{ height: `${calculateHeight(value)}%` }"
        ></div>
      </div>
    </div>

    <div class="flex justify-between px-2 pt-2 gap-3">
      <div 
        v-for="(bulan, index) in labelBulan" 
        :key="index" 
        class="flex-1 text-center text-[9px] text-neutral-400 font-medium tracking-wider"
      >
        {{ bulan }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps } from 'vue';

const props = defineProps({
  chartData: {
    type: Array,
    default: () => [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  }
});

const labelBulan = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];

const formatCurrency = (value) => {
  return Number(value).toLocaleString('id-ID');
};

// Logika kalkulasi tinggi agar nilai tertinggi bernilai maksimal 90% (tidak nembus ke langit-langit wadah)
const calculateHeight = (value) => {
  if (!value || value === 0) return 0;
  const max = Math.max(...props.chartData);
  if (max === 0) return 0;
  
  // Kita kalikan 90 agar ada sisa ruang 10% di bagian atas wadah untuk bernafas / tempat tooltip
  return (value / max) * 90;
};
</script>