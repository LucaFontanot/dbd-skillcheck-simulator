<script setup>
  const checks = [
    { name: 'Generator', link: '/', great: 'Thin', good: 'Medium', needle: 'Normal', fail: 'You lose progress and stop for a moment' },
    { name: 'Healing', link: '/healing/', great: 'Thin', good: 'A bit wider', needle: 'A bit slower', fail: 'You lose progress and stop for a moment' },
    { name: 'Decisive Strike', link: '/ds/', great: 'Medium', good: 'None', needle: 'Normal', fail: 'You stay on the shoulder' },
    { name: 'Oppression', link: '/', great: 'A bit wider', good: 'None', needle: 'Faster', fail: 'You lose progress' },
    { name: 'Brand New Part', great: 'Medium', good: 'None', needle: 'Normal', fail: 'You lose progress' },
    { name: 'Overcharge', great: 'A bit wider', good: 'None', needle: 'Faster', fail: 'You lose more progress than usual' },
    { name: 'Snapping out of it', great: 'Wide', good: 'None', needle: 'A bit slower', fail: 'You lose a lot of progress and stop for a moment' },
  ]
</script>

<template>
  <article class="page">
    <h1>Dead by Daylight skill check guide</h1>
    <p class="lead">What sets each skill check apart, which perks change it, and how to hit more greats.</p>

    <div class="prose">
      <h2>Every skill check compared</h2>
    </div>

    <div class="scroll-x">
      <table>
        <thead>
          <tr><th scope="col">Skill check</th><th scope="col">Great zone</th><th scope="col">Good zone</th><th scope="col">Needle</th><th scope="col">If you miss</th></tr>
        </thead>

        <tbody>
          <tr v-for="row in checks" :key="row.name">
            <td><RouterLink v-if="row.link" :to="row.link">{{ row.name }}</RouterLink><template v-else>{{ row.name }}</template></td>
            <td>{{ row.great }}</td>
            <td>{{ row.good }}</td>
            <td>{{ row.needle }}</td>
            <td>{{ row.fail }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="prose">
      <p style="margin-top: 14px">Compared with a normal generator check. Based on the <a href="https://deadbydaylight.wiki.gg/wiki/Skill_Checks">Dead by Daylight Wiki</a>, checked in December 2026.</p>

      <h2>How to hit more great skill checks</h2>

      <ol>
        <li>Find the zone first. The needle always starts at the top and moves at the same speed, so your eyes should go to the zone.</li>
        <li>Press on the edge, not in the middle. The great zone is over in an instant. If you wait until you see the needle inside it, it is already over.</li>
        <li>Read your timing. After a run the trainer shows whether you are early or late. Fix that before you worry about anything else.</li>
        <li>Practice faster than the game. Make the needle a little faster on the <RouterLink to="/modifiers/">modifiers page</RouterLink> for a few minutes, then go back to normal.</li>
        <li>Keep it short. A few focused minutes a day do more than an hour once a week.</li>
      </ol>

      <h2>Perks that change skill checks</h2>
      <h3>Speed</h3>
      <p>Hyperfocus makes the needle faster with each token. Coulrophobia makes it much faster on healing checks.</p>
      <h3>Zone size</h3>
      <p>Unnerving Presence shrinks the good zone. This Is Not Happening does the opposite and makes it much bigger. Neither changes the great zone.</p>
      <h3>Warning and position</h3>
      <p>Hex: Huntress Lullaby shortens the warning sound with each token until it is gone. Deadline moves the dial to random places. Madness, caused by the Doctor, can also reverse the needle.</p>
      <h3>Long chains</h3>
      <p>Merciless Storm starts when the repair is almost done and does not stop until the generator is done or you miss. <RouterLink to="/gliph/">Glyph practice</RouterLink> is the best preparation for it.</p>

      <h2>Frame rate, display and input lag</h2>
      <p>The great zone is so thin that at a low frame rate you barely see the needle cross it. Your screen and controller add their own delay. If your presses are late by the same amount every time, the cause may be the display rather than your reflexes. Lower the frame rate in the <RouterLink to="/settings/">settings</RouterLink> to practice for a console.</p>
    </div>
  </article>
</template>
