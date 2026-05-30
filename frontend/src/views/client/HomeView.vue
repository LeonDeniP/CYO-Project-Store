<template>
  <div>
    <HeroBanner />
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">
      <div class="flex justify-between items-end mb-12">
        <h2 class="text-sm font-bold uppercase tracking-[0.2em] text-black">Latest Release</h2>
        <router-link to="/collections" class="text-xs uppercase font-bold tracking-widest text-neutral-400 hover:text-black underline">View All</router-link>
      </div>
      
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
        <ProductCard v-for="product in products" :key="product.id" :product="product" />
      </div>
      
      <div v-if="products.length === 0" class="text-center py-12 text-xs text-neutral-400 uppercase tracking-widest">
        Belum ada koleksi yang dirilis.
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import HeroBanner from '../../components/client/HeroBanner.vue';
import ProductCard from '../../components/client/ProductCard.vue';
import api from '../../utils/api.js';

const products = ref([]);

onMounted(async () => {
  try {
    const response = await api.get('/products');
    products.value = response.data.data.slice(0, 4);
  } catch (error) {
    console.error('Gagal memuat produk terbaru:', error);
  }
});
</script>