import { RankedMatch, UserProfile } from '@/types/outreach';

export type EmailTone = 'concise' | 'builder' | 'warm';

export function generateColdEmail(
  user: UserProfile,
  match: RankedMatch,
  tone: EmailTone = 'builder'
): { subject: string; body: string } {
  const firstName = match.founderName.split(' ')[0];
  const topSkills = (match.sharedSkills.length ? match.sharedSkills : user.skills)
    .slice(0, 3)
    .join(', ');

  if (tone === 'concise') {
    return {
      subject: `Engineering at ${match.company} (${topSkills})`,
      body: `Hi ${firstName},\n\nSaw ${match.company}'s work on ${match.whatTheyBuild.toLowerCase()} Especially liked: ${match.recentHook}\n\nI'm ${user.name}, an engineer experienced in ${topSkills} (${user.pastCompanies[0] || '0-to-1 builds'}). Would love to contribute directly to ${match.company}'s core product.\n\nOpen to a quick 10-minute chat this week?\n\nBest,\n${user.name}`,
    };
  }

  if (tone === 'warm') {
    const hook = match.sharedAlmaMater.length
      ? `Fellow ${match.sharedAlmaMater[0]} alum here — `
      : `Following ${match.company}'s momentum in ${match.sector} — `;

    return {
      subject: `${match.company} x ${user.name} — Founding Engineer Note`,
      body: `Hi ${firstName},\n\n${hook}${match.recentHook} Really admire how tightly ${match.company} is executing.\n\nMy background spans ${topSkills}, and I thrive in fast-moving ${match.stage} teams where engineers own features end-to-end. Would love to share a quick demo of what I've shipped and hear where your engineering bottlenecks are right now.\n\nBest,\n${user.name}`,
    };
  }

  return {
    subject: `Building for ${match.company} — ${topSkills}`,
    body: `Hi ${firstName},\n\n${match.recentHook} caught my attention — what you're building at ${match.company} (${match.whatTheyBuild.toLowerCase()}) aligns closely with my work.\n\nI'm ${user.name}, a full-stack & AI engineer working with ${topSkills}. I enjoy taking ambiguous product problems from architecture to production rapidly.\n\nIf you're looking for high-ownership engineering help, I'd love to send over a relevant build or hop on a brief call.\n\nBest,\n${user.name}`,
  };
}
