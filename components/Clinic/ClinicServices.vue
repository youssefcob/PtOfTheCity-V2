<script setup lang="ts">
import { computed } from 'vue';
import type { Clinic, Service } from '~/types/types';
import EditableText from '~/components/Admin/EditableText.vue';

const props = defineProps<{ clinic: Clinic }>();

// Dynamic content - the list itself is not editable, only the heading is.
const services = computed<Service[]>(() => props.clinic.services ?? []);
</script>

<template>
  <section v-if="services.length" class="clinic-services">
    <EditableText
      tag="h2"
      class="heading"
      :content-key="`clinic.${clinic.slug}.services.heading`"
      default="Service provided"
    />
    <ul class="grid">
      <li v-for="service in services" :key="service.id">
        <NuxtLink v-if="service.slug" :to="servicePath(service)" class="chip">{{ service.title }}</NuxtLink>
        <span v-else class="chip">{{ service.title }}</span>
      </li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
.clinic-services {
  @include pagePadding();
  padding-top: 3rem;
  padding-bottom: 3rem;
}

.heading {
  @include type-h2;
  text-transform: uppercase;
  color: $primary-600;
  margin: 0 0 2.5rem;
}

.grid {
  list-style: none;
  margin: 0;
  padding: 0;
  // Same chips as "More Services Provided" on the home page.
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;

  @media screen and (max-width: 900px) {
    flex-direction: column;
    align-items: flex-start;
  }

  li {
    margin: 0;
  }
}

.chip {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.6rem 1rem;
  border: 1.5px solid $primary-400;
  border-radius: 1.2rem;
  background: $white;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.06);
  @include type-body;
  color: $primary-700;
  white-space: nowrap;
  transition: background-color 0.2s ease-in-out;
}

a.chip:hover {
  background-color: $surface-mint;
}
</style>
