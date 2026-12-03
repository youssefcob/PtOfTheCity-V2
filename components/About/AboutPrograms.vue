<script setup lang="ts">
import EditableText from '~/components/Admin/EditableText.vue';
import type { Service } from '~/types/types';

const props = defineProps<{ services: Service[] }>();

// The six programs the Figma features, in its order. Each links to its
// service page when a service with that slug exists (Hand Therapy has none
// yet, so it renders as a plain card).
const programs = [
  { id: 'pelvic', slug: 'pelvic-floor-rehabilitation', title: 'Pelvic Floor Therapy', description: 'Specialized care for pelvic health' },
  { id: 'lymphedema', slug: 'lymphedema-treatment', title: 'Lymphedema Therapy', description: 'Reduce swelling and improve flow' },
  { id: 'vestibular', slug: 'vestibular-rehabilitation', title: 'Vestibular Therapy', description: 'Balance and dizziness disorders' },
  { id: 'neuro', slug: 'stroke-neurological-rehabilitation', title: 'Neurological Rehabilitation', description: 'Regaining function after events' },
  { id: 'hand', slug: 'hand-therapy', title: 'Hand Therapy', description: 'Recovery for upper extremity' },
  { id: 'fce', slug: 'functional-capacity-evaluation', title: 'Functional Capacity Evaluations', description: 'Objective work capacity assessment' },
];

const NuxtLink = resolveComponent('NuxtLink');

const serviceSlugs = computed(() => new Set(props.services.map((s) => s.slug)));

const ck = (s: string) => `about.programs.${s}`;
</script>

<template>
  <section class="about-programs">
    <div class="header">
      <EditableText tag="p" class="subtitle" :content-key="ck('subtitle')"
        default="Specialized care tailored to your needs." />
      <EditableText tag="h2" class="heading" :content-key="ck('heading')" default="Our Programs" />
    </div>

    <div class="cards-grid">
      <component :is="serviceSlugs.has(program.slug) ? NuxtLink : 'div'"
        v-for="program in programs" :key="program.id" :to="serviceSlugs.has(program.slug) ? `/service/${program.slug}` : undefined"
        class="program-card">
        <div class="program-card-body">
          <div class="program-copy">
            <EditableText tag="p" class="program-title" :content-key="ck(`${program.id}.title`)"
              :default="program.title" />
            <EditableText tag="p" class="program-description" :content-key="ck(`${program.id}.description`)"
              :default="program.description" />
          </div>
          <span v-if="serviceSlugs.has(program.slug)" class="program-link" aria-hidden="true">
            Learn more
            <span class="arrow-circle">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
                stroke-linecap="round" stroke-linejoin="round">
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="7 7 17 7 17 17" />
              </svg>
            </span>
          </span>
        </div>
      </component>
    </div>
  </section>
</template>

<style scoped lang="scss">
.about-programs {
  display: flex;
  flex-direction: column;
  gap: 4rem;
  @include pagePadding();

  // mobile: an inset grey panel with rounded corners behind the cards
  @media screen and (max-width: 700px) {
    gap: 2.4rem;
    margin: 0 $resMargin;
    padding: 3.2rem 1.6rem;
    border-radius: 1.6rem;
    background-color: $surface-gray;
  }

  :deep(span) {
    color: inherit;
  }
}

.header {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  text-transform: uppercase;
}

.subtitle {
  @include type-overline;
  color: $primary-700;
}

.heading {
  @include type-h2;
  color: $primary-600;
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 37.2rem));
  gap: 1.6rem;

  @media screen and (max-width: 1100px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media screen and (max-width: 700px) {
    grid-template-columns: minmax(0, 1fr);
  }
}

.program-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  // same treatment as the home/service-page service cards: soft brand-teal
  // glow in the top-right corner, light border, teal hover state
  background:
    radial-gradient(circle at 100% 0%, rgba($primary-base, 0.12) 0, rgba($primary-base, 0) 12rem),
    $white;
  border: 1px solid rgba(3, 41, 46, 0.08);
  border-radius: 1.2rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
  overflow: hidden;
  color: $primary-700;
  transition: transform 0.2s ease-in-out, border-color 0.2s ease-in-out,
    background-color 0.2s ease-in-out, box-shadow 0.2s ease-in-out;

  // only cards that link to a service page react to hover
  &[href]:hover {
    transform: translateY(-2px);
    border-color: $primary-400;
    background-color: $surface-mint;
    background-image: radial-gradient(circle at 100% 0%, rgba($primary-base, 0.18) 0, rgba($primary-base, 0) 14rem);
    box-shadow: 0 8px 24px rgba(21, 112, 124, 0.10);

    .program-title {
      color: $primary-400;
    }

    .arrow-circle {
      background-color: $primary-400;
      color: $white;

      svg {
        transform: translate(1px, -1px);
      }
    }
  }
}

.program-card-body {
  display: flex;
  flex-direction: column;
  gap: 1.6rem;
  flex: 1;
  padding: 2.4rem 2.4rem 2rem;
}

// `.program-card` prefix: outranks `.about-programs :deep(span) { color: inherit }`
.program-card .program-link {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  margin-top: auto;
  align-self: flex-end;
  @include type-caption;
  font-weight: 600;
  color: $primary-400;
}

.program-card .arrow-circle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.75rem;
  height: 1.75rem;
  min-width: 24px;
  min-height: 24px;
  border-radius: 50%;
  background-color: rgba($primary-base, 0.14);
  color: $primary-400;
  transition: background-color 0.2s ease-in-out, color 0.2s ease-in-out;

  svg {
    transition: transform 0.2s ease-in-out;
  }
}

.program-copy {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.program-title {
  // global h2/h3/p rules in _classes.scss would otherwise set their own color
  color: $primary-400;
  @include type-button;
}

.program-description {
  color: inherit;
  @include type-caption;
}
</style>
