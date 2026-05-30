<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12" v-if="product">
    <router-link to="/shop" class="text-[10px] uppercase tracking-widest text-neutral-400 hover:text-black transition block mb-8">&larr; Back to Catalog</router-link>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-12">
      <div class="space-y-4">
        <div class="aspect-[3/4] bg-neutral-100 overflow-hidden border border-neutral-200 max-w-[325px] mx-auto w-full">
          <img :src="activeImage || displayPrimaryImage" alt="Product" class="w-full h-full object-cover transition duration-300" />
        </div>
        
        <div class="grid grid-cols-4 gap-4" v-if="product.images?.length > 0">
          <button v-for="img in product.images" :key="img.id" @click="setActiveImage(img.imageUrl)" class="aspect-square bg-neutral-50 border border-neutral-200 overflow-hidden hover:border-black transition">
            <img :src="getFullUrl(img.imageUrl)" class="w-full h-full object-cover" />
          </button>
        </div>
      </div>

      <div class="flex flex-col justify-between py-2">
        <div class="space-y-6">
          <h1 class="text-xl font-bold uppercase tracking-wider text-black">{{ product.name }}</h1>
          <p class="text-sm font-black text-neutral-500 tracking-normal">RP {{ formatRupiah(product.price) }}</p>
          <hr class="border-neutral-200" />
          
          <div>
            <div class="flex justify-between items-center text-xs font-bold uppercase tracking-widest mb-3">
              <span>Select Size</span>
              <button @click="showSizeChart = true" class="text-neutral-400 underline hover:text-black">Size Guide</button>
            </div>
            
            <div class="flex space-x-3" v-if="product.variants?.length > 0">
              <button 
                v-for="variant in product.variants" 
                :key="variant.id" 
                @click="variant.stock > 0 ? selectedVariant = variant : null" 
                :disabled="variant.stock === 0"
                :class="[
                  selectedVariant?.id === variant.id ? 'bg-black text-white border-black' : 'bg-white border-neutral-300 text-black',
                  variant.stock === 0 ? 'opacity-30 cursor-not-allowed line-through bg-neutral-100 border-neutral-200 text-neutral-400' : 'hover:border-black'
                ]" 
                class="w-12 h-12 text-xs font-bold border transition uppercase"
              >
                {{ variant.size }}
              </button>
            </div>
            <p v-else class="text-[11px] text-neutral-400 normal-case font-light tracking-normal">Size and stock options are currently unavailable for this collection.</p>
          </div>

          <div class="space-y-2 text-xs tracking-wide">
            <h4 class="font-bold uppercase tracking-widest text-neutral-400 text-[10px]">Product Details</h4>
            <p class="text-neutral-600 leading-relaxed font-medium normal-case tracking-normal whitespace-pre-line text-sm">
              {{ product.description }}
            </p>
          </div>
        </div>

        <button 
          @click="isAllSoldOut ? null : handleAddToCart()" 
          :disabled="isAllSoldOut"
          :class="isAllSoldOut ? 'bg-neutral-300 text-neutral-500 cursor-not-allowed line-through' : 'bg-black text-white hover:bg-neutral-800'"
          class="w-full py-4 mt-8 text-xs font-bold uppercase tracking-widest transition"
        >
          {{ isAllSoldOut ? 'Sold Out' : 'Add To Bag' }}
        </button>
      </div>
    </div>

    <SizechartModal :isOpen="showSizeChart" @close="showSizeChart = false" />

    <div v-if="alertModal.show" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div class="bg-white border border-neutral-200 max-w-sm w-full p-6 text-left space-y-6 text-black uppercase tracking-widest">
        <div class="space-y-2">
          <h3 class="text-xs font-black tracking-[0.2em] text-neutral-900">{{ alertModal.title }}</h3>
          <p class="text-xs text-neutral-600 tracking-wide leading-relaxed normal-case font-medium whitespace-pre-line">{{ alertModal.message }}</p>
        </div>
        <button @click="handleAlertConfirm" class="w-full bg-black hover:bg-neutral-800 text-white py-3 text-[11px] font-bold tracking-widest transition">
          {{ alertModal.btnText }}
        </button>
      </div>
    </div>

    <div v-if="successModal" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div class="bg-white border border-neutral-200 max-w-sm w-full p-6 text-left space-y-6 text-black uppercase tracking-widest">
        <div class="space-y-3">
          <h3 class="text-xs font-black tracking-[0.2em] text-neutral-900">ADDED TO BAG</h3>
          <p class="text-xs text-neutral-600 tracking-wide leading-relaxed normal-case font-medium">
            <span class="font-bold text-black uppercase">{{ product.name }}</span> (Size {{ selectedVariant?.size }}) has been successfully added to your shopping bag.
          </p>
        </div>
        <div class="grid grid-cols-2 gap-4 text-[11px] font-bold tracking-widest">
          <button @click="successModal = false" class="border border-neutral-300 hover:bg-neutral-50 py-3 transition text-neutral-700 bg-white">
            CONTINUE
          </button>
          <router-link to="/cart" class="bg-black hover:bg-neutral-800 text-white py-3 transition flex items-center justify-center text-center">
            VIEW BAG
          </router-link>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import SizechartModal from '../../components/client/SizechartModal.vue';
import api from '../../utils/api.js';
import { useAuthStore } from '../../stores/auth.js';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const product = ref(null);
const selectedVariant = ref(null);
const activeImage = ref('');
const showSizeChart = ref(false);

const successModal = ref(false);
const alertModal = ref({
  show: false,
  title: '',
  message: '',
  btnText: 'OK',
  actionType: '' 
});

const BACKEND_URL = 'http://localhost:5000';

const isAllSoldOut = computed(() => {
  if (!product.value || !product.value.variants) return true;
  const totalStock = product.value.variants.reduce((acc, curr) => acc + curr.stock, 0);
  return totalStock === 0;
});

const getFullUrl = (urlPath) => {
  if (!urlPath) return '';
  return urlPath.startsWith('http') ? urlPath : `${BACKEND_URL}${urlPath}`;
};

const displayPrimaryImage = computed(() => {
  if (!product.value) return '';
  const images = product.value.images || product.value.ProductImages || [];
  
  if (images.length > 0) {
    const primary = images.find(img => img.isPrimary);
    const targetPath = primary ? primary.imageUrl : images[0]?.imageUrl;
    return getFullUrl(targetPath);
  }
  
  return 'https://placehold.co/600x800/f5f5f5/a3a3a3?text=NO+IMAGE';
});

const setActiveImage = (urlPath) => {
  activeImage.value = getFullUrl(urlPath);
};

const formatRupiah = (value) => {
  if (!value) return '0';
  return Number(value).toLocaleString('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
};

onMounted(async () => {
  try {
    const response = await api.get(`/products/${route.params.slug}`);
    if (response.data && response.data.data) {
      product.value = response.data.data;
    } else {
      product.value = response.data;
    }
  } catch (error) {
    console.error('Failed to fetch product data:', error);
  }
});

const handleAlertConfirm = () => {
  alertModal.value.show = false;
  if (alertModal.value.actionType === 'REDIRECT_AUTH') {
    router.push('/auth');
  }
};

const handleAddToCart = () => {
  if (!authStore.isLoggedIn) {
    alertModal.value = {
      show: true,
      title: 'AUTHENTICATION REQUIRED',
      message: 'Please sign in to your account before adding items to your shopping bag.',
      btnText: 'GO TO SIGN IN',
      actionType: 'REDIRECT_AUTH'
    };
    return;
  }

  const variants = product.value?.variants || product.value?.ProductVariants || [];
  
  if (variants.length === 0) {
    alertModal.value = {
      show: true,
      title: 'VARIANT UNAVAILABLE',
      message: 'This item does not have any active sizing or stock options currently available.',
      btnText: 'CLOSE',
      actionType: 'CLOSE'
    };
    return;
  }
  
  if (!selectedVariant.value) {
    alertModal.value = {
      show: true,
      title: 'SIZE UNSELECTED',
      message: 'Please choose an available size before pressing the Add To Bag button.',
      btnText: 'UNDERSTOOD',
      actionType: 'CLOSE'
    };
    return;
  }
  
  let cart = JSON.parse(localStorage.getItem('cyo_cart')) || [];
  const existingItem = cart.find(item => item.variantId === selectedVariant.value.id);
  
  if (existingItem) {
    alertModal.value = {
      show: true,
      title: 'ALREADY IN BAG',
      message: `The product ${product.value.name} (Size ${selectedVariant.value.size}) is already in your shopping bag.\n\nTo update item quantities, please adjust them directly on the shopping bag view page.`,
      btnText: 'UNDERSTOOD',
      actionType: 'CLOSE'
    };
    return; 
  } else {
    cart.push({
      id: product.value.id,
      variantId: selectedVariant.value.id,
      name: product.value.name,
      price: product.value.price,
      size: selectedVariant.value.size,
      image: displayPrimaryImage.value,
      qty: 1,
      stock: selectedVariant.value.stock 
    });
  }
  
  localStorage.setItem('cyo_cart', JSON.stringify(cart));
  window.dispatchEvent(new Event('cart-updated'));
  successModal.value = true;
};
</script>