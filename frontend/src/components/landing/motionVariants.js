/**
 * Reusable Framer Motion variants for the InStock landing hero and sections.
 * Paired with <MotionConfig reducedMotion="user"> at the application root.
 */

export const HERO_EASE = [0.22, 1, 0.36, 1];

export const staggerContainer = (stagger = 0.09, delayChildren = 0.05) => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: stagger,
      delayChildren,
    },
  },
});

export const fadeUpItem = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: HERO_EASE,
    },
  },
};

export const scaleFadeIn = {
  hidden: { opacity: 0, scale: 0.94 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.7,
      ease: HERO_EASE,
    },
  },
};

export const routeLineVariant = (delay = 0.25) => ({
  hidden: { pathLength: 0, opacity: 0 },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 1.15, delay, ease: HERO_EASE },
      opacity: { duration: 0.4, delay },
    },
  },
});

export const scrollReveal = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: HERO_EASE,
    },
  },
};

export const cardHoverTransition = {
  type: 'spring',
  stiffness: 320,
  damping: 26,
};
