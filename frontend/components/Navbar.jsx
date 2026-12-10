'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { HiOutlineMenuAlt4, HiX } from 'react-icons/hi';
import { FiArrowUpRight } from 'react-icons/fi';
import { openMailModal } from '@/components/MailModal';

const navItems = [
  { label: 'Featured', href: '/#featured' },
  { label: 'About', href: '/#about' },
  { label: 'Projects', href: '/#work', testId: 'workRoute' },
  { label: 'Contact', href: '/#contact' },
];

const Nav = () => {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const headerRef = useRef(null);
  const lastScrollYRef = useRef(0);
  const navLockUntilRef = useRef(0);
  const visibleRef = useRef(true);
  const scrolledRef = useRef(false);

  // Close mobile popover when tapping outside
  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [isOpen]);

  // Zero-reflow scroll handler
  useEffect(() => {
    let rafId = null;

    const evaluateScroll = () => {
      rafId = null;
      const currentY = Math.max(0, window.scrollY);
      const prevY = lastScrollYRef.current;
      const delta = currentY - prevY;
      lastScrollYRef.current = currentY;

      const nextScrolled = currentY > 36;
      if (nextScrolled !== scrolledRef.current) {
        scrolledRef.current = nextScrolled;
        setScrolled(nextScrolled);
      }

      let nextVisible = visibleRef.current;
      if (currentY < 80 || performance.now() < navLockUntilRef.current) {
        nextVisible = true;
      } else if (delta > 10 && currentY > 110) {
        nextVisible = false;
        setIsOpen(false);
      } else if (delta < -6) {
        nextVisible = true;
      }

      if (nextVisible !== visibleRef.current) {
        visibleRef.current = nextVisible;
        setVisible(nextVisible);
      }

      if (pathname === '/' && currentY < 200) {
        setActiveHash((prev) => (prev === '' ? prev : ''));
      }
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

  // Passive IntersectionObserver for active nav link
  useEffect(() => {
    if (pathname !== '/' || typeof IntersectionObserver === 'undefined') {
      setActiveHash('');
      return;
    }

    const sectionIds = ['featured', 'about', 'work', 'contact'];
    const io = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 200) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHash(`/#${entry.target.id}`);
          }
        }
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: 0 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });

    return () => io.disconnect();
  }, [pathname]);

  const handleNavClick = (e, href) => {
    setIsOpen(false);
    visibleRef.current = true;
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
      ref={headerRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        showBar
          ? 'translate-y-0 opacity-100'
          : '-translate-y-[130%] opacity-0 pointer-events-none'
      }`}
    >
      <div
        className={`mx-auto px-2.5 min-[400px]:px-3.5 tablet:px-6 laptop:px-8 transition-[max-width] duration-500 ease-out ${
          scrolled ? 'max-w-6xl' : 'max-w-[90rem]'
        }`}
      >
        <div
          className={`liquid-glass-nav relative rounded-none transition-colors duration-300 ${
            scrolled || pathname !== '/'
              ? 'liquid-glass-nav-scrolled mt-1.5 md:mt-2.5 px-3.5 md:px-5 laptop:px-6 py-2 md:py-2.5'
              : 'mt-2 md:mt-3.5 laptop:mt-4 px-3.5 md:px-6 laptop:px-7 py-2 md:py-3 laptop:py-3.5'
          }`}
        >
          <nav className="flex items-center justify-between gap-2">
            {/* Brand Logo — scaled cleanly per device tier */}
            <Link
              href="/"
              data-testid="home"
              className="group flex items-baseline gap-0.5 font-display text-[15px] min-[390px]:text-base md:text-lg laptop:text-xl font-bold tracking-[0.16em] md:tracking-[0.18em] text-white uppercase"
            >
              <span>CHINMOY</span>
              <span className="text-[9px] md:text-[10px] font-normal text-white/60 group-hover:text-white transition-colors align-super">
                ®
              </span>
            </Link>

            {/* Center Navigation Links — shown on iPad (768px+), Laptop & Desktop */}
            <ul className="hidden md:flex items-center gap-0.5 laptop:gap-1 rounded-none bg-white/[0.06] border border-white/15 p-0.5 laptop:p-1 shadow-[inset_1px_1px_0_rgba(255,255,255,0.16)]">
              {navItems.map((item) => {
                const isActive = activeHash === item.href;
                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      data-testid={item.testId}
                      onClick={(e) => handleNavClick(e, item.href)}
                      className={`px-2.5 lg:px-4 py-1 lg:py-1.5 rounded-none text-[11px] laptop:text-xs font-medium tracking-[0.07em] laptop:tracking-[0.08em] uppercase transition-colors duration-200 inline-block ${
                        isActive
                          ? 'bg-white text-[#111114]'
                          : 'text-white/80 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Right Action — shown on iPad (768px+), Laptop & Desktop */}
            <div className="hidden md:flex items-center">
              <button
                type="button"
                onClick={openMailModal}
                className="group inline-flex items-center gap-2 laptop:gap-2.5 rounded-none bg-white text-[#111114] pl-3 laptop:pl-4 pr-1.5 laptop:pr-2 py-1.5 laptop:py-2 text-[11px] laptop:text-xs font-semibold tracking-[0.06em] uppercase hover:bg-[#e6bfa3] transition-colors duration-200 shadow-sm cursor-pointer"
              >
                <span>Let&apos;s Talk</span>
                <span className="flex h-4 w-4 laptop:h-5 laptop:w-5 items-center justify-center rounded-none bg-[#111114] text-white transition-transform duration-300 group-hover:rotate-45">
                  <FiArrowUpRight className="w-2.5 h-2.5 laptop:w-3 laptop:h-3" />
                </span>
              </button>
            </div>

            {/* Mobile-Only Compact Menu Button (< 768px) */}
            <button
              type="button"
              aria-label="Toggle navigation menu"
              data-testid="dropdownFunction"
              onClick={() => setIsOpen((prev) => !prev)}
              className="md:hidden liquid-glass-btn flex h-8 w-8 items-center justify-center rounded-none text-white hover:bg-white/20 transition"
            >
              {isOpen ? (
                <HiX className="w-4 h-4" />
              ) : (
                <HiOutlineMenuAlt4 className="w-4 h-4" />
              )}
            </button>
          </nav>

          {/* Compact Floating Right-Aligned Mobile Dropdown Popover (doesn't stretch the header across the screen) */}
          {isOpen && (
            <div className="md:hidden liquid-glass-nav liquid-glass-nav-scrolled absolute right-0 top-full mt-1.5 w-48 p-2 z-50">
              <ul className="flex flex-col gap-0.5">
                <li>
                  <Link
                    href="/"
                    onClick={() => setIsOpen(false)}
                    className="block rounded-none px-3 py-2 text-xs font-medium tracking-[0.15em] uppercase text-white/85 hover:bg-white/10 hover:text-white transition"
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
                        className={`block rounded-none px-3 py-2 text-xs font-medium tracking-[0.15em] uppercase transition ${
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

              <div className="mt-1.5 pt-1.5 border-t border-white/15">
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    openMailModal();
                  }}
                  className="w-full flex items-center justify-between rounded-none bg-white text-[#111114] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-[#e6bfa3] transition cursor-pointer"
                >
                  <span>Let&apos;s Talk</span>
                  <FiArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Nav;
