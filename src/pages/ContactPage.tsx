import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, Code2, Copy, Github, Linkedin, Mail } from 'lucide-react';
import { useState } from 'react';
import { emitCompanionReaction } from '../companion/hooks/usePageReactions';
import { ShuffleText } from '../components/animations/ShuffleText';
import { TRMonogram } from '../components/common/TRMonogram';
import { personalInfo } from '../data/personal';
import { socialLinks } from '../data/social';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { MOTION_EASE } from '../utils/motion';

export function ContactPage() {
  const reducedMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const year = new Date().getFullYear();

  const handleCopyEmail = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!personalInfo.email) return;
    let success = false;
    try {
      await navigator.clipboard.writeText(personalInfo.email);
      success = true;
    } catch {
      try {
        const input = document.createElement('textarea');
        input.value = personalInfo.email;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        success = document.execCommand('copy');
        document.body.removeChild(input);
      } catch {
        success = false;
      }
    }
    if (success) {
      setCopied(true);
      emitCompanionReaction({ type: 'email-copied' });
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const iconMap = {
    github: Github,
    linkedin: Linkedin,
    leetcode: Code2,
  };

  const emailLink = socialLinks.find((l) => l.id === 'email');

  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center px-4 pt-24 pb-32 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-80 bg-[radial-gradient(ellipse_at_bottom,rgba(54,214,122,0.12)_0%,transparent_70%)]"
      />

      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: MOTION_EASE }}
        className="glass-surface-elevated relative w-full max-w-3xl rounded-3xl border border-[#25432D] p-8 text-center sm:p-12"
      >
        <span className="font-mono-tech text-xs tracking-[0.24em] text-[#D4AF64] uppercase">
          Connect
        </span>

        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#F2FFF3] sm:text-5xl">
          <ShuffleText text="Let's Build Something Intelligent" />
          <span className="text-[#A3FF85]">.</span>
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#A5B8AC] sm:text-lg">
          I&apos;m interested in AI engineering, machine learning, intelligent applications and
          meaningful collaborations.
        </p>

        {/* Primary Social Links */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {socialLinks
            .filter((link) => link.id !== 'email')
            .map((link) => {
              const Icon = iconMap[link.id as keyof typeof iconMap];
              return (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#25432D] bg-[#09140D] px-5 py-2.5 text-sm font-medium text-[#F2FFF3] transition-all hover:-translate-y-0.5 hover:border-[#A3FF85]/65 hover:text-[#A3FF85]"
                >
                  <Icon className="h-4 w-4 text-[#A3FF85]" />
                  <span>{link.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#6E8577]" />
                </a>
              );
            })}
        </div>

        {/* Dedicated Email Compose Card + Separate Copy Button */}
        {emailLink && personalInfo.email && (
          <div className="mx-auto mt-5 flex max-w-lg flex-col items-center gap-2.5">
            <div className="flex w-full items-center justify-between gap-2 rounded-2xl border border-[#25432D] bg-[#09140D]/90 p-2 transition-colors hover:border-[#A3FF85]/55">
              <a
                href={emailLink.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Compose email to ${personalInfo.email} in Gmail`}
                className="group flex min-w-0 flex-1 items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-[#102519]/60"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#25432D] bg-[#102519] text-[#A3FF85]">
                  <Mail className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="font-mono-tech block text-[10px] tracking-wider text-[#6E8577] uppercase">
                    Email · Opens Gmail
                  </span>
                  <span className="block truncate text-sm font-medium text-[#F2FFF3] group-hover:text-[#A3FF85]">
                    {personalInfo.email}
                  </span>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#6E8577] transition-colors group-hover:text-[#A3FF85]" />
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#D4AF64]/45 bg-[#102519] px-3.5 py-2.5 text-xs font-medium text-[#D4AF64] transition-colors hover:border-[#D4AF64] hover:bg-[#D4AF64]/10 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#A3FF85]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>Copy</span>
              </button>
            </div>

            <div className="h-5" aria-live="polite">
              <AnimatePresence>
                {copied && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="font-mono-tech inline-flex items-center gap-1.5 text-xs text-[#A3FF85]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Email copied!</span>
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-col items-center justify-center gap-2 border-t border-[#25432D]/70 pt-6">
          <TRMonogram size={28} />
          <p className="font-mono-tech text-xs text-[#6E8577]">
            &copy; {year} {personalInfo.name} · {personalInfo.location}
          </p>
        </div>
      </motion.div>
    </section>
  );
}
