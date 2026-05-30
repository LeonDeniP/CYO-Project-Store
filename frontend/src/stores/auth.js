import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null); 

  const isLoggedIn = computed(() => user.value !== null);
  const userRole = computed(() => user.value?.role || 'customer');
  const userName = computed(() => user.value?.name || '');
  
  const userEmail = computed(() => user.value?.email || '');

  const setAuth = (userData) => {
    user.value = userData;
    
    localStorage.setItem('cyo_user_role', userData.role);
    localStorage.setItem('cyo_user_name', userData.name);
    localStorage.setItem('cyo_user_email', userData.email); 
  };

  const clearAuth = () => {
    user.value = null;
    localStorage.removeItem('cyo_user_role');
    localStorage.removeItem('cyo_user_name');
    localStorage.removeItem('cyo_user_email'); 
  };

  const logout = () => {
    clearAuth();
  };

  const initializeAuth = () => {
    const savedRole = localStorage.getItem('cyo_user_role');
    const savedName = localStorage.getItem('cyo_user_name');
    const savedEmail = localStorage.getItem('cyo_user_email');
    
    if (savedRole && savedName && savedEmail) {
      user.value = { 
        role: savedRole, 
        name: savedName,
        email: savedEmail
      };
    }
  };

  return {
    user,
    isLoggedIn,
    userRole,
    userName,
    userEmail, 
    setAuth,
    clearAuth,
    logout,
    initializeAuth
  };
});