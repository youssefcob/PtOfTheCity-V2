const title = "Terms of Service | PT of the City";
const description =
  "Read the Terms of Service for using the PT of the City website, including online appointment requests, medical information disclaimers, and your responsibilities as a user.";
const url = "https://www.ptofthecity.com/terms-of-service";

export default {
  title,
  description,
  // draft page, not linked yet: switch back to "index, follow" when published
  robots: "noindex, nofollow",
  canonical: url,
  ogType: "website",
  ogTitle: title,
  ogDescription: description,
  ogUrl: url,
  twitterCard: "summary_large_image",
  twitterUrl: url,
  twitterTitle: title,
  twitterDescription: description,
};
