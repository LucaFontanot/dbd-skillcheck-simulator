<script setup>
  import { REPO } from '@/content/site'
</script>

<template>
  <article class="page">
    <h1>Privacy and terms</h1>
    <p class="lead">The trainer runs entirely in your browser. There is no account, no analytics and no advertising.</p>

    <div class="prose">
      <h2>What is stored</h2>
      <p>Your settings, loadout, best endless run and training history are saved in your browser’s local storage, on this device only. They are never sent to a server.</p>
      <p>You can export or delete the history on the <RouterLink to="/stats/">stats page</RouterLink>. Clearing the site data in your browser removes everything.</p>
      <h2>What the server sees</h2>
      <p>Like any website, the host that delivers these pages receives your IP address and the pages you request. Fonts, sounds and images come from the same host, so no other company is contacted.</p>
      <h2>Terms</h2>
      <p>The trainer is free and provided as it is, without any warranty. The source code is <a :href="REPO">on GitHub</a>.</p>
      <p>This is an unofficial fan project. It is not affiliated with or endorsed by Behaviour Interactive. Dead by Daylight, its perk icons and its sounds belong to Behaviour Interactive.</p>
    </div>
  </article>
</template>
