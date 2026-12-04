<script setup lang="ts">
import EditableText from '~/components/Admin/EditableText.vue';
import EditableImage from '~/components/Admin/EditableImage.vue';

const toast = useToast();
const { openSettings } = useConsent();
const logoUrl = useImg('https://res.cloudinary.com/dzilc11zf/image/upload/v1778861676/LogoPt_ildwod.webp', 264);

const serviceLinks = [
  { label: 'Sports Rehabilitation', to: '/service/sports-rehabilitation' },
  { label: 'Orthopedic', to: '/service/orthopedic-rehabilitation' },
  { label: 'Pelvic Floor Therapy', to: '/service/pelvic-floor-rehabilitation' },
  { label: 'Pediatric', to: '/service/pediatric-rehabilitation' },
  { label: 'Vestibular Therapy', to: '/service/vestibular-rehabilitation' },
  { label: 'Hand Therapy', to: '/service/hand-therapy' },
];

// `keyGroup` pins a link's content key to the group it was first saved under,
// so moving a link between columns doesn't drop its saved CMS edit.
type FooterLink = { label: string; to: string; keyGroup?: string };

const patientLinks: FooterLink[] = [
  { label: 'New Patients Guide', to: '/new-patients-guide' },
  { label: 'Existing Patients', to: '/existing-patients-guide' },
  { label: 'Insurance & Eligibility', to: '/insurances' },
  { label: 'Patient Referrals', to: '/patients-referral' },
  // key "global.footer.patients.booking" is the one the old Book Appointment button used
  { label: 'Book Appointment', to: '/booking' },
];

const companyLinks: FooterLink[] = [
  { label: 'About Us', to: '/about' },
  { label: 'Careers', to: '/careers' },
  { label: 'Partnerships', to: '/partnerships' },
  { label: 'Contact Us', to: '/contact' },
  { label: 'Referring Physicians', to: '/physicians-referral', keyGroup: 'patients' },
];

// Same profiles the previous site's footer linked to.
const socialLinks = [
  { label: 'Facebook', icon: 'facebook', href: 'https://www.facebook.com/PTofTheCity' },
  { label: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/pt_city/' },
  { label: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/company/pt-of-the-city/' },
  { label: 'YouTube', icon: 'youtube', href: 'https://www.youtube.com/@PTOfTheCity-r2q' },
  { label: 'TikTok', icon: 'tiktok', href: 'https://www.tiktok.com/@ptofthecity' },
];

// Stable content key derived from the link's own destination rather than its
// position in the array - so reordering/adding links later doesn't silently
// reassign which saved edit belongs to which link.
const linkKey = (group: string, link: FooterLink) =>
  `global.footer.${link.keyGroup || group}.${link.to.replace(/^\//, '').replace(/\//g, '-')}`;

const email = ref('');
const submitting = ref(false);

async function subscribe() {
  if (!email.value || submitting.value) return;
  submitting.value = true;
  try {
    await $fetch(`${useUrl()}/web/newsletter`, { method: 'POST', body: { email: email.value } });
    toast.success({ title: 'Subscribed!', message: "You're on the list for recovery tips and updates." });
    email.value = '';
  } catch (e) {
    toast.error({ title: 'Something went wrong', message: 'Please try again in a moment.' });
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <footer class="site-footer">
    <div class="top-row">
      <div class="brand-info">
        <EditableImage class="logo" content-key="global.footer.logo" :default-src="logoUrl"
          default-alt="PT of the City" :width="132" :height="64" default-object-fit="contain" />
        <EditableText tag="p" class="brand-copy" content-key="global.footer.brand_copy"
          default="Move Better. Live Fully. Clinical excellence and physical therapy solutions across New York City." />
      </div>

      <ul class="social-links">
        <li v-for="social in socialLinks" :key="social.icon">
          <a :href="social.href" target="_blank" rel="noopener noreferrer" :aria-label="`PT of the City on ${social.label}`">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path v-if="social.icon === 'facebook'" d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              <template v-else-if="social.icon === 'instagram'">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </template>
              <template v-else-if="social.icon === 'linkedin'">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect x="2" y="9" width="4" height="12" />
                <circle cx="4" cy="4" r="2" />
              </template>
              <template v-else-if="social.icon === 'youtube'">
                <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
                <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
              </template>
              <path v-else-if="social.icon === 'tiktok'"
                d="M21 7.917v4.034a9.948 9.948 0 0 1-5-1.951v4.5a6.5 6.5 0 1 1-8-6.326v4.326a2.5 2.5 0 1 0 4 2v-11.5h4.083a6.005 6.005 0 0 0 4.917 4.917z" />
            </svg>
          </a>
        </li>
      </ul>

      <div class="cta-col">
        <NuxtLink to="/booking" class="book-btn" aria-label="Request an appointment">
          <EditableText tag="span" content-key="global.footer.request_appointment" default="Request appointment" />
        </NuxtLink>
      </div>
    </div>

    <div class="divider" role="presentation"></div>

    <div class="links-grid">
      <div class="links-col">
        <EditableText tag="p" class="links-heading" content-key="global.footer.heading.services" default="Services" />
        <div class="links-list">
          <NuxtLink v-for="link in serviceLinks" :key="link.label" :to="link.to" >
            <EditableText tag="span" :content-key="linkKey('services', link)" class="links-item" :default="link.label" />
          </NuxtLink>
        </div>
      </div>
      <div class="links-col">
        <EditableText tag="p" class="links-heading" content-key="global.footer.heading.patients" default="Patients" />
        <div class="links-list">
          <NuxtLink v-for="link in patientLinks" :key="link.label" :to="link.to" >
            <EditableText tag="span" :content-key="linkKey('patients', link)" class="links-item" :default="link.label" />
          </NuxtLink>
        </div>
      </div>
      <div class="links-col">
        <EditableText tag="p" class="links-heading" content-key="global.footer.heading.company" default="Company" />
        <div class="links-list">
          <NuxtLink v-for="link in companyLinks" :key="link.label" :to="link.to" >
            <EditableText tag="span" :content-key="linkKey('company', link)" class="links-item" :default="link.label" />
          </NuxtLink>
        </div>
      </div>

      <div class="newsletter">
        <EditableText tag="p" class="newsletter-label" content-key="global.footer.newsletter_label"
          default="Get Recovery Tips & Updates" />
        <EditableText tag="p" class="newsletter-copy" content-key="global.footer.newsletter_copy"
          default="Sign up for our newsletter to receive expert advice on injury prevention, mobility routines, and health guides directly from our clinicians." />
        <form class="newsletter-form" @submit.prevent="subscribe">
          <input
            v-model="email"
            type="email"
            required
            placeholder="Enter your email address"
            aria-label="Email address"
          />
          <button type="submit" :disabled="submitting" aria-label="Subscribe to newsletter">
            <img src="/images/footer/icon-arrow-submit.svg" alt="" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>

    <div class="divider" role="presentation"></div>

    <div class="bottom-bar">
      <div class="legal-links">
        <NuxtLink to="/privacy-policy">
          <EditableText tag="span" content-key="global.footer.legal.privacy_policy" class="links-item" default="Privacy Policy" />
        </NuxtLink>
        <!-- Same target as the forms' "Terms & Conditions" link (sharedComponents/TermsCheckbox.vue).
             pages/terms-of-service.vue exists but isn't linked until its wording is approved. -->
        <NuxtLink to="/privacy-policy#terms">
          <EditableText tag="span" content-key="global.footer.legal.terms_of_service" class="links-item" default="Terms of Service" />
        </NuxtLink>
        <!-- Hidden until pages/accessibility.vue is approved:
        <NuxtLink to="/accessibility">
          <EditableText tag="span" content-key="global.footer.legal.accessibility" class="links-item" default="Accessibility" />
        </NuxtLink>
        -->
        <!-- not in the Figma legal row, but it's the site's only link to this
             federally-required disclosure page - dropping it would orphan it -->
        <NuxtLink to="/no-surprises-act-disclosure">
          <EditableText tag="span" content-key="global.footer.legal.no_surprises_act" class="links-item" default="No Surprises Act Disclosure" />
        </NuxtLink>
        <button type="button" class="cookie-settings" @click="openSettings">Cookie Settings</button>
      </div>
      <EditableText tag="p" class="copyright" content-key="global.footer.copyright"
        default="© 2026 PT of the City. All rights reserved." />
    </div>
  </footer>
</template>

<style scoped lang="scss">
// Figma binds every footer text layer (desktop AND mobile frames alike) to the
// fixed Type/Desktop/* styles rather than the fluid Type/Mobile->Desktop scale
// the rest of the site uses - so this block hardcodes those values instead of
// pulling in the shared type-overline/type-caption/type-body mixins, which
// would incorrectly shrink/reweight this text below the 800px breakpoint.
.site-footer {
  display: flex;
  flex-direction: column;
  gap: 4rem;
  width: 100%;
  padding: 5rem 7.5rem 3rem;
  background-color: $primary-700;

  @media screen and (max-width: 900px) {
    gap: 2.5rem;
    padding: 3.5rem 1.5rem 2.5rem;
  }
}

.divider {
  height: 1px;
  width: 100%;
  background-color: rgba(255, 255, 255, 0.15);
}

// The top row and the links grid share one 4-column template so the top row's
// pieces line up with the columns below: brand over Services+Patients, social
// icons over Company, the appointment button over the newsletter column.
$footer-columns: repeat(3, minmax(0, 1fr)) minmax(0, 1.6fr);

.top-row {
  display: grid;
  grid-template-columns: $footer-columns;
  column-gap: 2rem;
  align-items: start;

  @media screen and (max-width: 900px) {
    grid-template-columns: 1fr;
    row-gap: 2rem;
  }
}

.brand-info {
  grid-column: 1 / span 2;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  max-width: 25rem;

  @media screen and (max-width: 900px) {
    grid-column: auto;
    max-width: 100%;
  }
}

.logo {
  width: 8.25rem;
  height: auto;

  :deep(img) {
    width: 100%;
    height: auto;
  }
}

.brand-copy {
  font-family: $font-poppins;
  font-weight: 400;
  font-size: 14px;
  line-height: 22px;
  letter-spacing: 0.005em;
  color: $surface-cream;
  opacity: 0.8;
}

.social-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;

  // global _classes.scss gives every <li> a 20px left margin and h4 line-height
  li {
    margin: 0;
    line-height: 0;
  }

  a {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 50%;
    color: $surface-cream;
    opacity: 0.8;
    transition: opacity 0.2s ease, background-color 0.2s ease, border-color 0.2s ease;

    &:hover {
      opacity: 1;
      background-color: rgba(255, 255, 255, 0.1);
      border-color: rgba(255, 255, 255, 0.4);
    }
  }
}

.newsletter {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-width: 0;

  @media screen and (max-width: 900px) {
    grid-column: 1 / -1;
    margin-top: 1rem;
  }
}

.newsletter-label {
  font-family: $font-poppins;
  font-weight: 500;
  font-size: 16px;
  line-height: 18px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #ffffff;
}

.newsletter-copy {
  font-family: $font-poppins;
  font-weight: 400;
  font-size: 14px;
  line-height: 22px;
  letter-spacing: 0.005em;
  color: #9ca3af;
}

.newsletter-form {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid #ffffff;

  input {
    flex: 1;
    min-width: 0;
    border: none;
    background: transparent;
    font-family: $font-poppins;
    font-weight: 400;
    font-size: 18px;
    line-height: 30px;
    color: #ffffff;

    &::placeholder {
      color: #9ca3af;
    }

    &:focus {
      outline: none;
    }
  }

  button {
    flex-shrink: 0;
    display: flex;
    background: transparent;
    cursor: pointer;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    img {
      width: 28px;
      height: 28px;
    }
  }
}

.links-grid {
  display: grid;
  grid-template-columns: $footer-columns;
  column-gap: 2rem;
  row-gap: 2rem;

  @media screen and (max-width: 900px) {
    grid-template-columns: repeat(2, 1fr);
  }
}

.links-col {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;

  @media screen and (max-width: 900px) {
    gap: 1rem;
  }
}

.links-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;

  @media screen and (max-width: 900px) {
    gap: 0.625rem;
  }
}

// Top row, fourth column: the appointment button, pushed to the far right.
.cta-col {
  display: flex;
  justify-content: flex-end;

  @media screen and (max-width: 900px) {
    justify-content: stretch;

    .book-btn {
      flex: 1;
    }
  }
}

.book-btn {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  padding: 1rem 2rem;
  border-radius: 0.75rem;
  background-color: $primary-400;
  white-space: nowrap;
  transition: background-color 0.3s ease-in-out;

  &:hover {
    background-color: $primary-300;
  }

  // same global `span { color }` override as .links-item below
  :deep(span) {
    font-family: $font-poppins;
    font-weight: 700;
    font-size: 16px;
    line-height: 22px;
    color: #ffffff !important;
  }
}

.links-heading {
  font-family: $font-poppins;
  font-weight: 500;
  font-size: 16px;
  line-height: 18px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #ffffff;
}

.links-item {
  display: block;
  font-family: $font-poppins;
  font-weight: 400;
  font-size: 14px;
  line-height: 22px;
  letter-spacing: 0.005em;
  color: $surface-cream !important;
  opacity: 0.8;
  transition: opacity 0.2s ease-in-out;

  &:hover {
    opacity: 1;
  }

  // EditableText wraps the text in an inner <span>, and _classes.scss's
  // `span { color: #2C3233 }` (injected into every component via additionalData)
  // targets that span directly - so the color above never reached it.
  :deep(span) {
    color: inherit !important;
  }
}

.bottom-bar {
  display: flex;
  flex-direction: row-reverse;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;

  @media screen and (max-width: 900px) {
    flex-direction: column;
    align-items: flex-start;
  }
}

.legal-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.5rem;

  @media screen and (max-width: 900px) {
    gap: 1rem;
  }

  a,
  .cookie-settings {
    font-family: $font-poppins;
    font-weight: 400;
    font-size: 14px;
    line-height: 22px;
    letter-spacing: 0.005em;
    color: #9ca3af;
    white-space: nowrap;

    &:hover {
      color: #ffffff;
    }
  }

  .cookie-settings {
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
  }
}

.copyright {
  font-family: $font-poppins;
  font-weight: 400;
  font-size: 14px;
  line-height: 22px;
  letter-spacing: 0.005em;
  color: #9ca3af;
  white-space: nowrap;
}
</style>
