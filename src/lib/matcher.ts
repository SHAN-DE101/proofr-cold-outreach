import { FounderStartup, RankedMatch, UserProfile } from '@/types/outreach';

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 2)
  );
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let intersection = 0;
  a.forEach(token => {
    if (b.has(token)) intersection++;
  });
  return intersection / (a.size + b.size - intersection);
}

export function rankFounders(
  profile: UserProfile,
  startups: FounderStartup[]
): RankedMatch[] {
  const userTokens = tokenize(
    [
      ...profile.skills,
      ...profile.interests,
      ...profile.education,
      profile.rawSummary,
    ].join(' ')
  );

  return startups
    .map(startup => {
      const sharedSkills = startup.skills.filter(s =>
        profile.skills.some(us => us.toLowerCase() === s.toLowerCase())
      );

      const sharedAlmaMater = startup.almaMater.filter(school =>
        profile.education.some(ed => ed.toLowerCase().includes(school.toLowerCase()))
      );

      const startupTokens = tokenize(
        [
          startup.sector,
          startup.whatTheyBuild,
          startup.recentHook,
          ...startup.skills,
        ].join(' ')
      );

      const semanticScore = jaccardSimilarity(userTokens, startupTokens);
      const skillScore = Math.min(sharedSkills.length / 4, 1);
      const alumniBonus = sharedAlmaMater.length > 0 ? 0.15 : 0;
      const stageBonus = ['Seed', 'Series A'].includes(startup.stage) ? 0.1 : 0.05;

      const rawScore =
        semanticScore * 0.4 + skillScore * 0.35 + alumniBonus + stageBonus;
      const score = Math.min(Math.round(rawScore * 100 + 35), 98);

      const matchReasons: string[] = [];
      if (sharedSkills.length > 0) {
        matchReasons.push(`Shared stack: ${sharedSkills.slice(0, 3).join(', ')}`);
      }
      if (sharedAlmaMater.length > 0) {
        matchReasons.push(`Alumni connection: ${sharedAlmaMater.join(', ')}`);
      }
      if (['Seed', 'Series A'].includes(startup.stage)) {
        matchReasons.push(`High-ownership ${startup.stage} team`);
      }
      matchReasons.push(`${startup.sector} in ${startup.city}`);

      return {
        ...startup,
        score,
        matchReasons,
        sharedSkills,
        sharedAlmaMater,
      };
    })
    .sort((a, b) => b.score - a.score);
}
