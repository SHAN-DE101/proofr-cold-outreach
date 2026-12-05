'use client';

import React, { useEffect, useMemo, useState } from 'react';
import startupsData from '@/data/indian_startups.json';
import { extractProfileFromText, SAMPLE_PROFILE } from '@/lib/cvParser';
import { rankFounders } from '@/lib/matcher';
import { EmailTone, generateColdEmail } from '@/lib/emailGenerator';
import {
  FounderStartup,
  OutreachRecord,
  OutreachStatus,
  RankedMatch,
  UserProfile,
} from '@/types/outreach';
import {
  CheckCircle2,
  Mail,
  Send,
  Sparkles,
  UserCheck,
  Users,
  BarChart3,
  MapPin,
  Building2,
} from 'lucide-react';

const STORAGE_KEY = 'proofr_outreach_records_v1';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<'profile' | 'matches' | 'compose' | 'tracker'>('profile');
  const [profile, setProfile] = useState<UserProfile>(SAMPLE_PROFILE);
  const [resumeText, setResumeText] = useState<string>('');
  const [selectedSector, setSelectedSector] = useState<string>('All');
  const [selectedFounderId, setSelectedFounderId] = useState<string>(
    (startupsData as FounderStartup[])[0]?.id || ''
  );

  const [tone, setTone] = useState<EmailTone>('builder');
  const [subject, setSubject] = useState<string>('');
  const [body, setBody] = useState<string>('');
  const [testEmail, setTestEmail] = useState<string>('test-inbox@example.com');
  const [sendFeedback, setSendFeedback] = useState<string>('');

  const [records, setRecords] = useState<OutreachRecord[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setRecords(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // ignore storage errors
    }
  }, [records]);

  const sectors = useMemo(() => {
    const unique = Array.from(new Set((startupsData as FounderStartup[]).map(s => s.sector)));
    return ['All', ...unique];
  }, []);

  const rankedMatches = useMemo(() => {
    const all = rankFounders(profile, startupsData as FounderStartup[]);
    if (selectedSector === 'All') return all;
    return all.filter(item => item.sector === selectedSector);
  }, [profile, selectedSector]);

  const activeMatch: RankedMatch | undefined = useMemo(() => {
    return (
      rankedMatches.find(m => m.id === selectedFounderId) || rankedMatches[0]
    );
  }, [rankedMatches, selectedFounderId]);

  function openComposeFor(match: RankedMatch) {
    setSelectedFounderId(match.id);
    const draft = generateColdEmail(profile, match, tone);
    setSubject(draft.subject);
    setBody(draft.body);
    setSendFeedback('');
    setActiveTab('compose');
  }

  function handleToneChange(newTone: EmailTone) {
    setTone(newTone);
    if (activeMatch) {
      const draft = generateColdEmail(profile, activeMatch, newTone);
      setSubject(draft.subject);
      setBody(draft.body);
    }
  }

  function handleTestSend(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMatch) return;

    const recipient = testEmail.trim() || 'test-inbox@example.com';
    const messageId = `sim_${Date.now().toString(36)}`;

    const newRecord: OutreachRecord = {
      founderId: activeMatch.id,
      founderName: activeMatch.founderName,
      company: activeMatch.company,
      toEmail: activeMatch.inferredEmail,
      testRecipient: recipient,
      subject,
      body,
      status: 'Test Sent',
      updatedAt: new Date().toLocaleString(),
    };

    setRecords(prev => {
      const filtered = prev.filter(r => r.founderId !== activeMatch.id);
      return [newRecord, ...filtered];
    });

    setSendFeedback(
      `Test dispatch queued (${messageId}) to ${recipient} for ${activeMatch.founderName} @ ${activeMatch.company}.`
    );
  }

  function updateStatus(founderId: string, status: OutreachStatus) {
    setRecords(prev =>
      prev.map(r =>
        r.founderId === founderId
          ? { ...r, status, updatedAt: new Date().toLocaleString() }
          : r
      )
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-900/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-emerald-400" />
              <h1 className="text-lg font-semibold tracking-tight">
                Proofr Outreach
              </h1>
              <span className="rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-[11px] text-zinc-300">
                India Startups • {(startupsData as FounderStartup[]).length} Founders
              </span>
            </div>
            <p className="mt-0.5 text-xs text-zinc-400">
              Context-ranked founder discovery, grounded cold email drafting & outreach tracking
            </p>
          </div>

          <nav className="flex flex-wrap gap-2">
            {[
              { id: 'profile', label: '1. Background', icon: UserCheck },
              { id: 'matches', label: '2. Ranked Founders', icon: Users },
              { id: 'compose', label: '3. Review & Send', icon: Mail },
              { id: 'tracker', label: `4. Tracker (${records.length})`, icon: BarChart3 },
            ].map(tab => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                    active
                      ? 'bg-emerald-500 text-zinc-950'
                      : 'bg-zinc-800/80 text-zinc-300 hover:bg-zinc-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {activeTab === 'profile' && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Add or Paste Your Background</h2>
                <button
                  type="button"
                  onClick={() => {
                    setProfile(SAMPLE_PROFILE);
                    setActiveTab('matches');
                  }}
                  className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:bg-zinc-700"
                >
                  Load Sample Profile
                </button>
              </div>

              <textarea
                rows={8}
                value={resumeText}
                onChange={e => setResumeText(e.target.value)}
                placeholder="Paste resume summary, past roles, degrees, and skills (e.g., Python, TypeScript, Next.js, FastAPI, LLMs, IIT/NIT/MAKAUT)..."
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
              />

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (resumeText.trim()) {
                      setProfile(extractProfileFromText(resumeText));
                    }
                    setActiveTab('matches');
                  }}
                  className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-emerald-400"
                >
                  Extract & Rank Founders
                </button>
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
              <h2 className="text-base font-semibold">Active Extracted Profile</h2>
              <p className="text-sm font-medium text-emerald-400">
                {profile.name} — {profile.headline}
              </p>

              <div>
                <p className="mb-1.5 text-xs uppercase tracking-wider text-zinc-400">Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {profile.skills.map(skill => (
                    <span
                      key={skill}
                      className="rounded-md border border-zinc-700 bg-zinc-800/80 px-2.5 py-1 text-xs text-zinc-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs uppercase tracking-wider text-zinc-400">Education</p>
                <ul className="space-y-1 text-xs text-zinc-300">
                  {profile.education.map((ed, i) => (
                    <li key={i}>• {ed}</li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="mb-1.5 text-xs uppercase tracking-wider text-zinc-400">Experience</p>
                <ul className="space-y-1 text-xs text-zinc-300">
                  {profile.pastCompanies.map((exp, i) => (
                    <li key={i}>• {exp}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'matches' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {sectors.map(sector => (
                  <button
                    key={sector}
                    onClick={() => setSelectedSector(sector)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                      selectedSector === sector
                        ? 'bg-emerald-500 text-zinc-950'
                        : 'bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800'
                    }`}
                  >
                    {sector}
                  </button>
                ))}
              </div>
              <span className="text-xs text-zinc-400">
                {rankedMatches.length} founders ranked by shared context
              </span>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-7">
                {rankedMatches.map(match => {
                  const isSelected = activeMatch?.id === match.id;
                  return (
                    <div
                      key={match.id}
                      onClick={() => setSelectedFounderId(match.id)}
                      className={`cursor-pointer rounded-2xl border p-4 transition ${
                        isSelected
                          ? 'border-emerald-500 bg-zinc-900'
                          : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-base font-semibold text-white">
                            {match.founderName}{' '}
                            <span className="text-xs font-normal text-zinc-400">
                              • {match.role} at {match.company}
                            </span>
                          </h3>
                          <p className="mt-1 flex items-center gap-3 text-xs text-zinc-400">
                            <span className="inline-flex items-center gap-1">
                              <Building2 className="h-3.5 w-3.5" />
                              {match.stage} • {match.sector}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" />
                              {match.city}
                            </span>
                          </p>
                        </div>
                        <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
                          {match.score}% fit
                        </span>
                      </div>

                      <p className="mt-2.5 text-xs leading-relaxed text-zinc-300">
                        {match.whatTheyBuild}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {match.matchReasons.map((reason, idx) => (
                          <span
                            key={idx}
                            className="rounded-md bg-zinc-800 px-2 py-1 text-[11px] text-emerald-300"
                          >
                            {reason}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {activeMatch && (
                <div className="h-fit space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6 lg:col-span-5">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-emerald-400">
                      Founder Profile
                    </p>
                    <h2 className="mt-1 text-xl font-semibold">{activeMatch.founderName}</h2>
                    <p className="text-xs text-zinc-400">
                      {activeMatch.role}, {activeMatch.company} ({activeMatch.domain})
                    </p>
                  </div>

                  <div className="space-y-2 border-t border-zinc-800 pt-4 text-xs">
                    <p>
                      <span className="text-zinc-400">Recent Hook:</span>{' '}
                      <span className="text-zinc-200">{activeMatch.recentHook}</span>
                    </p>
                    <p>
                      <span className="text-zinc-400">Alma Mater:</span>{' '}
                      <span className="text-zinc-200">
                        {activeMatch.almaMater.join(', ') || 'Publicly listed'}
                      </span>
                    </p>
                    <p>
                      <span className="text-zinc-400">Prior Roles:</span>{' '}
                      <span className="text-zinc-200">
                        {activeMatch.pastCompanies.join(', ') || 'Founding / Early-stage'}
                      </span>
                    </p>
                    <p>
                      <span className="text-zinc-400">Candidate Email:</span>{' '}
                      <span className="font-mono text-zinc-200">{activeMatch.inferredEmail}</span>
                    </p>
                    <p>
                      <span className="text-zinc-400">Verification:</span>{' '}
                      <span className="text-emerald-400">{activeMatch.verificationStatus}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openComposeFor(activeMatch)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-medium text-zinc-950 hover:bg-emerald-400"
                  >
                    <Mail className="h-4 w-4" />
                    Draft Cold Email
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'compose' && activeMatch && (
          <form
            onSubmit={handleTestSend}
            className="mx-auto max-w-3xl space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold">
                  {activeMatch.founderName} — {activeMatch.company}
                </h2>
                <p className="text-xs text-zinc-400">
                  Target address: {activeMatch.inferredEmail} ({activeMatch.verificationStatus})
                </p>
              </div>

              <div className="flex gap-1.5">
                {(['builder', 'concise', 'warm'] as EmailTone[]).map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleToneChange(t)}
                    className={`rounded-lg px-2.5 py-1 text-xs capitalize ${
                      tone === t
                        ? 'bg-emerald-500 text-zinc-950 font-medium'
                        : 'bg-zinc-800 text-zinc-300'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-400">
                Test Recipient (Your Email)
              </label>
              <input
                type="email"
                value={testEmail}
                onChange={e => setTestEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-400">Subject</label>
              <input
                type="text"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                required
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-400">
                Body ({body.trim().split(/\s+/).filter(Boolean).length} words)
              </label>
              <textarea
                rows={8}
                value={body}
                onChange={e => setBody(e.target.value)}
                required
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-sm leading-relaxed text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {sendFeedback && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{sendFeedback}</span>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="submit"
                className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-medium text-zinc-950 hover:bg-emerald-400"
              >
                <Send className="h-4 w-4" />
                Send Test Email
              </button>
            </div>
          </form>
        )}

        {activeTab === 'tracker' && (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6">
            <h2 className="mb-4 text-base font-semibold">Outreach Tracker</h2>
            {records.length === 0 ? (
              <p className="text-sm text-zinc-400">
                No outreach logged yet. Select a founder in Ranked Founders, draft an email, and send a test email.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-zinc-800 text-zinc-400">
                    <tr>
                      <th className="py-2.5 pr-4">Founder</th>
                      <th className="py-2.5 pr-4">Company</th>
                      <th className="py-2.5 pr-4">Test Recipient</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/70">
                    {records.map(rec => (
                      <tr key={rec.founderId}>
                        <td className="py-3 pr-4 font-medium text-white">{rec.founderName}</td>
                        <td className="py-3 pr-4 text-zinc-300">{rec.company}</td>
                        <td className="py-3 pr-4 font-mono text-zinc-400">{rec.testRecipient}</td>
                        <td className="py-3 pr-4">
                          <select
                            value={rec.status}
                            onChange={e =>
                              updateStatus(rec.founderId, e.target.value as OutreachStatus)
                            }
                            className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs text-emerald-400"
                          >
                            <option value="Drafted">Drafted</option>
                            <option value="Test Sent">Test Sent</option>
                            <option value="Replied">Replied</option>
                          </select>
                        </td>
                        <td className="py-3 text-zinc-400">{rec.updatedAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
