<template>
  <div class="max-w-4xl mx-auto px-4 mt-16 mb-24 min-h-screen">
    <div class="text-center space-y-3 mb-16">
      <h1 class="text-xs font-bold uppercase tracking-[0.3em] text-neutral-400">Our Story</h1>
      <h2 class="text-xl font-black uppercase tracking-wider text-black md:text-2xl">About CYO Project</h2>
      <div class="w-8 h-[2px] bg-black mx-auto mt-4"></div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
      <div class="aspect-[3/4] bg-neutral-100 overflow-hidden border border-neutral-200">
        <img 
          src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?q=80&w=600" 
          alt="CYO Studio Concept" 
          class="w-full h-full object-cover filter grayscale hover:grayscale-0 transition duration-700 ease-in-out"
        />
      </div>

      <div class="space-y-6 text-xs uppercase tracking-widest text-black">
        <div class="space-y-2">
          <h3 class="font-bold text-neutral-400 text-[10px]">The Beginning / 2022</h3>
          <p class="font-light leading-relaxed normal-case tracking-normal text-neutral-600 text-sm">
            Originating from a simple concept to express modern street culture, 
            <strong class="font-bold text-black">CYO Project</strong> was established as a creative platform blending essential comfort with contemporary aesthetics. We believe garments are not just apparel, but a raw representation of individual identity.
          </p>
        </div>

        <div class="space-y-2">
          <h3 class="font-bold text-neutral-400 text-[10px]">The Concept</h3>
          <p class="font-light leading-relaxed normal-case tracking-normal text-neutral-600 text-sm">
            Every collection is engineered with a minimalist approach, focusing heavily on structured <span class="italic font-medium">boxy fit</span> proportions, custom <span class="font-medium">Premium Heavyweight Cotton</span> fabrics, and graphic technicalities executed with absolute precision through premium printing techniques.
          </p>
        </div>

        <hr class="border-neutral-200 my-6" />

        <div class="grid grid-cols-2 gap-4 text-center pt-2">
          <div class="p-4 bg-neutral-50 border border-neutral-200">
            <h4 class="font-bold text-[11px] mb-1">Premium Quality</h4>
            <p class="text-[9px] text-neutral-400 font-light normal-case tracking-normal">Selected raw textiles engineered for maximum structural durability.</p>
          </div>
          <div class="p-4 bg-neutral-50 border border-neutral-200">
            <h4 class="font-bold text-[11px] mb-1">Contemporary</h4>
            <p class="text-[9px] text-neutral-400 font-light normal-case tracking-normal">Adaptive designs moving synchronously with urban subcultures.</p>
          </div>
        </div>
      </div>
    </div>

    <div class="mt-24 border-t border-neutral-200 pt-12 text-center max-w-xl mx-auto">
      <p class="font-mono text-[10px] text-neutral-400 uppercase tracking-[0.2em] mb-4">CYO STORE — BEYOND THE GARMENT.</p>
      <p class="text-xs font-light text-neutral-500 italic max-w-md mx-auto leading-relaxed">
        "We don't create fashion. We build identity for those who speak louder through their silence."
      </p>
    </div>
  </div>
</template>

<script setup>
</script>

<style scoped>
img {
  will-change: filter;
}
</style>