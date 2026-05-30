<template>
  <div class="border border-neutral-200 p-6 bg-white text-xs tracking-wider uppercase mb-6">
    <div class="flex justify-between items-center border-b border-neutral-100 pb-3 mb-6">
      <div>
        <span class="font-bold text-black">{{ order.order_id }}</span>
        <span class="text-neutral-400 ml-4 font-light">{{ formatDate(order.createdAt) }}</span>
      </div>
      <span :class="statusBadgeClass(order.status)" class="px-3 py-1 font-bold text-[10px] tracking-widest">
        {{ order.status }}
      </span>
    </div>

    <div class="flex items-center justify-between relative w-full px-4 mb-8">
      <div class="absolute left-10 right-10 top-4 h-[2px] bg-neutral-200 -z-10"></div>
      <div class="absolute left-10 top-4 h-[2px] bg-black -z-10 transition-all duration-500" :style="{ width: progressWidth }"></div>

      <div class="flex flex-col items-center flex-1">
        <div :class="stepCircleClass(1)" class="w-9 h-9 flex items-center justify-center font-bold border-2 transition-colors">1</div>
        <span class="mt-2 text-[10px] font-medium" :class="stepTextClass(1)">PAYMENT</span>
      </div>

      <div class="flex flex-col items-center flex-1">
        <div :class="stepCircleClass(2)" class="w-9 h-9 flex items-center justify-center font-bold border-2 transition-colors">2</div>
        <span class="mt-2 text-[10px] font-medium" :class="stepTextClass(2)">PROCESSING</span>
      </div>

      <div class="flex flex-col items-center flex-1">
        <div :class="stepCircleClass(3)" class="w-9 h-9 flex items-center justify-center font-bold border-2 transition-colors">3</div>
        <span class="mt-2 text-[10px] font-medium" :class="stepTextClass(3)">SHIPPING</span>
      </div>

      <div class="flex flex-col items-center flex-1">
        <div :class="stepCircleClass(4)" class="w-9 h-9 flex items-center justify-center font-bold border-2 transition-colors">4</div>
        <span class="mt-2 text-[10px] font-medium" :class="stepTextClass(4)">ARRIVED</span>
      </div>
    </div>

    <div class="flex justify-between items-center bg-neutral-50 p-4 border border-neutral-100">
      <div>
        <p v-if="order.resi_number" class="text-neutral-600">TRACKING NO: <span class="font-bold text-black">{{ order.resi_number }}</span></p>
        <p class="text-neutral-500 font-light mt-1 text-[11px]">TOTAL AMOUNT: <span class="font-bold text-black">Rp {{ order.total_amount.toLocaleString('id-ID') }}</span></p>
      </div>

      <button 
        v-if="order.status === 'delivered'" 
        @click="$emit('confirm-finished', order.order_id)"
        class="bg-black text-white px-4 py-2 font-bold tracking-widest hover:bg-neutral-800 transition uppercase"
      >
        COMPLETE & VERIFY
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  order: { type: Object, required: true }
});

const currentStepNumber = computed(() => {
  switch (props.order.status) {
    case 'pending': return 1;
    case 'paid': return 2;
    case 'shipping': return 3;
    case 'delivered': return 4;
    case 'completed': return 5;
    default: return 1;
  }
});

const progressWidth = computed(() => {
  const step = currentStepNumber.value;
  if (step <= 1) return '0%';
  if (step === 2) return '33%';
  if (step === 3) return '66%';
  return '100%';
});

const stepCircleClass = (stepIndex) => {
  if (currentStepNumber.value >= stepIndex) {
    return 'bg-black border-black text-white';
  }
  return 'bg-white border-neutral-300 text-neutral-400';
};

const stepTextClass = (stepIndex) => {
  return currentStepNumber.value >= stepIndex ? 'text-black font-bold' : 'text-neutral-400 font-light';
};

const statusBadgeClass = (status) => {
  if (status === 'paid' || status === 'delivered') return 'bg-neutral-100 text-black border border-neutral-300';
  if (status === 'shipping') return 'bg-neutral-900 text-white';
  return 'bg-neutral-50 text-neutral-400 border border-neutral-200';
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
};
</script>