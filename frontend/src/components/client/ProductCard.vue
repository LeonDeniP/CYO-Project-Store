<template>
  <router-link 
    :to="`/products/${product.slug}`" 
    class="group block space-y-4 text-xs uppercase tracking-widest text-black cursor-pointer max-w-[225px] mx-auto w-full"
  >
    
    <div class="bg-neutral-100 aspect-[3/4] overflow-hidden border border-neutral-200 relative">
      <img 
        :src="displayImage" 
        :alt="product.name" 
        class="w-full h-full object-cover object-center group-hover:scale-105 transition duration-700 ease-in-out"
        @error="handleImageError"
      />
      
      <span v-if="product.status === 'draft'" class="absolute top-2 left-2 bg-white/80 backdrop-blur-sm text-[9px] px-1.5 py-0.5 font-bold border border-neutral-300 text-neutral-400">
        DRAFT
      </span>
    </div>

    <div class="space-y-1 font-bold">
      <div class="flex justify-between items-start gap-2">
        <h3 class="text-black group-hover:underline truncate max-w-[75%] normal-case tracking-normal text-sm font-medium">
          {{ product.name }}
        </h3>
        <span class="text-[9px] text-neutral-400 font-normal">
          {{ product.category?.name || 'Ritel' }}
        </span>
      </div>
      <p class="text-neutral-500 font-black tracking-normal">
        RP {{ formatRupiah(product.price) }}
      </p>
    </div>
  </router-link>
</template>

<script setup>
import { computed } from 'vue';

// Definisikan props untuk menangkap data produk kiriman dari HomeView
const props = defineProps({
  product: {
    type: Object,
    required: true
  }
});

const BACKEND_URL = 'http://localhost:5000';

// --- LOGIKA MENYARING FOTO UTAMA (PRIMARY COVER) ---
const displayImage = computed(() => {
  const images = props.product?.images;
  
  if (images && images.length > 0) {
    // Cari foto yang ditandai sebagai isPrimary oleh admin kemarin
    const primaryImg = images.find(img => img.isPrimary) || images[0];
    
    // Jika URL sudah berupa http (dari hosting/third party), langsung pakai. Jika lokal, tempel url backend.
    return primaryImg.imageUrl.startsWith('http') 
      ? primaryImg.imageUrl 
      : `${BACKEND_URL}${primaryImg.imageUrl}`;
  }
  
  // Gambar cadangan (placeholder) jika produk tidak punya foto sama sekali
  return 'https://placehold.co/600x800/f5f5f5/a3a3a3?text=NO+IMAGE';
});

// --- LOGIKA FORMATTING RUPIAH INDONESIA ---
const formatRupiah = (value) => {
  if (!value) return '0';
  return Number(value).toLocaleString('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
};

// Fallback jika file gambar di server mendadak rusak/terhapus agar web tidak pecah
const handleImageError = (e) => {
  e.target.src = 'https://placehold.co/600x800/f5f5f5/a3a3a3?text=IMAGE+ERROR';
};
</script>