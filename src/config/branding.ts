export interface NavLink {
  label: string;
  path: string;
  badge?: string;
  isExternal?: boolean;
}

export interface BrandingConfig {
  name: string;
  legalName: string;
  tagline: string;
  heroHeadline?: string;
  description: string;
  mission: string;
  foundedYear: number;
  logo: {
    text: string;
    accentText: string;
    markIcon: string;
    showIcon: boolean;
  };
  contact: {
    supportEmail: string;
    grievanceEmail: string;
    partnershipsEmail: string;
    phone: string;
    address: string;
    operatingHours: string;
  };
  socialLinks: {
    github: string;
    linkedin: string;
    twitter: string;
    discord: string;
  };
  navigation: {
    primary: NavLink[];
    footerColleges: NavLink[];
    footerStudents: NavLink[];
    footerLegal: NavLink[];
  };
  badges: {
    verifiedText: string;
    dpdpNotice: string;
  };
}

export const SITE_CONFIG: BrandingConfig = {
  name: 'CampusLaunch',
  legalName: 'CampusLaunch Technologies Private Limited',
  tagline: 'Discover. Build. Launch.',
  heroHeadline: 'Your Next Opportunity Starts Here.',
  description:
    'A student-first discovery platform connecting university builders across India with verified hackathons, technical internships, and career-accelerating opportunities.',
  mission:
    'To democratize student opportunity discovery across Indian campuses by establishing transparency, direct employer access, and verified credentials.',
  foundedYear: 2026,
  logo: {
    text: 'Campus',
    accentText: 'Launch',
    markIcon: 'GraduationRocket',
    showIcon: true,
  },
  contact: {
    supportEmail: 'support@campuslaunch.in',
    grievanceEmail: 'grievance@campuslaunch.in',
    partnershipsEmail: 'partnerships@campuslaunch.in',
    phone: '+91 80 4920 1100',
    address: 'Koramangala 4th Block, Bengaluru, Karnataka 560034, India',
    operatingHours: 'Monday – Friday, 9:00 AM – 6:00 PM IST',
  },
  socialLinks: {
    github: 'https://github.com/yuvaforge/CampusLaunch',
    linkedin: 'https://linkedin.com/company/campuslaunch-india',
    twitter: 'https://x.com/CampusLaunchIN',
    discord: 'https://discord.gg/campuslaunch',
  },
  navigation: {
    primary: [
      { label: 'Hackathons', path: '/hackathons' },
      { label: 'Internships', path: '/internships' },
      { label: 'Resources', path: '/resources' },
      { label: 'For Colleges', path: '/organizations' },
      { label: 'About', path: '/about' },
      { label: 'Contact', path: '/contact' },
    ],
    footerColleges: [
      { label: 'Partner With Us', path: '/organizations' },
      { label: 'Post a Hackathon', path: '/organizer' },
      { label: 'Hire Student Interns', path: '/organizer' },
      { label: 'Campus Ambassador Program', path: '/contact' },
    ],
    footerStudents: [
      { label: 'Browse Hackathons', path: '/hackathons' },
      { label: 'Find Internships', path: '/internships' },
      { label: 'Student Dashboard', path: '/dashboard' },
      { label: 'Career Resources', path: '/resources' },
    ],
    footerLegal: [
      { label: 'Privacy Policy', path: '/privacy' },
      { label: 'Terms of Service', path: '/terms' },
      { label: 'DPDP Act Compliance', path: '/privacy' },
      { label: 'Grievance Officer', path: '/contact' },
    ],
  },
  badges: {
    verifiedText: 'Verified Opportunity',
    dpdpNotice: 'DPDP Act 2023 Compliant',
  },
};
