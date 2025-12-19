<template>
  <nav class="bg-gradient-to-r from-amber-900 via-amber-800 to-amber-900 border-b-4 border-amber-950 shadow-2xl">
    <div class="container mx-auto px-4">
      <div class="flex items-center justify-between py-3">
        <!-- Logo -->
        <div class="flex items-center gap-2">
          <span class="text-4xl">👑</span>
          <h1 class="text-xl md:text-2xl text-stroke text-yellow-400 tracking-wider">
            CLASH OF CLOWNS
          </h1>
        </div>

        <!-- Desktop Navigation -->
        <div class="hidden lg:flex gap-1 flex-wrap justify-end">
          <router-link
            v-for="link in navLinks"
            :key="link.path"
            :to="link.path"
            class="nav-plank"
            :class="{ 'nav-plank-active': $route.path === link.path }"
          >
            <span class="text-lg mr-1">{{ link.icon }}</span>
            <span class="text-xs">{{ link.name }}</span>
          </router-link>
        </div>

        <!-- Mobile Menu Button -->
        <button
          @click="mobileOpen = !mobileOpen"
          class="lg:hidden text-yellow-400 text-3xl"
        >
          {{ mobileOpen ? '✕' : '☰' }}
        </button>
      </div>

      <!-- Mobile Menu -->
      <transition name="menu">
        <div
          v-if="mobileOpen"
          class="lg:hidden pb-4 grid grid-cols-2 gap-2"
        >
          <router-link
            v-for="link in navLinks"
            :key="link.path"
            :to="link.path"
            class="nav-plank"
            :class="{ 'nav-plank-active': $route.path === link.path }"
            @click="mobileOpen = false"
          >
            <span class="text-xl mr-2">{{ link.icon }}</span>
            <span class="text-sm">{{ link.name }}</span>
          </router-link>
        </div>
      </transition>
    </div>
  </nav>
</template>

<script setup>
import { ref } from 'vue'

const mobileOpen = ref(false)

const navLinks = [
  { path: '/', name: 'Arena', icon: '⚔️' },
  { path: '/emotes', name: 'Emotes', icon: '😭' },
  { path: '/upgrade', name: 'Upgrade', icon: '💰' },
  { path: '/matchmaking', name: 'Battle', icon: '💀' },
  { path: '/rehab', name: 'Rehab', icon: '🫂' },
  { path: '/partner', name: '2v2', icon: '👥' },
  { path: '/legendary', name: 'Chests', icon: '✨' },
  { path: '/clan', name: 'Clan', icon: '💬' },
  { path: '/tilt', name: 'Tilt', icon: '📉' },
  { path: '/balance', name: 'Nerf', icon: '⚖️' },
]
</script>

<style scoped>
.nav-plank {
  @apply px-3 py-2 bg-gradient-to-b from-amber-700 to-amber-800
         text-yellow-200 rounded border-2 border-amber-900
         flex items-center justify-center
         transform transition-all duration-150
         hover:from-amber-600 hover:to-amber-700 hover:scale-105 hover:-rotate-1
         shadow-md text-sm;
}

.nav-plank-active {
  @apply from-yellow-500 to-yellow-600 text-amber-900 border-yellow-700
         scale-105 -rotate-1;
}

.menu-enter-active,
.menu-leave-active {
  transition: all 0.3s ease;
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
