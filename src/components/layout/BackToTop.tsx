'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { sanitizeBackToTop } from '@/lib/site-defaults';
import { useSiteContent } from '@/lib/site-store';

export default function BackToTop() {
  const pathname = usePathname();
  const { content } = useSiteContent();
  const cfg = sanitizeBackToTop(content.backToTop);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!cfg.enabled) return;
    const handleScroll = () => {
      setIsVisible(window.scrollY > cfg.threshold);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [cfg.enabled, cfg.threshold]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  if (pathname?.startsWith("/admin") || !cfg.enabled) {
    return null;
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          type="button"
          onClick={scrollToTop}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.2 }}
          aria-label="Back to top"
          style={{ backgroundColor: cfg.bgColor, color: cfg.iconColor }}
          className="fixed bottom-24 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center justify-center w-12 h-12 rounded-full shadow-lg hover:opacity-90 transition-opacity duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-900 cursor-pointer"
        >
          <ArrowUp className="w-5 h-5" aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
