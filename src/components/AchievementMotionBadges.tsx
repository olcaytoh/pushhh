import React, { useEffect, useState } from 'react';
import { LazyMotion, domAnimation, m, MotionConfig } from 'motion/react';
import { BadgeTier, EarnedAchievementBadge } from '../utils/achievementBadges';

/**
 * Smartboard-Safe Motion Primitives
 * ---------------------------------
 * Performance guarantees for classroom interactive boards:
 * 1. ZERO infinite animations (no repeat: Infinity, no continuous CSS loops).
 * 2. GPU-composited properties ONLY (opacity, scale, x, y, rotate).
 * 3. Every entrance settles completely to idle within 0.35s - 0.75s (0% idle CPU/GPU).
 * 4. One-shot celebration burst unmounts automatically after 800ms.
 * 5. Wraps in <MotionConfig reducedMotion="user"> and minimal <LazyMotion features={domAnimation}>.
 */

const TIER_STYLES: Record<
  BadgeTier,
  { container: string; emojiBg: string; title: string; subtitle: string }
> = {
  gold: {
    container:
      'bg-gradient-to-br from-amber-500/25 via-yellow-500/15 to-amber-900/40 border-amber-300/70',
    emojiBg: 'bg-amber-400/25 border-amber-300/60',
    title: 'text-amber-100',
    subtitle: 'text-amber-200/85',
  },
  silver: {
    container:
      'bg-gradient-to-br from-sky-500/25 via-indigo-500/15 to-slate-900/50 border-sky-300/60',
    emojiBg: 'bg-sky-400/20 border-sky-300/50',
    title: 'text-sky-100',
    subtitle: 'text-sky-200/80',
  },
  bronze: {
    container:
      'bg-gradient-to-br from-emerald-500/20 via-teal-500/15 to-slate-900/50 border-emerald-400/50',
    emojiBg: 'bg-emerald-400/20 border-emerald-300/50',
    title: 'text-emerald-100',
    subtitle: 'text-emerald-200/80',
  },
  special: {
    container:
      'bg-gradient-to-br from-fuchsia-500/25 via-purple-500/20 to-indigo-950/60 border-fuchsia-300/70',
    emojiBg: 'bg-fuchsia-400/25 border-fuchsia-300/60',
    title: 'text-fuchsia-100',
    subtitle: 'text-fuchsia-200/85',
  },
};

// Precomputed 8 radial directions (no Math.random per render, minimal DOM nodes)
const BURST_POINTS = [
  { x: -72, y: -44, rotate: -25, color: '#fbbf24' },
  { x: -42, y: -70, rotate: 20, color: '#34d399' },
  { x: 0, y: -82, rotate: 0, color: '#fde047' },
  { x: 42, y: -70, rotate: -20, color: '#38bdf8' },
  { x: 72, y: -44, rotate: 25, color: '#f472b6' },
  { x: -64, y: 12, rotate: -35, color: '#a78bfa' },
  { x: 64, y: 12, rotate: 35, color: '#fb923c' },
  { x: 0, y: 34, rotate: 15, color: '#fde047' },
];

/**
 * One-shot GPU sparkle burst that automatically unmounts after 800ms
 * so zero compositor layers remain active while the victory screen is open.
 */
const OneShotSparkleBurst: React.FC<{ active: boolean }> = ({ active }) => {
  const [visible, setVisible] = useState(active);

  useEffect(() => {
    if (!active) {
      setVisible(false);
      return;
    }
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 820);
    return () => window.clearTimeout(timer);
  }, [active]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible z-40"
    >
      {BURST_POINTS.map((pt, idx) => (
        <m.span
          key={idx}
          initial={{ opacity: 0, scale: 0.25, x: 0, y: 0, rotate: 0 }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0.3, 1.15, 0.4],
            x: pt.x,
            y: pt.y,
            rotate: pt.rotate,
          }}
          transition={{
            duration: 0.68,
            delay: idx * 0.025,
            ease: 'easeOut',
          }}
          className="absolute w-2.5 h-2.5 rounded-sm"
          style={{ backgroundColor: pt.color }}
        />
      ))}
    </div>
  );
};

interface GameCelebrationStageProps {
  isVictory: boolean;
  celebrationKey: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Wraps the game-end celebration card/podium with a single crisp spring entrance
 * and a one-shot celebration sparkle burst on victory.
 */
export const GameCelebrationStage: React.FC<GameCelebrationStageProps> = ({
  isVictory,
  celebrationKey,
  children,
  className = '',
}) => {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <m.div
          key={celebrationKey}
          initial={{ opacity: 0, scale: 0.92, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            type: 'spring',
            stiffness: 320,
            damping: 26,
            mass: 0.85,
          }}
          className={`relative w-full flex flex-col items-center ${className}`}
        >
          <OneShotSparkleBurst active={isVictory} />
          {children}
        </m.div>
      </LazyMotion>
    </MotionConfig>
  );
};

interface GameTrophyMotionProps {
  emoji: string;
  label: string;
  isVictory: boolean;
  celebrationKey: string;
}

/**
 * Replaces infinite animate-bounce / animate-pulse trophies with a crisp
 * one-shot spring entrance that rests calmly at 0% CPU after ~550ms.
 */
export const GameTrophyMotion: React.FC<GameTrophyMotionProps> = ({
  emoji,
  label,
  isVictory,
  celebrationKey,
}) => {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <div
          key={celebrationKey}
          className="h-20 sm:h-24 flex flex-col items-center justify-center relative select-none"
        >
          <m.div
            initial={{ opacity: 0, scale: 0.35, rotate: isVictory ? -14 : 0, y: 10 }}
            animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
            transition={{
              type: 'spring',
              stiffness: 340,
              damping: 18,
              delay: 0.08,
            }}
            className="text-4xl sm:text-5xl leading-none drop-shadow-md"
          >
            {emoji}
          </m.div>
          <m.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.18, ease: 'easeOut' }}
            className={`font-black text-sm sm:text-base mt-1 drop-shadow-md ${
              isVictory ? 'text-amber-300' : 'text-amber-200'
            }`}
          >
            {label}
          </m.div>
        </div>
      </LazyMotion>
    </MotionConfig>
  );
};

interface GameVictoryBadgesProps {
  badges: EarnedAchievementBadge[];
  celebrationKey: string;
  compact?: boolean;
}

/**
 * Staggered one-shot achievement badge strip shown on the game completion overlay.
 */
export const GameVictoryBadges: React.FC<GameVictoryBadgesProps> = ({
  badges,
  celebrationKey,
  compact = false,
}) => {
  if (!badges.length) return null;

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <div
          key={celebrationKey}
          className={`flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 w-full max-w-lg ${
            compact ? 'mt-1' : 'mt-1.5'
          }`}
        >
          {badges.map((badge, idx) => {
            const style = TIER_STYLES[badge.tier];
            return (
              <m.div
                key={badge.id}
                initial={{ opacity: 0, scale: 0.72, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 340,
                  damping: 22,
                  delay: 0.14 + idx * 0.08,
                }}
                className={`flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl border shadow-md bg-slate-950/80 ${style.container}`}
              >
                <span
                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg border flex items-center justify-center text-sm sm:text-base shrink-0 ${style.emojiBg}`}
                >
                  {badge.emoji}
                </span>
                <div className="flex flex-col text-left leading-tight">
                  <span className={`text-[10px] sm:text-xs font-black tracking-wide ${style.title}`}>
                    {badge.title}
                  </span>
                  <span className={`text-[9px] sm:text-[10px] font-bold ${style.subtitle}`}>
                    {badge.subtitle}
                  </span>
                </div>
              </m.div>
            );
          })}
        </div>
      </LazyMotion>
    </MotionConfig>
  );
};

interface BadgeUnlockToastMotionProps {
  toastKey: string;
  children: React.ReactNode;
}

/**
 * Crisp one-shot pop-in for newly unlocked badge toast notifications
 * (replaces continuous animate-bounce so CPU drops to 0% after 0.45s).
 */
export const BadgeUnlockToastMotion: React.FC<BadgeUnlockToastMotionProps> = ({
  toastKey,
  children,
}) => {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <m.div
          key={toastKey}
          initial={{ opacity: 0, y: -24, scale: 0.88 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            type: 'spring',
            stiffness: 360,
            damping: 22,
          }}
          className="fixed top-16 sm:top-20 left-1/2 -translate-x-1/2 z-[99999] px-4 w-full max-w-md pointer-events-none"
        >
          {children}
        </m.div>
      </LazyMotion>
    </MotionConfig>
  );
};

interface StatsModalMotionShellProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Ultra-light one-shot entrance for the ModernStatsView modal container (240ms, GPU-only).
 */
export const StatsModalMotionShell: React.FC<StatsModalMotionShellProps> = ({
  children,
  className = '',
}) => {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <m.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          className={className}
        >
          {children}
        </m.div>
      </LazyMotion>
    </MotionConfig>
  );
};

interface StatsBadgeShelfProps {
  badges: EarnedAchievementBadge[];
  animationKey: string;
  heading?: string;
  compact?: boolean;
}

/**
 * Compact achievement badge shelf for ModernStatsView (grade overview)
 * and StudentTopicStatsDetail (individual student achievements).
 * Plays a crisp 0.35s staggered medal reveal once per mount/key change,
 * then settles completely to 0% idle CPU.
 */
export const StatsBadgeShelf: React.FC<StatsBadgeShelfProps> = ({
  badges,
  animationKey,
  heading = 'Kazanılan Başarı Rozetleri',
  compact = false,
}) => {
  if (!badges.length) return null;

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <div
          key={animationKey}
          className={`rounded-xl bg-slate-950/60 border border-amber-400/30 ${
            compact ? 'px-2.5 py-2' : 'px-3 py-2'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
              <span>🏅</span>
              <span>{heading}</span>
            </span>
            <span className="text-[9px] sm:text-[10px] font-bold text-purple-200/75">
              {badges.length} Rozet
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {badges.map((badge, idx) => {
              const style = TIER_STYLES[badge.tier];
              return (
                <m.div
                  key={badge.id}
                  initial={{ opacity: 0, scale: 0.82, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{
                    duration: 0.3,
                    delay: idx * 0.06,
                    ease: 'easeOut',
                  }}
                  className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border shadow-sm select-none ${style.container}`}
                >
                  <span
                    className={`w-5 h-5 sm:w-6 sm:h-6 rounded-md border flex items-center justify-center text-xs sm:text-sm shrink-0 ${style.emojiBg}`}
                  >
                    {badge.emoji}
                  </span>
                  <div className="flex flex-col leading-tight">
                    <span className={`text-[10px] sm:text-[11px] font-black ${style.title}`}>
                      {badge.title}
                    </span>
                    <span className={`text-[9px] font-semibold ${style.subtitle}`}>
                      {badge.subtitle}
                    </span>
                  </div>
                </m.div>
              );
            })}
          </div>
        </div>
      </LazyMotion>
    </MotionConfig>
  );
};
