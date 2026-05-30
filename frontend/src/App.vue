<template>
  <div class="min-h-screen flex flex-col bg-white">
    <template v-if="!isAdminRoute">
      <Navbar />
      <main class="flex-grow">
        <router-view />
      </main>
      <Footer />
    </template>
    <template v-else>
      <div class="flex flex-row min-h-screen w-full bg-neutral-50">
        <Sidebar />
        <div class="flex-grow flex flex-col min-w-0">
          <AdminNavbar />
          <main class="p-8 flex-grow">
            <router-view />
          </main>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';

// Impor komponen Admin pendukung
import Sidebar from './components/admin/Sidebar.vue';
import AdminNavbar from './components/admin/AdminNavbar.vue';

// Impor komponen Client pendukung
import Navbar from './components/client/Navbar.vue';
import Footer from './components/client/Footer.vue';

const route = useRoute();
const isAdminRoute = computed(() => {
  return route.path ? route.path.startsWith('/admin') || route.meta.requiresAdmin : false;
});
</script>