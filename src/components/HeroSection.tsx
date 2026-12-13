import React from 'react';
import { motion } from 'motion/react';
import { Award, ChevronDown, Calendar, MapPin, Sparkles, HeartHandshake, ShieldCheck, CheckCircle2, PartyPopper, Smartphone, Monitor, XCircle } from 'lucide-react';
import { EventDetails } from '../types';
import { triggerGoldenConfettiRain } from '../utils/goldenConfetti';
import { useDeviceDetection } from '../hooks/useDeviceDetection';

interface HeroSectionProps {
  event: EventDetails;
  /** Nombre de la familia resuelto por la API */
  guestName?: string;
  allocatedSeats?: number;
  /** Estado real de la confirmacion (viene de la API) */
  hasConfirmed?: boolean;
  isAttending?: boolean;
  onConfirmClick: () => void;
  isGuestView?: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  event,
  guestName,
  allocatedSeats,
  hasConfirmed = false,
  isAttending = false,
  onConfirmClick,
  isGuestView = true,
}) => {
  const device = useDeviceDetection();

  const handleHeroConfirmClick = () => {
    triggerGoldenConfettiRain(3500);
    onConfirmClick();
  };

  const handleCrestClick = () => {
    triggerGoldenConfettiRain(4000);
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.9,
        ease: [0.22, 1, 0.36, 1],
        staggerChildren: 0.12,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 25 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.7,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  return (
    <section
      id="inicio"
      className={`relative min-h-screen flex items-center justify-center overflow-hidden bg-transparent ${
        device.isMobile ? 'pt-20 pb-12 px-3' : device.isTablet ? 'pt-24 pb-16 px-6' : 'pt-28 pb-20 px-8'
      }`}
    >
      {/* Gentle background silver/purple lighting ambient glows */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[550px] h-[320px] sm:h-[550px] bg-slate-300/15 rounded-full blur-[140px] pointer-events-none"
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2, delay: 0.3 }}
        className="absolute top-1/3 left-1/4 w-[220px] sm:w-[280px] h-[220px] sm:h-[280px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none"
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2, delay: 0.5 }}
        className="absolute bottom-10 right-1/4 w-[260px] sm:w-[320px] h-[260px] sm:h-[320px] bg-slate-200/15 rounded-full blur-[120px] pointer-events-none"
      />

      {/* Main Luxury Dark Glass Invitation Card Frame */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className={`relative z-10 max-w-3xl w-full mx-auto text-center glass-card-light rounded-3xl border-gold-glow ${
          device.isSmallMobile
            ? 'p-4 sm:p-6'
            : device.isMobile
            ? 'p-5 sm:p-8'
            : 'p-8 sm:p-12'
        }`}
      >
        {/* Silver Foil Crest Monogram */}
        <motion.div
          variants={itemVariants}
          className={`inline-flex flex-col items-center justify-center ${device.isMobile ? 'mb-4' : 'mb-6'}`}
        >
          <button
            type="button"
            onClick={handleCrestClick}
            className="group relative p-1 rounded-full bg-gradient-to-tr from-slate-400 via-slate-100 to-slate-500 shadow-[0_0_30px_rgba(226,232,240,0.5)] hover:shadow-[0_0_45px_rgba(255,255,255,0.8)] active:scale-95 transition-all duration-300 cursor-pointer"
            title="¡Toca para celebrar con confeti plateado!"
          >
            <div
              className={`rounded-full bg-[#16072e] flex items-center justify-center border-2 border-slate-200 group-hover:scale-105 transition-transform duration-300 ${
                device.isSmallMobile
                  ? 'w-16 h-16'
                  : device.isMobile
                  ? 'w-18 h-18 sm:w-20 sm:h-20'
                  : 'w-24 h-24'
              }`}
            >
              <Award
                className={`text-slate-100 group-hover:rotate-12 transition-transform duration-300 ${
                  device.isMobile ? 'w-8 h-8 sm:w-10 sm:h-10' : 'w-12 h-12'
                }`}
              />
            </div>
            {/* Sparkle badge */}
            <span className="absolute -bottom-1 -right-1 bg-slate-100 text-purple-950 p-1 rounded-full text-[10px] font-black shadow-lg animate-bounce">
              <Sparkles className="w-3 h-3" />
            </span>
          </button>
          <span className="text-[10px] text-slate-300/90 font-bold uppercase tracking-widest mt-1.5 flex items-center space-x-1">
            <Sparkles className="w-3 h-3 text-slate-200" />
            <span>Toca el escudo para celebrar</span>
          </span>
        </motion.div>

        {/* Subtitle / Category Badge */}
        <motion.div
          variants={itemVariants}
          className={`inline-flex items-center space-x-1.5 sm:space-x-2 px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-full bg-purple-950/80 border border-purple-400/40 shadow-md ${
            device.isMobile ? 'mb-4' : 'mb-6'
          }`}
        >
          <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-purple-300" />
          <span
            className={`font-bold tracking-widest text-purple-200 uppercase ${
              device.isSmallMobile ? 'text-[10px]' : device.isMobile ? 'text-xs' : 'text-sm'
            }`}
          >
            Invitación de Gala Exclusiva
          </span>
          <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-purple-300" />
        </motion.div>

        {/* Main Title - In Lila */}
        <motion.h1
          variants={itemVariants}
          className={`font-extrabold tracking-tight text-purple-300 text-lilac-title leading-tight drop-shadow-lg ${
            device.isSmallMobile
              ? 'text-2xl mb-2'
              : device.isMobile
              ? 'text-3xl sm:text-4xl mb-3'
              : 'text-4xl sm:text-5xl lg:text-6xl mb-3'
          }`}
        >
          MI GRADUACIÓN
        </motion.h1>

        {/* Graduate Name */}
        <motion.div
          variants={itemVariants}
          className={`py-1 sm:py-2 ${device.isMobile ? 'mb-2' : 'mb-3'}`}
        >
          <h2
            className={`font-serif font-bold text-lilac-gradient drop-shadow-md leading-tight ${
              device.isSmallMobile
                ? 'text-2xl'
                : device.isMobile
                ? 'text-2xl sm:text-3xl'
                : 'text-3xl sm:text-4xl lg:text-5xl'
            }`}
          >
            {event.graduateName}
          </h2>
          <p
            className={`font-bold text-slate-200 tracking-wider ${
              device.isSmallMobile
                ? 'text-sm mt-1'
                : device.isMobile
                ? 'text-base mt-1.5'
                : 'text-lg sm:text-xl mt-2'
            }`}
          >
            {event.degreeName}
          </p>
          <p
            className={`text-purple-300 font-semibold tracking-widest uppercase mt-1 ${
              device.isSmallMobile ? 'text-[11px]' : 'text-xs sm:text-sm'
            }`}
          >
            {event.universityOrSchool}
          </p>
        </motion.div>

        {/* Personalized Guest Honor Callout in Hero if provided by URL */}
        {guestName && (
          <motion.div
            variants={itemVariants}
            className={`my-4 p-4 sm:p-5 rounded-2xl border transition-all max-w-lg mx-auto ${
              hasConfirmed
                ? 'bg-gradient-to-r from-emerald-950/90 via-purple-950/95 to-emerald-950/90 border-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.3)] ring-1 ring-emerald-400/50'
                : 'bg-gradient-to-r from-purple-950/90 via-purple-900/90 to-purple-950/90 border-slate-300/70 shadow-[0_0_20px_rgba(226,232,240,0.25)]'
            }`}
          >
            <div className="flex items-center justify-center space-x-2 text-slate-200 text-xs sm:text-sm font-bold uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4 text-slate-100" />
              <span>Invitado(a) de Honor</span>
              <Sparkles className="w-4 h-4 text-slate-100" />
            </div>
            <p className="text-lg sm:text-2xl font-serif font-extrabold text-white">
              {guestName}
            </p>

            {/* Confirmed / Pending Status Pill */}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              {hasConfirmed ? (
                isAttending ? (
                  <div className="inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 text-xs font-extrabold shadow-sm animate-pulse">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Estado: Asistencia Confirmada (Confirmed) ✅</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full bg-rose-500/20 border border-rose-400 text-rose-300 text-xs font-extrabold shadow-sm">
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>Estado: No Asistirá (Registrado) ❌</span>
                  </div>
                )
              ) : (
                <div className="inline-flex items-center space-x-1 px-3 py-0.5 rounded-full bg-slate-800/80 border border-slate-300/60 text-slate-200 text-xs font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-200" />
                  <span>Invitación Oficial Pendiente de Confirmar</span>
                </div>
              )}

              {allocatedSeats && (
                <span className="text-xs text-purple-200 bg-purple-900/80 px-2.5 py-0.5 rounded-full border border-purple-400/40 font-medium">
                  🎟️ {allocatedSeats} cupo(s)
                </span>
              )}
            </div>
          </motion.div>
        )}

        {/* Divider line in metallic silver */}
        <motion.div
          variants={itemVariants}
          className="w-40 h-[2px] mx-auto my-6 bg-gradient-to-r from-transparent via-slate-200 to-transparent"
        />

        {/* Inspirational Quote */}
        <motion.blockquote
          variants={itemVariants}
          className={`whitespace-pre-line italic font-quote text-purple-100 max-w-xl mx-auto px-2 sm:px-4 leading-relaxed font-semibold ${
            device.isMobile ? 'text-sm sm:text-base mb-5' : 'text-lg sm:text-xl mb-8'
          }`}
        >
          {event.quoteText}
          {event.quoteAuthor && (
            <footer
              className={`font-sans not-italic text-slate-200 tracking-widest uppercase font-bold ${
                device.isMobile ? 'text-[11px] mt-1.5' : 'text-xs sm:text-sm mt-2'
              }`}
            >
              — {event.quoteAuthor}
            </footer>
          )}
        </motion.blockquote>

        {/* Key Event Badges (Date & Venue) */}
        <motion.div
          variants={itemVariants}
          className={`grid grid-cols-1 sm:grid-cols-2 max-w-xl mx-auto text-left ${
            device.isMobile ? 'gap-2.5 mb-5' : 'gap-4 mb-8'
          }`}
        >
          <div
            className={`rounded-2xl glass-card-lilac border border-purple-400/40 flex items-center space-x-3 transition-transform hover:scale-[1.02] duration-300 h-full ${
              device.isMobile ? 'p-3' : 'p-4'
            }`}
          >
            <div className="p-2 sm:p-2.5 rounded-xl bg-purple-900/90 text-purple-200 border border-purple-400/50 shrink-0">
              <Calendar className={`${device.isMobile ? 'w-4 h-4' : 'w-5 h-5'}`} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] sm:text-xs text-purple-300 font-bold uppercase tracking-wider mb-0.5">Fecha y Hora</p>
              <p className="text-xs sm:text-sm md:text-base font-extrabold text-slate-100 leading-snug">
                {event.eventDateDisplay} • {event.eventTimeDisplay}
              </p>
            </div>
          </div>

          <div
            className={`rounded-2xl glass-card-lilac border border-purple-400/40 flex items-center space-x-3 transition-transform hover:scale-[1.02] duration-300 h-full ${
              device.isMobile ? 'p-3' : 'p-4'
            }`}
          >
            <div className="p-2 sm:p-2.5 rounded-xl bg-purple-900/90 text-slate-200 border border-slate-300/60 shrink-0">
              <MapPin className={`${device.isMobile ? 'w-4 h-4' : 'w-5 h-5'}`} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] sm:text-xs text-slate-300 font-bold uppercase tracking-wider mb-0.5">Lugar del Evento</p>
              <p className="text-xs sm:text-sm md:text-base font-extrabold text-purple-200 leading-snug break-words">
                {event.venueName}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Authorized Guest List Notice */}
        <motion.div
          variants={itemVariants}
          className={`inline-flex items-center space-x-2 rounded-full bg-slate-900/90 border border-slate-300/50 text-slate-200 font-semibold shadow-inner ${
            device.isMobile ? 'px-3 py-1 text-[11px] mb-5' : 'px-3.5 py-1.5 text-xs mb-8'
          }`}
        >
          <ShieldCheck className={`${device.isMobile ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-slate-200 shrink-0`} />
          <span>Evento con lista de invitados y cupos reservados</span>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          variants={itemVariants}
          className={`flex flex-wrap items-center justify-center ${device.isMobile ? 'gap-2.5' : 'gap-3 sm:gap-4'}`}
        >
          {!isGuestView && (
            <button
              type="button"
              onClick={() => triggerGoldenConfettiRain(4500)}
              className={`w-full sm:w-auto rounded-full bg-gradient-to-r from-slate-100 via-slate-300 to-slate-200 hover:from-white hover:to-slate-100 text-purple-950 uppercase font-extrabold tracking-wider flex items-center justify-center space-x-2 shadow-[0_0_25px_rgba(226,232,240,0.5)] hover:shadow-[0_0_35px_rgba(255,255,255,0.8)] hover:scale-105 active:scale-95 transition-all cursor-pointer border border-slate-200 ${
                device.isMobile ? 'px-5 py-3 text-xs' : 'px-6 py-3.5 text-xs sm:text-sm'
              }`}
              title="Lanzar Lluvia de Confeti Plateado"
            >
              <PartyPopper className="w-4 h-4 text-purple-950 animate-bounce" />
              <span>¡Celebrar con Confeti! ✨</span>
            </button>
          )}

          <a
            href="#contador"
            onClick={() => triggerGoldenConfettiRain(2500)}
            className={`w-full sm:w-auto rounded-full btn-gold uppercase font-bold tracking-widest flex items-center justify-center space-x-2 shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer ${
              device.isMobile ? 'px-5 py-3 text-xs' : 'px-7 py-3.5 text-xs sm:text-sm'
            }`}
          >
            <span>Ver Invitación</span>
            <ChevronDown className="w-4 h-4 animate-bounce" />
          </a>

          <button
            type="button"
            onClick={handleHeroConfirmClick}
            className={`w-full sm:w-auto rounded-full btn-purple uppercase font-bold tracking-widest flex items-center justify-center space-x-2 shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer ${
              device.isMobile ? 'px-5 py-3 text-xs' : 'px-7 py-3.5 text-xs sm:text-sm'
            }`}
          >
            <HeartHandshake className="w-4 h-4 text-slate-200" />
            <span>Confirmar Asistencia</span>
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
};
