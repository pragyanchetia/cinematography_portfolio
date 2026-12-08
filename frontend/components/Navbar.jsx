'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { HiOutlineMenuAlt4, HiX } from 'react-icons/hi';
import { FiArrowUpRight } from 'react-icons/fi';

const navItems = [
  { label: 'Featured', href: '/#featured' },
  { label: 'About', href: '/#about' },
  { label: 'Projects', href: '/#work', testId: 'workRoute' },
  { label: 'Reviews', href: '/#reviews' },
  { label: 'Contact', href: '/#contact' },
];

const Nav = () => {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const lastScrollYRef = useRef(0);
  const navLockUntilRef = useRef(0);

  useEffect(() => {
    const sectionIds = ['featured', 'about', 'work', 'reviews', 'contact'];
    let rafId = null;

    const evaluateScroll = () => {
      rafId = null;
      const currentY = Math.max(0, window.scrollY);
      const prevY = lastScrollYRef.current;
      const delta = currentY - prevY;

      setScrolled(currentY > 36);

      // Hide on scroll down, reveal on scroll up (keep visible near top or during anchor jump)
      if (currentY < 80 || performance.now() < navLockUntilRef.current) {
        setVisible(true);
      } else if (delta > 10 && currentY > 110) {
        setVisible(false);
        setIsOpen(false);
      } else if (delta < -6) {
        setVisible(true);
      }

      lastScrollYRef.current = currentY;

      if (pathname !== '/') {
        setActiveHash('');
        return;
      }

      if (currentY < 220) {
        setActiveHash('');
        return;
      }

      // Highlight Contact when scrolled to the bottom of the page
      const nearBottom =
        window.innerHeight + currentY >=
        document.documentElement.scrollHeight - 80;
      if (nearBottom) {
        setActiveHash('/#contact');
        return;
      }

      const triggerLine = Math.min(280, window.innerHeight * 0.36);
      let currentSection = '';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= triggerLine) {
            currentSection = `/#${id}`;
          }
        }
      }
      setActiveHash(currentSection);
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(evaluateScroll);
      }
    };

    lastScrollYRef.current = Math.max(0, window.scrollY);
    evaluateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  const handleNavClick = (e, href) => {
    setIsOpen(false);
    setVisible(true);
    if (pathname === '/' && href.startsWith('/#')) {
      const id = href.slice(2);
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        navLockUntilRef.current = performance.now() + 900;
        target.scrollIntoView({ behavior: 'smooth' });
        window.history.replaceState(null, '', href);
        setActiveHash(href);
      }
    }
  };

  const showBar = visible || isOpen;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
        showBar
          ? 'translate-y-0 opacity-100'
          : '-translate-y-[130%] opacity-0 pointer-events-none'
      }`}
    >
      <div
        className={`mx-auto px-4 tablet:px-8 laptop:px-14 transition-[max-width] duration-500 ease-out ${
          scrolled ? 'max-w-6xl' : 'max-w-7xl'
        }`}
      >
        <div
          className={`rounded-2xl backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 ${
            scrolled || pathname !== '/'
              ? 'mt-2.5 tablet:mt-3 px-5 tablet:px-6 py-2.5 bg-[#100d0e]/[0.78] border border-[#f6f2ec]/20 shadow-[0_18px_48px_rgba(0,0,0,0.58),inset_0_1px_0_rgba(246,242,236,0.12)]'
              : 'mt-4 tablet:mt-5 px-5 tablet:px-7 py-3.5 bg-[#120f10]/[0.52] border border-[#f6f2ec]/15 shadow-[inset_0_1px_0_rgba(246,242,236,0.1)]'
          }`}
        >
          <nav className="flex items-center justify-between">
            {/* Brand Logo */}
            <Link
              href="/"
              data-testid="home"
              className="group flex items-baseline gap-1 font-display text-lg tablet:text-xl font-bold tracking-[0.18em] text-white uppercase"
            >
              <span>CHINMOY</span>
              <span className="text-[10px] font-normal text-white/60 group-hover:text-white transition-colors align-super">
                ®
              </span>
            </Link>

            {/* Center Navigation Links */}
            <ul className="hidden laptop:flex items-center gap-1 rounded-full bg-white/[0.06] border border-white/10 px-2 py-1">
              {navItems.map((item) => {
                const isActive = activeHash === item.href;
                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      data-testid={item.testId}
                      onClick={(e) => handleNavClick(e, item.href)}
                      className={`px-4 py-1.5 rounded-full text-xs font-medium tracking-[0.08em] uppercase transition-all duration-300 inline-block ${
                        isActive
                          ? 'bg-white text-[#111114] shadow-[0_4px_14px_rgba(255,255,255,0.25)] scale-[1.02]'
                          : 'text-white/80 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Right Action */}
            <div className="hidden tablet:flex items-center">
              <a
                href="mailto:chinmoygogoi427@gmail.com?subject=Let's%20Connect"
                className="group inline-flex items-center gap-2 rounded-full bg-white text-[#111114] px-4 py-2 text-xs font-semibold tracking-[0.06em] uppercase hover:bg-white/90 transition-all duration-300 shadow-sm"
              >
                <span>Let&apos;s Talk</span>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#111114] text-white transition-transform duration-300 group-hover:rotate-45">
                  <FiArrowUpRight className="w-3 h-3" />
                </span>
              </a>
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              aria-label="Toggle navigation menu"
              data-testid="dropdownFunction"
              onClick={() => setIsOpen((prev) => !prev)}
              className="laptop:hidden flex h-10 w-10 items-center justify-center rounded-full bg-white/10 border border-white/15 text-white hover:bg-white/20 transition"
            >
              {isOpen ? (
                <HiX className="w-5 h-5" />
              ) : (
                <HiOutlineMenuAlt4 className="w-5 h-5" />
              )}
            </button>
          </nav>

          {/* Mobile Glass Dropdown */}
          {isOpen && (
            <div className="laptop:hidden mt-3 pt-3 border-t border-white/10">
              <ul className="flex flex-col gap-1.5">
                <li>
                  <Link
                    href="/"
                    onClick={() => setIsOpen(false)}
                    className="block rounded-xl px-4 py-2.5 text-sm font-medium tracking-wider uppercase text-white/85 hover:bg-white/10 hover:text-white transition"
                  >
                    Home
                  </Link>
                </li>
                {navItems.map((item) => {
                  const isActive = activeHash === item.href;
                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        onClick={(e) => handleNavClick(e, item.href)}
                        className={`block rounded-xl px-4 py-2.5 text-sm font-medium tracking-wider uppercase transition ${
                          isActive
                            ? 'bg-white text-[#111114] font-semibold'
                            : 'text-white/85 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="text-[11px] tracking-[0.18em] uppercase text-white/50">
                  Chawdang Chinmoy
                </span>
                <a
                  href="mailto:chinmoygogoi427@gmail.com?subject=Let's%20Connect"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#111114] px-4 py-2 text-xs font-semibold uppercase tracking-wider"
                >
                  Let&apos;s Talk <FiArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Nav;
