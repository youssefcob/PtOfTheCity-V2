// Defaults for the Vivistim page; the editor's "Manage Meta Tags" panel
// overrides these. No canonical/og:url here on purpose: the page is served at
// /vivistim-staging for now, so usePageSeo falls back to the current path.
const title = "Vivistim® Therapy in NYC | PT of the City";
const description =
  "PT of The City offers specialized Vivistim® therapy in NYC: physical and occupational therapy for people who already have a Vivistim® system, focused on arm and hand rehabilitation after a stroke.";

export default {
  title,
  description,
  robots: "index, follow",
  ogType: "website",
  ogTitle: title,
  ogDescription: description,
  twitterCard: "summary_large_image",
  twitterTitle: title,
  twitterDescription: description,
};
