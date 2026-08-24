import React from 'react';
import { motion } from 'motion/react';
import { Award, ChevronDown, Calendar, MapPin, Sparkles, HeartHandshake, ShieldCheck, CheckCircle2, PartyPopper } from 'lucide-react';
import { EventDetails } from '../types';
import { useGuestRsvp } from '../utils/rsvpStorage';
import { triggerGoldenConfettiRain } from '../utils/goldenConfetti';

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
    <section id="inicio" className="relative min-h-screen flex items-center justify-center pt-24 pb-16 px-4 overflow-hidden bg-transparent">
      {/* Gentle background gold/purple lighting ambient glows */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] sm:w-[550px] h-[350px] sm:h-[550px] bg-amber-500/15 rounded-full blur-[140px] pointer-events-none"
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2, delay: 0.3 }}
        className="absolute top-1/3 left-1/4 w-[250px] h-[250px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none"
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2, delay: 0.5 }}
        className="absolute bottom-10 right-1/4 w-[300px] h-[300px] bg-amber-400/15 rounded-full blur-[120px] pointer-events-none"
      />

      {/* Main Luxury Dark Glass Invitation Card Frame */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 max-w-3xl w-full mx-auto text-center glass-card-light rounded-3xl p-6 sm:p-12 border-gold-glow"
      >
        {/* Gold Foil Crest Monogram */}
        <motion.div
          variants={itemVariants}
          className="inline-flex flex-col items-center justify-center mb-6"
        >
          <button
            type="button"
            onClick={handleCrestClick}
            className="group relative p-1 rounded-full bg-gradient-to-tr from-amber-600 via-amber-300 to-amber-700 shadow-[0_0_30px_rgba(245,158,11,0.4)] hover:shadow-[0_0_45px_rgba(245,158,11,0.7)] active:scale-95 transition-all duration-300 cursor-pointer"
            title="¡Toca para celebrar con confeti dorado!"
          >
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#16072e] flex items-center justify-center border-2 border-amber-300 group-hover:scale-105 transition-transform duration-300">
              <Award className="w-10 h-10 sm:w-12 sm:h-12 text-amber-400 group-hover:rotate-12 transition-transform duration-300" />
            </div>
            {/* Sparkle badge */}
            <span className="absolute -bottom-1 -right-1 bg-amber-400 text-purple-950 p-1.5 rounded-full text-[10px] font-black shadow-lg animate-bounce">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
          </button>
          <span className="text-[10px] text-amber-300/80 font-bold uppercase tracking-widest mt-2 flex items-center space-x-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Toca el escudo para celebrar</span>
          </span>
        </motion.div>

        {/* Subtitle / Category Badge */}
        <motion.div
          variants={itemVariants}
          className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-purple-950/80 border border-amber-400/50 mb-6 shadow-md"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-xs sm:text-sm font-bold tracking-widest text-amber-200 uppercase">
            Invitación de Gala Exclusiva
          </span>
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
        </motion.div>

        {/* Main Title */}
        <motion.h1
          variants={itemVariants}
          className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-3 text-white leading-tight drop-shadow-md"
        >
          MI GRADUACIÓN
        </motion.h1>

        {/* Graduate Name */}
        <motion.div
          variants={itemVariants}
          className="py-2 mb-3"
        >
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-serif font-bold text-gold-gradient drop-shadow-md">
            {event.graduateName}
          </h2>
          <p className="text-base sm:text-xl font-bold text-purple-200 mt-2 tracking-wider">
            {event.degreeName}
          </p>
          <p className="text-xs sm:text-sm text-amber-300 font-semibold tracking-widest uppercase mt-1">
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
          className="italic text-base sm:text-xl font-quote text-purple-100 max-w-xl mx-auto mb-8 px-4 leading-relaxed font-semibold"
        >
          "{event.quoteText}"
          <footer className="text-xs sm:text-sm font-sans not-italic text-amber-300 mt-2 tracking-widest uppercase font-bold">
            — {event.quoteAuthor}
          </footer>
        </motion.blockquote>

        {/* Key Event Badges (Date & Venue) */}
        <motion.div
          variants={itemVariants}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto mb-8 text-left"
        >
          <div className="p-4 rounded-2xl glass-card-lilac border border-purple-400/40 flex items-center space-x-3 transition-transform hover:scale-[1.02] duration-300">
            <div className="p-2.5 rounded-xl bg-purple-900/90 text-amber-300 border border-amber-400/60 shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-amber-300 font-bold uppercase tracking-wider">Fecha y Hora</p>
              <p className="text-sm sm:text-base font-extrabold text-white">
                {event.eventDateDisplay} • {event.eventTimeDisplay}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl glass-card-lilac border border-purple-400/40 flex items-center space-x-3 transition-transform hover:scale-[1.02] duration-300">
            <div className="p-2.5 rounded-xl bg-purple-900/90 text-amber-300 border border-amber-400/60 shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-amber-300 font-bold uppercase tracking-wider">Lugar del Evento</p>
              <p className="text-sm sm:text-base font-extrabold text-white truncate max-w-[180px]">
                {event.venueName}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Authorized Guest List Notice */}
        <motion.div
          variants={itemVariants}
          className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-amber-950/70 border border-amber-500/40 text-amber-200 text-xs font-semibold mb-8 shadow-inner"
        >
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          <span>Evento con lista de invitados autorizados y cupos estrictos</span>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          variants={itemVariants}
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-4"
        >
          <button
            type="button"
            onClick={() => triggerGoldenConfettiRain(4500)}
            className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-purple-950 uppercase text-xs sm:text-sm font-extrabold tracking-wider flex items-center justify-center space-x-2 shadow-[0_0_25px_rgba(245,158,11,0.5)] hover:shadow-[0_0_35px_rgba(245,158,11,0.8)] hover:scale-105 active:scale-95 transition-all cursor-pointer border border-amber-200"
            title="Lanzar Lluvia de Confeti Dorado"
          >
            <PartyPopper className="w-4 h-4 text-purple-950 animate-bounce" />
            <span>¡Celebrar con Confeti! ✨</span>
          </button>

          <a
            href="#contador"
            onClick={() => triggerGoldenConfettiRain(2500)}
            className="w-full sm:w-auto px-7 py-3.5 rounded-full btn-gold uppercase text-xs sm:text-sm font-bold tracking-widest flex items-center justify-center space-x-2 shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            <span>Ver Invitación</span>
            <ChevronDown className="w-4 h-4 animate-bounce" />
          </a>

          <button
            type="button"
            onClick={handleHeroConfirmClick}
            className="w-full sm:w-auto px-7 py-3.5 rounded-full btn-purple uppercase text-xs sm:text-sm font-bold tracking-widest flex items-center justify-center space-x-2 shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            <HeartHandshake className="w-4 h-4 text-amber-300" />
            <span>Confirmar Asistencia</span>
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
};
