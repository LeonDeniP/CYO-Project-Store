<template>
  <div class="sticky top-0 z-50 bg-white">
    
    <nav class="border-b border-gray-200 bg-white relative z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div class="flex justify-between h-16 items-center">
          
          <div class="hidden md:flex space-x-8 text-xs font-semibold tracking-widest uppercase z-10">
            <router-link to="/shop" class="hover:text-gray-500 transition">Shop</router-link>
            <router-link to="/collections" class="hover:text-gray-500 transition">Collections</router-link>
            <router-link to="/about" class="hover:text-gray-500 transition">About</router-link>
            <router-link v-if="authStore.isAuthenticated || authStore.user" to="/order-history" class="hover:text-gray-500 transition">History</router-link>
          </div>

          <div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex justify-center items-center pointer-events-auto">
            <h1 to="/" class="text-2xl font-black tracking-tighter uppercase text-black block whitespace-nowrap">
              CYO STORE
            </h1>
          </div>

          <div class="flex items-center space-x-6 text-black ml-auto z-10">
            
            <div>
              <router-link v-if="!authStore.isLoggedIn" to="/auth" class="hover:text-gray-500 transition block py-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                </svg>
              </router-link>

              <button 
                v-else 
                @click="isExtendOpen = !isExtendOpen" 
                :class="isExtendOpen ? 'text-gray-500' : 'text-black'"
                class="hover:text-gray-500 transition block py-2 flex items-center relative focus:outline-none"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                </svg>
                
                <svg 
                  xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" 
                  :class="isExtendOpen ? 'rotate-180 text-black' : 'rotate-0 text-gray-400'"
                  class="w-3 h-3 ml-0.5 transition-transform duration-300"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>

                <span class="w-1.5 h-1.5 bg-black absolute top-1.5 left-3.5 rounded-full"></span>
              </button>
            </div>
            
            <router-link to="/cart" class="hover:text-gray-500 transition relative block py-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
              </svg>
              <span 
                v-if="cartCount > 0" 
                class="absolute top-0 -right-2 bg-black text-white text-[10px] w-4 h-4 flex items-center justify-center font-bold font-sans rounded-none"
              >
                {{ cartCount }}
              </span>
            </router-link>
          </div>

        </div>
      </div>
    </nav>

    <div 
      :class="authStore.isLoggedIn && isExtendOpen ? 'max-h-12 border-b opacity-100' : 'max-h-0 opacity-0 border-b-0 pointer-events-none'"
      class="w-full bg-neutral-50 border-gray-200 overflow-hidden transition-all duration-300 ease-in-out text-[10px] font-bold uppercase tracking-widest text-black"
    >
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex justify-between items-center">
        <div class="flex items-center space-x-2 text-neutral-500 font-medium normal-case tracking-normal text-xs">
          <span>Signed in as:</span>
          <span class="font-black text-black uppercase tracking-wider text-[11px]">{{ authStore.userName }}</span>
          <span v-if="authStore.userRole === 'admin'" class="bg-black text-white text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 ml-2">Admin</span>
        </div>

        <div class="flex items-center space-x-6">
          <router-link v-if="authStore.userRole === 'admin'" to="/admin" class="hover:text-gray-500 transition">
            Admin Panel
          </router-link>
          <button @click="handleLogout" class="text-neutral-400 hover:text-black transition font-black">
            Logout
          </button>
        </div>
      </div>
    </div>

    <div v-if="showLogoutModal" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div class="bg-white border border-neutral-200 max-w-sm w-full p-6 text-left space-y-6 text-black uppercase tracking-widest">
        <div class="space-y-2">
          <h3 class="text-xs font-black tracking-[0.2em] text-neutral-900">Sign Out</h3>
          <p class="text-xs text-neutral-600 tracking-wide leading-relaxed normal-case font-medium">Are you sure you want to log out of your registered CYO STORE account session?</p>
        </div>
        
        <div class="grid grid-cols-2 gap-4 text-[11px] font-bold tracking-widest">
          <button @click="showLogoutModal = false" class="border border-neutral-300 hover:bg-neutral-50 py-3 transition text-neutral-700 bg-white rounded-none">
            CANCEL
          </button>
          <button @click="confirmLogout" class="bg-black hover:bg-neutral-800 text-white py-3 transition rounded-none">
            LOGOUT
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth.js';

const authStore = useAuthStore();
const router = useRouter();
const showLogoutModal = ref(false);
const isExtendOpen = ref(false);
const cartCount = ref(0);

const updateCartCount = () => {
  const cart = JSON.parse(localStorage.getItem('cyo_cart')) || [];
  cartCount.value = cart.reduce((total, item) => total + item.qty, 0);
};

onMounted(() => {
  authStore.initializeAuth();
  updateCartCount();
  window.addEventListener('cart-updated', updateCartCount);
});

onUnmounted(() => {
  window.removeEventListener('cart-updated', updateCartCount);
});

watch(
  () => router.currentRoute.value.path,
  () => { updateCartCount(); }
);

watch(() => authStore.isLoggedIn, (newVal) => {
  if (!newVal) isExtendOpen.value = false;
});

const handleLogout = () => {
  showLogoutModal.value = true;
};

const confirmLogout = () => {
  showLogoutModal.value = false; 
  isExtendOpen.value = false;
  localStorage.removeItem('cyo_cart');
  window.dispatchEvent(new Event('cart-updated'));
  authStore.logout();            
  router.push('/shop');            
};
</script>