const SITE_URL_REPO = 'https://github.com/shivangsaxena1011/CampusLaunch';

export interface NavLink {
  label: string;
  path: string;
  badge?: string;
  isExternal?: boolean;
}

export interface BrandingConfig {
  parent: string;
  parentTagline: string;
  name: string;
  tagline: string;
  heroHeadline: string;
  description: string;
  mission: string;
  repoUrl: string;
  siteUrl: string;
  navigation: {
    primary: NavLink[];
    footerStudents: NavLink[];
    footerBusiness: NavLink[];
    footerLegal: NavLink[];
  };
}

/**
 * Verified facts only. Company address, phone numbers, personal emails,
 * social profiles and compliance certifications are intentionally absent:
 * they must not be published until the business confirms them.
 * Quoting invented contact details is worse than omitting them.
 */
export const SITE_CONFIG: BrandingConfig = {
  parent: 'YOUTH FORGE',
  parentTagline: 'Building opportunities. Forging futures.',
  name: 'CampusLaunch',
  tagline: 'Where student talent meets real-world work.',
  heroHeadline: 'Where student talent meets real-world work.',
  description:
    'CampusLaunch is Youth Forge\u2019s student opportunity and project platform connecting students with verified internships, hackathons and real client projects delivered with mentorship.',
  mission:
    'Youth Forge builds digital products for businesses while giving students structured, mentored experience on real projects. CampusLaunch is the platform where that talent meets opportunity.',
  repoUrl: 'https://github.com/shivangsaxena1011/CampusLaunch',
  siteUrl: 'https://campuslaunch.yuvaforge.workers.dev/',
  navigation: {
    primary: [
      { label: 'Opportunities', path: '/internships' },
      { label: 'Hackathons', path: '/hackathons' },
      { label: 'Services', path: '/services' },
      { label: 'For Colleges', path: '/organizations' },
      { label: 'Resources', path: '/resources' },
      { label: 'About', path: '/about' },
    ],
    footerStudents: [
      { label: 'Browse Internships', path: '/internships' },
      { label: 'Browse Hackathons', path: '/hackathons' },
      { label: 'Student Dashboard', path: '/dashboard' },
      { label: 'My Project Workspace', path: '/projects' },
      { label: 'Career Resources', path: '/resources' },
    ],
    footerBusiness: [
      { label: 'Digital Services', path: '/services' },
      { label: 'Start a Project Inquiry', path: '/services#inquiry' },
      { label: 'Client Dashboard', path: '/client' },
      { label: 'Partner With Us', path: '/organizations' },
      { label: 'Post an Opportunity', path: '/organizer' },
    ],
    footerLegal: [
      { label: 'Privacy Policy', path: '/privacy' },
      { label: 'Terms of Service', path: '/terms' },
      { label: 'Contact & Support', path: '/contact' },
      { label: 'Source Code', path: SITE_URL_REPO },
    ],
  },
};

export const SERVICES = [
  'Website Development',
  'Frontend Development',
  'Backend Development',
  'Full-Stack Applications',
  'E-commerce',
  'UI/UX Design',
  'SaaS Development',
  'Custom Software',
  'Website Redesign',
  'Maintenance & Support',
] as const;

export const PROJECT_LIFECYCLE = [
  'Inquiry',
  'Requirement Analysis',
  'Quotation',
  'Agreement',
  'Team Assignment',
  'Development',
  'Review',
  'Testing',
  'Deployment',
  'Handover',
] as const;

export const TECH_STACK = [
  'React',
  'TypeScript',
  'Vite',
  'Tailwind CSS',
  'Spring Boot',
  'Node.js',
  'PostgreSQL',
  'Supabase',
  'Cloudflare',
  'Git & GitHub',
] as const;
