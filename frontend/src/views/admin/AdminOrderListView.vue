<template>
  <div class="space-y-6 text-xs uppercase tracking-widest text-black relative">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
      <h1 class="text-lg font-black tracking-[0.2em]">Management Orders</h1>
      <button 
        @click="downloadSalesReportPDF"
        class="bg-black hover:bg-neutral-800 text-white px-4 py-3 font-bold tracking-widest transition uppercase"
      >
        <span>DOWNLOAD RECAP</span>
      </button>
    </div>

    <div class="overflow-x-auto bg-white border border-neutral-200">
      <table class="w-full text-left text-xs uppercase tracking-wider">
        <thead class="bg-neutral-950 text-white text-[11px]">
          <tr>
            <th class="p-4">Order ID</th>
            <th class="p-4">Customer</th>
            <th class="p-4">Total Paid</th>
            <th class="p-4">Status</th>
            <th class="p-4">Action / Tracking</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-neutral-200">
          <tr v-for="order in paginatedOrders" :key="order.order_id" class="hover:bg-neutral-50 transition">
            <td class="p-4 font-mono text-neutral-600">{{ order.order_id }}</td>
            <td class="p-4">
              <p class="font-bold text-black">{{ order.customer_name }}</p>
              <p class="text-[10px] text-neutral-400 font-mono normal-case">{{ order.user_email }}</p>
            </td>
            <td class="p-4 font-bold text-black">Rp {{ order.total_amount.toLocaleString('id-ID') }}</td>
            <td class="p-4">
              <span :class="statusBadgeClass(order.status)" class="px-2 py-1 text-[10px] font-bold tracking-widest border">
                {{ order.status }}
              </span>
            </td>
            <td class="p-4">
              <div v-if="order.status === 'pending'" class="text-neutral-400 text-[10px]">
                Waiting for Payment
              </div>

              <div v-else-if="order.status === 'paid'" class="flex gap-2 max-w-xs">
                <input 
                  v-model="inputResi[order.order_id]" 
                  type="text" 
                  placeholder="INPUT TICKET" 
                  class="border border-neutral-300 px-2 py-1 text-xs focus:outline-none focus:border-black w-32 font-mono uppercase"
                />
                <button 
                  @click="shipOrder(order.order_id)"
                  class="px-3 py-1.5 border border-black text-black hover:text-black hover:border-black transition text-[10px] font-bold uppercase"
                >
                  SHIPPING
                </button>
              </div>

              <div v-else-if="order.status === 'shipping'" class="flex flex-col gap-1">
                <span class="font-mono text-neutral-500 text-[11px]">Ticket: <span class="text-black font-bold">{{ order.resi_number }}</span></span>
                <button 
                  @click="triggerArriveModal(order.order_id)"
                  class="px-3 py-1.5 border border-black text-black hover:text-black hover:border-black transition text-[10px] font-bold uppercase"
                >
                  CONFIRM DELIVERY
                </button>
              </div>

              <div v-else-if="order.status === 'delivered'" class="flex flex-col gap-1">
                <span class="font-mono text-neutral-500 text-[11px]">Ticket: <span class="text-black font-bold">{{ order.resi_number }}</span></span>
                <span class="text-neutral-500 text-[10px] italic font-light lowercase">Waiting for confirmation...</span>
              </div>

              <div v-else-if="order.status === 'completed'" class="flex flex-col gap-1">
                <span class="font-mono text-neutral-400 text-[11px]">Ticket: <span class="text-neutral-500 font-bold">{{ order.resi_number }}</span></span>
                <span class="text-green-600 font-bold text-[10px] tracking-widest">ORDER COMPLETED ✔</span>
              </div>
            </td>
          </tr>
          <tr v-if="orders.length === 0">
            <td colspan="5" class="p-8 text-center text-neutral-400 italic text-xs">No orders received yet.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="totalPages > 1" class="flex items-center justify-between mt-6 bg-white border border-neutral-200 p-4 text-xs font-bold tracking-widest">
      <span class="text-neutral-400 text-[10px]">
        Page {{ currentPage }} Of {{ totalPages }} (TOTAL {{ orders.length }} ORDERS)
      </span>
      <div class="flex gap-2">
        <button 
          @click="prevPage" 
          :disabled="currentPage === 1"
          class="px-3 py-1.5 border border-neutral-200 text-black hover:bg-neutral-50 transition disabled:opacity-30 disabled:hover:bg-transparent"
        >
          Previous
        </button>
        <button 
          @click="nextPage" 
          :disabled="currentPage === totalPages"
          class="px-3 py-1.5 bg-black text-white hover:bg-neutral-800 transition disabled:opacity-30 disabled:hover:bg-black"
        >
          Next
        </button>
      </div>
    </div>

    <div v-if="modal.show" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-all animate-fade-in">
      <div class="bg-white border border-neutral-200 w-full max-w-md p-6 shadow-2xl">
        <div class="mb-4">
          <h3 class="text-sm font-bold uppercase tracking-[0.15em] text-neutral-900">
            {{ modal.title }}
          </h3>
        </div>
        
        <p class="text-xs text-neutral-600 tracking-wide leading-relaxed mb-6 normal-case">
          {{ modal.message }}
        </p>
        
        <div class="flex justify-end gap-3 text-[11px] font-bold tracking-widest">
          <button 
            v-if="modal.type === 'confirm'"
            @click="closeModal" 
            class="px-4 py-2 border border-neutral-300 text-neutral-700 hover:bg-neutral-50 transition"
          >
            CANCEL
          </button>
          <button 
            @click="handleModalAction" 
            class="px-4 py-2 bg-black text-white hover:bg-neutral-800 transition"
          >
            {{ modal.confirmText }}
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const orders = ref([]);
const inputResi = ref({});

const currentPage = ref(1);
const itemsPerPage = 8;

const totalPages = computed(() => {
  return Math.ceil(orders.value.length / itemsPerPage);
});

const paginatedOrders = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  return orders.value.slice(start, end);
});

const prevPage = () => {
  if (currentPage.value > 1) currentPage.value--;
};

const nextPage = () => {
  if (currentPage.value < totalPages.value) currentPage.value++;
};

const downloadSalesReportPDF = () => {
  if (!orders.value || orders.value.length === 0) {
    alert('No orders available for PDF generation!');
    return;
  }

  try {
    const doc = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: 'a4'
    });
    
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('CYO STORE', 14, 20);
    
    doc.setFontSize(11);
    doc.text('SALES DATA RECAP REPORT', 14, 26);
    
    doc.setDrawColor(220, 220, 220);
    doc.line(14, 30, 196, 30);
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text(`Print Date : ${new Date().toLocaleString('en-US')}`, 14, 37);
    doc.text(`Total Orders : ${orders.value.length} Transactions`, 14, 42);
    
    const tableRows = orders.value.map((order, index) => {
      const totalBayar = order.total_amount ? `Rp ${Number(order.total_amount).toLocaleString('id-ID')}` : 'Rp 0';
      const statusOrder = order.status ? order.status.toUpperCase() : 'UNKNOWN';
      const nomorResi = order.resi_number || '-';
      
      return [
        order.order_id || `TRX-00${index + 1}`,
        `${order.customer_name || 'General Customer'}\n(${order.user_email || '-'})`,
        totalBayar,
        statusOrder,
        nomorResi
      ];
    });

    autoTable(doc, {
      startY: 48,
      head: [['ORDER ID', 'CUSTOMER', 'TOTAL PAID', 'STATUS', 'RECEIPT NUMBER']],
      body: tableRows,
      theme: 'grid',
      headStyles: { 
        fillColor: [23, 23, 23], 
        textColor: [255, 255, 255], 
        fontSize: 9, 
        fontStyle: 'bold',
        halign: 'left'
      },
      bodyStyles: { 
        fontSize: 8.5, 
        textColor: [40, 40, 40] 
      },
      alternateRowStyles: { 
        fillColor: [250, 250, 250] 
      },
      margin: { left: 14, right: 14 },
      styles: { overflow: 'linebreak' }
    });

    doc.save(`CYO_Sales_Report_${Date.now()}.pdf`);

  } catch (error) {
    console.error("Failed to generate PDF file:", error);
    alert('A system error occurred while rendering the PDF. Please check the browser inspect console.');
  }
};

const modal = ref({
  show: false,
  type: 'alert',
  title: '',
  message: '',
  confirmText: 'OK',
  actionData: null,
  actionType: ''
});

const openModal = (type, title, message, confirmText, actionType, actionData = null) => {
  modal.value = { show: true, type, title, message, confirmText, actionType, actionData };
};

const closeModal = () => {
  modal.value.show = false;
};

const handleModalAction = () => {
  const { actionType, actionData } = modal.value;
  closeModal();

  if (actionType === 'confirm-arrive') {
    executeMarkAsArrived(actionData);
  }
};

const fetchAllOrders = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/admin/orders');
    if (!response.ok) throw new Error('Failed to load admin data');
    orders.value = await response.json();
    currentPage.value = 1;
  } catch (error) {
    console.error(error);
  }
};

const shipOrder = async (orderId) => {
  const resi = inputResi.value[orderId];
  if (!resi || resi.trim() === '') {
    openModal('alert', 'Warning', 'Please fill in the receipt number before shipping the item!', 'UNDERSTOOD', 'error_alert');
    return;
  }

  try {
    const response = await fetch(`http://localhost:5000/api/admin/orders/${orderId}/ship`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resi_number: resi.toUpperCase() })
    });

  if (response.ok) {
      openModal('alert', 'Success', `Order with ID ${orderId} has been successfully handed over to the courier!`, 'GREAT', 'success_alert');
      fetchAllOrders(); 
    } else {
      const err = await response.json();
      openModal('alert', 'Failed', err.error, 'TRY AGAIN', 'error_alert');
    }
  } catch (error) {
    openModal('alert', 'Error', 'Failed to process shipment to the server.', 'OK', 'error_alert');
  }
};

const triggerArriveModal = (orderId) => {
  openModal(
    'confirm',
    'Courier Confirmation',
    `Are you sure you want to mark Order ${orderId} as arrived at the customer's destination?`,
    'YES, ARRIVED',
    'confirm-arrive',
    orderId
  );
};

const executeMarkAsArrived = async (orderId) => {
  try {
    const response = await fetch(`http://localhost:5000/api/admin/orders/${orderId}/arrive`, { method: 'PUT' });
    if (response.ok) {
      fetchAllOrders(); 
    } else {
      openModal('alert', 'Failed', 'Failed to update delivery status.', 'OK', 'error_alert');
    }
  } catch (error) {
    openModal('alert', 'Error', 'A connection error occurred to the server.', 'OK', 'error_alert');
  }
};

const statusBadgeClass = (status) => {
  switch (status) {
    case 'pending': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
    case 'paid': return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'shipping': return 'bg-purple-50 text-purple-700 border-purple-200';
    case 'delivered': return 'bg-orange-50 text-orange-700 border-orange-200';
    case 'completed': return 'bg-green-50 text-green-700 border-green-200';
    default: return 'bg-neutral-50 text-neutral-700 border-neutral-200';
  }
};

onMounted(() => {
  fetchAllOrders();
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