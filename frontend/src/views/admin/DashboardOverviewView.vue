<template>
  <div class="space-y-8 text-xs uppercase tracking-widest text-black">
    
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-neutral-200">
      <div>
        <h1 class="text-lg font-black tracking-[0.2em] text-black">Dashboard Overview</h1>
        <p class="text-[11px] text-neutral-400 font-light normal-case tracking-normal mt-1">
          Track CYO Store’s real-time sales performance and essential inventory.
        </p>
      </div>
    </div>

    <OrderStatusBar :stats="dashboardStats" />

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="lg:col-span-2 bg-white border border-neutral-200 p-6">
        <h3 class="font-bold text-neutral-800 mb-4 text-[11px] tracking-[0.15em]">REVENUE GRAPH / MONTHLY</h3>
        
        <RevenueChart v-if="!isLoading" :chartData="revenueChartData" />
        <div v-else class="h-48 flex items-center justify-center text-neutral-400 normal-case tracking-normal">
          Downloading chart...
        </div>
      </div>

      <div class="bg-white p-6 border border-neutral-200 flex flex-col justify-between">
        <div>
          <div class="flex items-center gap-2 mb-6">
            <span class="w-2 h-2 rounded-full bg-black animate-pulse"></span>
            <h3 class="font-bold text-black text-[11px] tracking-[0.15em]">CRITICAL STOCK ALERTS</h3>
          </div>
          
          <div class="space-y-3" v-if="criticalStockItems.length > 0">
            <div v-for="item in criticalStockItems" :key="item.id" class="flex items-center justify-between p-4 bg-neutral-50 border border-neutral-200">
              <div>
                <p class="font-bold text-black text-[11px] normal-case tracking-normal">{{ item.name }}</p>
                <p class="text-neutral-400 font-light normal-case tracking-normal text-[11px] mt-0.5">
                  Size {{ item.size }} left in stock <span class="font-bold text-black">{{ item.stock }} pcs</span>
                </p>
              </div>
              <router-link 
                to="/admin/products" 
                class="bg-black text-white px-3 py-2 text-[10px] font-bold tracking-widest hover:bg-neutral-800 transition uppercase"
              >
                RESTOCK
              </router-link>
            </div>
          </div>

          <div class="text-center py-8 normal-case tracking-normal text-neutral-400 text-[11px]" v-else>
            Stock fully updated for all variants.
          </div>
        </div>

        <p class="text-[9px] text-neutral-400 font-light normal-case tracking-normal mt-6 italic">
          *System automatically updates stock levels after every completed transaction.
        </p>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import OrderStatusBar from '../../components/admin/OrderStatusBar.vue';
import RevenueChart from '../../components/admin/RevenueChart.vue';

const dashboardStats = ref([
  { title: 'Total Revenue', value: 'Rp 0', bg: 'bg-neutral-50 text-black border border-neutral-200' },
  { title: 'Active Orders', value: '0 Orders', bg: 'bg-neutral-50 text-black border border-neutral-200' },
  { title: 'Total Products', value: '0 Items', bg: 'bg-neutral-50 text-black border border-neutral-200' },
  { title: 'Success Transactions', value: '0 Completed', bg: 'bg-neutral-50 text-black border border-neutral-200' }
]);

const revenueChartData = ref([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
const criticalStockItems = ref([]);
const isLoading = ref(true);

const formatRupiah = (value) => {
  return Number(value).toLocaleString('id-ID');
};

const fetchDashboardData = async () => {
  try {
    isLoading.value = true;
    const response = await fetch('http://localhost:5000/api/admin/dashboard-stats');
    if (response.ok) {
      const data = await response.json();
      
      dashboardStats.value = [
        { title: 'Total Revenue', value: `Rp ${formatRupiah(data.revenue)}`, bg: 'bg-neutral-50 text-black border border-neutral-200' },
        { title: 'Active Orders', value: `${data.activeOrders} Orders`, bg: 'bg-neutral-50 text-black border border-neutral-200' },
        { title: 'Total Products', value: `${data.totalProducts} Items`, bg: 'bg-neutral-50 text-black border border-neutral-200' },
        { title: 'Success Transactions', value: `${data.successTransactions} Completed`, bg: 'bg-neutral-50 text-black border border-neutral-200' }
      ];
      
      revenueChartData.value = data.chartData;
      criticalStockItems.value = data.criticalStock;
    }
  } catch (error) {
    console.error("Failed to load dashboard data:", error);
  } finally {
    isLoading.value = false;
  }
};

onMounted(fetchDashboardData);
</script>