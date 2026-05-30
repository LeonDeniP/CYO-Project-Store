<template>
  <footer class="bg-white border-t border-neutral-200 mt-32 py-16 text-xs tracking-widest text-neutral-500 uppercase">
    
    <div class="max-w-7xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
      
      <div class="space-y-4">
        <h4 class="font-bold text-black text-sm tracking-wider">Directory</h4>
        <ul class="space-y-2 font-bold tracking-widest text-neutral-400 text-[10px]">
          <li><router-link to="/shop" class="hover:text-black transition block py-0.5">Shop All</router-link></li>
          <li><router-link to="/collections" class="hover:text-black transition block py-0.5">Collections</router-link></li>
          <li><router-link to="/about" class="hover:text-black transition block py-0.5">Brand Identity</router-link></li>
        </ul>
      </div>

      <div class="space-y-4">
        <h4 class="font-bold text-black text-sm tracking-wider">About</h4>
        <p class="font-medium normal-case tracking-normal text-neutral-600 leading-relaxed text-xs">
          CYO STORE represents the modern subcultural streetwear movement, defined by functional minimalism and structural design principles.</p>
      </div>

      <div class="space-y-4">
        <h4 class="font-bold text-black text-sm tracking-wider">Follow Us</h4>
        <div class="flex flex-col space-y-2 font-bold tracking-widest text-[10px]">
          <a href="#" target="_blank" class="hover:text-black transition">Instagram</a>
          <a href="#" target="_blank" class="hover:text-black transition">TikTok</a>
        </div>
      </div>

      <div class="space-y-4">
        <h4 class="font-bold text-black text-sm tracking-wider">Payments</h4>
        <p class="font-medium normal-case tracking-normal text-neutral-400 leading-relaxed text-[11px] mb-3">
          Secured automated transactions verified globally by Midtrans engine.</p>
      </div>

    </div>

    <div class="text-center mt-16 pt-8 border-t border-neutral-100 text-[10px] tracking-normal text-neutral-400">
      &copy; 2026 CYO STORE. DESIGNED FOR THE INDEPENDENT.
    </div>
  </footer>
</template>
