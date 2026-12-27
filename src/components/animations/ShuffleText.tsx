import { useEffect, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface ShuffleTextProps {
  text: string;
  className?: string;
  delay?: number;
}

const GLYPHS = 'TR01_AI<>/{}[]$#EMERALD';

export function ShuffleText({ text, className = '', delay = 0 }: ShuffleTextProps) {
  const reducedMotion = useReducedMotion();
  const [value, setValue] = useState(text);

  useEffect(() => {
    if (reducedMotion) {
      setValue(text);
      return;
    }

    let frame = 0;
    let intervalId = 0;
    // Resolve within ~480ms regardless of heading length
    const step = Math.max(0.65, text.length / 16);

    const timeoutId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        frame += step;
        setValue(
          text
            .split('')
            .map((char, index) => {
              if (char === ' ') return ' ';
              return index < frame ? char : GLYPHS[(index + Math.floor(frame * 2)) % GLYPHS.length];
            })
            .join(''),
        );

        if (frame >= text.length + 1) {
          window.clearInterval(intervalId);
          setValue(text);
        }
      }, 28);
    }, delay);

    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
    };
  }, [delay, text, reducedMotion]);

  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{value}</span>
    </span>
  );
}
