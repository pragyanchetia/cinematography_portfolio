'use client';

import { useEffect, useState } from 'react';
import { HiX } from 'react-icons/hi';
import { FiArrowUpRight, FiCheck } from 'react-icons/fi';

const RECIPIENT_EMAIL = 'chinmoygogoi427@gmail.com';

export const openMailModal = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('portfolio:open-mail-modal'));
  }
};

const MailModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [description, setDescription] = useState('');
  const [submittedLinks, setSubmittedLinks] = useState(null);

  useEffect(() => {
    const handleOpen = () => {
      setSubmittedLinks(null);
      setIsOpen(true);
    };
    window.addEventListener('portfolio:open-mail-modal', handleOpen);
    return () =>
      window.removeEventListener('portfolio:open-mail-modal', handleOpen);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanSubject = subject.trim();
    const cleanContact = contactInfo.trim();
    const cleanDesc = description.trim();
    if (!cleanName || !cleanSubject || !cleanContact || !cleanDesc) return;

    const formattedSubject = `${cleanSubject} — ${cleanName}`;
    const formattedBody = `Sender Name: ${cleanName}\nContact Info: ${cleanContact}\nSubject: ${cleanSubject}\n\nDescription:\n${cleanDesc}`;

    const mailtoHref = `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(
      formattedSubject
    )}&body=${encodeURIComponent(formattedBody)}`;

    const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      RECIPIENT_EMAIL
    )}&su=${encodeURIComponent(formattedSubject)}&body=${encodeURIComponent(
      formattedBody
    )}`;

    setSubmittedLinks({ mailtoHref, gmailHref });
    window.location.href = mailtoHref;
  };

  const handleReset = () => {
    setName('');
    setSubject('');
    setContactInfo('');
    setDescription('');
    setSubmittedLinks(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mail-modal-title"
      onClick={handleClose}
      className="fixed inset-0 z-[110] flex items-center justify-center bg-[#050507]/88 backdrop-blur-md p-3 tablet:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="liquid-glass-panel relative w-full max-w-xl rounded-none overflow-hidden my-auto"
      >
        {/* Subtle Prismatic Glass Sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.07] via-[#e6bfa3]/[0.02] to-black/30"
        />

        {/* Modal Header */}
        <div className="relative z-10 flex items-start justify-between gap-4 px-5 tablet:px-8 pt-6 pb-4 border-b border-white/15 bg-[#0c090b]/55">
          <div>
            <span className="text-[10px] uppercase tracking-[0.28em] text-[#e6bfa3]/85 block">
              Direct Inquiry • Collaborations
            </span>
            <h2
              id="mail-modal-title"
              className="mt-1 font-serif text-2xl tablet:text-3xl font-normal text-[#f6f2ec] tracking-[0.01em]"
            >
              Send a <span className="italic text-[#e6bfa3]">Message</span>
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close mail popup"
            onClick={handleClose}
            className="liquid-glass-btn shrink-0 flex h-9 w-9 items-center justify-center rounded-none text-white/85 hover:bg-white hover:text-[#111114] transition"
          >
            <HiX className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form / Confirmation Body */}
        <div className="relative z-10 px-5 tablet:px-8 py-6">
          {!submittedLinks ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 tablet:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="sender-name"
                    className="block text-[10px] uppercase tracking-[0.24em] text-white/65 mb-1.5"
                  >
                    Sender Name
                  </label>
                  <input
                    id="sender-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-none bg-white/[0.045] border border-[#f6f2ec]/20 focus:border-[#e6bfa3]/75 focus:bg-white/[0.075] px-3.5 py-2.5 text-sm text-[#f6f2ec] placeholder:text-white/35 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sender-contact"
                    className="block text-[10px] uppercase tracking-[0.24em] text-white/65 mb-1.5"
                  >
                    Contact Info
                  </label>
                  <input
                    id="sender-contact"
                    type="text"
                    required
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    placeholder="Email address or phone"
                    className="w-full rounded-none bg-white/[0.045] border border-[#f6f2ec]/20 focus:border-[#e6bfa3]/75 focus:bg-white/[0.075] px-3.5 py-2.5 text-sm text-[#f6f2ec] placeholder:text-white/35 outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="mail-subject"
                  className="block text-[10px] uppercase tracking-[0.24em] text-white/65 mb-1.5"
                >
                  Subject
                </label>
                <input
                  id="mail-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Short film, music video, event shoot..."
                  className="w-full rounded-none bg-white/[0.045] border border-[#f6f2ec]/20 focus:border-[#e6bfa3]/75 focus:bg-white/[0.075] px-3.5 py-2.5 text-sm text-[#f6f2ec] placeholder:text-white/35 outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="mail-description"
                  className="block text-[10px] uppercase tracking-[0.24em] text-white/65 mb-1.5"
                >
                  Description
                </label>
                <textarea
                  id="mail-description"
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Share details about your project, dates, location, or vision..."
                  className="w-full rounded-none bg-white/[0.045] border border-[#f6f2ec]/20 focus:border-[#e6bfa3]/75 focus:bg-white/[0.075] px-3.5 py-2.5 text-sm text-[#f6f2ec] placeholder:text-white/35 outline-none transition-colors resize-y min-h-[104px]"
                />
              </div>

              <div className="pt-2 flex flex-col-reverse min-[420px]:flex-row items-stretch min-[420px]:items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="liquid-glass-btn rounded-none px-5 py-3 text-xs uppercase tracking-[0.18em] text-white/80 hover:bg-white/15 hover:text-white transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="group inline-flex items-center justify-center gap-3 rounded-none bg-[#f6f2ec] text-[#111114] hover:bg-[#e6bfa3] pl-6 pr-3 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
                >
                  <span>Send Mail</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-none bg-[#111114] text-[#f6f2ec] transition-transform duration-300 group-hover:rotate-45">
                    <FiArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </div>
            </form>
          ) : (
            <div className="py-3 space-y-5">
              <div className="flex items-start gap-3.5">
                <span className="liquid-glass-btn shrink-0 flex h-9 w-9 items-center justify-center rounded-none text-[#e6bfa3]">
                  <FiCheck className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-serif text-xl text-[#f6f2ec]">
                    Your message draft is ready
                  </h3>
                  <p className="mt-1 text-xs tablet:text-sm text-white/65 leading-relaxed">
                    Opened your mail app addressed to{' '}
                    <span className="text-[#f6f2ec]">{RECIPIENT_EMAIL}</span>. If
                    you prefer browser webmail, you can also send directly via
                    Gmail below.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-white/15">
                <button
                  type="button"
                  onClick={handleReset}
                  className="liquid-glass-btn rounded-none px-4 py-2.5 text-xs uppercase tracking-[0.16em] text-white/80 hover:bg-white/15 hover:text-white transition"
                >
                  Edit / New
                </button>
                <a
                  href={submittedLinks.gmailHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-none bg-[#f6f2ec] text-[#111114] hover:bg-[#e6bfa3] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
                >
                  <span>Open in Gmail</span>
                  <FiArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MailModal;
