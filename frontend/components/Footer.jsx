import Link from 'next/link';
import {
  BiLogoInstagram,
  BiLogoLinkedin,
  BiLogoYoutube,
} from 'react-icons/bi';

const Footer = () => {
  return (
    <footer className="liquid-glass-footer relative z-10 w-full rounded-none text-white/65">
      <div className="max-w-7xl mx-auto px-3.5 min-[390px]:px-4 tablet:px-6 md:px-8 laptop:px-12 desktop:px-14 py-8 tablet:py-11 laptop:py-14 desktop:py-16">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5 md:gap-7 laptop:gap-8 pb-6 tablet:pb-8 laptop:pb-10 border-b border-white/15">
          <div>
            <Link
              href="/"
              className="font-display text-lg min-[390px]:text-xl laptop:text-2xl font-bold tracking-[0.18em] text-white uppercase"
            >
              CHAWDANG CHINMOY
            </Link>
            <p className="mt-1.5 text-[10.5px] tablet:text-xs tracking-[0.2em] uppercase text-white/50">
              Enthusiast Filmmaker
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 min-[390px]:gap-5 laptop:gap-6 text-[11px] laptop:text-xs uppercase tracking-[0.15em] laptop:tracking-[0.16em]">
            <Link href="/" className="hover:text-white transition">
              Home
            </Link>
            <Link href="/#featured" className="hover:text-white transition">
              Featured
            </Link>
            <Link href="/#about" className="hover:text-white transition">
              About
            </Link>
            <Link href="/Mywork" className="hover:text-white transition">
              All Work
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="https://www.instagram.com/chawdangchinmoy?knvt=a3FqdXVwNHYwdzlm"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="liquid-glass-btn flex h-8 w-8 md:h-9 md:w-9 items-center justify-center rounded-none text-white/80 hover:bg-white hover:text-[#111114] transition"
            >
              <BiLogoInstagram className="w-4 h-4" />
            </a>
            <a
              href="https://www.linkedin.com/in/chinmoygogoi?utm_source=share_via&utm_content=profile&utm_medium=member_android"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="liquid-glass-btn flex h-8 w-8 md:h-9 md:w-9 items-center justify-center rounded-none text-white/80 hover:bg-white hover:text-[#111114] transition"
            >
              <BiLogoLinkedin className="w-4 h-4" />
            </a>
            <a
              href="https://www.youtube.com/@Saruwachiga"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="liquid-glass-btn flex h-8 w-8 md:h-9 md:w-9 items-center justify-center rounded-none text-white/80 hover:bg-white hover:text-[#111114] transition"
            >
              <BiLogoYoutube className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="pt-5 tablet:pt-7 laptop:pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-[11px] tablet:text-xs text-white/45">
          <p>&copy; {new Date().getFullYear()} Chawdang Chinmoy. All rights reserved.</p>
          <p>
            Designed &amp; developed by{' '}
            <a
              href="mailto:pragyanchetia22@gmail.com?subject=For%20Work%20Purpose"
              className="text-white/80 hover:text-white underline underline-offset-4 transition"
            >
              Pragyan Chetia
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
