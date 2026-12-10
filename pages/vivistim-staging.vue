<script setup lang="ts">
// Standalone Vivistim therapy landing page (no site navbar/footer; see
// hideNavbarRoutes in layouts/default.vue). The booking form
// POSTs to /web/vivistim-booking (public, no auth).

const PHONE_DISPLAY = '(718) 648-0888';
const PHONE_HREF = 'tel:+17186480888';
const SAFETY_URL = 'https://vivistim.com/safety';

const ptLogoUrl = 'https://res.cloudinary.com/dzilc11zf/image/upload/v1778861676/LogoPt_ildwod.webp';

// An empty value renders a placeholder box instead of the image.
const vivistimLogoUrl = 'https://res.cloudinary.com/dzilc11zf/image/upload/v1796914384/ptofthecity/z9zfuzcgbudjbmok9p4s.webp';
const heroImage = 'https://res.cloudinary.com/dzilc11zf/image/upload/v1796914350/ptofthecity/ogotvrocygwqzbgz5vst.webp';
const illustrationImage = 'https://res.cloudinary.com/dzilc11zf/image/upload/v1796914298/ptofthecity/hdxbzlhkp5hyvl5amzrm.webp';

const heroTags = ['For existing Vivistim users', 'Physical and occupational therapy', 'Specialized stroke rehabilitation'];

const activities = [
  'Reaching and grasping objects.',
  'Opening and closing the hand.',
  'Improving grip and release.',
  'Handling everyday objects.',
  'Developing hand coordination.',
  'Practicing functional tasks that support daily independence.',
];

const approach = [
  'Arm and hand rehabilitation to work on movement and control.',
  'Upper-extremity exercises targeting strength, coordination, and range of motion.',
  'Task-specific training using everyday objects and activities.',
  'Functional movement practice to support greater independence in daily routines.',
];

const boroughs = ['Brooklyn', 'Manhattan', 'The Bronx', 'Queens'];

const faqs = [
  {
    q: 'What is Vivistim paired VNS therapy?',
    a: 'Vivistim paired VNS combines vagus nerve stimulation with physical or occupational therapy. Stimulation is paired with specific movements to support upper-limb motor rehabilitation after a stroke.',
  },
  {
    q: 'Is Vivistim FDA-approved?',
    a: 'Yes. The Vivistim System received FDA approval in August 2021 for use in adults with chronic ischemic stroke and moderate-to-severe arm impairment.',
  },
  {
    q: 'How does Vivistim help with stroke recovery?',
    a: "Vivistim pairs stimulation with rehabilitation exercises. This combination is designed to support the brain's ability to relearn movements and improve upper-limb function.",
  },
  {
    q: 'What exercises are included in Vivistim rehabilitation?',
    a: "Exercises may include reaching, grasping, releasing objects, hand coordination activities, and practicing everyday tasks. The activities depend on each patient's needs and abilities.",
  },
  {
    q: 'How long does Vivistim therapy last?',
    a: "The duration and frequency of rehabilitation depend on the patient's goals, progress, and therapist's recommendations.",
  },
  {
    q: 'Can Vivistim therapy help with hand weakness after a stroke?',
    a: 'Vivistim paired VNS is designed to support upper-limb motor rehabilitation. Therapy may focus on hand movement, grip, coordination, and functional tasks.',
  },
  {
    q: 'Where can I receive Vivistim rehabilitation in NYC?',
    a: 'PT of The City offers physical and occupational therapy for Vivistim users in New York City. Contact our team to confirm availability at a location near you.',
  },
];

// All answers start open, as in the design.
const openFaqs = ref<Set<number>>(new Set(faqs.map((_, i) => i)));
function toggleFaq(i: number) {
  const next = new Set(openFaqs.value);
  next.has(i) ? next.delete(i) : next.add(i);
  openFaqs.value = next;
}

// ---------- Booking form ----------
// Sent as the JSON boolean has_device. Neither option is preselected.
const deviceOptions = [
  { value: true, label: 'I already have a Vivistim device' },
  { value: false, label: 'I don’t have a device yet' },
];

const MESSAGE_MAX = 1000;

const form = reactive({
  hasDevice: null as boolean | null,
  fullName: '',
  phone: '',
  email: '',
  borough: '',
  message: '',
  consent: false,
});

type FieldKey = 'hasDevice' | 'fullName' | 'phone' | 'email' | 'borough' | 'message' | 'consent';
const errors = reactive<Partial<Record<FieldKey, string>>>({});
const submitted = ref(false);
const submitting = ref(false);
const formError = ref(''); // non-field error shown above the submit button

// API error keys -> form fields
const API_FIELD_MAP: Record<string, FieldKey> = {
  has_device: 'hasDevice',
  full_name: 'fullName',
  phone: 'phone',
  email: 'email',
  preferred_borough: 'borough',
  message: 'message',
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

function validate() {
  (Object.keys(errors) as FieldKey[]).forEach((k) => delete errors[k]);
  formError.value = '';
  if (form.hasDevice === null) errors.hasDevice = 'Please choose one option.';
  if (!form.fullName.trim()) errors.fullName = 'Please enter your full name.';
  if (form.phone.replace(/\D/g, '').length !== 10) errors.phone = 'Please enter a valid 10-digit phone number.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = 'Please enter a valid email address.';
  if (!form.consent) errors.consent = 'Please agree to be contacted so we can follow up.';
  return Object.keys(errors).length === 0;
}

async function onSubmit() {
  if (submitting.value || !validate()) return;

  const message = form.message.trim();
  const payload = {
    has_device: form.hasDevice,
    full_name: form.fullName.trim(),
    phone: form.phone,
    email: form.email.trim(),
    preferred_borough: form.borough || null,
    message: message ? message.slice(0, MESSAGE_MAX) : null,
    consent: form.consent,
    ...trackingFields(),
  };

  submitting.value = true;
  try {
    await $fetch('/web/vivistim-booking', {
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
      formError.value = 'Too many attempts, please try again in a minute.';
    } else {
      formError.value = `Something went wrong. Please try again, or call us at ${PHONE_DISPLAY}.`;
    }
  } finally {
    submitting.value = false;
  }
}

useHead({ title: 'Vivistim® Therapy in NYC | PT of The City' });
useSeoMeta({
  description:
    'PT of The City offers specialized Vivistim® therapy in NYC: physical and occupational therapy for people who already have a Vivistim® system, focused on arm and hand rehabilitation after a stroke.',
});
</script>

<template>
  <div class="vivistim">
    <!-- Hero -->
    <section class="section hero">
      <div class="container">
        <header class="brand-row">
          <NuxtLink to="/" aria-label="PT of The City home">
            <img :src="ptLogoUrl" alt="PT of The City Physical Therapy" class="logo-pt" />
          </NuxtLink>
          <img v-if="vivistimLogoUrl" :src="vivistimLogoUrl" alt="Vivistim by MicroTransponder Inc." class="logo-viv" />
          <span v-else class="logo-viv placeholder">Vivistim logo</span>
        </header>

        <div class="hero-grid">
          <div class="hero-copy">
            <p class="eyebrow">Physical &amp; Occupational Therapy</p>
            <h1 class="hero-title">Vivistim® Therapy in NYC</h1>
            <h2 class="hero-sub">Specialized Stroke Rehabilitation at PT of The City</h2>
            <p class="body-lg">
              PT of The City offers specialized Vivistim therapy in NYC, providing physical and occupational therapy for
              people who already have a Vivistim® system.
            </p>
            <p class="body-lg">
              Our therapists work with Vivistim users through targeted rehabilitation exercises and functional activities
              designed to improve arm and hand movement after a stroke.
            </p>
            <div class="hero-actions">
              <a href="#book" class="btn btn-primary">Book Your Appointment</a>
              <a href="#about" class="btn btn-outline">About Vivistim Therapy</a>
            </div>
          </div>

          <figure class="hero-card">
            <img v-if="heroImage" :src="heroImage" alt="A therapist guiding a patient through an arm exercise" />
            <div v-else class="img-placeholder hero-ph">Hero image</div>
            <figcaption>
              <strong>Arm and hand rehabilitation</strong>
              <span>Physical and occupational therapy in NYC.</span>
            </figcaption>
          </figure>
        </div>

        <ul class="hero-tags">
          <li v-for="tag in heroTags" :key="tag">{{ tag }}</li>
        </ul>
      </div>
    </section>

    <!-- What is Vivistim -->
    <section id="about" class="section white">
      <div class="container split">
        <div>
          <p class="eyebrow">Understanding Vivistim</p>
          <h2 class="section-title">What Is Vivistim® Paired VNS™ Therapy?</h2>
          <p class="body">
            Vivistim paired vagus nerve stimulation (VNS) is a treatment that combines vagus nerve stimulation with
            physical or occupational therapy. During rehabilitation, stimulation is paired with specific movements and
            exercises to support the brain's ability to relearn motor skills after a stroke.
          </p>
          <p class="body">
            The Vivistim device is designed to support upper-extremity motor rehabilitation in adults with chronic
            ischemic stroke and moderate-to-severe arm impairment.
          </p>
        </div>
        <figure class="illustration-card">
          <img v-if="illustrationImage" :src="illustrationImage" alt="A therapist working with a patient using the Vivistim system" />
          <div v-else class="img-placeholder illus-ph">Illustration</div>
          <figcaption>Stimulation paired with purposeful movement.</figcaption>
        </figure>
      </div>
    </section>

    <!-- How it works -->
    <section class="section light">
      <div class="container">
        <p class="eyebrow">Guided movement. Purposeful practice.</p>
        <h2 class="section-title">How Does Vivistim Work During Rehabilitation?</h2>
        <p class="body">
          Vivistim therapy pairs stimulation with therapist-guided movements. As the patient performs specific exercises,
          stimulation is delivered to support the brain's response to rehabilitation.
        </p>
        <h3 class="list-title">Therapy activities may focus on:</h3>
        <ol class="activity-grid">
          <li v-for="(item, i) in activities" :key="item" class="activity-card">
            <span class="num">{{ String(i + 1).padStart(2, '0') }}</span>
            <span>{{ item }}</span>
          </li>
        </ol>
      </div>
    </section>

    <!-- Rehab at PT of The City -->
    <section class="section white">
      <div class="container">
        <p class="eyebrow">Personalized Rehabilitation</p>
        <h2 class="section-title">Vivistim Rehabilitation at PT of The City</h2>
        <p class="body">
          At PT of The City, physical and occupational therapy sessions focus on the movement and functional goals that
          matter to each patient.
        </p>
        <h3 class="list-title">Our rehabilitation approach may include:</h3>
        <ol class="approach-grid">
          <li v-for="(item, i) in approach" :key="item" class="approach-item">
            <span class="num-sm">{{ String(i + 1).padStart(2, '0') }}</span>
            <p>{{ item }}</p>
          </li>
        </ol>
        <p class="body">
          Your therapist will develop a treatment approach based on your movement abilities, needs, and rehabilitation
          goals.
        </p>
      </div>
    </section>

    <!-- Who can benefit -->
    <section class="section mint">
      <div class="container split split-even">
        <div>
          <p class="eyebrow">For people with a Vivistim system</p>
          <h2 class="section-title">Who Can Benefit from Vivistim Rehabilitation?</h2>
        </div>
        <div class="benefit-copy">
          <p class="body-lg">
            Vivistim is FDA-approved for adults with chronic ischemic stroke who have moderate-to-severe arm impairment.
            People who already have the Vivistim system may continue their rehabilitation with specialized physical and
            occupational therapy.
          </p>
          <p class="body-lg">
            At PT of The City, therapy focuses on improving upper-limb movement and practicing functional activities as
            part of the patient's ongoing stroke rehabilitation.
          </p>
        </div>
      </div>
    </section>

    <!-- Results -->
    <section class="section white">
      <div class="container">
        <p class="eyebrow">Clinical evidence &amp; expectations</p>
        <h2 class="section-title">What Results Can You Expect from Vivistim Therapy?</h2>
        <div class="results-grid">
          <div class="stat-card">
            <p class="stat-eyebrow">VNS-REHAB clinical trial</p>
            <p class="stat-value">2–3×</p>
            <p class="stat-title">Approximately two to three times greater improvement in upper-limb motor function</p>
            <p class="stat-note">
              Paired VNS and rehabilitation compared with intensive rehabilitation alone. Individual results may vary.
            </p>
          </div>
          <div>
            <p class="body">
              Progress varies from one person to another. In the VNS-REHAB clinical trial, participants who received
              paired VNS and rehabilitation experienced approximately two to three times greater improvement in
              upper-limb motor function compared with those who received intensive rehabilitation alone.
            </p>
            <p class="body">
              These findings highlight the potential of combining stimulation with structured, repetitive
              rehabilitation. Individual results may vary.
            </p>
            <p class="citation">
              Study reference: Dawson J, et al. Vagus nerve stimulation paired with rehabilitation for upper limb motor
              function after ischaemic stroke (VNS-REHAB): a randomised, blinded, pivotal, device trial. The Lancet.
              2021;397(10284):1545–1553.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Comparison -->
    <section class="section light">
      <div class="container">
        <p class="eyebrow">Understanding your rehabilitation</p>
        <h2 class="section-title">Vivistim Therapy vs. Traditional Stroke Rehabilitation</h2>
        <div class="compare-grid">
          <div class="compare-card">
            <h3>Traditional stroke rehabilitation</h3>
            <p>
              Traditional stroke rehabilitation uses structured exercises and functional activities to improve movement
              after a stroke.
            </p>
          </div>
          <div class="compare-card highlight">
            <h3>Vivistim paired VNS therapy</h3>
            <p>
              Vivistim paired VNS therapy adds vagus nerve stimulation during selected rehabilitation activities. The
              stimulation is paired with specific movements as part of the therapy session.
            </p>
          </div>
        </div>
        <p class="body">
          Both approaches involve guided rehabilitation, with the Vivistim system adding another component to the
          treatment process.
        </p>
      </div>
    </section>

    <!-- Find in NYC -->
    <section class="section white">
      <div class="container">
        <p class="eyebrow">Specialized care across New York City</p>
        <h2 class="section-title">Find Vivistim Therapy in NYC</h2>
        <p class="body">
          If you already have a Vivistim system and are looking for specialized rehabilitation, PT of The City offers
          physical and occupational therapy across New York City.
        </p>
        <p class="body">
          Our team provides stroke rehabilitation in NYC, with a focus on arm and hand movement, coordination, and
          everyday functional activities.
        </p>
        <ul class="borough-grid">
          <li v-for="b in boroughs" :key="b">{{ b }}</li>
        </ul>
        <p class="body">
          Contact PT of The City to ask about Vivistim therapy in Brooklyn, Manhattan, the Bronx, and Queens, and confirm
          service availability.
        </p>
        <a href="#book" class="btn btn-primary btn-wide">Book Your Appointment</a>
      </div>
    </section>

    <!-- FAQ -->
    <section class="section white faq-section">
      <div class="container faq-grid">
        <div>
          <p class="eyebrow">Vivistim rehabilitation in NYC</p>
          <h2 class="section-title">Frequently Asked Questions</h2>
        </div>
        <div class="faq-list">
          <div v-for="(item, i) in faqs" :key="item.q" class="faq-item">
            <h3>
              <button type="button" class="faq-q" :aria-expanded="openFaqs.has(i)" :aria-controls="`faq-a-${i}`"
                @click="toggleFaq(i)">
                <span>{{ item.q }}</span>
                <span class="faq-icon" aria-hidden="true">{{ openFaqs.has(i) ? '–' : '+' }}</span>
              </button>
            </h3>
            <p v-show="openFaqs.has(i)" :id="`faq-a-${i}`" class="faq-a">{{ item.a }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Booking -->
    <section id="book" class="section navy">
      <div class="container booking-grid">
        <div class="booking-intro">
          <p class="eyebrow eyebrow-light">Specialized Vivistim therapy in NYC</p>
          <h2 class="section-title">Continue Your Stroke Rehabilitation with PT of The City</h2>
          <p class="body-lg">
            Whether you already have a Vivistim device or don’t have one yet, contact PT of The City to discuss your
            rehabilitation needs and ask about next steps.
          </p>
          <p class="speak-label">Prefer to speak with us?</p>
          <a :href="PHONE_HREF" class="speak-phone">{{ PHONE_DISPLAY }}</a>
          <NuxtLink to="/" class="speak-site">www.ptofthecity.com</NuxtLink>
        </div>

        <div class="form-card">
          <div v-if="submitted" class="form-success" role="status">
            <h3 class="form-title">Thank you.</h3>
            <p class="form-intro">Your request has been received. Our team will contact you about next steps.</p>
            <p class="form-hint">Submitting a request does not confirm an appointment.</p>
          </div>

          <form v-else novalidate @submit.prevent="onSubmit">
            <h3 class="form-title">Book Your Appointment</h3>
            <p class="form-intro">Share your contact details and preferred location.</p>
            <p class="form-hint">* Required fields</p>

            <fieldset class="field">
              <legend class="label">Do you already have a Vivistim device? *</legend>
              <p class="form-hint">Choose one option.</p>
              <label v-for="opt in deviceOptions" :key="String(opt.value)" class="radio-card"
                :class="{ checked: form.hasDevice === opt.value }">
                <input v-model="form.hasDevice" type="radio" name="has-device" :value="opt.value"
                  :aria-invalid="!!errors.hasDevice" />
                <span>{{ opt.label }}</span>
              </label>
              <span v-if="errors.hasDevice" class="error">{{ errors.hasDevice }}</span>
            </fieldset>

            <div class="field">
              <label for="v-name" class="label">Full name *</label>
              <input id="v-name" v-model="form.fullName" type="text" placeholder="Enter your full name"
                autocomplete="name" :aria-invalid="!!errors.fullName" />
              <span v-if="errors.fullName" class="error">{{ errors.fullName }}</span>
            </div>

            <div class="row">
              <div class="field">
                <label for="v-phone" class="label">Phone number *</label>
                <input id="v-phone" :value="form.phone" type="tel" inputmode="tel" placeholder="(000) 000-0000"
                  autocomplete="tel-national" :aria-invalid="!!errors.phone" @input="onPhoneInput" />
                <span v-if="errors.phone" class="error">{{ errors.phone }}</span>
              </div>
              <div class="field">
                <label for="v-email" class="label">Email address *</label>
                <input id="v-email" v-model="form.email" type="email" placeholder="you@example.com"
                  autocomplete="email" :aria-invalid="!!errors.email" />
                <span v-if="errors.email" class="error">{{ errors.email }}</span>
              </div>
            </div>

            <div class="field">
              <label for="v-borough" class="label">Preferred borough (optional)</label>
              <div class="select-wrap">
                <select id="v-borough" v-model="form.borough" :class="{ empty: !form.borough }">
                  <option value="" disabled>Select a borough</option>
                  <option v-for="b in boroughs" :key="b" :value="b">{{ b }}</option>
                </select>
              </div>
              <span v-if="errors.borough" class="error">{{ errors.borough }}</span>
            </div>

            <div class="field">
              <label for="v-message" class="label">Message (optional)</label>
              <textarea id="v-message" v-model="form.message" rows="4" :maxlength="MESSAGE_MAX"
                placeholder="How can we help with your appointment?" :aria-invalid="!!errors.message" />
              <p class="form-hint">Please do not include medical details.</p>
              <span v-if="errors.message" class="error">{{ errors.message }}</span>
            </div>

            <div class="field">
              <label class="consent">
                <input v-model="form.consent" type="checkbox" :aria-invalid="!!errors.consent" />
                <span>I agree to be contacted by PT of The City about my appointment request. *</span>
              </label>
              <span v-if="errors.consent" class="error">{{ errors.consent }}</span>
            </div>

            <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>

            <button type="submit" class="btn btn-primary btn-block" :disabled="submitting">
              {{ submitting ? 'Sending…' : 'Submit Request' }}
            </button>
            <p class="form-hint">Submitting a request does not confirm an appointment.</p>
            <NuxtLink to="/privacy-policy" class="privacy-link">Privacy Policy</NuxtLink>
          </form>
        </div>
      </div>
    </section>

    <!-- Safety + footer -->
    <section class="section light safety">
      <div class="container">
        <h2 class="safety-title">Important Safety Information</h2>
        <div class="safety-copy">
          <p>
            The Vivistim® Paired VNS™ System is intended to be used to stimulate the vagus nerve during rehabilitation
            therapy in order to reduce upper extremity motor deficits and improve motor function in chronic ischemic
            stroke patients with moderate to severe arm impairment.
          </p>
          <p>Do not use if you have had a bilateral or left cervical vagotomy.</p>
          <p>
            Risks may include, but are not limited to, pain after surgery, hoarseness, bruising, swelling, coughing and
            throat irritation. While not observed with Vivistim, infection is a risk associated with surgery.
          </p>
          <p>Rx only. For full safety information, please see vivistim.com/safety.</p>
        </div>

        <footer class="page-footer">
          <div class="footer-brand">
            <div class="footer-logos">
              <img :src="ptLogoUrl" alt="PT of The City Physical Therapy" class="logo-pt" />
              <img v-if="vivistimLogoUrl" :src="vivistimLogoUrl" alt="Vivistim by MicroTransponder Inc." class="logo-viv" />
              <span v-else class="logo-viv placeholder">Vivistim logo</span>
            </div>
            <p>Specialized Stroke Rehabilitation at PT of The City</p>
          </div>
          <div class="footer-contact">
            <h3>Contact PT of The City</h3>
            <p>Phone: <a :href="PHONE_HREF">{{ PHONE_DISPLAY }}</a></p>
            <p>Website: <NuxtLink to="/">www.ptofthecity.com</NuxtLink></p>
          </div>
          <div class="footer-links">
            <NuxtLink to="/privacy-policy">Privacy Policy</NuxtLink>
            <NuxtLink to="/privacy-policy#terms">Terms &amp; Conditions</NuxtLink>
            <a :href="SAFETY_URL" target="_blank" rel="noopener noreferrer">
              Full safety information
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="7 7 17 7 17 17" />
              </svg>
            </a>
            <span class="footer-small">vivistim.com/safety</span>
          </div>
        </footer>
        <p class="copyright">© 2026 PT of the City. Vivistim® and Paired VNS™ are trademarks of their respective owners.</p>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
// Sizes are in px on purpose: the site's root font-size is clamped very small
// (see the note in assets/css/_typography.scss), which would shrink rem values.

$navy: #0b2a66;
$blue: #0a7bc1;
$text: #5b6573;
$text-dark: #2c3440;
$line: #dfe4ea;
$bg-light: #f2f6f9;
$bg-mint: #eef6f3;
$bg-blue: #e9f1fa;
$radius: 12px;

.vivistim {
  font-family: $font-poppins;
  color: $text;
  background: #fff;
}

// Global styles (assets/css/_classes.scss) hard-code colors, weights and sizes
// on these elements; reset so the page controls its own type.
h1,
h2,
h3,
p,
span,
li,
ol,
ul,
figure,
fieldset,
legend {
  margin: 0;
  padding: 0;
  color: inherit;
  font-size: inherit;
  font-weight: inherit;
  line-height: inherit;
  letter-spacing: normal;
}

ol,
ul {
  list-style: none;
}

a {
  color: inherit;
}

// ---------- Layout ----------
.section {
  padding: 96px 0;

  @media (max-width: 800px) {
    padding: 64px 0;
  }

  &.white {
    background: #fff;
  }

  &.light {
    background: $bg-light;
  }

  &.mint {
    background: $bg-mint;
  }

  &.navy {
    background: $navy;
    color: #fff;
  }
}

.container {
  max-width: 1296px;
  margin: 0 auto;
  padding: 0 24px;
}

.split {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  gap: 72px;
  align-items: center;

  &.split-even {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
    align-items: start;
  }

  // Must also cover .split-even: its two-column rule is more specific than
  // a plain .split rule, so it would otherwise stay two columns on phones.
  @media (max-width: 900px) {
    &,
    &.split-even {
      grid-template-columns: 1fr;
      gap: 32px;
    }
  }
}

// ---------- Type ----------
.eyebrow {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: $blue;
  margin-bottom: 20px;
}

.eyebrow-light {
  color: #7fd3f7;
}

.section-title {
  overflow-wrap: break-word; // long words never spill out of a narrow column
  font-weight: 600;
  font-size: fluid(28, 42);
  line-height: 1.2;
  color: $navy;
  margin-bottom: 32px;
}

.navy .section-title {
  color: #fff;
}

.body,
.body-lg {
  font-size: 16px;
  line-height: 1.75;

  & + & {
    margin-top: 20px;
  }
}

.body-lg {
  font-size: 17px;
  color: $text-dark;
}

.list-title {
  font-weight: 600;
  font-size: 19px;
  color: $navy;
  margin: 40px 0 32px;
}

// ---------- Buttons ----------
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 58px;
  padding: 0 40px;
  border-radius: 6px;
  font-family: inherit;
  font-weight: 600;
  font-size: 16px;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}

.btn-primary {
  background: $blue;
  color: #fff;
  border: none;

  &:hover:not(:disabled) {
    background: darken(#0a7bc1, 6%);
  }

  &:disabled {
    opacity: 0.7;
    cursor: wait;
  }
}

.btn-outline {
  background: #fff;
  color: $navy;
  border: 1px solid #c9d2dc;

  &:hover {
    border-color: $navy;
  }
}

.btn-wide {
  margin-top: 36px;
  padding: 0 56px;
}

.btn-block {
  width: 100%;
}

// ---------- Placeholders ----------
.placeholder,
.img-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: repeating-linear-gradient(45deg, #e3e9ef, #e3e9ef 10px, #edf1f5 10px, #edf1f5 20px);
  color: #8a96a3;
  font-size: 13px;
  font-weight: 500;
  border-radius: 6px;
}

// ---------- Hero ----------
.hero {
  background: $bg-light;
  padding-top: 64px;
  padding-bottom: 56px;
}

.brand-row {
  display: flex;
  align-items: center;
  gap: 32px;
  margin-bottom: 40px;
}

.logo-pt {
  display: block;
  height: 56px;
  width: auto;
}

.logo-viv {
  display: block;
  height: 48px;
  width: auto;

  &.placeholder {
    width: 170px;
  }
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  gap: 72px;
  align-items: start;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    gap: 40px;
  }
}

.hero-title {
  font-weight: 600;
  font-size: fluid(40, 58);
  line-height: 1.15;
  color: $navy;
  margin-bottom: 36px;
}

.hero-sub {
  font-weight: 600;
  font-size: fluid(20, 24);
  line-height: 1.3;
  color: $navy;
  margin-bottom: 28px;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;

  .btn {
    flex: 1 1 240px;
    padding: 0 24px;
  }
}

.hero-card {
  background: #fff;
  border-radius: 16px;
  overflow: hidden;

  img,
  .hero-ph {
    display: block;
    width: 100%;
    aspect-ratio: 624 / 530;
    object-fit: cover;
    border-radius: 0;
  }

  figcaption {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 16px 20px 18px;

    strong {
      font-weight: 600;
      font-size: 17px;
      color: $navy;
    }

    span {
      font-size: 14px;
    }
  }
}

.hero-tags {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-top: 52px;
  font-size: 15px;
  color: $text-dark;

  @media (max-width: 700px) {
    grid-template-columns: 1fr;
    gap: 8px;
    margin-top: 36px;
  }
}

// ---------- What is ----------
.illustration-card {
  background: $bg-light;
  border-radius: 16px;
  padding: 24px 24px 22px;

  img,
  .illus-ph {
    display: block;
    width: 100%;
    aspect-ratio: 428 / 260;
    object-fit: cover;
  }

  figcaption {
    margin-top: 20px;
    font-weight: 600;
    font-size: 15px;
    color: $navy;
  }
}

// ---------- How it works ----------
.activity-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 36px 24px;

  @media (max-width: 700px) {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}

.activity-card {
  display: flex;
  align-items: baseline;
  gap: 16px;
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  font-size: 17px;
  color: $navy;
}

.num {
  font-weight: 600;
  font-size: 15px;
  color: $blue;
}

// ---------- Approach ----------
.approach-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 24px;
  margin-bottom: 32px;

  @media (max-width: 700px) {
    grid-template-columns: 1fr;
  }
}

.approach-item {
  border-top: 1px solid $line;
  padding: 32px 0 36px;

  .num-sm {
    display: block;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: $blue;
    margin-bottom: 24px;
  }

  p {
    font-weight: 600;
    font-size: 19px;
    line-height: 1.35;
    color: $navy;
  }
}

// ---------- Who can benefit ----------
.benefit-copy {
  padding-top: 4px;
}

// ---------- Results ----------
.results-grid {
  display: grid;
  grid-template-columns: minmax(0, 420px) minmax(0, 1fr);
  gap: 56px;
  align-items: start;
  margin-top: 8px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    gap: 32px;
  }

  .body {
    font-size: 17px;
  }
}

.stat-card {
  background: $navy;
  color: #fff;
  border-radius: 12px;
  padding: 36px 32px;
}

.stat-eyebrow {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #7fd3f7;
  margin-bottom: 20px;
}

.stat-value {
  font-weight: 700;
  font-size: 80px;
  line-height: 1;
  margin-bottom: 36px;
}

.stat-title {
  font-weight: 600;
  font-size: 20px;
  line-height: 1.3;
  margin-bottom: 20px;
}

.stat-note {
  font-size: 15px;
  line-height: 1.65;
  opacity: 0.9;
}

.citation {
  margin-top: 28px;
  font-size: 13px;
  line-height: 1.7;
}

// ---------- Comparison ----------
.compare-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  align-items: start;
  margin: 8px 0 48px;

  @media (max-width: 700px) {
    grid-template-columns: 1fr;
  }
}

.compare-card {
  background: #fff;
  border-radius: 12px;
  padding: 36px 32px;

  &.highlight {
    background: $bg-blue;
  }

  h3 {
    font-weight: 600;
    font-size: 21px;
    color: $navy;
    margin-bottom: 20px;
  }

  p {
    font-size: 16px;
    line-height: 1.75;
  }
}

// ---------- Find in NYC ----------
.borough-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
  margin: 36px 0;

  @media (max-width: 800px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  li {
    background: $bg-light;
    border-radius: 8px;
    padding: 24px;
    font-weight: 600;
    font-size: 19px;
    color: $navy;
  }
}

// ---------- FAQ ----------
.faq-section {
  padding-top: 40px;
}

.faq-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2.5fr);
  gap: 80px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    gap: 16px;
  }
}

.faq-item {
  border-top: 1px solid $line;
  padding: 24px 0;
}

.faq-q {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  width: 100%;
  padding: 0;
  background: none;
  border: none;
  text-align: left;
  font-family: inherit;
  font-weight: 600;
  font-size: 19px;
  line-height: 1.4;
  color: $navy;
  cursor: pointer;
}

.faq-icon {
  flex-shrink: 0;
  color: $blue;
  font-size: 20px;
  font-weight: 400;
}

.faq-a {
  margin-top: 24px;
  font-size: 16px;
  line-height: 1.65;
  padding-right: 40px;
}

// ---------- Booking ----------
.booking-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
  gap: 64px;
  align-items: start;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    gap: 40px;
  }
}

.booking-intro {
  padding-top: 12px;

  .section-title {
    font-size: fluid(30, 44);
  }

  .body-lg {
    color: #fff;
    opacity: 0.92;
  }
}

.speak-label {
  margin-top: 52px;
  font-weight: 600;
  font-size: 17px;
}

.speak-phone {
  display: inline-block;
  margin-top: 12px;
  font-weight: 600;
  font-size: 26px;
  color: #fff;
  text-decoration: none;
}

.speak-site {
  display: block;
  margin-top: 12px;
  font-size: 15px;
  color: #fff;
  opacity: 0.9;
  text-decoration: none;
}

.form-card {
  background: #fff;
  color: $text;
  border-radius: 16px;
  padding: 40px 36px 36px;

  @media (max-width: 600px) {
    padding: 28px 20px;
  }

  form {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
}

.form-title {
  font-weight: 600;
  font-size: 28px;
  color: $navy;
}

.form-intro {
  font-size: 16px;
  margin-top: -8px;
}

.form-hint {
  font-size: 13px;
  margin-top: -16px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  border: none;

  .form-hint {
    margin-top: -4px;
  }
}

.label {
  font-weight: 600;
  font-size: 16px;
  color: $navy;
}

.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
}

input[type='text'],
input[type='tel'],
input[type='email'],
select,
textarea {
  width: 100%;
  padding: 0 16px;
  height: 56px;
  border: 1px solid #c9d2dc;
  border-radius: 4px;
  background: #fff;
  font-family: inherit;
  font-size: 16px;
  color: $text-dark;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;

  &::placeholder {
    color: #6b7583;
  }

  &:focus {
    border-color: $blue;
    box-shadow: 0 0 0 3px rgba(10, 123, 193, 0.15);
  }

  &[aria-invalid='true'] {
    border-color: #dc2626;
  }
}

textarea {
  height: auto;
  min-height: 112px;
  padding: 14px 16px;
  resize: vertical;
}

.select-wrap {
  position: relative;

  &::after {
    content: '';
    position: absolute;
    right: 20px;
    top: 50%;
    width: 6px;
    height: 6px;
    border-right: 1.5px solid $navy;
    border-bottom: 1.5px solid $navy;
    transform: translateY(-70%) rotate(45deg);
    pointer-events: none;
  }

  select {
    appearance: none;
    padding-right: 44px;
    cursor: pointer;

    &.empty {
      color: #6b7583;
    }
  }
}

.radio-card {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 58px;
  padding: 0 16px;
  border: 1px solid #c9d2dc;
  border-radius: 4px;
  font-size: 16px;
  color: $navy;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;

  &.checked {
    border-color: $blue;
    background: #f4f9fd;
  }

  input {
    appearance: none;
    flex-shrink: 0;
    width: 22px;
    height: 22px;
    margin: 0;
    border: 1.5px solid #5b6573;
    border-radius: 50%;
    cursor: pointer;
    display: grid;
    place-content: center;

    &::before {
      content: '';
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: $blue;
      transform: scale(0);
      transition: transform 0.15s;
    }

    &:checked {
      border-color: $blue;

      &::before {
        transform: scale(1);
      }
    }

    &:focus-visible {
      box-shadow: 0 0 0 3px rgba(10, 123, 193, 0.25);
    }
  }
}

.consent {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: $text-dark;
  cursor: pointer;

  input {
    appearance: none;
    flex-shrink: 0;
    width: 22px;
    height: 22px;
    margin: 0;
    border: 1.5px solid #5b6573;
    border-radius: 4px;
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
      background: $blue;
      border-color: $blue;

      &::before {
        opacity: 1;
      }
    }

    &:focus-visible {
      box-shadow: 0 0 0 3px rgba(10, 123, 193, 0.25);
    }

    &[aria-invalid='true'] {
      border-color: #dc2626;
    }
  }
}

.error {
  font-size: 13px;
  color: #dc2626;
}

.form-error {
  padding: 12px 16px;
  border-radius: 6px;
  background: #fef2f2;
  color: #b91c1c;
  font-size: 14px;
  line-height: 1.5;
}

.privacy-link {
  font-size: 13px;
  color: $navy;
  text-decoration: none;
  margin-top: -16px;

  &:hover {
    text-decoration: underline;
  }
}

.form-success {
  display: flex;
  flex-direction: column;
  gap: 16px;

  .form-intro {
    margin-top: 0;
  }
}

// ---------- Safety + footer ----------
.safety {
  padding-bottom: 56px;
}

.safety-title {
  font-weight: 600;
  font-size: 24px;
  color: $navy;
  margin-bottom: 36px;
}

.safety-copy {
  display: flex;
  flex-direction: column;
  gap: 22px;
  font-size: 16px;
  line-height: 1.65;
  color: $text-dark;
  padding-bottom: 40px;
  border-bottom: 1px solid $line;
}

.page-footer {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr) minmax(0, 1fr);
  gap: 40px;
  padding-top: 32px;

  @media (max-width: 800px) {
    grid-template-columns: 1fr;
    gap: 28px;
  }
}

.footer-logos {
  display: flex;
  align-items: center;
  gap: 28px;
  margin-bottom: 20px;
}

.footer-brand p {
  font-size: 15px;
}

.footer-contact {
  h3 {
    font-weight: 600;
    font-size: 17px;
    color: $navy;
    margin-bottom: 10px;
  }

  p {
    font-size: 15px;
    line-height: 1.7;
  }

  a {
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
}

.footer-links {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;

  a {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 16px;
    color: $navy;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
}

.footer-small {
  font-size: 13px;
}

.copyright {
  margin-top: 48px;
  font-size: 13px;
}
</style>
