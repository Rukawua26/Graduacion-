import React from 'react';
import { motion } from 'motion/react';
import { Award, ChevronDown, Calendar, MapPin, Sparkles, HeartHandshake, ShieldCheck, CheckCircle2, PartyPopper, Smartphone, Monitor } from 'lucide-react';
import { EventDetails } from '../types';
import { useGuestRsvp } from '../utils/rsvpStorage';
import { triggerGoldenConfettiRain } from '../utils/goldenConfetti';
import { useDeviceDetection } from '../hooks/useDeviceDetection';

interface HeroSectionProps {
  event: EventDetails;
  guestName?: string;
  allocatedSeats?: number;
  onConfirmClick: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  event,
  guestName,
  allocatedSeats,
  onConfirmClick,
}) => {
  const { isConfirmed, record } = useGuestRsvp(guestName);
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
      {/* Gentle background gold/purple lighting ambient glows */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[550px] h-[320px] sm:h-[550px] bg-amber-500/15 rounded-full blur-[140px] pointer-events-none"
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
        className="absolute bottom-10 right-1/4 w-[260px] sm:w-[320px] h-[260px] sm:h-[320px] bg-amber-400/15 rounded-full blur-[120px] pointer-events-none"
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
        {/* Device optimization indicator badge */}
        <div className="absolute top-3 right-4 hidden sm:flex items-center space-x-1 text-[10px] text-amber-300/60 font-semibold uppercase tracking-wider">
          {device.isMobile ? (
            <Smartphone className="w-3 h-3 text-amber-400" />
          ) : (
            <Monitor className="w-3 h-3 text-amber-400" />
          )}
          <span>{device.deviceType}</span>
        </div>

        {/* Gold Foil Crest Monogram */}
        <motion.div
          variants={itemVariants}
          className={`inline-flex flex-col items-center justify-center ${device.isMobile ? 'mb-4' : 'mb-6'}`}
        >
          <button
            type="button"
            onClick={handleCrestClick}
            className="group relative p-1 rounded-full bg-gradient-to-tr from-amber-600 via-amber-300 to-amber-700 shadow-[0_0_30px_rgba(245,158,11,0.4)] hover:shadow-[0_0_45px_rgba(245,158,11,0.7)] active:scale-95 transition-all duration-300 cursor-pointer"
            title="¡Toca para celebrar con confeti dorado!"
          >
            <div
              className={`rounded-full bg-[#16072e] flex items-center justify-center border-2 border-amber-300 group-hover:scale-105 transition-transform duration-300 ${
                device.isSmallMobile
                  ? 'w-16 h-16'
                  : device.isMobile
                  ? 'w-18 h-18 sm:w-20 sm:h-20'
                  : 'w-24 h-24'
              }`}
            >
              <Award
                className={`text-amber-400 group-hover:rotate-12 transition-transform duration-300 ${
                  device.isMobile ? 'w-8 h-8 sm:w-10 sm:h-10' : 'w-12 h-12'
                }`}
              />
            </div>
            {/* Sparkle badge */}
            <span className="absolute -bottom-1 -right-1 bg-amber-400 text-purple-950 p-1 rounded-full text-[10px] font-black shadow-lg animate-bounce">
              <Sparkles className="w-3 h-3" />
            </span>
          </button>
          <span className="text-[10px] text-amber-300/80 font-bold uppercase tracking-widest mt-1.5 flex items-center space-x-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Toca el escudo para celebrar</span>
          </span>
        </motion.div>

        {/* Subtitle / Category Badge */}
        <motion.div
          variants={itemVariants}
          className={`inline-flex items-center space-x-1.5 sm:space-x-2 px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-full bg-purple-950/80 border border-amber-400/50 shadow-md ${
            device.isMobile ? 'mb-4' : 'mb-6'
          }`}
        >
          <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
          <span
            className={`font-bold tracking-widest text-amber-200 uppercase ${
              device.isSmallMobile ? 'text-[10px]' : device.isMobile ? 'text-xs' : 'text-sm'
            }`}
          >
            Invitación de Gala Exclusiva
          </span>
          <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
        </motion.div>

        {/* Main Title */}
        <motion.h1
          variants={itemVariants}
          className={`font-extrabold tracking-tight text-white leading-tight drop-shadow-md ${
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
            className={`font-serif font-bold text-gold-gradient drop-shadow-md leading-tight ${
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
            className={`font-bold text-purple-200 tracking-wider ${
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
            className={`text-amber-300 font-semibold tracking-widest uppercase mt-1 ${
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
              isConfirmed
                ? 'bg-gradient-to-r from-emerald-950/90 via-purple-950/95 to-emerald-950/90 border-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.3)] ring-1 ring-emerald-400/50'
                : 'bg-gradient-to-r from-purple-950/90 via-purple-900/90 to-purple-950/90 border-amber-400/60 shadow-[0_0_20px_rgba(245,158,11,0.2)]'
            }`}
          >
            <div className="flex items-center justify-center space-x-2 text-amber-300 text-xs sm:text-sm font-bold uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Invitado(a) de Honor</span>
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-lg sm:text-2xl font-serif font-extrabold text-white">
              {guestName}
            </p>

            {/* Confirmed / Pending Status Pill */}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              {isConfirmed ? (
                <div className="inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 text-xs font-extrabold shadow-sm animate-pulse">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Estado: Asistencia Confirmada (Confirmed) ✅</span>
                </div>
              ) : (
                <div className="inline-flex items-center space-x-1 px-3 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/50 text-amber-200 text-xs font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                  <span>Invitación Oficial Pendiente de Confirmar</span>
                </div>
              )}

              {allocatedSeats && (
                <span className="text-xs text-purple-200 bg-purple-900/80 px-2.5 py-0.5 rounded-full border border-purple-400/40 font-medium">
                  🎟️ {allocatedSeats} cupo(s)
                </span>
              )}
            </div>

            {isConfirmed && record?.confirmedAt && (
              <p className="text-[11px] text-emerald-200/90 mt-2 font-medium">
                Registrado el {new Date(record.confirmedAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}{' '}
                a las {new Date(record.confirmedAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
              </p>
            )}
          </motion.div>
        )}

        {/* Divider line in metallic gold */}
        <motion.div
          variants={itemVariants}
          className="w-40 h-[2px] mx-auto my-6 bg-gradient-to-r from-transparent via-amber-400 to-transparent"
        />

        {/* Inspirational Quote */}
        <motion.blockquote
          variants={itemVariants}
          className={`italic font-quote text-purple-100 max-w-xl mx-auto px-2 sm:px-4 leading-relaxed font-semibold ${
            device.isMobile ? 'text-sm sm:text-base mb-5' : 'text-lg sm:text-xl mb-8'
          }`}
        >
          "{event.quoteText}"
          <footer
            className={`font-sans not-italic text-amber-300 tracking-widest uppercase font-bold ${
              device.isMobile ? 'text-[11px] mt-1.5' : 'text-xs sm:text-sm mt-2'
            }`}
          >
            — {event.quoteAuthor}
          </footer>
        </motion.blockquote>

        {/* Key Event Badges (Date & Venue) */}
        <motion.div
          variants={itemVariants}
          className={`grid grid-cols-1 sm:grid-cols-2 max-w-lg mx-auto text-left ${
            device.isMobile ? 'gap-2.5 mb-5' : 'gap-4 mb-8'
          }`}
        >
          <div
            className={`rounded-2xl glass-card-lilac border border-purple-400/40 flex items-center space-x-3 transition-transform hover:scale-[1.02] duration-300 ${
              device.isMobile ? 'p-3' : 'p-4'
            }`}
          >
            <div className="p-2 sm:p-2.5 rounded-xl bg-purple-900/90 text-amber-300 border border-amber-400/60 shrink-0">
              <Calendar className={`${device.isMobile ? 'w-4 h-4' : 'w-5 h-5'}`} />
            </div>
            <div>
              <p className="text-[10px] sm:text-xs text-amber-300 font-bold uppercase tracking-wider">Fecha y Hora</p>
              <p className="text-xs sm:text-sm md:text-base font-extrabold text-white">
                {event.eventDateDisplay} • {event.eventTimeDisplay}
              </p>
            </div>
          </div>

          <div
            className={`rounded-2xl glass-card-lilac border border-purple-400/40 flex items-center space-x-3 transition-transform hover:scale-[1.02] duration-300 ${
              device.isMobile ? 'p-3' : 'p-4'
            }`}
          >
            <div className="p-2 sm:p-2.5 rounded-xl bg-purple-900/90 text-amber-300 border border-amber-400/60 shrink-0">
              <MapPin className={`${device.isMobile ? 'w-4 h-4' : 'w-5 h-5'}`} />
            </div>
            <div>
              <p className="text-[10px] sm:text-xs text-amber-300 font-bold uppercase tracking-wider">Lugar del Evento</p>
              <p className="text-xs sm:text-sm md:text-base font-extrabold text-white truncate max-w-[180px] sm:max-w-[200px]">
                {event.venueName}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Authorized Guest List Notice */}
        <motion.div
          variants={itemVariants}
          className={`inline-flex items-center space-x-2 rounded-full bg-amber-950/70 border border-amber-500/40 text-amber-200 font-semibold shadow-inner ${
            device.isMobile ? 'px-3 py-1 text-[11px] mb-5' : 'px-3.5 py-1.5 text-xs mb-8'
          }`}
        >
          <ShieldCheck className={`${device.isMobile ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-amber-400 shrink-0`} />
          <span>Evento con lista de invitados y cupos reservados</span>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          variants={itemVariants}
          className={`flex flex-wrap items-center justify-center ${device.isMobile ? 'gap-2.5' : 'gap-3 sm:gap-4'}`}
        >
          <button
            type="button"
            onClick={() => triggerGoldenConfettiRain(4500)}
            className={`w-full sm:w-auto rounded-full bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-purple-950 uppercase font-extrabold tracking-wider flex items-center justify-center space-x-2 shadow-[0_0_25px_rgba(245,158,11,0.5)] hover:shadow-[0_0_35px_rgba(245,158,11,0.8)] hover:scale-105 active:scale-95 transition-all cursor-pointer border border-amber-200 ${
              device.isMobile ? 'px-5 py-3 text-xs' : 'px-6 py-3.5 text-xs sm:text-sm'
            }`}
            title="Lanzar Lluvia de Confeti Dorado"
          >
            <PartyPopper className="w-4 h-4 text-purple-950 animate-bounce" />
            <span>¡Celebrar con Confeti! ✨</span>
          </button>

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
            <HeartHandshake className="w-4 h-4 text-amber-300" />
            <span>Confirmar Asistencia</span>
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
};
