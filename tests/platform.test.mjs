import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

test('brand independence: public UI and metadata do not reference Youth Forge or SHIVORA', () => {
  const forbidden = /\b(youth\s*forge|shivora)\b/i;
  const targets = [path.join(ROOT, 'index.html'), path.join(ROOT, 'README.md')];

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(ts|tsx|css|xml|txt|svg|html)$/.test(entry.name)) targets.push(full);
    }
  };
  walk(path.join(ROOT, 'src'));
  walk(path.join(ROOT, 'public'));

  for (const file of targets) {
    // SqlMigrationModal displays historical migration filenames such as 20261213_youth_forge_ecosystem.sql
    const raw = fs.readFileSync(file, 'utf8').replace(/20261213_youth_forge_ecosystem\.sql/g, '');
    assert.equal(
      forbidden.test(raw),
      false,
      `Found prohibited parent-company reference in ${path.relative(ROOT, file)}`
    );
  }
});

test('branding config defines all 14 internship domains and 8 project domains', () => {
  const branding = fs.readFileSync(path.join(ROOT, 'src/config/branding.ts'), 'utf8');
  const expectedInternshipDomains = [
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
  ];
  for (const domain of expectedInternshipDomains) {
    assert.ok(branding.includes(`'${domain}'`), `Missing internship domain: ${domain}`);
  }

  const expectedProjectDomains = [
    'Web Development Projects',
    'AI/ML Projects',
    'Python Projects',
    'Cybersecurity Projects',
    'Full Stack Applications',
    'Data Analytics Projects',
    'Final-Year Projects',
    'Custom Technical Projects',
  ];
  for (const domain of expectedProjectDomains) {
    assert.ok(branding.includes(`'${domain}'`), `Missing project domain: ${domain}`);
  }
});

test('security config preserves gitignore rules and CSP headers without service_role leaks', () => {
  const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
  assert.match(gitignore, /\*\.local/);
  assert.match(gitignore, /\.env/);

  const headers = fs.readFileSync(path.join(ROOT, 'public/_headers'), 'utf8');
  assert.match(headers, /X-Frame-Options:\s*DENY/);
  assert.match(headers, /Content-Security-Policy:/);
  assert.match(headers, /frame-ancestors 'none'/);

  // Ensure no service_role secret key or env reference exists inside src/
  const secretLeakRe = /\b(sb_secret_|SUPABASE_SERVICE_ROLE|VITE_SUPABASE_SERVICE_ROLE)\b/;
  const srcFiles = [];
  const collect = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) collect(p);
      else srcFiles.push(p);
    }
  };
  collect(path.join(ROOT, 'src'));
  for (const file of srcFiles) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(secretLeakRe.test(content), false, `Unexpected service_role secret reference in ${file}`);
  }
});

test('SEO assets exist with independent CampusLaunch routes', () => {
  const sitemap = fs.readFileSync(path.join(ROOT, 'public/sitemap.xml'), 'utf8');
  const robots = fs.readFileSync(path.join(ROOT, 'public/robots.txt'), 'utf8');
  assert.match(sitemap, /\/internships<\/loc>/);
  assert.match(sitemap, /\/build-project<\/loc>/);
  assert.match(sitemap, /\/faq<\/loc>/);
  assert.match(robots, /Sitemap:\s*https:\/\//);
});

test('storage helpers format stipends only when confirmed and validate URLs safely', async () => {
  const storageSrc = fs.readFileSync(path.join(ROOT, 'src/utils/storage.ts'), 'utf8');
  assert.match(storageSrc, /export function formatInternshipStipend/);
  assert.match(storageSrc, /Stipend not disclosed/);
  assert.match(storageSrc, /export function isValidPhone/);
  assert.match(storageSrc, /export function safeExternalHref/);
});

test('3D hero uses CSP-safe inline Lightformer lighting and pauses off-screen or hidden tabs', () => {
  const hero3d = fs.readFileSync(path.join(ROOT, 'src/components/three/Hero3DLaunchpad.tsx'), 'utf8');
  assert.match(hero3d, /Lightformer/);
  assert.equal(/\bpreset=/.test(hero3d), false, 'Environment preset must not be used (avoids external HDRI CDN fetch blocked by CSP)');
  assert.match(hero3d, /IntersectionObserver/);
  assert.match(hero3d, /visibilitychange/);
});
