<script setup lang="ts">
import EditableText from '~/components/Admin/EditableText.vue';
import EditableImage from '~/components/Admin/EditableImage.vue';
import FlowBackground from '~/components/shared/FlowBackground.vue';
</script>

<template>
  <section class="mount-sinai-network">
    <FlowBackground />
    <EditableImage
      class="logo"
      content-key="home.partner_banner.logo"
      default-src="/images/home/mount-sinai-mark.webp"
      default-alt="Mount Sinai"
      default-object-fit="contain"
      :width="240"
      :height="253"
    />
    <div class="copy">
      <EditableText tag="h2" class="heading" content-key="home.partner_banner.heading"
        default="Trusted Rehabilitation Provider Network" />
      <EditableText tag="p" class="body" content-key="home.partner_banner.body"
        default="PT of the City is proud to be affiliated with Mount Sinai Health System, connecting our patients to a trusted network of physicians, specialists, and healthcare resources throughout New York City." />
    </div>
  </section>
</template>

<style scoped lang="scss">
.mount-sinai-network {
  position: relative;
  display: flex;
  align-items: center;
  gap: 4rem;
  width: 100%;
  padding: 3.75rem 9.6rem 10rem 9.6rem;
  background-color: $primary-600;
  overflow: hidden;

  @media screen and (max-width: 900px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 1.5rem;
    padding: 3rem 2rem;
  }
}

.logo {
  position: relative;
  flex-shrink: 0;
  height: 8rem;
  width: auto;

  :deep(img) {
    height: 100%;
    width: auto;
  }

  @media screen and (max-width: 900px) {
    height: 6rem;
  }
}

.copy {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.heading {
  @include type-h3;
  text-transform: uppercase;
  color: #ffffff;
}

.body {
  @include type-body;
  max-width: 38rem;
  color: #ffffff;
}
</style>
