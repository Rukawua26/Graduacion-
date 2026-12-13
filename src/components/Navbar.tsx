import React, { useState, useEffect } from 'react';
import { Share2, Edit3, Check, Menu, X, Users, Gift, MailOpen, Sparkles } from 'lucide-react';

interface NavbarProps {
  isGuestView: boolean;
  onOpenCustomize: () => void;
  onOpenGiftModal: () => void;
  onOpenPresentation: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  isGuestView,
  onOpenCustomize,
  onOpenGiftModal,
  onOpenPresentation,
}) => {
  const [copied, setCopied] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Invitación de Graduación Exclusiva',
          text: '¡Estás cordialmente invitado a mi Graduación el 18 de Diciembre!',
          url: window.location.href,
        });
      } catch (err) {
        console.log('Share canceled', err);
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const navLinks = [
    { name: 'Inicio', href: '#inicio' },
    { name: 'Cuenta Regresiva', href: '#contador' },
    { name: 'Itinerario', href: '#itinerario' },
    { name: 'Ubicación', href: '#ubicacion' },
    { name: 'Mesa de Regalos', action: onOpenGiftModal },
    { name: 'Confirmar RSVP', href: '#rsvp', highlight: true },
  ];

  const showAdminControls = !isGuestView;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#120726]/95 backdrop-blur-md border-b border-slate-300/30 shadow-xl py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo Crest (With left padding offset for top-left floating music player) */}
        <a
          href="#inicio"
          className="flex items-center space-x-2.5 group focus:outline-none pl-12 sm:pl-16 md:pl-0"
        >
          <div className="w-10 h-10 rounded-full border-2 border-slate-200 bg-gradient-to-br from-purple-900 to-purple-950 flex items-center justify-center text-slate-100 font-serif font-bold text-lg shadow-[0_0_20px_rgba(226,232,240,0.35)] group-hover:scale-105 transition-transform">
            🎓
          </div>
          <div className="hidden sm:block">
            <span className="font-serif text-lg tracking-wider font-extrabold text-purple-300 block leading-none">
              GRADUACIÓN
            </span>
            <span className="text-[10px] uppercase font-semibold text-slate-200 tracking-widest block mt-0.5">
              Invitación Oficial
            </span>
          </div>
        </a>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center space-x-5 lg:space-x-6 text-sm font-semibold">
          {navLinks.map((link, idx) =>
            link.action ? (
              <button
                key={idx}
                onClick={link.action}
                className="text-purple-200 hover:text-slate-100 transition-colors"
              >
                {link.name}
              </button>
            ) : (
              <a
                key={idx}
                href={link.href}
                className={`transition-all ${
                  link.highlight
                    ? 'px-4 py-2 rounded-full btn-gold font-bold text-xs uppercase tracking-wider'
                    : 'text-purple-200 hover:text-slate-100'
                }`}
              >
                {link.name}
              </a>
            )
          )}
        </nav>

        {/* Control Actions */}
        <div className="flex items-center space-x-2 sm:space-x-2.5">
          {/* Re-open Presentation Card Button (hidden in guest view if already seen) */}
          {!isGuestView && (
            <button
              onClick={onOpenPresentation}
              title="Ver Tarjeta de Presentación"
              className="p-2 sm:px-3 sm:py-1.5 rounded-full border border-slate-300/60 bg-purple-950/80 hover:bg-purple-900 text-slate-100 transition-all shadow-sm active:scale-95 flex items-center space-x-1.5"
            >
              <Sparkles className="w-4 h-4 text-slate-100" />
              <span className="hidden lg:inline text-xs font-bold">Presentación</span>
            </button>
          )}

          {/* Share button */}
          <button
            onClick={handleShare}
            title="Compartir enlace de la invitación"
            className="p-2 sm:p-2.5 rounded-full border border-slate-300/50 bg-purple-950/80 hover:bg-purple-900 text-slate-100 transition-all shadow-sm active:scale-95 flex items-center space-x-1"
          >
            {copied ? (
              <Check className="w-4 h-4 text-emerald-400" />
            ) : (
              <Share2 className="w-4 h-4 text-slate-100" />
            )}
          </button>

          {/* Edit Event Details button (Only for Admin) */}
          {showAdminControls && (
            <button
              onClick={onOpenCustomize}
              title="Personalizar datos de graduado y lugar"
              className="hidden sm:flex items-center space-x-1 px-2.5 py-1.5 rounded-full border border-slate-300/80 bg-slate-900/80 hover:bg-slate-800 text-slate-200 text-xs font-bold transition-all cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-slate-200" />
            </button>
          )}

          {/* Mobile Menu Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg border border-slate-300/60 bg-purple-950 text-slate-100"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#16072e]/98 backdrop-blur-xl border-b border-slate-300/40 px-6 py-6 mt-3 space-y-4 shadow-2xl">
          <div className="flex flex-col space-y-3">
            {navLinks.map((link, idx) =>
              link.action ? (
                <button
                  key={idx}
                  onClick={() => {
                    link.action?.();
                    setMobileMenuOpen(false);
                  }}
                  className="text-left text-purple-100 text-base font-semibold py-1 hover:text-slate-200"
                >
                  {link.name}
                </button>
              ) : (
                <a
                  key={idx}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-base font-semibold py-1.5 transition-colors ${
                    link.highlight
                      ? 'inline-block text-center rounded-full btn-gold py-2 text-sm uppercase font-bold'
                      : 'text-purple-100 hover:text-slate-200'
                  }`}
                >
                  {link.name}
                </a>
              )
            )}
            <div className="border-t border-purple-800/60 pt-3 flex flex-col space-y-2">
              {!isGuestView && (
                <button
                  onClick={() => {
                    onOpenPresentation();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center space-x-2 text-slate-200 text-sm py-2 font-bold bg-purple-950/90 px-3 rounded-xl border border-slate-300/40 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-slate-200" />
                  <span>Ver Tarjeta de Presentación</span>
                </button>
              )}

              {showAdminControls && (
                <button
                  onClick={() => {
                    onOpenCustomize();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center space-x-2 text-slate-200 text-sm py-2 font-bold bg-slate-900/80 px-3 rounded-xl border border-slate-300/30 cursor-pointer"
                >
                  <Edit3 className="w-4 h-4 text-slate-200" />
                  <span>Personalizar Datos de la Invitación</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
