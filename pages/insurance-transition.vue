<script setup lang="ts">
// Standalone insurance-transition landing page (no site navbar/footer; see
// hideNavbarRoutes in layouts/default.vue). The form posts to
// POST /web/insurance-transition (public, no auth).

const PHONE_DISPLAY = '(718) 648-0888';
const PHONE_HREF = 'tel:+17186480888';

const logoUrl = 'https://res.cloudinary.com/dzilc11zf/image/upload/v1778861676/LogoPt_ildwod.webp';

const heroImage = 'https://res.cloudinary.com/dzilc11zf/image/upload/v1796389198/ptofthecity/oymcdqutfmpuchxnkk5r.webp';

// Insurance companies for the "Select a new Insurance company" dropdown, from the
// same lightweight endpoint the campaign form uses. The plans PT of The City is
// leaving are filtered out by id (titles in the API are inconsistent/misspelled).
type InsuranceOption = { id: number; title: string };

const EXCLUDED_INSURANCE_IDS = new Set<number>([
  17, // "Bluecorss Blue shield (BCBS)"
  27, // "Emblemhealth"
]);

const { data: insuranceData, status: insuranceStatus } = useFetch<InsuranceOption[]>(
  `${useUrl()}/images/insurance/names`,
  { key: 'insurance-transition-insurances', lazy: true, default: () => [] },
);

const insuranceCompanies = computed(() =>
  (insuranceData.value || [])
    .filter((i) => !EXCLUDED_INSURANCE_IDS.has(i.id))
    .sort((a, b) => a.title.trim().localeCompare(b.title.trim())),
);

// Values must be one of the API's accepted preferred_call_time values.
const callTimes = [
  { label: 'Any time', value: 'anytime' },
  { label: 'Morning (9am – 12pm)', value: 'morning' },
  { label: 'Afternoon (12pm – 4pm)', value: 'afternoon' },
  { label: 'Evening (4pm – 7pm)', value: 'evening' },
];

const languages = [
  'English',
  'Spanish',
  'Russian',
  'Chinese (Mandarin)',
  'Chinese (Cantonese)',
  'Haitian Creole',
  'Bengali',
  'Arabic',
  'Other',
];

const steps = [
  { title: 'Choose an insurance company', body: 'Tell us who you’d like to hear from.' },
  { title: 'Have a conversation', body: 'A representative from that company will call you directly.' },
  { title: 'Confirmation', body: 'Confirm your choice and review the details together.' },
  { title: 'Continue your therapy', body: 'Explore your next steps and decide what’s right for you.' },
];

const faqs = [
  {
    q: 'Does this affect my current plan?',
    a: 'This update concerns Emblem Medicaid and Blue Cross Blue Shield. Timing depends on your plan and clinic. Contact our team to confirm what applies to you.',
  },
  {
    q: 'Will this form change my insurance?',
    a: 'No, your selected insurance company will contact you to discuss options. Any plan change or enrollment is a separate decision.',
  },
  {
    q: 'What about my upcoming appointments?',
    a: `Please speak with our team before making changes to your care. Call ${PHONE_DISPLAY} so we can help you understand your next steps.`,
  },
];

const form = reactive({
  firstName: '',
  lastName: '',
  phone: '',
  insurance: null as number | null, // selected insurance id, sent to the API on submit
  callTime: '',
  language: '',
  consent: false,
});

type FieldKey = 'firstName' | 'lastName' | 'phone' | 'insurance' | 'callTime' | 'language' | 'consent';
const errors = reactive<Partial<Record<FieldKey, string>>>({});
const submitted = ref(false);
const submitting = ref(false);
const formError = ref(''); // non-field error shown above the submit button

// API error keys -> form fields
const API_FIELD_MAP: Record<string, FieldKey> = {
  first_name: 'firstName',
  last_name: 'lastName',
  phone: 'phone',
  insurance_id: 'insurance',
  preferred_call_time: 'callTime',
  preferred_language: 'language',
  consent: 'consent',
};

const route = useRoute();

// Hidden tracking fields: the page's UTM query params and its path.
function trackingFields() {
  const out: Record<string, string> = { page_source: route.path };
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term']) {
    const raw = route.query[key];
    const value = (Array.isArray(raw) ? raw[0] : raw)?.toString().trim();
    if (value) out[key] = value.slice(0, 255);
  }
  return out;
}

// Formats input as (000) 000-0000 while typing.
function onPhoneInput(e: Event) {
  const digits = (e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 10);
  let out = digits;
  if (digits.length > 6) out = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  else if (digits.length > 3) out = `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  else if (digits.length > 0) out = `(${digits}`;
  form.phone = out;
}

function clearErrors() {
  (Object.keys(errors) as FieldKey[]).forEach((k) => delete errors[k]);
  formError.value = '';
}

function validate() {
  clearErrors();
  if (!form.firstName.trim()) errors.firstName = 'Please enter your first name.';
  if (!form.lastName.trim()) errors.lastName = 'Please enter your last name.';
  if (form.phone.replace(/\D/g, '').length !== 10) errors.phone = 'Please enter a valid 10-digit phone number.';
  if (form.insurance === null) errors.insurance = 'Please select an insurance company.';
  if (!form.consent) errors.consent = 'Please confirm your consent to continue.';
  return Object.keys(errors).length === 0;
}

async function onSubmit() {
  if (submitting.value || !validate()) return;

  // Company name is not sent: the backend resolves it from insurance_id.
  const payload = {
    first_name: form.firstName.trim(),
    last_name: form.lastName.trim(),
    phone: form.phone,
    insurance_id: form.insurance,
    preferred_call_time: form.callTime || null,
    preferred_language: form.language || null,
    consent: form.consent,
    ...trackingFields(),
  };

  submitting.value = true;
  try {
    await $fetch('/web/insurance-transition', {
      baseURL: useUrl() as string,
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: payload,
    });
    submitted.value = true;
  } catch (err: any) {
    const status: number | undefined = err?.response?.status ?? err?.statusCode;
    const body = err?.data;

    if (status === 422 && body?.errors) {
      let mapped = false;
      for (const [apiKey, messages] of Object.entries(body.errors as Record<string, string[]>)) {
        const field = API_FIELD_MAP[apiKey];
        if (field && messages?.[0]) {
          errors[field] = messages[0];
          mapped = true;
        }
      }
      if (!mapped) formError.value = body.message || 'Please check the form and try again.';
    } else if (status === 429) {
      formError.value = 'Please wait a minute and try again.';
    } else {
      formError.value = `Something went wrong. Please try again, or call us at ${PHONE_DISPLAY}.`;
    }
  } finally {
    submitting.value = false;
  }
}

useHead({ title: 'Insurance Transition | PT of The City' });
useSeoMeta({
  description:
    'PT of The City will no longer participate with Emblem Medicaid & Blue Cross Blue Shield. Request a call to talk through your insurance options.',
});
</script>

<template>
  <div class="insurance-transition">
    <header class="top-bar">
      <NuxtLink to="/" class="logo" aria-label="PT of The City home">
        <img :src="logoUrl" alt="PT of The City Physical Therapy" />
      </NuxtLink>
      <a :href="PHONE_HREF" class="phone-pill">{{ PHONE_DISPLAY }}</a>
    </header>

    <main class="content">
      <!-- Hero + form -->
      <section class="hero-grid">
        <div class="hero-col">
          <div class="hero-card" :class="{ 'is-placeholder': !heroImage }">
            <img v-if="heroImage" :src="heroImage" alt="" class="hero-img" />
            <div class="hero-shade" aria-hidden="true" />
            <div class="hero-copy">
              <h1 class="hero-title">Your care<br />comes first.</h1>
              <p class="hero-sub">PT of The City will no longer participate with :</p>
              <p class="hero-plans">Emblem Medicaid &amp; Blue Cross Blue Shield.</p>
            </div>
          </div>
          <div class="notice-card">
            <h2>A change to your insurance network</h2>
            <p>Timing varies by plan and clinic. Call our team to confirm how this affects your upcoming visits.</p>
          </div>
        </div>

        <div class="form-card">
          <div v-if="submitted" class="form-success" role="status">
            <h2 class="form-title">Thank you.</h2>
            <p class="form-intro">
              Your request has been received. Your selected insurance company will get in touch.
            </p>
          </div>

          <form v-else novalidate @submit.prevent="onSubmit">
            <div class="form-head">
              <h2 class="form-title">Let’s talk options.</h2>
              <span class="required-note">* Required</span>
            </div>
            <p class="form-intro">Leave your details. Your selected insurance company will get in touch.</p>

            <div class="row">
              <div class="field">
                <label for="is-first">First name *</label>
                <input id="is-first" v-model="form.firstName" type="text" placeholder="First name"
                  autocomplete="given-name" :aria-invalid="!!errors.firstName" />
                <span v-if="errors.firstName" class="error">{{ errors.firstName }}</span>
              </div>
              <div class="field">
                <label for="is-last">Last name *</label>
                <input id="is-last" v-model="form.lastName" type="text" placeholder="Last name"
                  autocomplete="family-name" :aria-invalid="!!errors.lastName" />
                <span v-if="errors.lastName" class="error">{{ errors.lastName }}</span>
              </div>
            </div>

            <div class="field">
              <label for="is-phone">Phone number *</label>
              <input id="is-phone" :value="form.phone" type="tel" inputmode="tel" placeholder="(000) 000-0000"
                autocomplete="tel-national" :aria-invalid="!!errors.phone" @input="onPhoneInput" />
              <span v-if="errors.phone" class="error">{{ errors.phone }}</span>
            </div>

            <hr class="divider" />

            <div class="field">
              <label for="is-insurance">Select a new Insurance company *</label>
              <div class="select-wrap">
                <select id="is-insurance" v-model="form.insurance" :class="{ empty: form.insurance === null }"
                  :aria-invalid="!!errors.insurance">
                  <option :value="null" disabled>
                    {{ insuranceStatus === 'pending' ? 'Loading insurance companies…' : 'Select a new Insurance company' }}
                  </option>
                  <option v-for="c in insuranceCompanies" :key="c.id" :value="c.id">{{ c.title.trim() }}</option>
                </select>
              </div>
              <span v-if="errors.insurance" class="error">{{ errors.insurance }}</span>
            </div>

            <div class="row">
              <div class="field">
                <label for="is-time">Preferred call time</label>
                <div class="select-wrap">
                  <select id="is-time" v-model="form.callTime" :class="{ empty: !form.callTime }">
                    <option value="" disabled>Select time</option>
                    <option v-for="t in callTimes" :key="t.value" :value="t.value">{{ t.label }}</option>
                  </select>
                </div>
                <span v-if="errors.callTime" class="error">{{ errors.callTime }}</span>
              </div>
              <div class="field">
                <label for="is-lang">Preferred language</label>
                <div class="select-wrap">
                  <select id="is-lang" v-model="form.language" :class="{ empty: !form.language }">
                    <option value="" disabled>Select language</option>
                    <option v-for="l in languages" :key="l" :value="l">{{ l }}</option>
                  </select>
                </div>
                <span v-if="errors.language" class="error">{{ errors.language }}</span>
              </div>
            </div>

            <div class="consent">
              <input id="is-consent" v-model="form.consent" type="checkbox" :aria-invalid="!!errors.consent" />
              <div>
                <label for="is-consent" class="consent-label">Consent to share your details *</label>
                <p class="consent-text">
                  By submitting this form, I acknowledge and agree that my information may be shared with the
                  insurance company I select for the purpose of contacting me regarding available insurance
                  options.
                </p>
                <span v-if="errors.consent" class="error">{{ errors.consent }}</span>
              </div>
            </div>

            <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>

            <button type="submit" class="submit" :disabled="submitting">
              {{ submitting ? 'Sending…' : 'Request a call' }}
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
            <p class="disclaimer">This is a request for information, not an enrollment or a change to your coverage.</p>
          </form>
        </div>
      </section>

      <!-- Steps -->
      <section class="steps">
        <h2 class="section-title">Your next step starts with a conversation.</h2>
        <ol class="steps-grid">
          <li v-for="(step, i) in steps" :key="step.title" class="step-card">
            <span class="step-num">{{ i + 1 }}</span>
            <h3>{{ step.title }}</h3>
            <p>{{ step.body }}</p>
          </li>
        </ol>
      </section>

      <!-- FAQ -->
      <section class="faq">
        <div class="faq-intro">
          <h2 class="section-title">A little clarity,<br />before you decide.</h2>
          <p>If you’d rather speak to our team, we’re only a phone call away.</p>
          <a :href="PHONE_HREF" class="text-link">
            {{ PHONE_DISPLAY }}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
              stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="7" y1="17" x2="17" y2="7" />
              <polyline points="7 7 17 7 17 17" />
            </svg>
          </a>
        </div>
        <dl class="faq-list">
          <div v-for="item in faqs" :key="item.q" class="faq-item">
            <dt>{{ item.q }}</dt>
            <dd>{{ item.a }}</dd>
          </div>
        </dl>
      </section>
    </main>

    <!-- Footer -->
    <footer class="footer-card">
      <div class="footer-top">
        <div>
          <h2>We’re here for you.</h2>
          <p>Questions about your care? Call our team.</p>
        </div>
        <a :href="PHONE_HREF" class="footer-pill">
          {{ PHONE_DISPLAY }}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
            stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="7 7 17 7 17 17" />
          </svg>
        </a>
      </div>
      <div class="footer-bottom">
        <p>PT of The City &nbsp;·&nbsp; Physical Therapy</p>
        <p>
          Insurance options and eligibility are determined by the insurance company. Submitting this form does not
          guarantee the Insurance company approval.
        </p>
      </div>
    </footer>
  </div>
</template>

<style scoped lang="scss">
// Sizes are in px on purpose: the site's root font-size is clamped very small
// (see the note in assets/css/_typography.scss), which would shrink rem values.

$teal: $primary-400;
$text: #4b5563;
$line: #e5e7eb;
$panel: $surface-gray;
$radius: 16px;
$gap: 8px;

.insurance-transition {
  font-family: $font-poppins;
  color: $text;
  background: #fff;
  padding: 0 20px 20px;
  max-width: 1600px;
  margin: 0 auto;

  @media (max-width: 700px) {
    padding: 0 12px 12px;
  }
}

h1,
h2,
h3,
p,
dl,
dd,
ol {
  margin: 0;
}

// Global styles (assets/css/_classes.scss) hard-code a dark color on headings,
// paragraphs and spans; inherit instead so each section controls its own color
// (e.g. white text on the teal cards and the hero image).
h1,
h2,
h3,
h4,
p,
span,
dt,
dd {
  color: inherit;
}

// ---------- Top bar ----------
.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 0;

  .logo img {
    display: block;
    height: 52px;
    width: auto;

    @media (max-width: 700px) {
      height: 40px;
    }
  }
}

.phone-pill {
  padding: 12px 22px;
  border-radius: 999px;
  background: $panel;
  color: $teal;
  font-size: 16px;
  font-weight: 500;
  text-decoration: none;
  transition: background 0.2s;

  &:hover {
    background: darken($surface-gray, 4%);
  }
}

.content {
  display: flex;
  flex-direction: column;
  gap: $gap;
}

// ---------- Hero ----------
.hero-grid {
  display: grid;
  grid-template-columns: 1.23fr 1fr;
  gap: $gap;

  @media (max-width: 1000px) {
    grid-template-columns: 1fr;
  }
}

.hero-col {
  display: flex;
  flex-direction: column;
  gap: $gap;
}

.hero-card {
  position: relative;
  flex: 1;
  min-height: 560px;
  border-radius: $radius;
  overflow: hidden;
  display: flex;
  align-items: flex-end;
  background: #7d8f8c;

  &.is-placeholder {
    background: linear-gradient(135deg, #9fb1ae 0%, #5f7370 100%);
  }

  @media (max-width: 700px) {
    min-height: 460px;
  }
}

.hero-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(1, 20, 23, 0.7) 0%, rgba(1, 20, 23, 0.25) 45%, rgba(1, 20, 23, 0) 70%);
}

.hero-copy {
  position: relative;
  padding: 0 32px 36px;
  color: #fff;

  @media (max-width: 700px) {
    padding: 0 20px 24px;
  }
}

.hero-title {
  font-family: $font-switzer;
  font-weight: 700;
  font-size: fluid(48, 88);
  line-height: 0.95;
  letter-spacing: -0.03em;
  margin-bottom: 28px;
}

.hero-sub {
  font-size: fluid(16, 22);
  font-weight: 400;
  margin-bottom: 4px;
}

.hero-plans {
  font-family: $font-switzer;
  font-weight: 700;
  font-size: fluid(20, 30);
  line-height: 1.2;
}

.notice-card {
  background: $teal;
  color: #fff;
  border-radius: $radius;
  padding: 40px 28px;

  h2 {
    font-family: $font-switzer;
    font-weight: 700;
    font-size: 20px;
    margin-bottom: 8px;
  }

  p {
    font-size: 15px;
    line-height: 1.6;
    opacity: 0.95;
  }
}

// ---------- Form ----------
.form-card {
  background: $panel;
  border-radius: $radius;
  padding: 36px 32px;

  @media (max-width: 700px) {
    padding: 28px 20px;
  }

  form {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }
}

.form-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
}

.form-title {
  font-family: $font-switzer;
  font-weight: 700;
  font-size: fluid(26, 32);
  letter-spacing: -0.02em;
  color: $teal;
}

.required-note {
  font-size: 14px;
  white-space: nowrap;
}

.form-intro {
  font-size: 15px;
  line-height: 1.5;
  margin-top: -10px;
}

.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;

  @media (max-width: 500px) {
    grid-template-columns: 1fr;
  }
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;

  label {
    font-size: 15px;
    font-weight: 500;
    color: $teal;
  }
}

input[type='text'],
input[type='tel'],
select {
  width: 100%;
  height: 52px;
  padding: 0 16px;
  border: 1px solid $line;
  border-radius: 8px;
  background: #fff;
  font-family: inherit;
  font-size: 15px;
  color: $primary-700;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;

  &::placeholder {
    color: $text;
  }

  &:focus {
    border-color: $teal;
    box-shadow: 0 0 0 3px rgba(21, 112, 124, 0.15);
  }

  &[aria-invalid='true'] {
    border-color: #dc2626;
  }
}

.select-wrap {
  position: relative;

  &::after {
    content: '';
    position: absolute;
    right: 18px;
    top: 50%;
    width: 7px;
    height: 7px;
    border-right: 1.5px solid $teal;
    border-bottom: 1.5px solid $teal;
    transform: translateY(-70%) rotate(45deg);
    pointer-events: none;
  }

  select {
    appearance: none;
    padding-right: 40px;
    cursor: pointer;

    &.empty {
      color: $text;
    }
  }
}

.divider {
  border: none;
  border-top: 1px solid $line;
  margin: 8px 0;
}

.consent {
  display: flex;
  gap: 14px;
  align-items: flex-start;

  input[type='checkbox'] {
    appearance: none;
    flex-shrink: 0;
    width: 22px;
    height: 22px;
    margin: 0;
    border: 1.5px solid $teal;
    border-radius: 5px;
    background: #fff;
    cursor: pointer;
    display: grid;
    place-content: center;

    &::before {
      content: '';
      width: 10px;
      height: 6px;
      border-left: 2px solid #fff;
      border-bottom: 2px solid #fff;
      transform: rotate(-45deg) translate(1px, -1px);
      opacity: 0;
    }

    &:checked {
      background: $teal;

      &::before {
        opacity: 1;
      }
    }

    &:focus-visible {
      box-shadow: 0 0 0 3px rgba(21, 112, 124, 0.25);
    }

    &[aria-invalid='true'] {
      border-color: #dc2626;
    }
  }
}

.consent-label {
  display: block;
  font-size: 15px;
  font-weight: 500;
  color: $teal;
  cursor: pointer;
  margin-bottom: 6px;
}

.consent-text {
  font-size: 15px;
  line-height: 1.6;
}

.error {
  font-size: 13px;
  color: #dc2626;
}

.form-error {
  padding: 12px 16px;
  border-radius: 8px;
  background: #fef2f2;
  color: #b91c1c;
  font-size: 14px;
  line-height: 1.5;
}

.submit {
  margin-top: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: 100%;
  height: 62px;
  border: none;
  border-radius: 999px;
  background: $teal;
  color: #fff;
  font-family: $font-switzer;
  font-weight: 700;
  font-size: 19px;
  cursor: pointer;
  transition: background 0.2s;

  &:hover:not(:disabled) {
    background: darken($primary-400, 5%);
  }

  &:disabled {
    opacity: 0.7;
    cursor: wait;
  }

  &:focus-visible {
    outline: 3px solid rgba(21, 112, 124, 0.35);
    outline-offset: 2px;
  }
}

.disclaimer {
  text-align: center;
  font-size: 15px;
  line-height: 1.6;
}

.form-success {
  display: flex;
  flex-direction: column;
  gap: 12px;

  .form-intro {
    margin-top: 0;
  }
}

// ---------- Steps ----------
.section-title {
  font-family: $font-switzer;
  font-weight: 700;
  color: $teal;
  font-size: fluid(28, 42);
  line-height: 1.1;
  letter-spacing: -0.03em;
}

.steps {
  margin-top: 28px;

  .section-title {
    margin-bottom: 18px;
  }
}

.steps-grid {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: $gap;

  @media (max-width: 1000px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
}

.step-card {
  background: $panel;
  border-radius: $radius;
  padding: 26px 24px 28px;

  h3 {
    font-family: $font-switzer;
    font-weight: 700;
    font-size: 19px;
    color: $teal;
    margin: 24px 0 6px;
  }

  p {
    font-size: 15px;
    line-height: 1.6;
  }
}

.step-num {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #fff;
  color: $teal;
  font-size: 15px;
}

// ---------- FAQ ----------
.faq {
  margin-top: 24px;
  background: $panel;
  border-radius: $radius;
  padding: 40px 32px 60px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2.2fr);
  gap: 64px;

  @media (max-width: 1000px) {
    grid-template-columns: 1fr;
    gap: 28px;
    padding: 32px 20px 40px;
  }
}

.faq-intro {
  padding-top: 8px;

  .section-title {
    font-size: fluid(32, 44);
    margin-bottom: 20px;
  }

  p {
    font-size: 15px;
    line-height: 1.6;
    max-width: 360px;
    margin-bottom: 18px;
  }
}

.text-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: $teal;
  font-size: 16px;
  font-weight: 500;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
}

.faq-item {
  border-top: 1px solid $line;
  padding: 24px 0;

  dt {
    font-family: $font-switzer;
    font-weight: 700;
    font-size: 21px;
    color: $teal;
    margin-bottom: 14px;
  }

  dd {
    font-size: 15px;
    line-height: 1.6;
  }
}

// ---------- Footer ----------
.footer-card {
  margin-top: $gap;
  background: $teal;
  color: #fff;
  border-radius: $radius;
  padding: 40px 32px 36px;

  @media (max-width: 700px) {
    padding: 32px 20px;
  }
}

.footer-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding-bottom: 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.85);

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: flex-start;
  }

  h2 {
    font-family: $font-switzer;
    font-weight: 700;
    font-size: fluid(24, 30);
    letter-spacing: -0.02em;
    margin-bottom: 6px;
  }

  p {
    font-size: 15px;
  }
}

.footer-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 18px;
  border: 1.5px solid #fff;
  border-radius: 999px;
  color: #fff;
  font-size: 16px;
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
  transition: background 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.12);
  }
}

.footer-bottom {
  padding-top: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  font-size: 15px;
  line-height: 1.6;
}
</style>
