import { motion } from 'framer-motion';
import { useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface MagneticButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  className?: string;
  ariaLabel?: string;
  target?: string;
  rel?: string;
  download?: string;
}

export function MagneticButton({
  children,
  href,
  onClick,
  variant = 'primary',
  className = '',
  ariaLabel,
  target,
  rel,
  download,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.18;
    setOffset({ x, y });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const variantClasses = {
    primary:
      'bg-[#A3FF85] text-[#050B08] font-semibold hover:bg-[#D8FFC9] shadow-[0_0_28px_-6px_rgba(163,255,133,0.55)] border border-[#A3FF85]',
    secondary:
      'bg-[#102519]/80 text-[#F2FFF3] border border-[#25432D] hover:border-[#A3FF85]/60 hover:bg-[#102519] hover:text-[#D8FFC9]',
    ghost:
      'bg-transparent text-[#A5B8AC] border border-[#25432D]/80 hover:border-[#D4AF64]/60 hover:text-[#F2FFF3]',
  }[variant];

  const baseClasses = `inline-flex items-center justify-center gap-2.5 rounded-full px-5 py-2.5 text-sm tracking-wide transition-colors duration-200 cursor-pointer select-none ${variantClasses} ${className}`;

  const content = (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 320, damping: 22, mass: 0.4 }}
      className="inline-block"
    >
      {href ? (
        <a
          href={href}
          className={baseClasses}
          aria-label={ariaLabel}
          target={target}
          rel={rel}
          download={download}
        >
          {children}
        </a>
      ) : (
        <button type="button" onClick={onClick} className={baseClasses} aria-label={ariaLabel}>
          {children}
        </button>
      )}
    </motion.div>
  );

  return content;
}
