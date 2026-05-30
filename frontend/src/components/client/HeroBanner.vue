<template>
  <div class="relative bg-neutral-900 h-[80vh] flex items-center justify-center overflow-hidden">
    <img src="https://images.unsplash.com/photo-1509281373149-e957c6296406?q=80&w=1600" alt="New Collection" class="absolute inset-0 w-full h-full object-cover opacity-60 scale-105 animate-pulse" />
    
    <div class="relative text-center text-white px-4 z-10 space-y-4">
      <p class="text-xs tracking-[0.3em] uppercase font-light">Summer Drop / 2026</p>
      <h1 class="text-5xl md:text-7xl font-black tracking-tighter uppercase leading-none">
        SILENCE IS LOUD
      </h1>
      <div class="pt-4">
        <router-link to="/collections" class="inline-block bg-white text-black px-8 py-4 text-xs uppercase font-bold tracking-widest hover:bg-black hover:text-white border border-white transition duration-300">
          Explore Products
        </router-link>
      </div>
    </div>
  </div>
</template>