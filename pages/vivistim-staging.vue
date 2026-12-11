<script setup lang="ts">
// Standalone Vivistim therapy landing page (no site navbar/footer; see
// hideNavbarRoutes in layouts/default.vue). The booking form
// POSTs to /web/vivistim-booking (public, no auth).
//
// Page copy and images are editable through the CMS editor under the
// "vivistim" page key (not "vivistim-staging"), so edits made while this
// page is served at /vivistim-staging carry over when it moves. The
// strings and image URLs below are the defaults shown until something is
// edited. List items are keyed by position (e.g. vivistim.how.item_3).
// Form labels and messages stay in code: they're tied to the API.
import EditableText from '~/components/Admin/EditableText.vue';
import EditableImage from '~/components/Admin/EditableImage.vue';
import vivistimSeo from '~/assets/seoMetaTags/vivistim';

const PAGE_KEY = 'vivistim';
const k = (key: string) => `${PAGE_KEY}.${key}`;

const {
  contentMap: pageContentMap,
  isContentEditor: pageIsContentEditor,
  textStyles: pageTextStyles,
  pageMeta: pageMetaData,
} = await usePageContent(PAGE_KEY);
providePageContent(PAGE_KEY, pageContentMap, pageIsContentEditor, pageTextStyles, pageMetaData);

usePageSeo(vivistimSeo, pageMetaData);

const PHONE_DISPLAY = '(718) 648-0888';
const PHONE_HREF = 'tel:+17186480888';
const SAFETY_URL = 'https://vivistim.com/safety';

const ptLogoUrl = 'https://res.cloudinary.com/dzilc11zf/image/upload/v1778861676/LogoPt_ildwod.webp';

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

// Coverage works the same way as the main /booking form: Insurance (default)
// asks for provider + member ID, Self Pay keeps those visible but disabled,
// Workers Compensation swaps them for the accident/case/lawyer fields.
const coverageOptions = [
  { value: 'insurance', label: 'Insurance' },
  { value: 'self_pay', label: 'Self Pay' },
  { value: 'workers_compensation', label: 'Workers Compensation' },
] as const;
type Coverage = (typeof coverageOptions)[number]['value'];

// Same data as /booking: its insurance providers, and its clinics.
type BookingClinic = { id: number; name: string; city?: string | null };
const { data: bookingData, status: bookingDataStatus } = useFetch<{
  insurances: { id: number; title: string }[];
  services: { clinics?: BookingClinic[] }[];
}>(`${useUrl()}/web/booking`, { key: 'vivistim-booking-data', lazy: true, pick: ['insurances', 'services'] });
const insuranceStatus = bookingDataStatus;
const insuranceProviders = computed(() => (bookingData.value?.insurances || []).map((i) => i.title.trim()));

// Every clinic offered by any service, grouped by borough (the /booking
// clinic dropdown groups the same way), boroughs and clinics A-Z.
const allClinics = computed(() => {
  const byId = new Map<number, BookingClinic>();
  for (const service of bookingData.value?.services || []) {
    for (const clinic of service.clinics || []) byId.set(clinic.id, clinic);
  }
  return [...byId.values()];
});
const clinicGroups = computed(() => {
  const groups = new Map<string, BookingClinic[]>();
  for (const clinic of allClinics.value) {
    const city = clinic.city || 'Other';
    if (!groups.has(city)) groups.set(city, []);
    groups.get(city)!.push(clinic);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([city, clinics]) => ({ city, clinics: clinics.sort((a, b) => a.name.localeCompare(b.name)) }));
});
const selectedClinic = computed(() => allClinics.value.find((c) => c.id === form.clinicId) || null);

// Same appointment time options and API values as /booking.
const appointmentTimes = [
  { value: 'anytime', label: 'Anytime' },
  { value: 'morning', label: 'Morning (7:00 AM – 12:00 PM)' },
  { value: 'afternoon', label: 'Afternoon (12:00 PM – 4:00 PM)' },
  { value: 'evening', label: 'Evening (4:00 PM – 7:00 PM)' },
];

const genders = ['Male', 'Female', 'Other', 'Prefer not to say'];

const heardAboutUsOptions = ['Social media', 'Vivistim user', 'PT of The City patient', 'Doctor referral'];

// YYYY-MM-DD in New York time, for the date inputs' min/max.
const todayNY = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
const today = ref(todayNY());
onMounted(() => (today.value = todayNY()));

const form = reactive({
  hasDevice: null as boolean | null,
  fullName: '',
  phone: '',
  email: '',
  clinicId: null as number | null, // nearest clinic (optional)
  message: '',
  consent: false,
  gender: '',
  age: '',
  appointmentDate: '', // YYYY-MM-DD
  appointmentTime: '',
  coverage: 'insurance' as Coverage,
  insurance: '',
  memberId: '',
  accidentDate: '', // YYYY-MM-DD
  caseNumber: '',
  lawyerName: '',
  lawyerPhone: '',
  heardAboutUs: '',
});

type FieldKey =
  | 'hasDevice'
  | 'fullName'
  | 'phone'
  | 'email'
  | 'clinic'
  | 'message'
  | 'consent'
  | 'gender'
  | 'age'
  | 'appointmentDate'
  | 'appointmentTime'
  | 'coverage'
  | 'insurance'
  | 'memberId'
  | 'accidentDate'
  | 'caseNumber'
  | 'lawyerName'
  | 'lawyerPhone'
  | 'heardAboutUs';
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
  preferred_borough: 'clinic',
  clinic_id: 'clinic',
  clinic_location: 'clinic',
  message: 'message',
  gender: 'gender',
  age: 'age',
  appointment_date: 'appointmentDate',
  preferred_time: 'appointmentTime',
  payment: 'coverage',
  insurance_company: 'insurance',
  member_id: 'memberId',
  date_of_accident: 'accidentDate',
  case_number: 'caseNumber',
  lawyer_name: 'lawyerName',
  lawyer_phone_number: 'lawyerPhone',
  heard_about_us: 'heardAboutUs',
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

// Formats a phone number as (000) 000-0000 while typing.
function formatPhone(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 10);
  if (digits.length > 6) return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  if (digits.length > 3) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  if (digits.length > 0) return `(${digits}`;
  return '';
}

function onPhoneInput(e: Event) {
  form.phone = formatPhone((e.target as HTMLInputElement).value);
}

function onLawyerPhoneInput(e: Event) {
  form.lawyerPhone = formatPhone((e.target as HTMLInputElement).value);
}

const isWorkersComp = computed(() => form.coverage === 'workers_compensation');
const isSelfPay = computed(() => form.coverage === 'self_pay');

// ---------- Two-step flow ----------
// Step 1 collects who the patient is, step 2 the appointment and coverage.
const STEPS = [{ title: 'About you' }, { title: 'Your appointment' }];
const step = ref(1);
const STEP_ONE_FIELDS: FieldKey[] = ['hasDevice', 'fullName', 'phone', 'email', 'gender', 'age'];

const formCard = ref<HTMLElement | null>(null);
const stepHeading = ref<HTMLElement | null>(null);

// Bring the form back into view and move focus to the step heading, so
// keyboard and screen-reader users land at the start of the new step.
async function showStep(n: number) {
  step.value = n;
  await nextTick();
  formCard.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  stepHeading.value?.focus({ preventScroll: true });
}

function clearErrors() {
  (Object.keys(errors) as FieldKey[]).forEach((k) => delete errors[k]);
  formError.value = '';
}

function validateStepOne() {
  if (form.hasDevice === null) errors.hasDevice = 'Please choose one option.';
  if (!form.fullName.trim()) errors.fullName = 'Please enter your full name.';
  if (form.phone.replace(/\D/g, '').length !== 10) errors.phone = 'Please enter a valid 10-digit phone number.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = 'Please enter a valid email address.';
  if (!form.gender) errors.gender = 'Please select a gender.';
  const age = Number(form.age);
  if (!form.age || !Number.isInteger(age) || age < 1 || age > 120) errors.age = 'Please enter a valid age.';
}

function validateStepTwo() {
  if (!form.appointmentDate) errors.appointmentDate = 'Appointment date is required.';
  else if (form.appointmentDate < todayNY()) errors.appointmentDate = 'Appointment date must be a valid, upcoming date.';
  if (!form.appointmentTime) errors.appointmentTime = 'Appointment time is required.';
  if (form.coverage === 'insurance') {
    if (!form.insurance) errors.insurance = 'Please select your insurance provider.';
    if (!form.memberId.trim()) errors.memberId = 'Member ID is required.';
  }
  if (isWorkersComp.value) {
    if (!form.accidentDate) errors.accidentDate = 'Date of accident is required.';
    else if (form.accidentDate > todayNY()) errors.accidentDate = 'Date of accident cannot be in the future.';
    if (!form.caseNumber.trim()) errors.caseNumber = 'Case number is required.';
    if (!form.lawyerName.trim()) errors.lawyerName = 'Lawyer name is required.';
    if (form.lawyerPhone.replace(/\D/g, '').length !== 10) errors.lawyerPhone = 'Please enter a valid 10-digit phone number.';
  }
  if (!form.consent) errors.consent = 'Please agree to be contacted so we can follow up.';
}

function onContinue() {
  clearErrors();
  validateStepOne();
  if (Object.keys(errors).length === 0) showStep(2);
}

function onBack() {
  clearErrors();
  showStep(1);
}

async function onSubmit() {
  if (step.value === 1) return onContinue(); // Enter pressed on step 1
  if (submitting.value) return;
  clearErrors();
  validateStepOne();
  validateStepTwo();
  if (Object.keys(errors).length) {
    // Step 1 was already checked, but guard anyway: show whichever step has the problem.
    if (STEP_ONE_FIELDS.some((f) => errors[f])) showStep(1);
    return;
  }

  const message = form.message.trim();
  const payload = {
    has_device: form.hasDevice,
    full_name: form.fullName.trim(),
    phone: form.phone,
    email: form.email.trim(),
    // The backend's existing field gets the clinic's borough; clinic_id and
    // clinic_location are new and need adding on the backend.
    preferred_borough: selectedClinic.value?.city || null,
    clinic_id: selectedClinic.value?.id ?? null,
    clinic_location: selectedClinic.value?.name ?? null,
    message: message ? message.slice(0, MESSAGE_MAX) : null,
    consent: form.consent,
    // New fields: the backend has to accept these (it ignores unknown fields).
    gender: form.gender,
    age: Number(form.age),
    appointment_date: form.appointmentDate,
    preferred_time: form.appointmentTime,
    payment: form.coverage,
    ...(form.coverage === 'insurance' && {
      insurance_company: form.insurance,
      member_id: form.memberId.trim(),
    }),
    ...(isWorkersComp.value && {
      date_of_accident: form.accidentDate,
      case_number: form.caseNumber.trim(),
      lawyer_name: form.lawyerName.trim(),
      lawyer_phone_number: form.lawyerPhone,
    }),
    heard_about_us: form.heardAboutUs || null,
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
      // The server can reject a step 1 field too: go back so its message is visible.
      else if (STEP_ONE_FIELDS.some((f) => errors[f])) showStep(1);
    } else if (status === 429) {
      formError.value = 'Too many attempts, please try again in a minute.';
    } else {
      formError.value = `Something went wrong. Please try again, or call us at ${PHONE_DISPLAY}.`;
    }
  } finally {
    submitting.value = false;
  }
}

</script>

<template>
  <div class="vivistim">
    <!-- Hero -->
    <section class="section hero">
      <div class="container">
        <header class="brand-row">
          <NuxtLink to="/" aria-label="PT of The City home" class="logo-link">
            <EditableImage class="logo-pt" :content-key="k('logo.pt')" :default-src="ptLogoUrl"
              default-alt="PT of The City Physical Therapy" default-object-fit="contain" :width="226" :height="113"
              loading="eager" />
          </NuxtLink>
          <EditableImage class="logo-viv" :content-key="k('logo.vivistim')" :default-src="vivistimLogoUrl"
            default-alt="Vivistim by MicroTransponder Inc." default-object-fit="contain" :width="212" :height="60"
            loading="eager" />
        </header>

        <div class="hero-grid">
          <div class="hero-copy">
            <EditableText tag="p" class="eyebrow" :content-key="k('hero.eyebrow')"
              default="Physical &amp; Occupational Therapy" />
            <EditableText tag="h1" class="hero-title" :content-key="k('hero.title')" default="Vivistim® Therapy in NYC" />
            <EditableText tag="h2" class="hero-sub" :content-key="k('hero.subtitle')"
              default="Specialized Stroke Rehabilitation at PT of The City" />
            <EditableText tag="p" class="body-lg" :content-key="k('hero.body_1')"
              default="PT of The City offers specialized Vivistim therapy in NYC, providing physical and occupational therapy for people who already have a Vivistim® system." />
            <EditableText tag="p" class="body-lg" :content-key="k('hero.body_2')"
              default="Our therapists work with Vivistim users through targeted rehabilitation exercises and functional activities designed to improve arm and hand movement after a stroke." />
            <div class="hero-actions">
              <a href="#book" class="btn btn-primary">
                <EditableText tag="span" :content-key="k('hero.cta_book')" default="Book Your Appointment" />
              </a>
              <a href="#about" class="btn btn-outline">
                <EditableText tag="span" :content-key="k('hero.cta_about')" default="About Vivistim Therapy" />
              </a>
            </div>
          </div>

          <figure class="hero-card">
            <EditableImage class="hero-img" :content-key="k('hero.image')" :default-src="heroImage"
              default-alt="A therapist guiding a patient through an arm exercise" :width="1248" :height="1060"
              loading="eager" fetchpriority="high" />
            <figcaption>
              <EditableText tag="span" class="cap-title" :content-key="k('hero.caption_title')"
                default="Arm and hand rehabilitation" />
              <EditableText tag="span" class="cap-sub" :content-key="k('hero.caption_body')"
                default="Physical and occupational therapy in NYC." />
            </figcaption>
          </figure>
        </div>

        <ul class="hero-tags">
          <li v-for="(tag, i) in heroTags" :key="tag">
            <EditableText tag="span" :content-key="k(`hero.tag_${i + 1}`)" :default="tag" />
          </li>
        </ul>
      </div>
    </section>

    <!-- What is Vivistim -->
    <section id="about" class="section white">
      <div class="container split">
        <div>
          <EditableText tag="p" class="eyebrow" :content-key="k('about.eyebrow')" default="Understanding Vivistim" />
          <EditableText tag="h2" class="section-title" :content-key="k('about.title')"
            default="What Is Vivistim® Paired VNS™ Therapy?" />
          <EditableText tag="p" class="body" :content-key="k('about.body_1')"
            default="Vivistim paired vagus nerve stimulation (VNS) is a treatment that combines vagus nerve stimulation with physical or occupational therapy. During rehabilitation, stimulation is paired with specific movements and exercises to support the brain's ability to relearn motor skills after a stroke." />
          <EditableText tag="p" class="body" :content-key="k('about.body_2')"
            default="The Vivistim device is designed to support upper-extremity motor rehabilitation in adults with chronic ischemic stroke and moderate-to-severe arm impairment." />
        </div>
        <figure class="illustration-card">
          <EditableImage class="illus-img" :content-key="k('about.image')" :default-src="illustrationImage"
            default-alt="A therapist working with a patient using the Vivistim system" :width="856" :height="520" />
          <EditableText tag="p" class="illus-caption" :content-key="k('about.caption')"
            default="Stimulation paired with purposeful movement." />
        </figure>
      </div>
    </section>

    <!-- How it works -->
    <section class="section light">
      <div class="container">
        <EditableText tag="p" class="eyebrow" :content-key="k('how.eyebrow')"
          default="Guided movement. Purposeful practice." />
        <EditableText tag="h2" class="section-title" :content-key="k('how.title')"
          default="How Does Vivistim Work During Rehabilitation?" />
        <EditableText tag="p" class="body" :content-key="k('how.body')"
          default="Vivistim therapy pairs stimulation with therapist-guided movements. As the patient performs specific exercises, stimulation is delivered to support the brain's response to rehabilitation." />
        <EditableText tag="h3" class="list-title" :content-key="k('how.list_title')"
          default="Therapy activities may focus on:" />
        <ol class="activity-grid">
          <li v-for="(item, i) in activities" :key="item" class="activity-card">
            <span class="num">{{ String(i + 1).padStart(2, '0') }}</span>
            <EditableText tag="span" :content-key="k(`how.item_${i + 1}`)" :default="item" />
          </li>
        </ol>
      </div>
    </section>

    <!-- Rehab at PT of The City -->
    <section class="section white">
      <div class="container">
        <EditableText tag="p" class="eyebrow" :content-key="k('approach.eyebrow')" default="Personalized Rehabilitation" />
        <EditableText tag="h2" class="section-title" :content-key="k('approach.title')"
          default="Vivistim Rehabilitation at PT of The City" />
        <EditableText tag="p" class="body" :content-key="k('approach.body')"
          default="At PT of The City, physical and occupational therapy sessions focus on the movement and functional goals that matter to each patient." />
        <EditableText tag="h3" class="list-title" :content-key="k('approach.list_title')"
          default="Our rehabilitation approach may include:" />
        <ol class="approach-grid">
          <li v-for="(item, i) in approach" :key="item" class="approach-item">
            <span class="num-sm">{{ String(i + 1).padStart(2, '0') }}</span>
            <EditableText tag="p" :content-key="k(`approach.item_${i + 1}`)" :default="item" />
          </li>
        </ol>
        <EditableText tag="p" class="body" :content-key="k('approach.footnote')"
          default="Your therapist will develop a treatment approach based on your movement abilities, needs, and rehabilitation goals." />
      </div>
    </section>

    <!-- Who can benefit -->
    <section class="section mint">
      <div class="container split split-even">
        <div>
          <EditableText tag="p" class="eyebrow" :content-key="k('benefit.eyebrow')"
            default="For people with a Vivistim system" />
          <EditableText tag="h2" class="section-title" :content-key="k('benefit.title')"
            default="Who Can Benefit from Vivistim Rehabilitation?" />
        </div>
        <div class="benefit-copy">
          <EditableText tag="p" class="body-lg" :content-key="k('benefit.body_1')"
            default="Vivistim is FDA-approved for adults with chronic ischemic stroke who have moderate-to-severe arm impairment. People who already have the Vivistim system may continue their rehabilitation with specialized physical and occupational therapy." />
          <EditableText tag="p" class="body-lg" :content-key="k('benefit.body_2')"
            default="At PT of The City, therapy focuses on improving upper-limb movement and practicing functional activities as part of the patient's ongoing stroke rehabilitation." />
        </div>
      </div>
    </section>

    <!-- Results -->
    <section class="section white">
      <div class="container">
        <EditableText tag="p" class="eyebrow" :content-key="k('results.eyebrow')"
          default="Clinical evidence &amp; expectations" />
        <EditableText tag="h2" class="section-title" :content-key="k('results.title')"
          default="What Results Can You Expect from Vivistim Therapy?" />
        <div class="results-grid">
          <div class="stat-card">
            <EditableText tag="p" class="stat-eyebrow" :content-key="k('results.stat_eyebrow')"
              default="VNS-REHAB clinical trial" />
            <EditableText tag="p" class="stat-value" :content-key="k('results.stat_value')" default="2–3×" />
            <EditableText tag="p" class="stat-title" :content-key="k('results.stat_title')"
              default="Approximately two to three times greater improvement in upper-limb motor function" />
            <EditableText tag="p" class="stat-note" :content-key="k('results.stat_note')"
              default="Paired VNS and rehabilitation compared with intensive rehabilitation alone. Individual results may vary." />
          </div>
          <div>
            <EditableText tag="p" class="body" :content-key="k('results.body_1')"
              default="Progress varies from one person to another. In the VNS-REHAB clinical trial, participants who received paired VNS and rehabilitation experienced approximately two to three times greater improvement in upper-limb motor function compared with those who received intensive rehabilitation alone." />
            <EditableText tag="p" class="body" :content-key="k('results.body_2')"
              default="These findings highlight the potential of combining stimulation with structured, repetitive rehabilitation. Individual results may vary." />
            <EditableText tag="p" class="citation" :content-key="k('results.citation')"
              default="Study reference: Dawson J, et al. Vagus nerve stimulation paired with rehabilitation for upper limb motor function after ischaemic stroke (VNS-REHAB): a randomised, blinded, pivotal, device trial. The Lancet. 2021;397(10284):1545–1553." />
          </div>
        </div>
      </div>
    </section>

    <!-- Comparison -->
    <section class="section light">
      <div class="container">
        <EditableText tag="p" class="eyebrow" :content-key="k('compare.eyebrow')"
          default="Understanding your rehabilitation" />
        <EditableText tag="h2" class="section-title" :content-key="k('compare.title')"
          default="Vivistim Therapy vs. Traditional Stroke Rehabilitation" />
        <div class="compare-grid">
          <div class="compare-card">
            <EditableText tag="h3" :content-key="k('compare.traditional_title')"
              default="Traditional stroke rehabilitation" />
            <EditableText tag="p" :content-key="k('compare.traditional_body')"
              default="Traditional stroke rehabilitation uses structured exercises and functional activities to improve movement after a stroke." />
          </div>
          <div class="compare-card highlight">
            <EditableText tag="h3" :content-key="k('compare.vivistim_title')" default="Vivistim paired VNS therapy" />
            <EditableText tag="p" :content-key="k('compare.vivistim_body')"
              default="Vivistim paired VNS therapy adds vagus nerve stimulation during selected rehabilitation activities. The stimulation is paired with specific movements as part of the therapy session." />
          </div>
        </div>
        <EditableText tag="p" class="body" :content-key="k('compare.footnote')"
          default="Both approaches involve guided rehabilitation, with the Vivistim system adding another component to the treatment process." />
      </div>
    </section>

    <!-- Find in NYC -->
    <section class="section white">
      <div class="container">
        <EditableText tag="p" class="eyebrow" :content-key="k('find.eyebrow')"
          default="Specialized care across New York City" />
        <EditableText tag="h2" class="section-title" :content-key="k('find.title')" default="Find Vivistim Therapy in NYC" />
        <EditableText tag="p" class="body" :content-key="k('find.body_1')"
          default="If you already have a Vivistim system and are looking for specialized rehabilitation, PT of The City offers physical and occupational therapy across New York City." />
        <EditableText tag="p" class="body" :content-key="k('find.body_2')"
          default="Our team provides stroke rehabilitation in NYC, with a focus on arm and hand movement, coordination, and everyday functional activities." />
        <ul class="borough-grid">
          <li v-for="(b, i) in boroughs" :key="b">
            <EditableText tag="span" :content-key="k(`find.borough_${i + 1}`)" :default="b" />
          </li>
        </ul>
        <EditableText tag="p" class="body" :content-key="k('find.footnote')"
          default="Contact PT of The City to ask about Vivistim therapy in Brooklyn, Manhattan, the Bronx, and Queens, and confirm service availability." />
        <a href="#book" class="btn btn-primary btn-wide">
          <EditableText tag="span" :content-key="k('find.cta')" default="Book Your Appointment" />
        </a>
      </div>
    </section>

    <!-- FAQ -->
    <section class="section white faq-section">
      <div class="container faq-grid">
        <div>
          <EditableText tag="p" class="eyebrow" :content-key="k('faq.eyebrow')" default="Vivistim rehabilitation in NYC" />
          <EditableText tag="h2" class="section-title" :content-key="k('faq.title')" default="Frequently Asked Questions" />
        </div>
        <div class="faq-list">
          <div v-for="(item, i) in faqs" :key="item.q" class="faq-item">
            <h3>
              <button type="button" class="faq-q" :aria-expanded="openFaqs.has(i)" :aria-controls="`faq-a-${i}`"
                @click="toggleFaq(i)">
                <EditableText tag="span" :content-key="k(`faq.q_${i + 1}`)" :default="item.q" />
                <span class="faq-icon" aria-hidden="true">{{ openFaqs.has(i) ? '–' : '+' }}</span>
              </button>
            </h3>
            <div v-show="openFaqs.has(i)" :id="`faq-a-${i}`" class="faq-a">
              <EditableText tag="p" :content-key="k(`faq.a_${i + 1}`)" :default="item.a" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Booking -->
    <section id="book" class="section navy">
      <div class="container booking-grid">
        <div class="booking-intro">
          <EditableText tag="p" class="eyebrow eyebrow-light" :content-key="k('booking.eyebrow')"
            default="Specialized Vivistim therapy in NYC" />
          <EditableText tag="h2" class="section-title" :content-key="k('booking.title')"
            default="Continue Your Stroke Rehabilitation with PT of The City" />
          <EditableText tag="p" class="body-lg" :content-key="k('booking.body')"
            default="Whether you already have a Vivistim device or don’t have one yet, contact PT of The City to discuss your rehabilitation needs and ask about next steps." />
          <EditableText tag="p" class="speak-label" :content-key="k('booking.speak_label')"
            default="Prefer to speak with us?" />
          <a :href="PHONE_HREF" class="speak-phone">{{ PHONE_DISPLAY }}</a>
          <NuxtLink to="/" class="speak-site">www.ptofthecity.com</NuxtLink>
        </div>

        <div ref="formCard" class="form-card">
          <div v-if="submitted" class="form-success" role="status">
            <h3 class="form-title">Thank you.</h3>
            <p class="form-intro">Your request has been received. Our team will contact you about next steps.</p>
            <p class="form-hint">Submitting a request does not confirm an appointment.</p>
          </div>

          <form v-else novalidate @submit.prevent="onSubmit">
            <!-- Step progress: two segments; a segment fills once its step is reached. -->
            <div class="step-progress" aria-hidden="true">
              <span v-for="n in STEPS.length" :key="n" class="step-seg" :class="{ filled: step >= n }" />
            </div>
            <p ref="stepHeading" class="sr-only" tabindex="-1" aria-live="polite">
              Step {{ step }} of {{ STEPS.length }}: {{ STEPS[step - 1].title }}
            </p>

            <EditableText tag="h3" class="form-title" :content-key="k('booking.form_title')"
              default="Book Your Appointment" />
            <EditableText tag="p" class="form-intro" :content-key="k('booking.form_intro')"
              default="Share your contact details and preferred location." />
            <p class="form-hint">* Required fields</p>

            <!-- Step 1: about you -->
            <div v-show="step === 1" class="step-panel">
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

              <div class="row">
                <div class="field">
                  <label for="v-gender" class="label">Gender *</label>
                  <div class="select-wrap">
                    <select id="v-gender" v-model="form.gender" :class="{ empty: !form.gender }"
                      :aria-invalid="!!errors.gender">
                      <option value="" disabled>Select gender</option>
                      <option v-for="g in genders" :key="g" :value="g">{{ g }}</option>
                    </select>
                  </div>
                  <span v-if="errors.gender" class="error">{{ errors.gender }}</span>
                </div>
                <div class="field">
                  <label for="v-age" class="label">Age *</label>
                  <input id="v-age" v-model="form.age" type="number" inputmode="numeric" min="1" max="120" step="1"
                    placeholder="e.g. 54" :aria-invalid="!!errors.age" />
                  <span v-if="errors.age" class="error">{{ errors.age }}</span>
                </div>
              </div>

              <button type="button" class="btn btn-primary btn-block btn-step" @click="onContinue">
                Continue to step 2
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </button>
            </div>

            <!-- Step 2: appointment and coverage -->
            <div v-show="step === 2" class="step-panel">

              <div class="row">
                <div class="field">
                  <label for="v-date" class="label">Appointment date *</label>
                  <input id="v-date" v-model="form.appointmentDate" type="date" :min="today"
                    :class="{ empty: !form.appointmentDate }" :aria-invalid="!!errors.appointmentDate" />
                  <span v-if="errors.appointmentDate" class="error">{{ errors.appointmentDate }}</span>
                </div>
                <div class="field">
                  <label for="v-time" class="label">Appointment time *</label>
                  <div class="select-wrap">
                    <select id="v-time" v-model="form.appointmentTime" :class="{ empty: !form.appointmentTime }"
                      :aria-invalid="!!errors.appointmentTime">
                      <option value="" disabled>Select preferred time</option>
                      <option v-for="t in appointmentTimes" :key="t.value" :value="t.value">{{ t.label }}</option>
                    </select>
                  </div>
                  <span v-if="errors.appointmentTime" class="error">{{ errors.appointmentTime }}</span>
                </div>
              </div>

              <fieldset class="field">
                <legend class="label">Coverage *</legend>
                <div class="coverage-options">
                  <label v-for="opt in coverageOptions" :key="opt.value" class="radio-card"
                    :class="{ checked: form.coverage === opt.value }">
                    <input v-model="form.coverage" type="radio" name="coverage" :value="opt.value" />
                    <span>{{ opt.label }}</span>
                  </label>
                </div>
                <span v-if="errors.coverage" class="error">{{ errors.coverage }}</span>
              </fieldset>

              <div v-if="!isWorkersComp" class="row">
                <div class="field">
                  <label for="v-insurance" class="label">Insurance provider{{ isSelfPay ? '' : ' *' }}</label>
                  <div class="select-wrap">
                    <select id="v-insurance" v-model="form.insurance" :disabled="isSelfPay"
                      :class="{ empty: !form.insurance }" :aria-invalid="!!errors.insurance">
                      <option value="" disabled>
                        {{ insuranceStatus === 'pending' ? 'Loading insurance providers…' : 'Select your insurance' }}
                      </option>
                      <option v-for="name in insuranceProviders" :key="name" :value="name">{{ name }}</option>
                    </select>
                  </div>
                  <span v-if="errors.insurance" class="error">{{ errors.insurance }}</span>
                </div>
                <div class="field">
                  <label for="v-member" class="label">Member ID{{ isSelfPay ? '' : ' *' }}</label>
                  <input id="v-member" v-model="form.memberId" type="text" placeholder="e.g. A1B2C3D4"
                    :disabled="isSelfPay" :aria-invalid="!!errors.memberId" />
                  <span v-if="errors.memberId" class="error">{{ errors.memberId }}</span>
                </div>
              </div>

              <template v-else>
                <div class="row">
                  <div class="field">
                    <label for="v-accident" class="label">Date of accident *</label>
                    <input id="v-accident" v-model="form.accidentDate" type="date" :max="today"
                      :class="{ empty: !form.accidentDate }" :aria-invalid="!!errors.accidentDate" />
                    <span v-if="errors.accidentDate" class="error">{{ errors.accidentDate }}</span>
                  </div>
                  <div class="field">
                    <label for="v-case" class="label">Case number *</label>
                    <input id="v-case" v-model="form.caseNumber" type="text" placeholder="e.g. WC-123456"
                      :aria-invalid="!!errors.caseNumber" />
                    <span v-if="errors.caseNumber" class="error">{{ errors.caseNumber }}</span>
                  </div>
                </div>
                <div class="row">
                  <div class="field">
                    <label for="v-lawyer" class="label">Lawyer name *</label>
                    <input id="v-lawyer" v-model="form.lawyerName" type="text" placeholder="e.g. Jane Smith"
                      :aria-invalid="!!errors.lawyerName" />
                    <span v-if="errors.lawyerName" class="error">{{ errors.lawyerName }}</span>
                  </div>
                  <div class="field">
                    <label for="v-lawyer-phone" class="label">Lawyer phone number *</label>
                    <input id="v-lawyer-phone" :value="form.lawyerPhone" type="tel" inputmode="tel"
                      placeholder="(000) 000-0000" :aria-invalid="!!errors.lawyerPhone" @input="onLawyerPhoneInput" />
                    <span v-if="errors.lawyerPhone" class="error">{{ errors.lawyerPhone }}</span>
                  </div>
                </div>
              </template>

              <div class="field">
                <label for="v-clinic" class="label">Nearest clinic location (optional)</label>
                <div class="select-wrap">
                  <select id="v-clinic" v-model="form.clinicId" :class="{ empty: form.clinicId === null }"
                    :aria-invalid="!!errors.clinic">
                    <option :value="null" disabled>
                      {{ bookingDataStatus === 'pending' ? 'Loading clinics…' : 'Select nearest clinic' }}
                    </option>
                    <optgroup v-for="g in clinicGroups" :key="g.city" :label="`${g.city} Clinics`">
                      <option v-for="c in g.clinics" :key="c.id" :value="c.id">{{ c.name }}</option>
                    </optgroup>
                  </select>
                </div>
                <span v-if="errors.clinic" class="error">{{ errors.clinic }}</span>
              </div>

              <div class="field">
                <label for="v-message" class="label">Message (optional)</label>
                <textarea id="v-message" v-model="form.message" rows="4" :maxlength="MESSAGE_MAX"
                  placeholder="How can we help with your appointment?" :aria-invalid="!!errors.message" />
                <p class="form-hint">Please do not include medical details.</p>
                <span v-if="errors.message" class="error">{{ errors.message }}</span>
              </div>

              <div class="field">
                <label for="v-heard" class="label">How did you hear about us? (optional)</label>
                <div class="select-wrap">
                  <select id="v-heard" v-model="form.heardAboutUs" :class="{ empty: !form.heardAboutUs }"
                    :aria-invalid="!!errors.heardAboutUs">
                    <option value="" disabled>Select an option</option>
                    <option v-for="o in heardAboutUsOptions" :key="o" :value="o">{{ o }}</option>
                  </select>
                </div>
                <span v-if="errors.heardAboutUs" class="error">{{ errors.heardAboutUs }}</span>
              </div>

              <div class="field">
                <label class="consent">
                  <input v-model="form.consent" type="checkbox" :aria-invalid="!!errors.consent" />
                  <span>I agree to be contacted by PT of The City about my appointment request. *</span>
                </label>
                <span v-if="errors.consent" class="error">{{ errors.consent }}</span>
              </div>

              <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>

              <div class="step-actions">
                <button type="button" class="btn btn-outline btn-back" :disabled="submitting" @click="onBack">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <line x1="19" y1="12" x2="5" y2="12" />
                    <polyline points="12 19 5 12 12 5" />
                  </svg>
                  Back
                </button>
                <button type="submit" class="btn btn-primary btn-submit" :disabled="submitting">
                  {{ submitting ? 'Sending…' : 'Submit Request' }}
                </button>
              </div>
            </div>

            <p class="form-hint">Submitting a request does not confirm an appointment.</p>
            <NuxtLink to="/privacy-policy" class="privacy-link">Privacy Policy</NuxtLink>
          </form>
        </div>
      </div>
    </section>

    <!-- Safety + footer -->
    <section class="section light safety">
      <div class="container">
        <EditableText tag="h2" class="safety-title" :content-key="k('safety.title')"
          default="Important Safety Information" />
        <div class="safety-copy">
          <EditableText tag="p" :content-key="k('safety.body_1')"
            default="The Vivistim® Paired VNS™ System is intended to be used to stimulate the vagus nerve during rehabilitation therapy in order to reduce upper extremity motor deficits and improve motor function in chronic ischemic stroke patients with moderate to severe arm impairment." />
          <EditableText tag="p" :content-key="k('safety.body_2')"
            default="Do not use if you have had a bilateral or left cervical vagotomy." />
          <EditableText tag="p" :content-key="k('safety.body_3')"
            default="Risks may include, but are not limited to, pain after surgery, hoarseness, bruising, swelling, coughing and throat irritation. While not observed with Vivistim, infection is a risk associated with surgery." />
          <EditableText tag="p" :content-key="k('safety.body_4')"
            default="Rx only. For full safety information, please see vivistim.com/safety." />
        </div>

        <footer class="page-footer">
          <div class="footer-brand">
            <div class="footer-logos">
              <EditableImage class="logo-pt" :content-key="k('logo.pt')" :default-src="ptLogoUrl"
                default-alt="PT of The City Physical Therapy" default-object-fit="contain" :width="226" :height="113" />
              <EditableImage class="logo-viv" :content-key="k('logo.vivistim')" :default-src="vivistimLogoUrl"
                default-alt="Vivistim by MicroTransponder Inc." default-object-fit="contain" :width="212" :height="60" />
            </div>
            <EditableText tag="p" :content-key="k('footer.tagline')"
              default="Specialized Stroke Rehabilitation at PT of The City" />
          </div>
          <div class="footer-contact">
            <EditableText tag="h3" :content-key="k('footer.contact_title')" default="Contact PT of The City" />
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
        <EditableText tag="p" class="copyright" :content-key="k('footer.copyright')"
          default="© 2026 PT of the City. Vivistim® and Paired VNS™ are trademarks of their respective owners." />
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

// EditableImage renders a wrapper div (width/height 100%) around the <img>,
// so the logos and photos are sized on that wrapper. Doubled class selectors
// outrank EditableImage's own .cms-editable-image sizing.
.logo-link {
  display: block;
}

.logo-pt.logo-pt {
  width: 112px;
  height: 56px;
}

.logo-viv.logo-viv {
  width: 170px;
  height: 48px;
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

  .hero-img.hero-img {
    height: auto;
    aspect-ratio: 624 / 530;
  }

  figcaption {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 16px 20px 18px;
  }

  .cap-title {
    font-weight: 600;
    font-size: 17px;
    color: $navy;
  }

  .cap-sub {
    font-size: 14px;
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

  .illus-img.illus-img {
    height: auto;
    aspect-ratio: 428 / 260;
  }

  .illus-caption {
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
input[type='number'],
input[type='date'],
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

  // Self Pay keeps the insurance fields visible but locked, as on /booking.
  &:disabled {
    background: #f3f5f8;
    color: #9aa3ae;
    cursor: not-allowed;
  }
}

// Empty date inputs show the browser's mm/dd/yyyy hint in the placeholder grey.
input[type='date'].empty {
  color: #6b7583;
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

.coverage-options {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }

  .radio-card {
    padding: 10px 14px;
    line-height: 1.3;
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

// ---------- Two-step form ----------
.step-progress {
  display: flex;
  gap: 8px;
  margin-bottom: 4px;
}

.step-seg {
  flex: 1;
  height: 6px;
  border-radius: 999px;
  background: #e3e9ef;
  transition: background 0.3s ease;

  &.filled {
    background: $blue;
  }
}

// Visually hidden, still read by screen readers.
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.step-panel {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.btn-step,
.step-actions .btn {
  gap: 10px;
}

.step-actions {
  display: flex;
  gap: 12px;

  .btn-back {
    flex: 0 0 auto;
    padding: 0 24px;
  }

  .btn-submit {
    flex: 1;
  }

  .btn-outline:disabled {
    opacity: 0.6;
    cursor: not-allowed;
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
