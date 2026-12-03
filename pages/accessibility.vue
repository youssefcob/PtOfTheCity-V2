<script setup lang="ts">
import LegalPage from '~/components/shared/LegalPage.vue';
import accessibilitySeo from '~/assets/seoMetaTags/accessibility';

usePageSeo(accessibilitySeo);
</script>

<template>
  <LegalPage title="Accessibility Statement" updated="December 3, 2026">
    <section class="section">
      <h2>Our Commitment</h2>
      <p>PT of the City is committed to making our website usable by everyone, including people with disabilities. Helping
        people move better and live fully is at the heart of what we do, and that includes making it easy for every
        patient to find information, explore our services and request care online.</p>
    </section>

    <section class="section">
      <h2>Our Standard</h2>
      <p>We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.1, Level AA, published by the World Wide Web
        Consortium (W3C). These guidelines explain how to make web content more accessible for people who are blind or
        have low vision, are deaf or hard of hearing, or have mobility, cognitive or other disabilities.</p>
    </section>

    <section class="section">
      <h2>What We Are Doing</h2>
      <p>Accessibility is an ongoing effort. Our work includes:</p>
      <ul>
        <li>Using meaningful headings, labels and page structure so the site works with screen readers and other
          assistive technologies.</li>
        <li>Providing text alternatives for meaningful images.</li>
        <li>Supporting keyboard navigation for menus, forms and interactive elements.</li>
        <li>Designing with readable text and sufficient color contrast.</li>
        <li>Building pages that adapt to different screen sizes and browser zoom levels.</li>
        <li>Reviewing new pages and features for accessibility as we build them, and fixing issues as we find them.</li>
      </ul>
    </section>

    <section class="section">
      <h2>Known Limitations</h2>
      <p>Despite our efforts, some parts of the website may not yet be fully accessible. Some content is provided by third
        parties, such as embedded maps, reviews and videos, and may not fully meet our standard. We are working to improve
        these areas.</p>
    </section>

    <section class="section">
      <h2>Need Help? We're Here</h2>
      <p>If you have difficulty using any part of our website, our team is happy to help. We can book your appointment,
        answer questions about our clinics, services or insurance, or provide information in another format, by phone or
        email.</p>
      <ul class="contact-list">
        <li><strong>Phone:</strong> <a href="tel:+17186480888">(718) 648-0888</a></li>
        <li><strong>Email:</strong> <a href="mailto:info@ptofthecity.com">info@ptofthecity.com</a></li>
      </ul>
    </section>

    <section class="section">
      <h2>Feedback</h2>
      <p>We welcome your feedback on the accessibility of our website. If you come across a barrier, please let us know the
        page address (URL), a description of the problem, and the device, browser and any assistive technology you were
        using. We will do our best to respond and address the issue promptly.</p>
    </section>
  </LegalPage>
</template>
