<!-- Animated colour background for dark sections. Fills its parent, which needs
     position: relative; content next to it needs position: relative too. -->
<template>
  <div class="flow-background" aria-hidden="true">
    <div class="blobs blobs--slow"></div>
    <div class="blobs blobs--fast"></div>
  </div>
</template>

<style scoped lang="scss">
// Colours sampled from the "Fluid - Flowing" Figma prototype.
$flow-teal: #114a53;
$flow-slate: #2e3e4c;
$flow-olive: #435745;

// Soft colour blobs on two large square layers that spin around the centre at
// different speeds, so the mix keeps shifting. Same technique as the hero on
// cobsolution.com/pt-rcm-audit.
.flow-background {
  position: absolute;
  inset: 0;
  overflow: hidden;
  container-type: size; // lets .blobs size itself from the section (cqw/cqh)
  background: linear-gradient(180deg, $flow-slate 0%, $flow-teal 100%);
  pointer-events: none;
}

.blobs {
  position: absolute;
  top: 50%;
  left: 50%;
  // 1.6x the longest side, so the corners stay covered at every angle
  width: calc(max(100cqw, 100cqh) * 1.6);
  aspect-ratio: 1;
  translate: -50% -50%;
  animation: flow-background-spin linear infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
}

.blobs--slow {
  animation-duration: 19s;
  background-image:
    radial-gradient(circle closest-side at 71% 46%, rgba($flow-teal, 0.8), rgba($flow-teal, 0)),
    radial-gradient(circle closest-side at 30% 60%, rgba($flow-slate, 0.75), rgba($flow-slate, 0));
}

.blobs--fast {
  animation-duration: 12s;
  background-image:
    radial-gradient(circle closest-side at 44% 29%,
      rgba($flow-olive, 0.95),
      rgba($flow-olive, 0.65) 35%,
      rgba($flow-olive, 0.25) 68%,
      rgba($flow-olive, 0)),
    radial-gradient(circle closest-side at 58% 70%, rgba($flow-teal, 0.85), rgba($flow-teal, 0));
}

@keyframes flow-background-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
