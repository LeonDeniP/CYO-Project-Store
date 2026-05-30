import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth.js'; 

import HomeView from '../views/client/HomeView.vue';
import ShopView from '../views/client/ShopView.vue';
import AboutView from '../views/client/AboutView.vue';
import ProductDetailView from '../views/client/ProductDetailView.vue';
import CartView from '../views/client/CartView.vue';
import CheckoutView from '../views/client/CheckoutView.vue';
import AuthView from '../views/client/AuthView.vue';
import OrderSuccessView from '../views/client/OrderSuccessView.vue';
import OrderHistoryView from '../views/client/OrderHistoryView.vue';

import DashboardOverviwView from '../views/admin/DashboardOverviewView.vue';
import AdminProductListView from '../views/admin/AdminProductListView.vue'; 
import AdminProductFormView from '../views/admin/AdminProductFormView.vue'; 
import AdminCategoryListView from '../views/admin/AdminCategoryListView.vue'; 
import AdminOrderListView from '../views/admin/AdminOrderListView.vue';
import AdminUserListView from '../views/admin/AdminUserListView.vue';

const routes = [
  { path: '/', redirect: '/shop' }, 
  { path: '/shop', name: 'shop', component: HomeView },
  { path: '/collections', name: 'collections', component: ShopView },
  { path: '/about', name: 'about', component: AboutView },
  { path: '/products/:slug', name: 'product-detail', component: ProductDetailView }, 
  { path: '/cart', name: 'cart', component: CartView },
  { path: '/checkout', name: 'checkout', component: CheckoutView },
  { path: '/auth', name: 'auth', component: AuthView },
  { path: '/order-success', name: 'order-success', component: OrderSuccessView },
  { path: '/order-history', name: 'order-history', component: OrderHistoryView, meta: { requiresAuth: true } },

  { path: '/admin', name: 'admin-dashboard',component: DashboardOverviwView, meta: { requiresAdmin: true } },
  { path: '/admin/products', name: 'admin-products',component: AdminProductListView, meta: { requiresAdmin: true } },
  { path: '/admin/products/form/:id?', name: 'admin-product-form',component: AdminProductFormView, meta: { requiresAdmin: true } },
  { path: '/admin/categories', name: 'admin-categories',component: AdminCategoryListView, meta: { requiresAdmin: true } },
  { path: '/admin/orders', name: 'admin-orders',component: AdminOrderListView, meta: { requiresAdmin: true } },
  { path: '/admin/users', name: 'admin-users',component: AdminUserListView, meta: { requiresAdmin: true } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() { return { top: 0 }; } 
});

router.beforeEach((to, from) => {
  const authStore = useAuthStore();
  
  authStore.initializeAuth();
  
  if (to.meta.requiresAuth && !authStore.isLoggedIn) {
    return '/auth';
  }
  
  if (to.meta.requiresAdmin) {
    if (!authStore.isLoggedIn || authStore.userRole !== 'admin') {
      return '/auth'; 
    }
  }
});

export default router;