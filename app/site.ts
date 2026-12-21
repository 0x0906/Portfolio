// Use the published domain even when building a preview or sharing a seasonal URL.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const configured = process.env.SITE_URL?.trim() || (domain && `https://${domain}`);
export const siteUrl = configured ? new URL("/", configured) : undefined;

export const title = "Vignesh | Backend Developer in Tamil Nadu, India";
export const description = "I build APIs with Node.js, TypeScript and PostgreSQL. Explore my backend projects, including TrimURL and Portfolify, and download my resume.";
