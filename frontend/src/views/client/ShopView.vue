<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 min-h-screen">
    <h1 class="text-sm font-bold uppercase tracking-[0.2em] mb-8 text-center md:text-left">Shop Catalog</h1>
    
    <div class="flex flex-col md:flex-row gap-8">
      <div class="w-full md:w-48 shrink-0 space-y-8 text-xs uppercase tracking-widest">
        
        <div class="space-y-4">
          <h3 class="font-bold text-black border-b border-neutral-200 pb-2">Categories</h3>
          <ul class="space-y-2 text-neutral-500 font-medium">
            <li>
              <button @click="activeCategory = 'All'" :class="{'text-black font-black underline underline-offset-4': activeCategory === 'All'}" class="hover:text-black transition">
                All Products
              </button>
            </li>
            <li v-for="cat in categories" :key="cat.id">
              <button @click="activeCategory = cat.id" :class="{'text-black font-black underline underline-offset-4': activeCategory === cat.id}" class="hover:text-black transition text-left">
                {{ cat.name }}
              </button>
            </li>
          </ul>
        </div>

        <div class="space-y-4">
          <h3 class="font-bold text-black border-b border-neutral-200 pb-2">Filter By Price</h3>
          <ul class="space-y-2 text-neutral-500 font-medium">
            <li v-for="range in priceRanges" :key="range.id">
              <button @click="activePriceRange = range.id" :class="{'text-black font-black underline underline-offset-4': activePriceRange === range.id}" class="hover:text-black transition text-left">
                {{ range.label }}
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div class="flex-grow">
        <div v-if="activeCategory !== 'All' || activePriceRange !== 'All'" class="mb-6 flex items-center gap-2 text-[10px] text-neutral-400 font-bold tracking-widest uppercase">
          <span>Active Filters:</span>
          <button @click="resetFilters" class="border border-neutral-200 hover:border-black text-black px-2 py-1 transition tracking-widest font-bold uppercase text-[9px]">
            CLEAR ALL ×
          </button>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
          <ProductCard v-for="product in filteredProducts" :key="product.id" :product="product" />
        </div>
        
        <div v-if="filteredProducts.length === 0" class="text-center py-20 text-xs text-neutral-400 uppercase tracking-widest">
          No products match the selected category & price filter criteria.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import ProductCard from '../../components/client/ProductCard.vue';
import api from '../../utils/api.js';

const categories = ref([]);
const products = ref([]);

const activeCategory = ref('All');
const activePriceRange = ref('All');

const priceRanges = [
  { id: 'All', label: 'All Prices' },
  { id: 'range-1', label: 'Under Rp 50.000', min: 0, max: 50000 },
  { id: 'range-2', label: 'Rp 50.000 - 100.000', min: 50000, max: 100000 },
  { id: 'range-3', label: 'Rp 100.000 - 250.000', min: 100000, max: 250000 },
  { id: 'range-4', label: 'Rp 250.000 - 500.000', min: 250000, max: 500000 },
  { id: 'range-5', label: 'Over Rp 1.000.000', min: 1000000, max: Infinity }
];

const loadShopData = async () => {
  try {
    const [resCat, resProd] = await Promise.all([
      api.get('/products/categories'),
      api.get('/products')
    ]);
    
    categories.value = resCat.data?.data || resCat.data || [];
    products.value = resProd.data?.data || resProd.data || [];
  } catch (error) {
    console.error('Failed to load shop catalog data:', error);
  }
};

const resetFilters = () => {
  activeCategory.value = 'All';
  activePriceRange.value = 'All';
};

const filteredProducts = computed(() => {
  let result = products.value;

  if (activeCategory.value !== 'All') {
    result = result.filter(p => {
      return p.categoryId === activeCategory.value || p.category?.id === activeCategory.value;
    });
  }

  if (activePriceRange.value !== 'All') {
    const rule = priceRanges.find(r => r.id === activePriceRange.value);
    if (rule) {
      result = result.filter(p => {
        const productPrice = Number(p.price);
        return productPrice >= rule.min && productPrice <= rule.max;
      });
    }
  }
  
  return result;
});

onMounted(loadShopData);
</script>