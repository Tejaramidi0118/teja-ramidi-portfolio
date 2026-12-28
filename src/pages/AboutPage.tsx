import { motion } from 'framer-motion';
import { ArrowUpRight, Code2, Cpu, GitCommit, Github, GraduationCap, MapPin, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ShuffleText } from '../components/animations/ShuffleText';
import { JourneyTimeline } from '../components/timeline/JourneyTimeline';
import { educationList } from '../data/education';
import { personalInfo } from '../data/personal';
import { githubUsername, leetcodeUsername } from '../data/social';
import { ENABLE_EMERALD_TIMELINE } from '../data/timeline';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { fetchGitHubStats } from '../services/githubService';
import type { GitHubStatsData, PageId } from '../types/portfolio';
import { MOTION_EASE } from '../utils/motion';

export function AboutPage({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const reducedMotion = useReducedMotion();
  const [stats, setStats] = useState<GitHubStatsData | null>(null);
  const [wispIndex, setWispIndex] = useState(0);

  useEffect(() => {
    let active = true;
    fetchGitHubStats(githubUsername).then((data) => {
      if (active) setStats(data);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (reducedMotion || !stats) return;
    const timer = window.setInterval(() => {
      setWispIndex((prev) => (prev + 1) % 28);
    }, 320);
    return () => window.clearInterval(timer);
  }, [reducedMotion, stats]);

  return (
    <>
      {ENABLE_EMERALD_TIMELINE && <JourneyTimeline onNavigate={onNavigate} />}
      <section className="mx-auto min-h-screen max-w-6xl px-4 pt-24 pb-36 sm:px-6 lg:px-8">
      {/* Editorial Bio & Vertical Education Timeline */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-[#D4AF64]" />
            <span className="font-mono-tech text-xs tracking-[0.22em] text-[#D4AF64] uppercase">
              About &amp; Education
            </span>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-[#F2FFF3] sm:text-5xl">
            <ShuffleText text={personalInfo.aboutHeading} />
          </h1>

          <div className="mt-6 space-y-4 text-base leading-relaxed text-[#A5B8AC] sm:text-lg">
            {personalInfo.aboutParagraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="glass-surface rounded-xl p-4">
              <div className="flex items-center gap-2 text-xs text-[#6E8577]">
                <MapPin className="h-3.5 w-3.5 text-[#A3FF85]" />
                <span className="font-mono-tech uppercase">Location</span>
              </div>
              <p className="mt-1.5 text-sm font-medium text-[#F2FFF3]">{personalInfo.location}</p>
            </div>
            <div className="glass-surface rounded-xl p-4">
              <div className="flex items-center gap-2 text-xs text-[#6E8577]">
                <Cpu className="h-3.5 w-3.5 text-[#36D67A]" />
                <span className="font-mono-tech uppercase">Focus</span>
              </div>
              <p className="mt-1.5 text-sm font-medium text-[#F2FFF3]">ML &amp; Generative AI</p>
            </div>
          </div>
        </div>

        {/* Right Column: Vertical Education Timeline */}
        <div className="lg:col-span-6">
          <div className="mb-5 flex items-center gap-2 text-xs text-[#A3FF85]">
            <GraduationCap className="h-4 w-4" />
            <span className="font-mono-tech tracking-widest uppercase">Education Timeline</span>
          </div>

          <div className="relative pl-7 sm:pl-9">
            {/* Animated Emerald Vertical Connector */}
            <motion.div
              aria-hidden="true"
              initial={reducedMotion ? false : { scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.85, ease: MOTION_EASE }}
              style={{ transformOrigin: 'top' }}
              className="absolute top-3 bottom-3 left-2.5 w-[2px] bg-gradient-to-b from-[#D4AF64] via-[#36D67A] to-[#087443] sm:left-3"
            />

            <div className="space-y-4">
              {educationList.map((edu, idx) => (
                <motion.article
                  key={edu.id}
                  initial={reducedMotion ? false : { opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.55, delay: idx * 0.12, ease: MOTION_EASE }}
                  className="glass-surface-elevated relative rounded-2xl border border-[#25432D] p-5 transition-colors hover:border-[#A3FF85]/50"
                >
                  {/* Subtle Golden Timeline Node */}
                  <span
                    aria-hidden="true"
                    className="absolute top-6 -left-[25px] flex h-4 w-4 items-center justify-center rounded-full border border-[#D4AF64] bg-[#050B08] shadow-[0_0_12px_rgba(212,175,100,0.55)] sm:-left-[30px]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF64]" />
                  </span>

                  <div className="flex items-start gap-3.5">
                    {edu.logoUrl ? (
                      <img
                        src={edu.logoUrl}
                        alt={edu.institution}
                        className="h-10 w-10 shrink-0 rounded-xl border border-[#25432D] bg-[#050B08] object-contain p-1"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#25432D] bg-[#102519]/90 text-[#A3FF85]"
                      >
                        <GraduationCap className="h-4 w-4" />
                      </div>
                    )}

                    <div className="min-w-0">
                      <h2 className="font-display text-base font-semibold text-[#F2FFF3] sm:text-lg">
                        {edu.institution}
                      </h2>
                      <p className="mt-1 text-sm font-medium text-[#D8FFC9]">{edu.credential}</p>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Integrated GitHub & Coding Activity */}
      {stats && (
        <div className="mt-14 space-y-6 border-t border-[#25432D]/70 pt-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="font-mono-tech text-xs tracking-[0.22em] text-[#D4AF64] uppercase">
                Open Source &amp; Coding Activity
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#F2FFF3] sm:text-3xl">
                GitHub &amp; LeetCode
              </h2>
            </div>

            <a
              href={`https://github.com/${githubUsername}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#25432D] bg-[#09140D] px-4 py-2 text-xs font-medium text-[#D8FFC9] transition-colors hover:border-[#A3FF85]/60"
            >
              <Github className="h-4 w-4 text-[#A3FF85]" />
              <span>@{githubUsername}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="glass-surface rounded-2xl p-5">
              <p className="font-mono-tech text-xs text-[#6E8577] uppercase">Public Repos</p>
              <p className="mt-2 font-display text-3xl font-bold text-[#F2FFF3]">
                {stats.publicRepos}
              </p>
            </div>
            <div className="glass-surface rounded-2xl p-5">
              <p className="font-mono-tech text-xs text-[#6E8577] uppercase">Total Stars</p>
              <p className="mt-2 font-display text-3xl font-bold text-[#A3FF85]">
                {stats.totalStars}
              </p>
            </div>
            <div className="glass-surface rounded-2xl p-5">
              <p className="font-mono-tech text-xs text-[#6E8577] uppercase">Followers</p>
              <p className="mt-2 font-display text-3xl font-bold text-[#F2FFF3]">
                {stats.followers}
              </p>
            </div>
            <a
              href={`https://leetcode.com/u/${leetcodeUsername}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-surface group rounded-2xl p-5 transition-colors hover:border-[#D4AF64]/60"
            >
              <div className="flex items-center justify-between">
                <p className="font-mono-tech text-xs text-[#D4AF64] uppercase">LeetCode</p>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#D4AF64]" />
              </div>
              <p className="mt-2 flex items-center gap-2 font-display text-xl font-semibold text-[#F2FFF3] group-hover:text-[#D8FFC9]">
                <Code2 className="h-5 w-5 text-[#A3FF85]" />
                <span>{leetcodeUsername}</span>
              </p>
            </a>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="glass-surface-elevated rounded-2xl p-6 lg:col-span-5">
              <h3 className="font-display text-lg font-semibold text-[#F2FFF3]">
                Most-Used Languages
              </h3>
              <div className="mt-4 space-y-3">
                {stats.topLanguages.map((lang) => (
                  <div key={lang.name}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="font-medium text-[#F2FFF3]">{lang.name}</span>
                      <span className="font-mono-tech text-[#A5B8AC]">
                        {lang.count} repos ({lang.percentage}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#050B08]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#087443] to-[#A3FF85]"
                        style={{ width: `${lang.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-surface-elevated rounded-2xl p-6 lg:col-span-7">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#F2FFF3]">
                    Activity Pulse
                  </h3>
                  <p className="mt-1 text-xs text-[#6E8577]">
                    {stats.source === 'live'
                      ? 'Live public event stream'
                      : 'Verified repository snapshot (live GitHub API rate-limited)'}
                  </p>
                </div>
                <GitCommit className="h-4 w-4 text-[#A3FF85]" />
              </div>

              <div
                aria-hidden="true"
                className="mt-4 grid grid-cols-14 gap-1.5 rounded-xl border border-[#25432D]/80 bg-[#050B08]/75 p-3"
              >
                {Array.from({ length: 28 }).map((_, idx) => {
                  const isWisp = !reducedMotion && idx === wispIndex;
                  const activeLevel = (idx + stats.recentEvents.length) % 4;
                  return (
                    <div
                      key={idx}
                      className={`h-3 w-full rounded-[3px] transition-all duration-300 ${
                        isWisp
                          ? 'bg-[#A3FF85] shadow-[0_0_10px_#A3FF85]'
                          : activeLevel === 0
                            ? 'bg-[#102519]'
                            : activeLevel === 1
                              ? 'bg-[#087443]/60'
                              : activeLevel === 2
                                ? 'bg-[#36D67A]/60'
                                : 'bg-[#A3FF85]/50'
                      }`}
                    />
                  );
                })}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {stats.selectedRepos.slice(0, 4).map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-lg border border-[#25432D]/70 bg-[#050B08]/60 px-3 py-2 text-xs transition-colors hover:border-[#A3FF85]/50"
                  >
                    <span className="truncate font-medium text-[#D8FFC9]">{repo.name}</span>
                    <span className="ml-2 inline-flex shrink-0 items-center gap-1 text-[#6E8577]">
                      <Star className="h-3 w-3 text-[#D4AF64]" />
                      {repo.stars}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      </section>
    </>
  );
}
