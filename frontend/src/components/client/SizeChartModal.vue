<template>
  <div v-if="isOpen" class="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
    <div class="bg-white max-w-md w-full p-6 relative animate-fade-in">
      <button @click="$emit('close')" class="absolute top-4 right-4 text-neutral-400 hover:text-black text-xl font-bold">&times;</button>
      
      <h3 class="text-sm font-bold uppercase tracking-widest mb-6 text-center">Size Chart (cm)</h3>
      
      <table class="w-full text-center border-collapse text-xs">
        <thead>
          <tr class="border-b border-black font-bold uppercase">
            <th class="py-2">Size</th>
            <th class="py-2">Chest</th>
            <th class="py-2">Length</th>
            <th class="py-2">Sleeve</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-neutral-200 text-neutral-600">
          <tr><td class="py-3 font-bold text-black">S</td><td>52</td><td>70</td><td>22</td></tr>
          <tr><td class="py-3 font-bold text-black">M</td><td>55</td><td>73</td><td>23</td></tr>
          <tr><td class="py-3 font-bold text-black">L</td><td>58</td><td>75</td><td>24</td></tr>
          <tr><td class="py-3 font-bold text-black">XL</td><td>61</td><td>77</td><td>25</td></tr>
        </tbody>
      </table>

      <p class="text-[10px] text-neutral-400 mt-6 text-center italic">*Toleransi ukuran ±1-2 cm karena produksi massal.</p>
    </div>
  </div>
</template>

<script setup>
defineProps({ isOpen: Boolean });
defineEmits(['close']);
</script>