<template>
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 text-xs uppercase tracking-widest text-black">
    <div class="lg:col-span-1">
      <div class="bg-white p-6 border border-neutral-200">
        <h2 class="font-black text-black mb-6 tracking-wider">Create New Category</h2>
        <form @submit.prevent="handleCreateCategory" class="space-y-4 font-bold">
          <div class="space-y-1.5">
            <label class="block text-neutral-400 text-[10px]">Category Name</label>
            <input 
              v-model="newCategoryName" 
              type="text" 
              class="w-full p-3 border border-neutral-300 outline-none focus:border-black normal-case tracking-normal text-sm" 
              placeholder="e.g., Heavyweight Series" 
              required 
            />
          </div>
          <button type="submit" class="w-full py-4 bg-black hover:bg-neutral-800 text-white font-bold tracking-widest transition uppercase">
            ADD CATEGORY
          </button>
        </form>
      </div>
    </div>

    <div class="lg:col-span-2 space-y-4">
      <div>
        <h1 class="text-lg font-black tracking-[0.2em]">Category Management</h1>
      </div>

      <div class="bg-white border border-neutral-200 overflow-hidden text-black">
        <table class="w-full text-left border-collapse text-xs uppercase tracking-wider">
          <thead class="bg-neutral-950 text-white text-[11px]">
            <tr>
              <th class="p-4">Category Name</th>
              <th class="p-4">Slug (URL)</th>
              <th class="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-neutral-200 font-bold">
            <tr v-for="cat in categories" :key="cat.id" class="hover:bg-neutral-50 transition">
              <td class="p-4 text-black">{{ cat.name }}</td>
              <td class="p-4 font-mono text-neutral-400 tracking-normal normal-case">{{ cat.slug }}</td>
              <td class="p-4 text-right">
                <button 
                  @click="triggerDelete(cat)" 
                  class="px-3 py-1.5 border border-black text-black hover:text-black hover:border-black transition text-[10px] font-bold uppercase"
                >
                  DELETE
                </button>
              </td>
            </tr>
            <tr v-if="categories.length === 0">
              <td colspan="3" class="p-8 text-center text-neutral-400 font-light normal-case tracking-normal">No categories registered yet.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div v-if="showDeleteModal" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
    <div class="bg-white border border-neutral-200 w-full max-w-md p-6 shadow-2xl animate-fade-in text-left">
        <div class="space-y-2 mb-6">
          <h3 class="text-sm font-black tracking-[0.2em] uppercase text-neutral-900">Delete Category</h3>
          <p class="text-xs text-neutral-600 tracking-wide leading-relaxed normal-case font-medium">
            WARNING: Deleting the category <strong class="text-black font-bold">"{{ selectedCategory?.name }}"</strong> will permanently delete <strong class="text-black font-bold">ALL</strong> associated products inside it (CASCADE). This action cannot be undone.
          </p>
        </div>
        <div class="flex justify-end gap-3 text-[11px] font-bold tracking-widest">
          <button @click="showDeleteModal = false" class="px-4 py-2 border border-neutral-300 text-neutral-700 hover:bg-neutral-50 transition uppercase">
            CANCEL
          </button>
          <button @click="confirmDeleteCategory" class="px-4 py-2 bg-black text-white hover:bg-neutral-800 transition uppercase">
            DELETE
          </button>
        </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../../utils/api.js';

const categories = ref([]);
const newCategoryName = ref('');

const showDeleteModal = ref(false);
const selectedCategory = ref(null);

const fetchCategories = async () => {
  try {
    const response = await api.get('/products/categories');
    categories.value = response.data?.data || response.data || [];
  } catch (error) {
    console.error('Failed to fetch categories:', error.response?.data || error.message);
  }
};

const handleCreateCategory = async () => {
  try {
    const slug = newCategoryName.value.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
    
    await api.post('/products/categories', { 
      name: newCategoryName.value, 
      slug 
    });
    
    newCategoryName.value = '';
    await fetchCategories();
  } catch (error) {
    alert(error.response?.data?.message || 'Failed to create category');
  }
};

const triggerDelete = (category) => {
  selectedCategory.value = category;
  showDeleteModal.value = true;
};

const confirmDeleteCategory = async () => {
  if (!selectedCategory.value) return;
  
  try {
    await api.delete(`/products/categories/${selectedCategory.value.id}`);
    showDeleteModal.value = false;
    selectedCategory.value = null;
    await fetchCategories(); 
  } catch (error) {
    alert(error.response?.data?.message || 'Failed to delete category');
    showDeleteModal.value = false;
  }
};

onMounted(() => {
  fetchCategories();
});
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