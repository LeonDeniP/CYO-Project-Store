<template>
  <div class="max-w-5xl mx-auto px-4 mt-12 min-h-screen">
    <h1 class="text-sm font-bold uppercase tracking-[0.2em] mb-12">Checkout Shipping</h1>
    
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-12 text-xs tracking-wider uppercase">
      <div class="lg:col-span-2 space-y-6">
        <h3 class="font-bold text-black border-b border-neutral-200 pb-2">Shipping Information</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input v-model="shipping.name" type="text" placeholder="Full Name" class="border border-neutral-300 p-3 outline-none focus:border-black bg-white rounded-none" required />
          <input v-model="shipping.phone" type="text" placeholder="Phone Number" class="border border-neutral-300 p-3 outline-none focus:border-black bg-white rounded-none" required />
          <input v-model="shipping.city" type="text" placeholder="City / District" class="border border-neutral-300 p-3 md:col-span-2 outline-none focus:border-black bg-white rounded-none" required />
          <textarea v-model="shipping.address" placeholder="Complete Address" rows="3" class="border border-neutral-300 p-3 md:col-span-2 outline-none focus:border-black bg-white rounded-none" required></textarea>
        </div>
      </div>

      <div class="bg-neutral-50 p-6 space-y-4 border border-neutral-200 h-fit">
        <h3 class="font-bold text-black border-b border-neutral-200 pb-2">Order Summary</h3>
        <div class="space-y-2 text-neutral-600 font-light text-[11px]">
          <div class="flex justify-between"><span>Subtotal</span><span>Rp {{ subtotal.toLocaleString('id-ID') }}</span></div>
          <div class="flex justify-between"><span>Shipping (JNE Regular)</span><span>Rp {{ shippingCost.toLocaleString('id-ID') }}</span></div>
        </div>
        <hr class="border-neutral-200" />
        <div class="flex justify-between font-bold text-black text-xs">
          <span>Grand Total</span><span>Rp {{ grandTotal.toLocaleString('id-ID') }}</span>
        </div>
        <button @click="placeOrder" class="w-full block text-center bg-black text-white py-4 font-bold tracking-widest mt-4 hover:bg-neutral-800 transition uppercase text-xs rounded-none">
          Pay Now
        </button>
      </div>
    </div>

    <div v-if="notification.show" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div class="bg-white border border-neutral-200 w-full max-w-md p-6 animate-fade-in text-left text-black uppercase tracking-widest">
        <div class="space-y-2 mb-6">
          <h3 class="text-sm font-black tracking-[0.2em]" :class="notification.type === 'error' ? 'text-rose-600' : 'text-neutral-900'">
            {{ notification.title }}
          </h3>
          <p class="text-xs text-neutral-600 tracking-wide leading-relaxed normal-case font-medium whitespace-pre-line">
            {{ notification.message }}
          </p>
        </div>
        <div class="flex justify-end text-[11px] font-bold tracking-widest">
          <button @click="notification.show = false" class="px-6 py-2 bg-black text-white hover:bg-neutral-800 transition uppercase rounded-none">
            CLOSE
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth.js';

const router = useRouter();
const authStore = useAuthStore();
const cartItems = ref([]);
const shippingCost = ref(25000); 
const subtotal = ref(0);

const shipping = reactive({
  name: '',
  phone: '',
  city: '',
  address: ''
});

const notification = reactive({
  show: false,
  title: '',
  message: '',
  type: 'error'
});

const grandTotal = computed(() => subtotal.value + shippingCost.value);

const triggerNotification = (title, message, type = 'error') => {
  notification.title = title;
  notification.message = message;
  notification.type = type;
  notification.show = true;
};

onMounted(() => {
  cartItems.value = JSON.parse(localStorage.getItem('cyo_cart')) || [];
  subtotal.value = cartItems.value.reduce((acc, item) => acc + (item.price * item.qty), 0);
  
  console.log("User data retrieved from auth store:", authStore.user);
  console.log("Email retrieved from store directly:", authStore.email);

  if (cartItems.value.length === 0) {
    router.push('/shop');
  }
});

const placeOrder = async () => {
  if (!shipping.name || !shipping.phone || !shipping.address || !shipping.city) {
    return triggerNotification('INCOMPLETE DETAILS', 'Please fill in all requested fields within your shipping information requirements.');
  }

  const activeEmail = authStore.user?.email || authStore.email || 'customer@email.com'; 

  try {
    const itemDetails = cartItems.value.map(item => ({
      id: item.variantId,
      price: item.price,
      quantity: item.qty,
      name: `${item.name} - Size ${item.size}`
    }));

    itemDetails.push({
      id: 'SHIPPING-COST',
      price: shippingCost.value,
      quantity: 1,
      name: 'Shipping Cost (JNE Regular)'
    });

    const response = await fetch('http://localhost:5000/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: 'CYO-' + Date.now(),
        grossAmount: grandTotal.value,
        customerDetails: {
          name: shipping.name,
          phone: shipping.phone,
          email: activeEmail, 
          city: shipping.city,
          address: shipping.address
        },
        itemDetails: itemDetails
      })
    });

    const dataText = await response.text();
    let transaction;
    
    try {
      transaction = JSON.parse(dataText);
    } catch (e) {
      throw new Error(`Server integration issue encountered. Info: ${dataText}`);
    }

    if (!response.ok) {
      throw new Error(transaction.error || 'Failed to initialize system checkout sequence.');
    }

    window.snap.pay(transaction.token, {
      onSuccess: function (result) {
        localStorage.removeItem('cyo_cart');
        window.dispatchEvent(new Event('cart-updated'));
        router.push('/order-success'); 
      },
      onPending: function (result) {
        triggerNotification('PAYMENT PENDING', 'Your transaction is waiting to be settled. Please complete your selected payment configuration.', 'info');
      },
      onError: function (result) {
        triggerNotification('TRANSACTION FAILED', 'Payment authentication failed. Please try again or choose an alternate option.');
      },
      onClose: function () {
        triggerNotification('CHECKOUT CANCELLED', 'You exited the transaction secure portal before confirmation could be verified.');
      }
    });

  } catch (error) {
    console.error("Frontend transactional runtime breakdown:", error);
    triggerNotification('CHECKOUT ERROR', error.message || 'An unspecified systemic error occurred. Please verify console runtime logs.');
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