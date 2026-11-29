// Countries offered in onboarding, in the order of the site's country pages
// (ui/data/locale_shards.yaml). "REMOTE" means anywhere, remote work.
export const ONBOARDING_COUNTRIES: { code: string; name: string }[] = [
  { code: 'KE', name: 'Kenya' },
  { code: 'UG', name: 'Uganda' },
  { code: 'TZ', name: 'Tanzania' },
  { code: 'RW', name: 'Rwanda' },
  { code: 'ET', name: 'Ethiopia' },
  { code: 'NG', name: 'Nigeria' },
  { code: 'GH', name: 'Ghana' },
  { code: 'ZA', name: 'South Africa' },
  { code: 'EG', name: 'Egypt' },
  { code: 'MA', name: 'Morocco' },
  { code: 'US', name: 'United States' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'DE', name: 'Germany' },
  { code: 'IN', name: 'India' },
  { code: 'PH', name: 'Philippines' },
  { code: 'BR', name: 'Brazil' },
];

export const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry level' },
  { value: 'junior', label: 'Junior (1–2 years)' },
  { value: 'mid', label: 'Mid-level (3–5 years)' },
  { value: 'senior', label: 'Senior (6+ years)' },
  { value: 'lead', label: 'Lead or manager' },
  { value: 'executive', label: 'Executive' },
];
