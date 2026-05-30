<template>
  <div class="space-y-6 text-xs uppercase tracking-widest text-black relative">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <h1 class="text-lg font-black tracking-[0.2em]">Product Management</h1>
      <router-link to="/admin/products/form" class="bg-black hover:bg-neutral-800 text-white px-4 py-3 font-bold tracking-widest transition uppercase">
        ADD NEW PRODUCT
      </router-link>
    </div>

    <div class="bg-white border border-neutral-200 overflow-hidden">
      <table class="w-full text-left border-collapse text-xs uppercase tracking-wider">
        <thead class="bg-neutral-950 text-white text-[11px]">
          <tr>
            <th class="p-4">Product Name</th>
            <th class="p-4">Category</th>
            <th class="p-4">Price</th>
            <th class="p-4">Status</th>
            <th class="p-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-neutral-200 font-bold">
          <tr v-for="product in products" :key="product.id" class="hover:bg-neutral-50 transition">
            <td class="p-4 text-black">{{ product.name }}</td>
            <td class="p-4 text-black">{{ product.category?.name || 'No Category' }}</td>
            <td class="p-4 tracking-normal">RP {{ formatRupiah(product.price) }}</td>
            <td class="p-4">
              <span :class="['px-2.5 py-0.5 text-[10px] border font-bold tracking-widest uppercase', product.status === 'published' ? 'bg-black text-white border-black' : 'bg-neutral-100 text-neutral-400 border-neutral-200']">
                {{ product.status }}
              </span>
            </td>
            <td class="p-4 text-right space-x-4">
              <button @click="editProduct(product.id)" class="px-3 py-1.5 border border-black text-black hover:text-black hover:border-black transition text-[10px] font-bold uppercase">EDIT</button>
              <button @click="triggerDelete(product)" class="px-3 py-1.5 border border-black text-black hover:text-black hover:border-black transition text-[10px] font-bold uppercase">DELETE</button>
            </td>
          </tr>
          <tr v-if="products.length === 0">
            <td colspan="5" class="p-8 text-center text-neutral-400 font-light normal-case tracking-normal">Store catalog is empty.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showDeleteModal" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div class="bg-white border border-neutral-200 w-full max-w-md p-6 shadow-2xl animate-fade-in text-left">
        <div class="space-y-2 mb-6">
          <h3 class="text-sm font-black tracking-[0.2em] uppercase text-neutral-900">Delete Product</h3>
          <p class="text-xs text-neutral-600 tracking-wide leading-relaxed normal-case font-medium">
            WARNING: Deleting the product <strong class="text-black font-bold">"{{ selectedProduct?.name }}"</strong> will permanently remove the catalog data and all associated physical photo files from the server. This action cannot be undone.
          </p>
        </div>
        <div class="flex justify-end gap-3 text-[11px] font-bold tracking-widest">
          <button @click="showDeleteModal = false" class="px-4 py-2 border border-neutral-300 text-neutral-700 hover:bg-neutral-50 transition uppercase">
            CANCEL
          </button>
          <button @click="confirmDeleteProduct" class="px-4 py-2 bg-black text-white hover:bg-neutral-800 transition uppercase">
            DELETE
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import api from '../../utils/api.js';

const router = useRouter();
const products = ref([]);

const showDeleteModal = ref(false);
const selectedProduct = ref(null);

const fetchProducts = async () => {
  try {
    const response = await api.get('/products');
    products.value = response.data.data;
  } catch (error) {
    console.error('Failed to load products:', error);
  }
};

const formatRupiah = (value) => {
  if (!value) return '0';
  return Number(value).toLocaleString('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
};

const editProduct = (id) => {
  router.push(`/admin/products/form/${id}`);
};

const triggerDelete = (product) => {
  selectedProduct.value = product;
  showDeleteModal.value = true;
};

const confirmDeleteProduct = async () => {
  if (!selectedProduct.value) return;
  
  try {
    await api.delete(`/products/${selectedProduct.value.id}`);
    showDeleteModal.value = false;
    selectedProduct.value = null;  
    fetchProducts();               
  } catch (error) {
    alert(error.response?.data?.message || 'Failed to delete product');
  }
};

onMounted(fetchProducts);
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