<template>
  <div class="max-w-md mx-auto text-center px-4 mt-24 min-h-[50vh] space-y-6">
    <div class="w-16 h-16 bg-neutral-100 flex items-center justify-center mx-auto text-black border border-neutral-200">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
        <path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />
      </svg>
    </div>
    
    <div class="space-y-2">
      <h1 class="text-sm font-bold uppercase tracking-[0.2em] text-black">Order Confirmed</h1>
      <p class="text-xs text-neutral-400 tracking-wide leading-relaxed normal-case font-medium">
        Thank you for your purchase. A detailed transaction invoice wrapper has been successfully processed and transmitted to your registered email address.
      </p>
    </div>
    
    <div class="p-4 bg-neutral-50 text-[11px] font-mono border border-neutral-200 text-left space-y-1 text-neutral-600 uppercase tracking-wider">
      <div>INVOICE: #CYO-{{ invoiceNumber }}</div>
      <div>STATUS: PAID / PACKING</div>
    </div>
    
    <div class="pt-4">
      <router-link to="/shop" class="inline-block bg-black text-white px-8 py-4 text-xs font-bold uppercase tracking-widest hover:bg-neutral-800 transition rounded-none">
        Continue Shopping
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const invoiceNumber = ref('');

onMounted(() => {
  invoiceNumber.value = Date.now().toString().slice(-8);
});
</script>