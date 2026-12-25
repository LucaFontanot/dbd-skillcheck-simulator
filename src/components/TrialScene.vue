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
    <div class="layer far" />
    <div class="fog fog-a" />
    <div class="layer mid" />
    <div class="warmth" />

    <svg class="mast" viewBox="0 0 120 640">
      <path d="M57 60h6l3 580h-12zM8 32h104v5H8zM30 68h60v5H30zM58 74 34 104M62 74 86 104" fill="#0b1518" stroke="#0b1518" stroke-width="3" />

      <g v-for="(lamp, i) in LAMPS" :key="i" :class="{ on: lit[i] }">
        <rect
          fill="#0b1518"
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
    <div class="layer near" />
    <div v-if="flash" :key="flashId" class="flash" :class="flash" />
  </div>
</template>

<style scoped>
.scene {
  position: absolute;
  inset: 0;
  z-index: -2;
  overflow: hidden;
  background: linear-gradient(#0f1f24, #1d353b 46%, #3b5a5e 74%, #22383d);
}

.layer {
  position: absolute;
  inset: auto 0 0;
  height: 78%;
  background: bottom center / cover no-repeat;
}
.far { background-image: url('@/assets/scene/far.svg'); }
.mid { background-image: url('@/assets/scene/mid.svg'); }
.near { background-image: url('@/assets/scene/near.svg'); }

.fog {
  position: absolute;
  inset: 40% -30% 0;
  background:
    radial-gradient(closest-side, rgb(132 166 166 / 30%), transparent) 0 60% / 46% 70% no-repeat,
    radial-gradient(closest-side, rgb(132 166 166 / 24%), transparent) 55% 80% / 60% 60% no-repeat,
    radial-gradient(closest-side, rgb(132 166 166 / 22%), transparent) 100% 50% / 40% 70% no-repeat;
  animation: drift 46s ease-in-out infinite alternate;
  will-change: transform;
}
.fog-b { inset: 62% -30% -10%; opacity: 0.75; animation-duration: 31s; animation-direction: alternate-reverse; }
.still .fog { animation: none; }
@keyframes drift {
  from { transform: translateX(-9%); }
  to { transform: translateX(9%); }
}

.mast {
  position: absolute;
  right: 7%;
  bottom: 3%;
  height: 80%;
  overflow: visible;
}
.bulb { fill: #2c4247; transition: fill 0.25s; }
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
.flash.fail { background: radial-gradient(circle, rgb(214 58 52 / 8%), rgb(150 20 16 / 38%)); animation: flicker 0.6s linear; }
.flash.done { background: radial-gradient(110% 110% at 89% 20%, rgb(255 226 170 / 80%), rgb(255 200 97 / 24%) 55%, transparent); animation: flash 1.3s ease-out; }
.still .flash { animation-name: none; }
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
  .mast { right: 2%; height: 66%; }
}
</style>
