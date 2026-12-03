<script setup lang="ts">
// Shared shell for plain legal/policy pages (Terms of Service, Accessibility):
// gradient title card + white section cards, matching pages/privacy-policy.vue.
// Each <section class="section"> in the default slot becomes a card.
defineProps<{
  title: string;
  updated?: string;
}>();
</script>

<template>
  <div class="legal-page">
    <div class="container">
      <header class="header-section">
        <h1>{{ title }}</h1>
        <p v-if="updated" class="effective-date">Last updated: {{ updated }}</p>
      </header>
      <slot />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.legal-page {
  line-height: 1.7;
  color: #333;
  background-color: #f9f9f9;
  min-height: 100vh;
  padding-top: 8rem;
  padding-bottom: 4rem;

  .container {
    max-width: 900px;
    margin: 0 auto;
    padding: 0 20px;
  }

  .header-section {
    background: linear-gradient(90deg, #236681 0%, #07151b 100%);
    padding: 3rem;
    border-radius: 12px;
    margin-bottom: 2rem;

    // root font-size is 0.7vw (min 10px): floor every size in px so the
    // copy stays readable on laptop widths
    h1 {
      font-size: max(28px, 2rem);
      font-weight: 700;
      margin-bottom: 0.75rem;
      line-height: 1.3;
      color: #ffffff;
    }

    .effective-date {
      font-size: max(14px, 1rem);
      margin: 0;
      color: #ffffff;
      opacity: 0.85;
    }
  }

  :slotted(.section) {
    background: #ffffff;
    padding: 2rem 2.5rem;
    margin-bottom: 1.5rem;
    border-radius: 8px;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);

    h2 {
      font-size: max(19px, 1.35rem);
      font-weight: 700;
      margin-bottom: 1rem;
      padding-bottom: 0.5rem;
      color: #236681;
      border-bottom: 2px solid #e8f4f8;
    }

    p {
      margin-bottom: 1rem;
      font-size: max(16px, 1.1rem);
      line-height: 1.7;

      &:last-child {
        margin-bottom: 0;
      }
    }

    ul {
      margin: 0.75rem 0 1rem 1.5rem;

      li {
        margin: 0 0 0.75rem;
        font-size: max(16px, 1.1rem);
        line-height: 1.7;
        list-style: disc;

        &:last-child {
          margin-bottom: 0;
        }
      }

      &.contact-list {
        margin-left: 0;

        li {
          list-style: none;
        }
      }
    }

    // global `span`/`p` rules in _classes.scss use other fonts/colors
    p,
    li,
    span {
      color: #333;
    }

    a {
      color: #236681;
      text-decoration: underline;

      &:hover {
        color: #07151b;
      }
    }

    strong {
      color: #2c3e50;
    }
  }

  @media (max-width: 768px) {
    padding-top: 6rem;
    padding-bottom: 2rem;

    .container {
      padding: 0 15px;
    }

    .header-section {
      padding: 2rem 1.5rem;

      h1 {
        font-size: 24px;
      }
    }

    :slotted(.section) {
      padding: 1.5rem 1.25rem;

      h2 {
        font-size: 18px;
      }

      p,
      li {
        font-size: 15px;
      }
    }
  }
}
</style>
