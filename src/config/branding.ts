const SITE_URL_REPO = 'https://github.com/shivangsaxena1011/CampusLaunch';

export interface NavLink {
  label: string;
  path: string;
  badge?: string;
  isExternal?: boolean;
}

export interface BrandingConfig {
  name: string;
  tagline: string;
  heroHeadline: string;
  heroSubtext: string;
  description: string;
  mission: string;
  repoUrl: string;
  siteUrl: string;
  navigation: {
    primary: NavLink[];
    footerStudents: NavLink[];
    footerOrganizers: NavLink[];
    footerLegal: NavLink[];
  };
}

/**
 * Independent public-facing CampusLaunch configuration.
 * Contains only verified platform facts — no invented offices, phone numbers,
 * compliance seals, or external parent-brand links.
 */
export const SITE_CONFIG: BrandingConfig = {
  name: 'CampusLaunch',
  tagline: 'Launch Your Career. Build Your Future.',
  heroHeadline: 'Launch Your Career. Build Your Future.',
  heroSubtext:
    'Discover meaningful internship opportunities, develop practical skills, and turn your ideas into real-world projects with CampusLaunch.',
  description:
    'CampusLaunch is a dedicated student internship and project-opportunity platform connecting college students and freshers with verified internships and mentored real-world project guidance.',
  mission:
    'CampusLaunch helps college students, freshers, and undergraduate builders bridge the gap between academic study and industry readiness through transparent internships and mentored project development.',
  repoUrl: SITE_URL_REPO,
  siteUrl: 'https://campuslaunch.yuvaforge.workers.dev/',
  navigation: {
    primary: [
      { label: 'Home', path: '/' },
      { label: 'Explore Internships', path: '/internships' },
      { label: 'Build Your Project', path: '/build-project' },
      { label: 'About', path: '/about' },
      { label: 'FAQ', path: '/faq' },
      { label: 'Contact', path: '/contact' },
    ],
    footerStudents: [
      { label: 'Explore Internships', path: '/internships' },
      { label: 'Apply for Internship', path: '/apply' },
      { label: 'Build Your Project', path: '/build-project' },
      { label: 'Student Dashboard', path: '/dashboard' },
      { label: 'Career Resources', path: '/resources' },
    ],
    footerOrganizers: [
      { label: 'Post an Internship', path: '/organizer' },
      { label: 'Partner Colleges', path: '/organizations' },
      { label: 'Project Workspace', path: '/projects' },
      { label: 'FAQ', path: '/faq' },
    ],
    footerLegal: [
      { label: 'About CampusLaunch', path: '/about' },
      { label: 'Contact & Support', path: '/contact' },
      { label: 'Privacy Policy', path: '/privacy' },
      { label: 'Terms & Conditions', path: '/terms' },
    ],
  },
};

export const INTERNSHIP_DOMAINS = [
  'Frontend Development',
  'Backend Development',
  'Full Stack Development',
  'Python Development',
  'Java Development',
  'Artificial Intelligence & Machine Learning',
  'Data Science & Analytics',
  'Cybersecurity',
  'Cloud Computing',
  'UI/UX Design',
  'Mobile App Development',
  'DevOps',
  'Software Testing & QA',
  'Database Management',
] as const;

export const PROJECT_DOMAINS = [
  'Web Development Projects',
  'AI/ML Projects',
  'Python Projects',
  'Cybersecurity Projects',
  'Full Stack Applications',
  'Data Analytics Projects',
  'Final-Year Projects',
  'Custom Technical Projects',
] as const;

export const SERVICES = PROJECT_DOMAINS;

export const PROJECT_LIFECYCLE = [
  'Inquiry',
  'Requirement Analysis',
  'Scope & Architecture',
  'Mentorship Plan',
  'Team Assignment',
  'Development',
  'Code Review',
  'Testing',
  'Deployment',
  'Documentation & Handover',
] as const;

export const TECH_STACK = [
  'React',
  'TypeScript',
  'Python',
  'Java',
  'Node.js',
  'PostgreSQL',
  'Cloud & Docker',
  'Tailwind CSS',
  'Git & GitHub',
  'Automated QA',
] as const;
