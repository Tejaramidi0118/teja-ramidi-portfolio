import { motion } from 'framer-motion';
import { Award, FolderCode, House, Layers, Mail, User } from 'lucide-react';
import type { PageId } from '../../types/portfolio';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface NavDockItem {
  id: PageId;
  label: string;
  icon: typeof House;
}

const ALL_ITEMS: NavDockItem[] = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'about', label: 'About', icon: User },
  { id: 'skills', label: 'Skills', icon: Layers },
  { id: 'projects', label: 'Projects', icon: FolderCode },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'contact', label: 'Contact', icon: Mail },
];

interface NavDockProps {
  active: PageId;
  onChange: (page: PageId) => void;
  hasCertificates?: boolean;
}

export function NavDock({ active, onChange, hasCertificates = false }: NavDockProps) {
  const reducedMotion = useReducedMotion();
  const items = hasCertificates ? ALL_ITEMS : ALL_ITEMS.filter((i) => i.id !== 'certificates');

  return (
    <nav
      aria-label="Primary navigation dock"
      className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 pb-[env(safe-area-inset-bottom)] sm:bottom-6"
    >
      <div className="glass-surface-elevated flex items-center gap-1 rounded-full border border-[#25432D]/90 px-2.5 py-2 shadow-[0_20px_50px_rgba(0,0,0,0.75)] sm:gap-2 sm:px-3.5">
        {items.map((item) => {
          const Icon = item.icon;
          const selected = active === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              aria-current={selected ? 'page' : undefined}
              aria-label={item.label}
              whileHover={reducedMotion ? undefined : { y: -4, scale: 1.08 }}
              whileTap={reducedMotion ? undefined : { scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              className={`group relative flex flex-col items-center justify-center rounded-full px-3 py-2 transition-colors cursor-pointer sm:px-4 ${
                selected
                  ? 'bg-[#102519] text-[#A3FF85]'
                  : 'text-[#A5B8AC] hover:bg-[#102519]/50 hover:text-[#F2FFF3]'
              }`}
            >
              <Icon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={selected ? 2.3 : 1.8} />

              {/* Animated hover tooltip */}
              <span className="font-mono-tech pointer-events-none absolute -top-9 rounded-lg border border-[#25432D] bg-[#050B08]/95 px-2.5 py-1 text-[10px] tracking-wider text-[#D8FFC9] uppercase opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
                {item.label}
              </span>

              {/* Active light-green indicator */}
              {selected && (
                <motion.span
                  layoutId="navdock-active-indicator"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute bottom-0.5 h-[2.5px] w-5 rounded-full bg-gradient-to-r from-[#A3FF85] to-[#D4AF64]"
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
