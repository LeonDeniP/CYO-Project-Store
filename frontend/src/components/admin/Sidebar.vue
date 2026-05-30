<template>
  <aside class="w-64 bg-black text-white min-h-screen flex flex-col justify-between hidden md:flex border-r border-neutral-900 shrink-0 text-xs uppercase tracking-widest">
    <div class="p-6">
      <div class="text-sm font-black tracking-[0.3em] text-white mb-10 pb-4 border-b border-neutral-900 flex items-center justify-between">
        <span>CYO STORE</span>
        <span class="text-[9px] bg-neutral-900 text-neutral-400 px-2 py-0.5 font-mono tracking-normal">ADMIN</span>
      </div>
      
      <nav class="space-y-2 font-bold">
        <router-link to="/admin" class="flex items-center gap-3 px-4 py-3 text-neutral-400 hover:text-white hover:bg-neutral-950 transition-all duration-300" active-class="text-white bg-neutral-900 border-l-2 border-white">
          OVERVIEW
        </router-link>
        <router-link to="/admin/products" class="flex items-center gap-3 px-4 py-3 text-neutral-400 hover:text-white hover:bg-neutral-950 transition-all duration-300" active-class="text-white bg-neutral-900 border-l-2 border-white">
          PRODUCTS
        </router-link>
        <router-link to="/admin/categories" class="flex items-center gap-3 px-4 py-3 text-neutral-400 hover:text-white hover:bg-neutral-950 transition-all duration-300" active-class="text-white bg-neutral-900 border-l-2 border-white">
          CATEGORIES
        </router-link>
        <router-link to="/admin/orders" class="flex items-center gap-3 px-4 py-3 text-neutral-400 hover:text-white hover:bg-neutral-950 transition-all duration-300" active-class="text-white bg-neutral-900 border-l-2 border-white">
          ORDERS
        </router-link>
        <router-link to="/admin/users" class="flex items-center gap-3 px-4 py-3 text-neutral-400 hover:text-white hover:bg-neutral-950 transition-all duration-300" active-class="text-white bg-neutral-900 border-l-2 border-white">
          USERS
        </router-link>
      </nav>
    </div>

    <div class="p-4 border-t border-neutral-900">
      <button @click="showLogoutModal = true" class="w-full flex items-center justify-center gap-2 px-4 py-3 bg-neutral-950 border border-neutral-900 hover:bg-neutral-900 text-neutral-400 hover:text-white transition-all duration-300 font-bold text-[11px] tracking-widest">
        SIGN OUT
      </button>
    </div>
  </aside>

  <div v-if="showLogoutModal" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
    <div class="bg-white border border-neutral-200 w-full max-w-md p-6 animate-fade-in text-left text-black uppercase tracking-widest">
      <div class="space-y-2 mb-6">
        <h3 class="text-sm font-black tracking-[0.2em] text-neutral-900">Sign Out</h3>
        <p class="text-xs text-neutral-600 tracking-wide leading-relaxed normal-case font-medium">Are you sure you want to log out from the administration panel and return to the main store?</p>
      </div>
      <div class="flex justify-end gap-3 text-[11px] font-bold tracking-widest">
        <button @click="showLogoutModal = false" class="px-4 py-2 border border-neutral-300 text-neutral-700 hover:bg-neutral-50 transition uppercase">
          CANCEL
        </button>
        <button @click="confirmLogout" class="px-4 py-2 bg-black text-white hover:bg-neutral-800 transition uppercase">
          SIGN OUT
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import api from '../../utils/api.js';
import { useAuthStore } from '../../stores/auth.js';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const router = useRouter();

const showLogoutModal = ref(false);

const confirmLogout = async () => {
  try {
    await api.post('/auth/logout'); 
    authStore.clearAuth();
    showLogoutModal.value = false;
    router.push('/shop'); 
  } catch (error) {
    console.error('Logout failed:', error);
    authStore.clearAuth();
    router.push('/shop');
  }
};
</script>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; transform: scale(0.97); }
  to { opacity: 1; transform: scale(1); }
}
.animate-fade-in {
  animation: fadeIn 0.15s ease-out forwards;
}
</style>