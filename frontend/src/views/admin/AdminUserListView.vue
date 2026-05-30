<template>
  <div class="space-y-6 text-xs uppercase tracking-widest text-black">
    <div>
      <h1 class="text-lg font-black tracking-[0.2em]">User Management</h1>
    </div>

    <div class="overflow-x-auto bg-white border border-neutral-200">
      <table class="w-full text-left text-xs uppercase tracking-wider">
        <thead class="bg-neutral-950 text-white text-[11px]">
          <tr>
            <th class="p-4">User Details</th>
            <th class="p-4">Email Address</th>
            <th class="p-4">Role Permission</th>
            <th class="p-4">Registered At</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-neutral-200">
          <tr v-for="user in users" :key="user.id" class="hover:bg-neutral-50 transition">
            <td class="p-4 font-bold text-black">{{ user.name }}</td>
            <td class="p-4 font-mono text-neutral-400 tracking-normal normal-case">{{ user.email }}</td>
            <td class="p-4">
              <span :class="['px-2 py-1 text-[10px] font-bold tracking-widest border', user.role === 'admin' ? 'bg-black text-white border-black' : 'bg-neutral-50 text-neutral-500 border-neutral-200']">
                {{ user.role }}
              </span>
            </td>
            <td class="p-4 text-neutral-400 text-[10px]">{{ new Date(user.createdAt).toLocaleDateString('id-ID') }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../../utils/api.js';

const users = ref([]);

onMounted(async () => {
  try {
    const response = await api.get('/users'); 
    users.value = response.data.data;
  } catch (error) {
    console.error('Gagal mengambil data user:', error);
  }
});
</script>