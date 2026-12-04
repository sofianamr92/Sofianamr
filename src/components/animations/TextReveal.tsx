import React, { useMemo, useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { useLanguage } from '../../context/LanguageContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { MOTION_EASE } from './MotionPrimitives';

function chunkWordsForWriting(words: string[]): string[] {
  if (words.length <= 14) return words;
  const maxChunks = 12;
  const groupSize = Math.ceil(words.length / maxChunks);
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += groupSize) {
    chunks.push(words.slice(i, i + groupSize).join(' '));
  }
  return chunks;
}

function getBidiRunDir(text: string, effectiveRtl: boolean): 'rtl' | 'ltr' | undefined {
  const hasArabic = /[\u0600-\u06FF]/.test(text);
  const hasLatin = /[A-Za-z]/.test(text);
  if (effectiveRtl && !hasArabic && hasLatin) return 'ltr';
  if (!effectiveRtl && hasArabic && !hasLatin) return 'rtl';
  return undefined;
}

interface WriteTextProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div';
  className?: string;
  delay?: number;
  wordDelay?: number;
  immediate?: boolean;
  dir?: 'rtl' | 'ltr' | 'auto';
}

/**
 * Snappy progressive writing reveal.
 * Splits by spaces (grouped into compact phrases for long paragraphs) so Arabic ligatures
 * stay 100% intact and long blocks finish writing quickly without DOM bloat.
 */
export const WriteText: React.FC<WriteTextProps> = ({
  text,
  as = 'span',
  className = '',
  delay = 0,
  wordDelay,
  immediate = false,
  dir,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, {
    once: true,
    amount: 'some',
    margin: '0px 0px 90px 0px',
  });
  const shouldShow = immediate || inView;
  const reducedMotion = useReducedMotion();
  const { isRtl } = useLanguage();

  const segments = useMemo(() => {
    const words = text.trim().split(/\s+/).filter(Boolean);
    return chunkWordsForWriting(words);
  }, [text]);

  const step = useMemo(() => {
    if (typeof wordDelay === 'number') return Math.min(wordDelay, 0.045);
    if (segments.length <= 1) return 0;
    if (segments.length <= 6) return 0.032;
    if (segments.length <= 14) return 0.02;
    return Math.min(0.018, 0.22 / (segments.length - 1));
  }, [wordDelay, segments.length]);

  const Component = as;
  const effectiveRtl = dir === 'rtl' ? true : dir === 'ltr' ? false : isRtl;
  const innerRunDir = getBidiRunDir(text, effectiveRtl);

  if (reducedMotion) {
    return (
      <Component dir={dir} className={className}>
        {text}
      </Component>
    );
  }

  const wordNodes = segments.map((segment, idx) => (
    <React.Fragment key={`${text.slice(0, 12)}-${idx}`}>
      <motion.span
        initial={{ opacity: 0, x: effectiveRtl ? -6 : 6, y: 4 }}
        animate={
          shouldShow
            ? { opacity: 1, x: 0, y: 0 }
            : { opacity: 0, x: effectiveRtl ? -6 : 6, y: 4 }
        }
        transition={{
          duration: 0.22,
          delay: Math.min(delay, 0.14) + idx * step,
          ease: MOTION_EASE,
        }}
        className="inline-block"
      >
        {segment}
      </motion.span>
      {idx < segments.length - 1 ? ' ' : null}
    </React.Fragment>
  ));

  return (
    <Component ref={ref as React.RefObject<never>} dir={dir} className={className}>
      {innerRunDir ? (
        <span dir={innerRunDir} className="inline-block">
          {wordNodes}
        </span>
      ) : (
        wordNodes
      )}
    </Component>
  );
};

interface GoldToInkHeadlineProps {
  text: string;
  className?: string;
  delay?: number;
}

/**
 * Writes words progressively in golden amber (#D98E2B) and sweeps each word
 * into deep black (#1A1A1A), creating a snappy golden ink wave inside the text itself.
 */
export const GoldToInkHeadline: React.FC<GoldToInkHeadlineProps> = ({
  text,
  className = '',
  delay = 0.02,
}) => {
  const ref = useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref, {
    once: true,
    amount: 'some',
    margin: '0px 0px 60px 0px',
  });
  const reducedMotion = useReducedMotion();
  const { isRtl } = useLanguage();

  const words = useMemo(() => text.trim().split(/\s+/).filter(Boolean), [text]);

  if (reducedMotion) {
    return <h2 className={`text-[#1A1A1A] ${className}`}>{text}</h2>;
  }

  return (
    <h2 ref={ref} className={className}>
      {words.map((word, idx) => {
        const wordStart = delay + idx * 0.045;
        return (
          <React.Fragment key={`${text.slice(0, 12)}-${idx}-${word}`}>
            <motion.span
              initial={{
                opacity: 0,
                x: isRtl ? -8 : 8,
                y: 5,
                color: '#D98E2B',
              }}
              animate={
                inView
                  ? {
                      opacity: 1,
                      x: 0,
                      y: 0,
                      color: ['#D98E2B', '#D98E2B', '#1A1A1A'],
                    }
                  : {
                      opacity: 0,
                      x: isRtl ? -8 : 8,
                      y: 5,
                      color: '#D98E2B',
                    }
              }
              transition={{
                opacity: { duration: 0.2, delay: wordStart, ease: MOTION_EASE },
                x: { duration: 0.24, delay: wordStart, ease: MOTION_EASE },
                y: { duration: 0.24, delay: wordStart, ease: MOTION_EASE },
                color: {
                  duration: 0.58,
                  delay: wordStart,
                  times: [0, 0.42, 1],
                  ease: MOTION_EASE,
                },
              }}
              className="inline-block"
            >
              {word}
            </motion.span>
            {idx < words.length - 1 ? ' ' : null}
          </React.Fragment>
        );
      })}
    </h2>
  );
};

interface TextRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  immediate?: boolean;
}

export const TextReveal: React.FC<TextRevealProps> = ({
  children,
  delay = 0,
  className = '',
  immediate = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(containerRef, {
    once: true,
    amount: 'some',
    margin: '0px 0px 80px 0px',
  });
  const shouldShow = immediate || inView;
  const reducedMotion = useReducedMotion();
  const { isRtl } = useLanguage();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  if (React.isValidElement<{ children?: React.ReactNode; className?: string }>(children)) {
    const innerText = children.props?.children;
    if (typeof innerText === 'string') {
      const words = innerText.trim().split(/\s+/).filter(Boolean);
      const segments = chunkWordsForWriting(words);
      const step =
        segments.length <= 1
          ? 0
          : segments.length <= 6
          ? 0.032
          : Math.min(0.022, 0.22 / (segments.length - 1));
      const innerRunDir = getBidiRunDir(innerText, isRtl);

      const segmentNodes = segments.map((segment, idx) => (
        <React.Fragment key={`${innerText.slice(0, 10)}-${idx}`}>
          <span className="inline-block overflow-hidden align-bottom py-[0.14em] -my-[0.14em]">
            <motion.span
              initial={{ opacity: 0, y: '100%' }}
              animate={
                shouldShow
                  ? { opacity: 1, y: '0%' }
                  : { opacity: 0, y: '100%' }
              }
              transition={{
                duration: 0.42,
                delay: Math.min(delay, 0.14) + idx * Math.min(step, 0.028),
                ease: MOTION_EASE,
              }}
              className="inline-block"
            >
              {segment}
            </motion.span>
          </span>
          {idx < segments.length - 1 ? ' ' : null}
        </React.Fragment>
      ));

      return (
        <div ref={containerRef} className={className}>
          {React.cloneElement(
            children,
            undefined,
            innerRunDir ? (
              <span dir={innerRunDir} className="inline-block">
                {segmentNodes}
              </span>
            ) : (
              segmentNodes
            )
          )}
        </div>
      );
    }
  }

  return (
    <div ref={containerRef} className={`overflow-hidden py-0.5 -my-0.5 ${className}`}>
      <motion.div
        initial={{
          opacity: 0,
          y: 8,
          clipPath: isRtl ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)',
        }}
        animate={
          shouldShow
            ? { opacity: 1, y: 0, clipPath: 'inset(0 0% 0 0%)' }
            : {
                opacity: 0,
                y: 8,
                clipPath: isRtl ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)',
              }
        }
        transition={{
          duration: 0.34,
          delay: Math.min(delay, 0.12),
          ease: MOTION_EASE,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
};
