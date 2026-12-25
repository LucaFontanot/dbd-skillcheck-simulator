<script setup>
  const checks = [
    { name: 'Generator', link: '/', great: 3, good: 13, seconds: 1.1, fail: '−10%, 3 s locked' },
    { name: 'Healing', link: '/healing/', great: 3, good: 15, seconds: 1.2, fail: '−10%, 3 s locked' },
    { name: 'Decisive Strike', link: '/ds/', great: 7, good: 0, seconds: 1.1, fail: 'You stay on the shoulder' },
    { name: 'Oppression', link: '/', great: 5, good: 0, seconds: 1, fail: '−10%' },
    { name: 'Brand New Part', great: 7, good: 0, seconds: 1.1, fail: '−10%' },
    { name: 'Overcharge, tier III', great: 5, good: 0, seconds: 1, fail: '−15%' },
    { name: 'Snapping out of it', great: 12, good: 0, seconds: 1.2, fail: '−25%, 2 s locked' },
  ]
  const ms = (size, seconds) => size ? `${size}% (${Math.round(size * seconds * 10)} ms)` : 'None'
</script>

<template>
  <article class="page">
    <h1>Dead by Daylight skill check guide</h1>
    <p class="lead">How wide each zone is, how long you have to hit it, and how to practice so that greats become a habit.</p>

    <div class="prose">
      <h2>How a skill check works</h2>
      <p>A sound warns you, then a dial appears and a red needle starts from 12 o’clock. Somewhere along the circle there is a success zone. The solid white part is the great zone. The outlined part after it is the good zone. Press while the needle is inside.</p>
      <p>On a generator, a great check adds 1% progress and 300 bloodpoints. A good check gives 50 bloodpoints and no bonus. A miss costs 10%, stops you for 3 seconds and tells the killer where you are.</p>

      <h2>Zone sizes and timing</h2>
    </div>

    <div class="scroll-x">
      <table>
        <thead>
          <tr><th scope="col">Skill check</th><th scope="col">Great zone</th><th scope="col">Good zone</th><th scope="col">Full turn</th><th scope="col">If you miss</th></tr>
        </thead>

        <tbody>
          <tr v-for="row in checks" :key="row.name">
            <td><RouterLink v-if="row.link" :to="row.link">{{ row.name }}</RouterLink><template v-else>{{ row.name }}</template></td>
            <td>{{ ms(row.great, row.seconds) }}</td>
            <td>{{ ms(row.good, row.seconds) }}</td>
            <td>{{ row.seconds }} s</td>
            <td>{{ row.fail }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="prose">
      <p style="margin-top: 14px">Zone sizes are a share of the full dial. Values from the <a href="https://deadbydaylight.wiki.gg/wiki/Skill_Checks">Dead by Daylight Wiki</a>, checked in December 2026.</p>

      <h2>How to hit more great skill checks</h2>

      <ol>
        <li>Find the zone first. The needle always starts at the top and moves at the same speed, so your eyes should go to the zone.</li>
        <li>Press on the edge, not in the middle. The great zone lasts 33 milliseconds. If you wait until you see the needle inside it, it is already over.</li>
        <li>Read your timing. After a run the trainer tells you how many milliseconds early or late you are. Fix that number before you worry about anything else.</li>
        <li>Practice faster than the game. Set the needle to 1.2x on the <RouterLink to="/modifiers/">modifiers page</RouterLink> for a few minutes, then go back to normal.</li>
        <li>Keep it short. Ten focused minutes a day do more than an hour once a week.</li>
      </ol>

      <h2>Perks that change skill checks</h2>
      <h3>Speed</h3>
      <p>Hyperfocus makes the needle 4% faster for each token, up to 24%. Coulrophobia makes healing checks 50% faster.</p>
      <h3>Zone size</h3>
      <p>Unnerving Presence shrinks the good zone by up to 60%. This Is Not Happening does the opposite and can triple it. Neither changes the great zone.</p>
      <h3>Warning and position</h3>
      <p>Hex: Huntress Lullaby shortens the warning sound with each hook and removes it at 5 tokens. Deadline moves the dial to random places. Madness, caused by the Doctor, can also reverse the needle.</p>
      <h3>Long chains</h3>
      <p>Merciless Storm starts at 90% repair and does not stop until the generator is done or you miss. <RouterLink to="/gliph/">Glyph practice</RouterLink> is the best preparation for it.</p>

      <h2>Frame rate, display and input lag</h2>
      <p>At 60 frames per second a new image arrives every 17 milliseconds, so a great zone on a generator is visible for about two frames. Your screen and controller add their own delay. If your presses are late by the same amount every time, the cause may be the display rather than your reflexes. Lower the frame rate in the <RouterLink to="/settings/">settings</RouterLink> to practice for a console.</p>
    </div>
  </article>
</template>
