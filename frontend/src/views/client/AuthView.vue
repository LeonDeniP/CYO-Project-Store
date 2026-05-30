<template>
  <div class="max-w-md mx-auto px-4 mt-20 min-h-[50vh]">
    <div class="flex justify-center space-x-8 text-xs font-bold uppercase tracking-widest mb-10 border-b border-neutral-200 pb-4">
      <button @click="switchMode(true)" :class="isLogin ? 'text-black border-b-2 border-black pb-4' : 'text-neutral-400'">SIGN IN</button>
      <button @click="switchMode(false)" :class="!isLogin ? 'text-black border-b-2 border-black pb-4' : 'text-neutral-400'">REGISTER</button>
    </div>

    <Transition name="fade">
      <div 
        v-if="notification.message" 
        :class="[
          'p-4 mb-6 text-[11px] font-medium tracking-wider uppercase border border-l-4 transition-all duration-300',
          notification.type === 'success' 
            ? 'bg-neutral-50 text-neutral-800 border-neutral-200 border-l-black' 
            : 'bg-rose-50 text-rose-700 border-rose-200 border-l-rose-600'
        ]"
      >
        <div class="flex justify-between items-center">
          <span>{{ notification.message }}</span>
          <button @click="clearNotification" type="button" class="text-neutral-400 hover:text-black font-bold ml-2">
            &times;
          </button>
        </div>
      </div>
    </Transition>

    <form @submit.prevent="handleSubmit" class="space-y-4 text-xs tracking-wider uppercase">
      <div v-if="!isLogin" class="flex flex-col">
        <input v-model="form.name" type="text" placeholder="FULL NAME" class="border border-neutral-300 p-3 outline-none focus:border-black" :required="!isLogin" />
      </div>
      
      <div class="flex flex-col">
        <input v-model="form.email" type="email" placeholder="EMAIL ADDRESS" class="border border-neutral-300 p-3 outline-none focus:border-black" required />
      </div>
      
      <div class="flex flex-col relative">
        <input 
          v-model="form.password" 
          :type="showPassword ? 'text' : 'password'" 
          placeholder="PASSWORD" 
          class="border border-neutral-300 p-3 pr-10 outline-none focus:border-black" 
          required 
        />
        <button 
          type="button" 
          @click="showPassword = !showPassword" 
          class="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black transition"
          tabindex="-1"
        >
          <svg v-if="showPassword" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4">
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
          </svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
          </svg>
        </button>
      </div>

      <button type="submit" class="w-full bg-black text-white py-4 font-bold tracking-widest hover:bg-neutral-800 transition uppercase">
        {{ isLogin ? 'SIGN IN' : 'CREATE ACCOUNT' }}
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth.js';
import api from '../../utils/api.js';

const router = useRouter();
const authStore = useAuthStore();

const isLogin = ref(true);
const showPassword = ref(false);

const notification = reactive({
  message: '',
  type: ''
});

const form = reactive({
  name: '',
  email: '',
  password: ''
});

const clearNotification = () => {
  notification.message = '';
  notification.type = '';
};

const switchMode = (mode) => {
  isLogin.value = mode;
  clearNotification(); 
};

const handleSubmit = async () => {
  clearNotification();
  try {
    if (isLogin.value) {
      const response = await api.post('/auth/login', {
        email: form.email,
        password: form.password
      });
      
      authStore.setAuth(response.data.data);
      
      notification.message = 'Login successful! Redirecting...';
      notification.type = 'success';
      
      setTimeout(() => {
        if (response.data.data.role === 'admin') {
          router.push('/admin');
        } else {
          router.push('/shop');
        }
      }, 1500); 

    } else {
      const response = await api.post('/auth/register', form);
      authStore.setAuth(response.data.data);
      
      notification.message = 'Registration successful! Creating session...';
      notification.type = 'success';
      
      setTimeout(() => {
        router.push('/');
      }, 1500);
    }
  } catch (error) {
    notification.message = error.response?.data?.message || 'Authentication failed, please verify your credentials.';
    notification.type = 'error';
  }
};
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>