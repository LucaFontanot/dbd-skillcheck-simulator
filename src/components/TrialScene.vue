<script setup>
  import { computed } from 'vue'

  const props = defineProps({
    /** 0 to 1: how much of the floodlight mast is on */
    power: { type: Number, default: 0 },
    /** Last event to light the scene with: great, good, fail, done or null */
    flash: { type: String, default: null },
    flashId: { type: Number, default: 0 },
    still: Boolean,
  })

  const LAMPS = [
    { x: 16, y: 34 },
    { x: 60, y: 34 },
    { x: 104, y: 34 },
    { x: 38, y: 70 },
    { x: 82, y: 70 },
  ]
  const lit = computed(() => LAMPS.map((_, i) => props.power >= (i + 1) / LAMPS.length - 0.001))
</script>

<template>
  <div aria-hidden="true" class="scene" :class="{ still }" :style="{ '--power': power }">
    <div class="forest" />
    <div class="fog fog-a" />
    <div class="warmth" />

    <svg class="mast" viewBox="0 0 120 640">
      <path d="M57 60h6l3 580h-12zM8 32h104v5H8zM30 68h60v5H30zM58 74 34 104M62 74 86 104" fill="#0b0b0a" stroke="#0b0b0a" stroke-width="3" />

      <g v-for="(lamp, i) in LAMPS" :key="i" :class="{ on: lit[i] }">
        <rect
          fill="#0b0b0a"
          height="20"
          rx="3"
          width="28"
          :x="lamp.x - 14"
          :y="lamp.y - 10"
        />

        <rect
          class="bulb"
          height="12"
          rx="2"
          width="20"
          :x="lamp.x - 10"
          :y="lamp.y - 6"
        />

        <circle class="halo" :cx="lamp.x" :cy="lamp.y" r="46" />
      </g>

      <defs>
        <radialGradient id="halo">
          <stop offset="0" stop-color="#ffd98f" stop-opacity=".85" />
          <stop offset=".3" stop-color="#ffc861" stop-opacity=".28" />
          <stop offset="1" stop-color="#ffc861" stop-opacity="0" />
        </radialGradient>
      </defs>
    </svg>

    <div class="fog fog-b" />
    <div class="tape" />
    <div v-if="flash" :key="flashId" class="flash" :class="flash" />
  </div>
</template>

<style scoped>
.scene {
  position: absolute;
  inset: 0;
  z-index: -2;
  overflow: hidden;
  background: var(--night);
}
.forest { position: absolute; inset: 0; background: url('@/assets/scene/forest.webp') center / cover; }

/* The image repeats, so moving by half of a double-width layer loops without a seam */
.fog {
  position: absolute;
  inset: 34% auto 0 0;
  width: 400%;
  background: url('@/assets/scene/fog.webp') 0 0 / 25% 100%;
  opacity: 0.42;
  animation: drift 150s linear infinite;
  will-change: transform;
}
.fog-b { top: 58%; opacity: 0.4; animation-duration: 95s; animation-direction: reverse; }
.still .fog { animation: none; }
@keyframes drift {
  to { transform: translateX(-50%); }
}

/* Scan lines, dark corners, and a tracking band that rolls through now and then */
.tape {
  position: absolute;
  inset: 0;
  background:
    repeating-linear-gradient(rgb(0 0 0 / 20%) 0 1px, transparent 1px 3px),
    radial-gradient(75% 85% at 50% 48%, transparent 45%, rgb(5 5 4 / 82%));
}
.tape::after {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 14%;
  background: linear-gradient(transparent, rgb(214 206 184 / 7%) 70%, rgb(214 206 184 / 13%) 96%, transparent);
  transform: translateY(-100%);
  animation: roll 13s linear infinite;
}
.still .tape::after { animation: none; }
@keyframes roll {
  0%, 62% { transform: translateY(-100%); }
  100% { transform: translateY(800%); }
}

.mast {
  position: absolute;
  right: 11%;
  bottom: 3%;
  height: 78%;
  overflow: visible;
}
.bulb { fill: #2b2822; transition: fill 0.25s; }
.halo { fill: url('#halo'); opacity: 0; transition: opacity 0.35s; }
.on .bulb { fill: #ffe6b3; }
.on .halo { opacity: 1; }

/* Warm light spreading from the mast as the repair advances */
.warmth {
  position: absolute;
  inset: 0;
  background: radial-gradient(90% 95% at 89% 22%, rgb(255 190 90 / 42%), rgb(255 170 70 / 12%) 45%, transparent 72%);
  opacity: calc(var(--power) * 0.95);
  transition: opacity 0.5s;
}

.flash { position: absolute; inset: 0; opacity: 0; pointer-events: none; }
.flash.great { background: radial-gradient(circle, rgb(255 200 97 / 22%), transparent 60%); animation: flash 0.45s ease-out; }
.flash.fail { background: radial-gradient(circle, rgb(120 14 8 / 14%), rgb(120 14 8 / 55%)); animation: flicker 0.6s linear; }
.flash.done { background: radial-gradient(110% 110% at 89% 20%, rgb(255 226 170 / 80%), rgb(255 200 97 / 24%) 55%, transparent); animation: flash 1.3s ease-out; }
.still .flash { animation-name: none; }
.flash.fail::after {
  content: '';
  position: absolute;
  inset: -12%;
  background: repeating-linear-gradient(transparent 0 7%, rgb(230 223 206 / 16%) 7.2% 7.6%, transparent 7.8% 19%, rgb(116 22 15 / 60%) 19.2% 20.4%, transparent 20.6% 31%);
  animation: tear 0.3s steps(1) 2;
}
.still .flash::after { display: none; }
@keyframes tear {
  0% { transform: translate(-3%, 0); }
  25% { transform: translate(4%, 7%); }
  50% { transform: translate(-6%, -9%); }
  75% { transform: translate(2%, 14%); }
}
@keyframes flash {
  0% { opacity: 0; }
  12% { opacity: 1; }
  100% { opacity: 0; }
}
@keyframes flicker {
  0% { opacity: 1; }
  30% { opacity: 0.4; }
  45% { opacity: 0.75; }
  100% { opacity: 0; }
}

@media (max-width: 800px) {
  .mast { right: 4%; height: 62%; }
}
</style>
