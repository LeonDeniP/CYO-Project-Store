<template>
  <div class="max-w-4xl mx-auto px-4 mt-12 min-h-[60vh]">
    <h1 class="text-sm font-bold uppercase tracking-[0.2em] mb-12 text-center">Your Shopping Bag</h1>
    
    <div class="space-y-8" v-if="cartItems.length > 0">
      <div v-for="item in cartItems" :key="item.variantId" class="flex items-center justify-between border-b border-neutral-200 pb-6">
        
        <div class="flex items-center space-x-4">
          <img :src="item.image" class="w-20 aspect-[3/4] object-cover bg-neutral-100 border border-neutral-200" />
          <div class="text-xs space-y-1 tracking-wider uppercase">
            <h4 class="font-bold text-black">{{ item.name }}</h4>
            <p class="text-neutral-400 font-light text-[11px]">Size: {{ item.size }}</p>
            <p class="font-bold text-black mt-1">Rp {{ formatRupiah(item.price) }}</p> 
            <p class="text-[10px] text-neutral-400 normal-case font-medium">Available Stock: {{ item.stock }}</p>
          </div>
        </div>
        
        <div class="flex items-center space-x-8">
          
          <div class="flex items-center border border-neutral-200 bg-white">
            <button 
              @click="decreaseQty(item.variantId)" 
              :disabled="item.qty <= 1"
              :class="item.qty <= 1 ? 'opacity-30 cursor-not-allowed' : 'hover:bg-neutral-50'"
              class="w-8 h-8 flex items-center justify-center text-xs font-bold transition border-r border-neutral-200"
            >
              —
            </button>
            
            <span class="w-10 text-center text-xs font-bold font-sans text-black">{{ item.qty }}</span>
            
            <button 
              @click="increaseQty(item.variantId)" 
              :disabled="item.qty >= item.stock"
              :class="item.qty >= item.stock ? 'opacity-20 cursor-not-allowed bg-neutral-50 text-neutral-300' : 'hover:bg-neutral-50'"
              class="w-8 h-8 flex items-center justify-center text-xs font-bold transition border-l border-neutral-200"
            >
              ＋
            </button>
          </div>

          <button @click="triggerRemoveModal(item)" class="text-neutral-400 hover:text-black text-xs uppercase tracking-widest font-bold transition">
            Remove
          </button>
        </div>

      </div>
    </div>

    <div v-else class="text-center py-12 text-xs uppercase tracking-widest text-neutral-400">
      Your shopping bag is currently empty.
    </div>

    <div v-if="cartItems.length > 0" class="mt-12 border-t border-neutral-200 pt-6 text-xs uppercase tracking-widest flex flex-col items-end space-y-4">
      <div class="flex justify-between w-64 font-bold text-black">
        <span>Total Price</span>
        <span>Rp {{ formatRupiah(totalOrderPrice) }}</span> 
      </div>
      <router-link to="/checkout" class="w-full sm:w-64 text-center bg-black text-white py-4 font-bold hover:bg-neutral-800 transition block tracking-widest text-xs">
        PROCEED TO CHECKOUT
      </router-link>
    </div>

    <div v-if="removeModal.show" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div class="bg-white border border-neutral-200 max-w-sm w-full p-6 text-left space-y-6 text-black uppercase tracking-widest">
        <div class="space-y-2">
          <h3 class="text-xs font-black tracking-[0.2em] text-neutral-900">Remove Item</h3>
          <p class="text-xs text-neutral-600 tracking-wide leading-relaxed normal-case font-medium">
            Are you sure you want to remove <span class="font-bold text-black uppercase tracking-wider">{{ removeModal.itemName }}</span> (Size {{ removeModal.itemSize }}) from your shopping bag?
          </p>
        </div>
        
        <div class="grid grid-cols-2 gap-4 text-[11px] font-bold tracking-widest">
          <button @click="removeModal.show = false" class="border border-neutral-300 hover:bg-neutral-50 py-3 transition text-neutral-700 bg-white">
            CANCEL
          </button>
          <button @click="confirmRemoveItem" class="bg-black hover:bg-neutral-800 text-white py-3 transition">
            REMOVE
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { io } from 'socket.io-client';

const cartItems = ref([]);
const socket = io('http://localhost:5000');

const removeModal = ref({
  show: false,
  variantId: null,
  itemName: '',
  itemSize: ''
});

const loadCart = () => {
  cartItems.value = JSON.parse(localStorage.getItem('cyo_cart')) || [];
};

onMounted(() => {
  loadCart(); 

  socket.on('global-stock-update', (data) => {
    console.log(`Real-time notification received. Variant ID ${data.variant_id} updated stock level: ${data.new_stock}`);
    
    const itemInCart = cartItems.value.find(item => item.variantId === data.variant_id);
    
    if (itemInCart) {
      itemInCart.stock = data.new_stock;
      console.log(`UI stock level synchronized for ${itemInCart.name}: ${data.new_stock}`);

      if (itemInCart.qty > data.new_stock) {
        itemInCart.qty = data.new_stock;
        if (itemInCart.qty <= 0) {
          itemInCart.qty = 0; 
        }
      }
      
      localStorage.setItem('cyo_cart', JSON.stringify(cartItems.value));
      window.dispatchEvent(new Event('cart-updated'));
    }
  });
});

onUnmounted(() => {
  socket.off('global-stock-update'); 
});

const formatRupiah = (value) => {
  if (!value) return '0';
  return Number(value).toLocaleString('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
};

const totalOrderPrice = computed(() => {
  return cartItems.value.reduce((acc, item) => acc + (item.price * item.qty), 0);
});

const increaseQty = (variantId) => {
  const item = cartItems.value.find(i => i.variantId === variantId);
  if (item && item.qty < item.stock) {
    item.qty++;
    saveAndRefresh();
  }
};

const decreaseQty = (variantId) => {
  const item = cartItems.value.find(i => i.variantId === variantId);
  if (item && item.qty > 1) {
    item.qty--;
    saveAndRefresh();
  }
};

const triggerRemoveModal = (item) => {
  removeModal.value = {
    show: true,
    variantId: item.variantId,
    itemName: item.name,
    itemSize: item.size
  };
};

const confirmRemoveItem = () => {
  cartItems.value = cartItems.value.filter(item => item.variantId !== removeModal.value.variantId);
  removeModal.value.show = false; 
  saveAndRefresh();
};

const saveAndRefresh = () => {
  localStorage.setItem('cyo_cart', JSON.stringify(cartItems.value));
  loadCart();
  window.dispatchEvent(new Event('cart-updated'));
};
</script>