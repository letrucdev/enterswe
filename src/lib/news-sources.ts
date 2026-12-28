export interface NewsSource {
  name: string;
  host: string;
  /** Only this part of the host, for hosts that anyone can publish on. */
  path?: string;
  /** The maker itself or a public authority, not the press. */
  official: boolean;
}

const official = (name: string, host: string, path?: string): NewsSource => ({ name, host, path, official: true });
const press = (name: string, host: string): NewsSource => ({ name, host, official: false });

/**
 * The only places news may come from. No Vietnamese press: Decree 147/2024, article 24.
 * Reuters, AP, FT, WSJ, Wired, The Verge and Ars Technica are missing because they block the search tool of Claude.
 */
export const newsSources: NewsSource[] = [
  official('Anthropic', 'anthropic.com'),
  official('Claude', 'claude.com'),
  official('OpenAI', 'openai.com'),
  official('Google', 'blog.google'),
  official('Google AI', 'ai.google.dev'),
  official('Google AI Studio', 'aistudio.google.com', '/docs/'),
  official('Google DeepMind', 'deepmind.google'),
  official('Google Cloud', 'cloud.google.com'),
  official('Alphabet', 'abc.xyz'),
  official('Meta AI', 'ai.meta.com'),
  official('Meta', 'about.fb.com'),
  official('Meta', 'investor.atmeta.com'),
  official('Mistral AI', 'mistral.ai'),
  official('xAI', 'x.ai'),
  official('DeepSeek', 'deepseek.com'),
  official('NVIDIA', 'nvidia.com'),
  official('AMD', 'amd.com'),
  official('TSMC', 'tsmc.com'),
  official('Broadcom', 'broadcom.com'),
  official('Microsoft', 'microsoft.com'),
  official('Amazon', 'aboutamazon.com'),
  official('AWS', 'aws.amazon.com'),
  official('Cursor', 'cursor.com'),
  official('GitHub', 'github.blog'),
  official('GitHub Advisory', 'github.com', '/advisories/'),
  official('Spring', 'spring.io'),
  official('OpenJDK', 'openjdk.org'),
  official('Node.js', 'nodejs.org'),
  official('NestJS', 'github.com', '/nestjs/'),
  official('Next.js', 'nextjs.org'),
  official('Vercel', 'vercel.com'),
  official('React', 'react.dev'),
  official('Angular', 'angular.dev'),
  official('Kubernetes', 'kubernetes.io'),
  official('Docker', 'docker.com'),
  official('Nginx', 'nginx.org'),
  official('PostgreSQL', 'postgresql.org'),
  official('NVD', 'nvd.nist.gov'),
  official('CVE', 'cve.org'),
  official('CISA', 'cisa.gov'),
  official('SEC', 'sec.gov'),
  press('Bloomberg', 'bloomberg.com'),
  press('CNBC', 'cnbc.com'),
  press('TechCrunch', 'techcrunch.com'),
  press('The Register', 'theregister.com'),
  press('BleepingComputer', 'bleepingcomputer.com'),
];

export function findNewsSource(url: string) {
  const { protocol, hostname, pathname } = new URL(url);
  if (protocol !== 'https:') return;
  return newsSources.find(
    ({ host, path }) => (hostname === host || hostname.endsWith(`.${host}`)) && (!path || pathname.startsWith(path)),
  );
}
