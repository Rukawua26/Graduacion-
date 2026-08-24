import React from 'react';
import { motion } from 'motion/react';
import { Award, ChevronDown, Calendar, MapPin, Sparkles, HeartHandshake, ShieldCheck } from 'lucide-react';
import { EventDetails } from '../types';

interface HeroSectionProps {
  event: EventDetails;
  onConfirmClick: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ event, onConfirmClick }) => {
  return (
    <section id="inicio" className="relative min-h-screen flex items-center justify-center pt-24 pb-16 px-4 overflow-hidden bg-transparent">
      {/* Gentle background gold/purple lighting ambient glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] sm:w-[550px] h-[350px] sm:h-[550px] bg-amber-500/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 left-1/4 w-[250px] h-[250px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[300px] h-[300px] bg-amber-400/15 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Luxury Dark Glass Invitation Card Frame */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: 'easeOut' }}
        className="relative z-10 max-w-3xl w-full mx-auto text-center glass-card-light rounded-3xl p-6 sm:p-12 border-gold-glow"
      >
        {/* Gold Foil Crest Monogram */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="inline-flex items-center justify-center mb-6"
        >
          <div className="relative p-1 rounded-full bg-gradient-to-tr from-amber-600 via-amber-300 to-amber-700 shadow-[0_0_30px_rgba(245,158,11,0.4)]">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#16072e] flex items-center justify-center border-2 border-amber-300">
              <Award className="w-10 h-10 sm:w-12 sm:h-12 text-amber-400" />
            </div>
          </div>
        </motion.div>

        {/* Subtitle / Category Badge */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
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
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-3 text-white leading-tight drop-shadow-md"
        >
          MI GRADUACIÓN
        </motion.h1>

        {/* Graduate Name */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.7 }}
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

        {/* Divider line in metallic gold */}
        <div className="w-40 h-[2px] mx-auto my-6 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />

        {/* Inspirational Quote */}
        <motion.blockquote
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="italic text-base sm:text-xl font-quote text-purple-100 max-w-xl mx-auto mb-8 px-4 leading-relaxed font-semibold"
        >
          "{event.quoteText}"
          <footer className="text-xs sm:text-sm font-sans not-italic text-amber-300 mt-2 tracking-widest uppercase font-bold">
            — {event.quoteAuthor}
          </footer>
        </motion.blockquote>

        {/* Key Event Badges (Date & Venue) */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto mb-8 text-left"
        >
          <div className="p-4 rounded-2xl glass-card-lilac border border-purple-400/40 flex items-center space-x-3">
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

          <div className="p-4 rounded-2xl glass-card-lilac border border-purple-400/40 flex items-center space-x-3">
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
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-amber-950/70 border border-amber-500/40 text-amber-200 text-xs font-semibold mb-8 shadow-inner">
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          <span>Evento con lista de invitados autorizados y cupos estrictos</span>
        </div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <a
            href="#contador"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full btn-gold uppercase text-xs sm:text-sm font-bold tracking-widest flex items-center justify-center space-x-2 shadow-lg"
          >
            <span>Ver Invitación</span>
            <ChevronDown className="w-4 h-4 animate-bounce" />
          </a>

          <button
            onClick={onConfirmClick}
            className="w-full sm:w-auto px-8 py-3.5 rounded-full btn-purple uppercase text-xs sm:text-sm font-bold tracking-widest flex items-center justify-center space-x-2 shadow-lg"
          >
            <HeartHandshake className="w-4 h-4 text-amber-300" />
            <span>Confirmar Asistencia</span>
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
};
