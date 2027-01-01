import { createRouter, createWebHistory } from 'vue-router'
import TheArena from '../pages/TheArena.vue'
import EmoteTherapy from '../pages/EmoteTherapy.vue'
import CardUpgrade from '../pages/CardUpgrade.vue'
import Matchmaking from '../pages/Matchmaking.vue'
import RGRehab from '../pages/RGRehab.vue'
import RandomPartner from '../pages/RandomPartner.vue'
import LegendaryLuck from '../pages/LegendaryLuck.vue'
import ClanChat from '../pages/ClanChat.vue'
import TrophyTilt from '../pages/TrophyTilt.vue'
import BalanceUpdate from '../pages/BalanceUpdate.vue'

const routes = [
  { path: '/', name: 'arena', component: TheArena },
  { path: '/emotes', name: 'emotes', component: EmoteTherapy },
  { path: '/upgrade', name: 'upgrade', component: CardUpgrade },
  { path: '/matchmaking', name: 'matchmaking', component: Matchmaking },
  { path: '/rehab', name: 'rehab', component: RGRehab },
  { path: '/partner', name: 'partner', component: RandomPartner },
  { path: '/legendary', name: 'legendary', component: LegendaryLuck },
  { path: '/clan', name: 'clan', component: ClanChat },
  { path: '/tilt', name: 'tilt', component: TrophyTilt },
  { path: '/balance', name: 'balance', component: BalanceUpdate },
  // Unknown URLs used to render an empty page
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
