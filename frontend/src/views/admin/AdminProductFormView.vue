<template>
  <div class="max-w-2xl mx-auto w-full text-xs uppercase tracking-widest text-black relative">
    <div class="mb-8">
      <router-link to="/admin/products" class="text-[10px] font-bold text-neutral-400 hover:text-black transition flex items-center gap-1 mb-3">
        &larr; Back to Product List
      </router-link>
      <h1 class="text-lg font-black tracking-[0.2em]">{{ isEdit ? 'Edit Streetwear Product' : 'Add New Streetwear Product' }}</h1>
    </div>

    <form @submit.prevent="showConfirmModal = true" class="bg-white p-6 border border-neutral-200 space-y-5 font-bold">
      <div class="space-y-1.5">
        <label class="block text-neutral-400 text-[10px]">Product Name</label>
        <input v-model="form.name" type="text" class="w-full p-3 border border-neutral-300 outline-none focus:border-black normal-case tracking-normal text-sm" placeholder="Example: CYO Heavy Boxy Hoodie" required />
      </div>

      <div class="space-y-1.5">
        <label class="block text-neutral-400 text-[10px]">Price (Rupiah)</label>
        <div class="relative flex items-center">
          <span class="absolute left-3 font-bold text-neutral-400 text-sm tracking-normal">Rp</span>
          <input :value="formattedPrice" @input="onPriceInput" type="text" class="w-full p-3 pl-9 border border-neutral-300 outline-none focus:border-black tracking-normal text-sm" placeholder="350.000" required />
        </div>
      </div>

      <div class="space-y-1.5">
        <label class="block text-neutral-400 text-[10px]">Description</label>
        <textarea v-model="form.description" rows="4" class="w-full p-3 border border-neutral-300 outline-none focus:border-black normal-case tracking-normal text-sm leading-relaxed" placeholder="Use detailed specifications of the Heavyweight Cotton..." required></textarea>
      </div>

      <div class="grid grid-cols-2 gap-6">
        <div class="space-y-1.5">
          <label class="block text-neutral-400 text-[10px]">Category</label>
          <select v-model="form.categoryId" class="w-full p-3 border border-neutral-300 outline-none focus:border-black text-sm bg-white rounded-none tracking-normal normal-case font-medium" required>
            <option value="" disabled>-- Select Category --</option>
            <option v-for="cat in categoriesList" :key="cat.id" :value="cat.id">
              {{ cat.name }}
            </option>
          </select>
        </div>
        <div class="space-y-1.5">
          <label class="block text-neutral-400 text-[10px]">Status</label>
          <select v-model="form.status" class="w-full p-3 border border-neutral-300 outline-none focus:border-black tracking-wider uppercase text-[11px] bg-white rounded-none">
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      <div class="space-y-4 border border-neutral-200 p-4 bg-neutral-50">
        <div class="flex justify-between items-center">
          <label class="block text-xs font-bold uppercase tracking-widest text-black">Size Variants & Stock</label>
          <button type="button" @click="addVariantRow" class="text-[11px] bg-black text-white px-3 py-1 uppercase tracking-wider font-bold hover:bg-neutral-800 transition">
            + ADD SIZE
          </button>
        </div>

        <div v-for="(v, index) in formVariants" :key="index" class="flex gap-4 items-center">
          <div class="w-1/3">
            <input 
              v-model="v.size" 
              type="text" 
              placeholder="Example: S, M, L, XL" 
              class="w-full border border-neutral-300 p-2 text-xs uppercase outline-none focus:border-black font-bold tracking-normal"
              required
            />
          </div>
          <div class="w-1/3">
            <input 
              v-model="v.stock" 
              type="number" 
              placeholder="Stock" 
              min="0"
              class="w-full border border-neutral-300 p-2 text-xs outline-none focus:border-black font-bold tracking-normal"
              required
            />
          </div>
          <button type="button" @click="removeVariantRow(index)" class="px-3 py-1.5 border border-black text-black hover:text-black hover:border-black transition text-[10px] font-bold uppercase">
            DELETE
          </button>
        </div>
        <p v-if="formVariants.length === 0" class="text-xs text-neutral-400 font-light normal-case tracking-normal">No size variants added yet. Click "+ ADD SIZE" to start.</p>
      </div>

      <div class="space-y-2">
        <label class="block text-neutral-400 text-[10px]">Product Images (Max 5)</label>
        <div class="border border-dashed border-neutral-300 p-6 text-center hover:border-black transition cursor-pointer relative">
          <input type="file" multiple accept="image/*" @change="handleFileChange" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
          <p class="text-[11px] text-neutral-400 normal-case tracking-normal">Click or drag images here to upload</p>
        </div>
        <div v-if="imagePreviews.length > 0" class="grid grid-cols-5 gap-2 mt-2">
          <div v-for="(src, idx) in imagePreviews" :key="idx" class="relative border border-neutral-200 aspect-square group">
            <img :src="src" class="w-full h-full object-cover" />
            <span v-if="idx === 0" class="absolute bottom-0 left-0 right-0 bg-black text-white text-[8px] text-center py-0.5 font-bold tracking-widest">COVER</span>
            <button type="button" @click="removeImage(idx)" class="absolute -top-1 -right-1 bg-neutral-900 text-white w-4 h-4 rounded-full text-[9px] flex items-center justify-center font-sans opacity-0 group-hover:opacity-100 transition">×</button>
          </div>
        </div>
      </div>

      <button type="submit" class="w-full py-4 bg-black hover:bg-neutral-800 text-white font-bold tracking-widest transition uppercase">
        {{ isEdit ? 'UPDATE CHANGES' : 'PUBLISH PRODUCT' }}
      </button>
    </form>

    <div v-if="showConfirmModal" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div class="bg-white border border-neutral-200 w-full max-w-md p-6 shadow-2xl animate-fade-in text-left">
        <div class="space-y-2 mb-6">
          <h3 class="text-sm font-black tracking-[0.2em] uppercase text-neutral-900">Confirm Action</h3>
          <p class="text-xs text-neutral-600 tracking-wide leading-relaxed normal-case font-medium">Are you sure all data for this product catalog is valid and ready to be saved?</p>
        </div>
        <div class="flex justify-end gap-3 text-[11px] font-bold tracking-widest">
          <button @click="showConfirmModal = false" class="px-4 py-2 border border-neutral-300 text-neutral-700 hover:bg-neutral-50 transition uppercase">
            CANCEL
          </button>
          <button @click="confirmAndSave" class="px-4 py-2 bg-black text-white hover:bg-neutral-800 transition uppercase">
            SAVE
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '../../utils/api.js';

const route = useRoute();
const router = useRouter();

const isEdit = ref(false);
const showConfirmModal = ref(false);
const categoriesList = ref([]);

const form = ref({
  name: '',
  price: 0,
  description: '',
  categoryId: '',
  status: 'published'
});

const formVariants = ref([
  { size: 'S', stock: 10 }, 
  { size: 'M', stock: 10 }, 
  { size: 'L', stock: 10 },
  { size: 'XL', stock: 10 }
]);

const selectedFiles = ref([]);   
const imagePreviews = ref([]);   
const existingImages = ref([]);  

const addVariantRow = () => {
  formVariants.value.push({ size: '', stock: 0 });
};

const removeVariantRow = (index) => {
  formVariants.value.splice(index, 1);
};

const formattedPrice = computed(() => {
  if (!form.value.price) return '';
  return form.value.price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
});

const onPriceInput = (e) => {
  const rawValue = e.target.value.replace(/\./g, '');
  form.value.price = rawValue ? Number(rawValue) : 0;
};

const handleFileChange = (e) => {
  const files = Array.from(e.target.files);
  if (existingImages.value.length + selectedFiles.value.length + files.length > 5) {
    alert("Maximum limit is 5 product images only!");
    return;
  }
  
  files.forEach(file => {
    selectedFiles.value.push(file);
    imagePreviews.value.push(URL.createObjectURL(file));
  });
};

const removeImage = (index) => {
  if (index < existingImages.value.length) {
    existingImages.value.splice(index, 1);
    imagePreviews.value.splice(index, 1);
  } else {
    const relativeIndex = index - existingImages.value.length;
    selectedFiles.value.splice(relativeIndex, 1);
    imagePreviews.value.splice(index, 1);
  }
};

onMounted(async () => {
  try {
    const catResponse = await api.get('/products/categories');
    categoriesList.value = catResponse.data?.data || catResponse.data || [];
  } catch (error) {
    console.error('Failed to load categories:', error);
  }

  if (route.params.id) {
    isEdit.value = true;
    try {
      const response = await api.get(`/products/id/${route.params.id}`);
      const prodData = response.data.data;
      
      form.value = {
        name: prodData.name,
        price: Number(prodData.price),
        description: prodData.description,
        categoryId: prodData.categoryId,
        status: prodData.status
      };

      if (prodData.variants && prodData.variants.length > 0) {
        formVariants.value = prodData.variants.map(v => ({
          size: v.size,
          stock: v.stock
        }));
      } else {
        formVariants.value = []; 
      }

      if (prodData.images && prodData.images.length > 0) {
        existingImages.value = [...prodData.images];
        const baseUrl = 'http://localhost:5000'; 
        prodData.images.forEach(img => {
          imagePreviews.value.push(img.imageUrl.startsWith('http') ? img.imageUrl : baseUrl + img.imageUrl);
        });
      }
    } catch (error) {
      console.error('Failed to fetch product data:', error);
    }
  }
});

const confirmAndSave = () => {
  showConfirmModal.value = false;
  saveProduct();
};

const saveProduct = async () => {
  try {
    const slug = form.value.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
    const formData = new FormData();
    
    formData.append('name', form.value.name);
    formData.append('slug', slug);
    formData.append('price', form.value.price);
    formData.append('description', form.value.description);
    formData.append('categoryId', form.value.categoryId);
    formData.append('status', form.value.status);
    formData.append('variants', JSON.stringify(formVariants.value));
    formData.append('keepImages', JSON.stringify(existingImages.value));

    selectedFiles.value.forEach(file => {
      formData.append('images', file);
    });

    if (isEdit.value) {
      await api.put(`/products/${route.params.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    } else {
      await api.post('/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    }
    router.push('/admin/products');
  } catch (error) {
    alert(error.response?.data?.message || 'Failed to save product data.');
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