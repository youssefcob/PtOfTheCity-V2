<script setup lang="ts">
import HeroSection from "~/components/Telehealth/HeroSection.vue";
import ConditionsSection from "~/components/Telehealth/ConditionsSection.vue";
import HowItWorksSection from "~/components/Telehealth/HowItWorksSection.vue";
import ServicesSection from "~/components/Telehealth/ServicesSection.vue";
import CoverageSection from "~/components/Telehealth/CoverageSection.vue";
import FaqSection from "~/components/Telehealth/FaqSection.vue";

const {
  contentMap: pageContentMap,
  isContentEditor: pageIsContentEditor,
  textStyles: pageTextStyles,
  pageMeta: pageMetaData,
} = await usePageContent('teletherapy');
providePageContent('teletherapy', pageContentMap, pageIsContentEditor, pageTextStyles, pageMetaData);

const pageSeoSchema = await import(`~/assets/TeletherapySeoSchema/teletherapy.json`).catch(
  () => null,
);
const pageSeoMetaTags = await import(`~/assets/seoMetaTags/teletherapy/teletherapy`)
  .then((module) => module.default)
  .catch(() => null);
useHead({
  script: [
    {
      type: "application/ld+json",
      key: PAGE_SCHEMA_KEY,
      innerHTML: JSON.stringify(pageSeoSchema?.default || {name:"PT"}),
    }
  ],
});
usePageSeo(pageSeoMetaTags || {}, pageMetaData);
</script>

<template>
  <div style="background-color: white;">
    <HeroSection />
    <div style="margin-top: 7rem;">
      <HowItWorksSection />
    </div>
    <!-- <div style="margin-top: 7rem;">
      <ConditionsSection />
    </div> -->
    <div style="margin-top: 7rem;">
      <ServicesSection />
    </div>
    <div style="margin-top: 4rem;">
      <CoverageSection />
    </div>
    <div style="margin-top: 7rem; padding-bottom: 7rem;">
      <FaqSection />
      </div>
  </div>
</template>
