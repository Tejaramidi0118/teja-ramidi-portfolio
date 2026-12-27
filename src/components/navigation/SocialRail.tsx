import { motion } from 'framer-motion';
import { Code2, Github, Linkedin, Mail } from 'lucide-react';
import { socialLinks } from '../../data/social';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const iconMap = {
  github: Github,
  linkedin: Linkedin,
  leetcode: Code2,
  email: Mail,
};

export function SocialRail() {
  const reducedMotion = useReducedMotion();

  return (
    <aside
      aria-label="Social links"
      className="fixed bottom-8 left-6 z-30 hidden flex-col items-center gap-3 xl:flex"
    >
      {socialLinks.map((link) => {
        const Icon = iconMap[link.id];
        return (
          <motion.a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${link.label} (${link.handle})`}
            whileHover={reducedMotion ? undefined : { y: -3, scale: 1.08 }}
            whileTap={reducedMotion ? undefined : { scale: 0.95 }}
            className="group relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#25432D] bg-[#09140D]/80 text-[#A5B8AC] backdrop-blur-md transition-colors hover:border-[#A3FF85]/60 hover:text-[#A3FF85]"
          >
            <Icon className="h-4 w-4" />
            <span className="font-mono-tech pointer-events-none absolute left-12 whitespace-nowrap rounded-lg border border-[#25432D] bg-[#050B08]/95 px-2.5 py-1 text-[11px] text-[#D8FFC9] opacity-0 transition-opacity group-hover:opacity-100">
              {link.label}
            </span>
          </motion.a>
        );
      })}
      <span className="h-14 w-px bg-gradient-to-b from-[#36D67A]/60 to-transparent" />
    </aside>
  );
}
