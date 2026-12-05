import { UserProfile } from '@/types/outreach';

const KNOWN_SKILLS = [
  'Python', 'TypeScript', 'JavaScript', 'React', 'Next.js', 'FastAPI',
  'Java', 'Spring Boot', 'Node.js', 'PostgreSQL', 'MongoDB', 'Redis',
  'Docker', 'Kubernetes', 'AWS', 'Azure', 'PyTorch', 'TensorFlow',
  'LangChain', 'LangGraph', 'LLMs', 'AI Agents', 'OpenCV', 'Distributed Systems',
  'APIs', 'Developer Tools', 'System Design', 'SQL'
];

const KNOWN_SCHOOLS = [
  'IIT', 'NIT', 'BITS', 'IIIT', 'MAKAUT', 'Jadavpur', 'VIT', 'SRM', 'DTU', 'NSUT'
];

export function extractProfileFromText(text: string): UserProfile {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const name = lines[0] && lines[0].length < 40 ? lines[0] : 'Candidate';

  const lower = text.toLowerCase();
  const skills = KNOWN_SKILLS.filter(skill =>
    lower.includes(skill.toLowerCase())
  );

  const education = lines.filter(line =>
    KNOWN_SCHOOLS.some(school => line.includes(school)) ||
    /b\.tech|m\.tech|b\.e\.|computer science|information technology/i.test(line)
  ).slice(0, 3);

  const pastCompanies = lines.filter(line =>
    /engineer|intern|developer|analyst|systems|technologies|labs/i.test(line) &&
    line.length < 70
  ).slice(0, 3);

  return {
    name,
    headline: 'Full-Stack & AI Engineer',
    education: education.length ? education : ['B.Tech / M.Tech in Information Technology'],
    pastCompanies: pastCompanies.length ? pastCompanies : ['Software Engineering Experience'],
    skills: skills.length ? skills : ['Python', 'TypeScript', 'Next.js', 'FastAPI', 'LLMs'],
    interests: ['Early-Stage Startups', 'AI Engineering', 'Full-Stack Product'],
    rawSummary: text.slice(0, 600),
  };
}

export const SAMPLE_PROFILE: UserProfile = {
  name: 'Shantanu Dey',
  headline: 'Founding Full-Stack & AI Systems Engineer',
  education: [
    'M.Tech Information Security (MAKAUT)',
    'B.Tech Information Technology (MAKAUT)'
  ],
  pastCompanies: ['Persistent Systems Ltd. (Software Engineer)'],
  skills: [
    'Python', 'TypeScript', 'Next.js', 'FastAPI', 'LLMs',
    'AI Agents', 'LangGraph', 'Redis', 'Docker', 'PostgreSQL', 'APIs'
  ],
  interests: ['Generative AI', 'AI DevTools', 'B2B SaaS', '0-to-1 Product Building'],
  rawSummary:
    'Full-stack and AI systems engineer building LLM gateways, agentic monitoring harnesses, and high-throughput APIs.'
};
