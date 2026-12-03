<script setup lang="ts">
import EditableText from '~/components/Admin/EditableText.vue';
import EditableImage from '~/components/Admin/EditableImage.vue';

// Reusable dark "Find a Clinic Near You" CTA band. `pageKey` scopes the
// editable copy so each page can tune it (defaults match the Figma).
// `imageSrc` adds the Figma's optional right-hand illustration (editable too).
const props = withDefaults(
  defineProps<{
    pageKey?: string;
    to?: string;
    imageSrc?: string;
    imageAlt?: string;
  }>(),
  { pageKey: 'shared', to: '/clinics/all' },
);

const ck = (s: string) => `${props.pageKey}.find_clinic.${s}`;
</script>

<template>
  <section class="find-clinic">
    <img class="texture" src="/images/home/texture-pattern.webp" alt="" aria-hidden="true" />
    <div class="content">
      <EditableText
        tag="h2"
        class="heading"
        :content-key="ck('heading')"
        default="Find a Clinic Near You"
      />
      <EditableText
        tag="p"
        class="body"
        :content-key="ck('body')"
        default="Explore PT of The City's network of 33 locations across Manhattan, Brooklyn, Queens, and the Bronx, bringing quality rehabilitation care closer to the communities we serve."
      />
      <NuxtLink :to="to" class="link">
        <EditableText
          tag="span"
          :content-key="ck('link_label')"
          default="View All clinics" 
        />
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="7" y1="17" x2="17" y2="7" />
          <polyline points="7 7 17 7 17 17" />
        </svg>
      </NuxtLink>
    </div>
    <div v-if="imageSrc" class="illustration">
      <EditableImage :content-key="ck('image')" :default-src="imageSrc" :default-alt="imageAlt"
        default-object-fit="cover" default-object-position="center bottom" />
    </div>
  </section>
</template>

<style scoped lang="scss">
.find-clinic {
  position: relative;
  @include pagePadding();
  padding-top: 5rem;
  padding-bottom: 5rem;
  min-height: 33rem;
  display: flex;
  align-items: center;
  background-color: $primary-600;
  overflow: hidden;
}

.texture {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.2;
  pointer-events: none;
}

.content {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  max-width: 66rem;
}

.heading {
  @include type-h2;
  text-transform: uppercase;
  color: #ffffff;
  margin: 0;
}

.body {
  @include type-body;
  color: #ffffff;
  opacity: 0.9;
  margin: 0;
}

.illustration {
  position: absolute;
  top: 0;
  bottom: 0;
  right: $pageMargin;
  width: 50.4rem;

  :deep(img) {
    display: block;
  }

  // the copy needs the full width on smaller screens
  @media screen and (max-width: 1100px) {
    display: none;
  }
}

.link {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  @include type-button;
  // a step up from the 18px button text so the CTA reads clearly on the dark band
  font-size: 22px;
  line-height: 28px;
  color: #ffffff;

  // the label is a classless EditableText <span>; a global `span` rule would
  // otherwise darken it to near-invisible on this dark band.
  :deep(.cms-editable-text) {
    color: inherit;
    font: inherit;
  }

  &:hover {
    color: $accent-cyan;
  }
}
</style>
