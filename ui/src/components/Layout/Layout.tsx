import React, { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@utils/classnames';

interface LayoutProps {
  children: ReactNode;
  className?: string;
  /**
   * Whether to apply safe area insets for mobile devices
   * @default true
   */
  safeArea?: boolean;
  /**
   * Whether to apply a max-width container
   * @default true
   */
  container?: boolean;
  /**
   * Whether to apply a background color
   * @default true
   */
  background?: boolean;
  /**
   * Whether to apply padding
   * @default true
   */
  padding?: boolean;
  /**
   * Animation variant
   * @default 'fade'
   */
  animation?: 'none' | 'fade' | 'slide' | 'scale';
}

/**
 * Main layout wrapper providing consistent structure, responsive breakpoints,
 * and safe area management for mobile devices.
 */
export const Layout: React.FC<LayoutProps> = ({
  children,
  className,
  safeArea = true,
  container = true,
  background = true,
  padding = true,
  animation = 'fade',
}) => {
  const animationVariants = {
    none: {},
    fade: {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
    },
    slide: {
      initial: { y: 20, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: { y: -20, opacity: 0 },
    },
    scale: {
      initial: { scale: 0.95, opacity: 0 },
      animate: { scale: 1, opacity: 1 },
      exit: { scale: 0.95, opacity: 0 },
    },
  };

  const layoutClasses = cn(
    'min-h-screen w-full',
    safeArea && 'safe-area',
    background && 'bg-background',
    padding && 'p-4 md:p-6',
    className
  );

  const contentClasses = cn(
    'w-full h-full',
    container && 'max-w-7xl mx-auto'
  );

  const MotionComponent = animation === 'none' ? 'div' : motion.div;

  return (
    <MotionComponent
      className={layoutClasses}
      {...(animation !== 'none' && {
        initial: 'initial',
        animate: 'animate',
        exit: 'exit',
        variants: animationVariants[animation],
        transition: { duration: 0.3, ease: 'easeOut' },
      })}
    >
      <div className={contentClasses}>
        {children}
      </div>
    </MotionComponent>
  );
};

/**
 * Header component for layout
 */
export const LayoutHeader: React.FC<{
  children: ReactNode;
  className?: string;
  sticky?: boolean;
}> = ({ children, className, sticky = false }) => {
  return (
    <header
      className={cn(
        'w-full py-4 border-b border-border',
        sticky && 'sticky top-0 z-30 bg-surface/80 backdrop-blur-sm',
        className
      )}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        {children}
      </div>
    </header>
  );
};

/**
 * Footer component for layout
 */
export const LayoutFooter: React.FC<{
  children: ReactNode;
  className?: string;
}> = ({ children, className }) => {
  return (
    <footer
      className={cn(
        'w-full py-6 border-t border-border mt-auto',
        className
      )}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        {children}
      </div>
    </footer>
  );
};

/**
 * Sidebar component for layout
 */
export const LayoutSidebar: React.FC<{
  children: ReactNode;
  className?: string;
  position?: 'left' | 'right';
  width?: 'sm' | 'md' | 'lg' | 'auto';
}> = ({ children, className, position = 'left', width = 'md' }) => {
  const widthClasses = {
    sm: 'w-64',
    md: 'w-80',
    lg: 'w-96',
    auto: 'w-auto',
  };

  return (
    <aside
      className={cn(
        'h-full border-border',
        position === 'left' ? 'border-r' : 'border-l',
        widthClasses[width],
        className
      )}
    >
      {children}
    </aside>
  );
};

/**
 * Main content area component
 */
export const LayoutContent: React.FC<{
  children: ReactNode;
  className?: string;
  scrollable?: boolean;
}> = ({ children, className, scrollable = true }) => {
  return (
    <main
      className={cn(
        'flex-1',
        scrollable && 'overflow-y-auto',
        className
      )}
    >
      {children}
    </main>
  );
};

/**
 * Grid layout component
 */
export const LayoutGrid: React.FC<{
  children: ReactNode;
  className?: string;
  cols?: 1 | 2 | 3 | 4 | 5 | 6;
  gap?: 'none' | 'sm' | 'md' | 'lg';
}> = ({ children, className, cols = 1, gap = 'md' }) => {
  const gridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
    5: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-5',
    6: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6',
  };

  const gridGap = {
    none: 'gap-0',
    sm: 'gap-2',
    md: 'gap-4',
    lg: 'gap-6',
  };

  return (
    <div
      className={cn(
        'grid',
        gridCols[cols],
        gridGap[gap],
        className
      )}
    >
      {children}
    </div>
  );
};
