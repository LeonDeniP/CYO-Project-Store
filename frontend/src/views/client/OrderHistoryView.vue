<template>
  <div class="max-w-4xl mx-auto px-4 mt-12 min-h-screen">
    <h1 class="text-sm font-bold uppercase tracking-[0.2em] mb-12">MY ORDERS / TRACKING</h1>

    <div v-if="activeOrders.length === 0" class="text-center py-12 text-xs tracking-wider text-neutral-500 uppercase">
      No ongoing shipments or active orders found.
    </div>

    <div v-else class="space-y-6">
      <OrderStep 
        v-for="order in activeOrders" 
        :key="order.order_id" 
        :order="order" 
        @confirm-finished="openConfirmModal"
      />
    </div>

    <div v-if="showConfirmModal" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div class="bg-white border border-neutral-200 w-full max-w-md p-6 animate-fade-in text-left text-black uppercase tracking-widest">
        <div class="space-y-2 mb-6">
          <h3 class="text-sm font-black tracking-[0.2em] text-neutral-900">Confirm Delivery</h3>
          <p class="text-xs text-neutral-600 tracking-wide leading-relaxed normal-case font-medium">Are you sure you have received the items in good condition? This tracking progress will be completed and archived.</p>
        </div>
        <div class="flex justify-end gap-3 text-[11px] font-bold tracking-widest">
          <button @click="showConfirmModal = false" class="px-4 py-2 border border-neutral-300 text-neutral-700 hover:bg-neutral-50 transition uppercase">
            CANCEL
          </button>
          <button @click="confirmFinished" class="px-4 py-2 bg-black text-white hover:bg-neutral-800 transition uppercase">
            CONFIRM
          </button>
        </div>
      </div>
    </div>

    <div v-if="notification.show" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div class="bg-white border border-neutral-200 w-full max-w-md p-6 animate-fade-in text-left text-black uppercase tracking-widest">
        <div class="space-y-2 mb-6">
          <h3 class="text-sm font-black tracking-[0.2em]" :class="notification.type === 'success' ? 'text-neutral-900' : 'text-rose-600'">
            {{ notification.type === 'success' ? 'TRANSACTION COMPLETED' : 'UPDATE FAILED' }}
          </h3>
          <p class="text-xs text-neutral-600 tracking-wide leading-relaxed normal-case font-medium">
            {{ notification.message }}
          </p>
        </div>
        <div class="flex justify-end text-[11px] font-bold tracking-widest">
          <button @click="notification.show = false" class="px-6 py-2 bg-black text-white hover:bg-neutral-800 transition uppercase">
            CLOSE
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, reactive } from 'vue';
import { useAuthStore } from '../../stores/auth.js';
import OrderStep from '../../components/client/OrderStep.vue';
import { io } from 'socket.io-client'; 

const authStore = useAuthStore();
const allOrders = ref([]);
let socket = null;

const showConfirmModal = ref(false);
const selectedOrderId = ref(null);

const notification = reactive({
  show: false,
  type: 'success',
  message: ''
});

const activeOrders = computed(() => {
  return allOrders.value.filter(order => order.status !== 'completed');
});

const fetchUserOrders = async () => {
  try {
    let email = authStore.user?.email || authStore.userEmail || localStorage.getItem('cyo_user_email');
    if (!email) return;
    const response = await fetch(`http://localhost:5000/api/orders?email=${email}`);
    if (response.ok) {
      allOrders.value = await response.json();
    }
  } catch (error) {
    console.error("Failed to load order history:", error);
  }
};

onMounted(() => {
  fetchUserOrders();

  let email = authStore.user?.email || authStore.userEmail || localStorage.getItem('cyo_user_email');
  
  if (email) {
    socket = io('http://localhost:5000');
    socket.on(`order-updated-${email}`, (data) => {
      console.log(`Real-time order status update received. Order ID: ${data.order_id}, New Status: ${data.status}`);
      fetchUserOrders(); 
    });
  }
});

onUnmounted(() => {
  if (socket) {
    socket.disconnect();
    console.log("Socket disconnected safely (Component Unmounted)");
  }
});

const openConfirmModal = (orderId) => {
  selectedOrderId.value = orderId;
  showConfirmModal.value = true;
};

const confirmFinished = async () => {
  if (!selectedOrderId.value) return;
  showConfirmModal.value = false;
  try {
    const response = await fetch(`http://localhost:5000/api/orders/${selectedOrderId.value}/complete`, { method: 'PUT' });
    if (response.ok) {
      notification.type = 'success';
      notification.message = 'Order completed successfully! Thank you for shopping at CYO Store.';
      notification.show = true;
      fetchUserOrders(); 
    }
  } catch (error) {
    notification.type = 'error';
    notification.message = 'Failed to update order status. Please check your connection and try again.';
    notification.show = true;
  } {
    selectedOrderId.value = null;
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