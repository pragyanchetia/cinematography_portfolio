import Link from 'next/link';
import {
  BiLogoFacebook,
  BiLogoInstagram,
  BiLogoLinkedin,
} from 'react-icons/bi';

const Footer = () => {
  return (
    <footer className="relative z-10 w-full bg-[#0b090a]/76 backdrop-blur-xl border-t border-[#f6f2ec]/10 text-white/60">
      <div className="max-w-7xl mx-auto px-5 tablet:px-8 laptop:px-14 py-12 tablet:py-16">
        <div className="flex flex-col tablet:flex-row items-start tablet:items-center justify-between gap-8 pb-10 border-b border-white/10">
          <div>
            <Link
              href="/"
              className="font-display text-2xl font-bold tracking-[0.18em] text-white uppercase"
            >
              CHAWDANG CHINMOY
            </Link>
            <p className="mt-2 text-xs tracking-[0.2em] uppercase text-white/45">
              Enthusiast Filmmaker • FreakyFrames.Cine
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs uppercase tracking-[0.16em]">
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

          <div className="flex items-center gap-3">
            <a
              href="https://www.facebook.com/profile.php/?id=61552144665740"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/70 hover:bg-white hover:text-[#111114] transition"
            >
              <BiLogoFacebook className="w-4 h-4" />
            </a>
            <a
              href="https://www.instagram.com/freakyframes.cine"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/70 hover:bg-white hover:text-[#111114] transition"
            >
              <BiLogoInstagram className="w-4 h-4" />
            </a>
            <a
              href="https://www.linkedin.com/in/chawdang-chinmoy-45ba91266"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/70 hover:bg-white hover:text-[#111114] transition"
            >
              <BiLogoLinkedin className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40">
          <p>&copy; {new Date().getFullYear()} Chawdang Chinmoy. All rights reserved.</p>
          <p>
            Designed &amp; crafted with{' '}
            <a
              href="mailto:pragyanchetia22@gmail.com?subject=For%20Work%20Purpose"
              className="text-white/70 hover:text-white underline underline-offset-4 transition"
            >
              pragyanC
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
