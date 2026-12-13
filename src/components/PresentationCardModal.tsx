import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Music, Award, CheckCircle2, Calendar, MapPin, HeartHandshake, XCircle } from 'lucide-react';
import { EventDetails } from '../types';
import { triggerGoldenConfettiRain } from '../utils/goldenConfetti';

interface PresentationCardModalProps {
  event: EventDetails;
  isOpen: boolean;
  guestName?: string;
  /** Estado real de la confirmacion (viene de la API) */
  hasConfirmed?: boolean;
  isAttending?: boolean;
  onOpenInvitation: (enableAudio: boolean) => void;
}

export const PresentationCardModal: React.FC<PresentationCardModalProps> = ({
  event,
  isOpen,
  guestName,
  hasConfirmed = false,
  isAttending = false,
  onOpenInvitation,
}) => {
  if (!isOpen) return null;

  const handleOpen = (withAudio: boolean) => {
    triggerGoldenConfettiRain(3000);
    setTimeout(() => {
      onOpenInvitation(withAudio);
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090214]/95 backdrop-blur-xl overflow-hidden">
      {/* Luxury Glowing Background Orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-1/3 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 1.1 }}
        transition={{ duration: 0.6, ease: 'easeInOut' }}
        className="relative w-full max-w-md my-auto"
      >
        {/* Royal Silver Frame Card */}
        <div className="rounded-3xl p-1 bg-gradient-to-b from-slate-200 via-slate-400 to-slate-500 shadow-[0_0_50px_rgba(226,232,240,0.4)]">
          <div className="rounded-[22px] bg-[#16072e] border border-slate-300/40 p-6 sm:p-8 text-center relative overflow-hidden">
            
            {/* Decorative Top Accent */}
            <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-slate-300/20 via-purple-900/30 to-transparent pointer-events-none" />

            {/* Monogram Crest */}
            <div className="relative mx-auto w-24 h-24 rounded-full bg-gradient-to-tr from-purple-950 via-purple-900 to-purple-950 border-2 border-slate-300 flex items-center justify-center mb-4 shadow-[0_0_25px_rgba(226,232,240,0.35)]">
              <Award className="text-4xl text-slate-100" />
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-300 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-slate-200"></span>
              </span>
            </div>

            {/* Personalized Guest Badge */}
            {guestName && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 flex flex-col items-center gap-2"
              >
                <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-slate-800/80 border border-slate-300/60 text-slate-200 text-xs font-bold shadow-md">
                  <Sparkles className="w-4 h-4 text-slate-200 animate-pulse" />
                  <span>Especialmente preparada para: <strong className="text-white font-serif">{guestName}</strong></span>
                </div>

                {hasConfirmed && (
                  <span className={`inline-flex items-center space-x-1 px-3 py-0.5 rounded-full text-[11px] font-extrabold shadow-sm ${
                    isAttending
                      ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-300'
                      : 'bg-rose-500/25 border border-rose-400 text-rose-300'
                  }`}>
                    {isAttending ? (
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <XCircle className="w-3 h-3 text-rose-400" />
                    )}
                    <span>{isAttending ? 'Asistencia Confirmada ✅' : 'No Asistirá ❌'}</span>
                  </span>
                )}
              </motion.div>
            )}

            {/* Title */}
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.25em] text-purple-300 mb-2 border-b border-purple-400/40 pb-1">
              INVITACIÓN EXCLUSIVA DE GALA
            </span>

            <h2 className="text-2xl sm:text-3xl font-serif font-extrabold text-purple-200 text-lilac-title mb-1 drop-shadow-md">
              {event.graduateName}
            </h2>

            <p className="text-xs sm:text-sm font-medium text-purple-200 mb-1 max-w-xs mx-auto">
              {event.degreeName}
            </p>

            <p className="text-xs text-purple-300 mb-6 max-w-xs mx-auto font-semibold tracking-widest uppercase">
              {event.universityOrSchool}
            </p>

            {/* Divider */}
            <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-slate-300 to-transparent mx-auto mb-6" />

            {/* Event Details Grid */}
            <div className="grid grid-cols-2 gap-3 mb-6 text-xs">
              <div className="p-3 rounded-xl bg-purple-950/60 border border-purple-400/30">
                <div className="flex items-center justify-center space-x-1.5 text-slate-200 font-bold mb-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Fecha</span>
                </div>
                <p className="text-white font-medium text-[11px] leading-snug">
                  {event.eventDateDisplay}
                </p>
                <p className="text-purple-200 text-[11px]">
                  {event.eventTimeDisplay}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-purple-950/60 border border-purple-400/30">
                <div className="flex items-center justify-center space-x-1.5 text-slate-200 font-bold mb-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Lugar</span>
                </div>
                <p className="text-white font-medium text-[11px] truncate">
                  {event.venueName}
                </p>
                <p className="text-purple-200 text-[11px] truncate">
                  {event.venueCity}
                </p>
              </div>
            </div>

            {/* Main CTA Button - Elegant Seal */}
            <div className="relative py-2 mb-6">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleOpen(true)}
                className="relative group w-full max-w-xs mx-auto rounded-2xl bg-gradient-to-br from-slate-200 via-slate-300 to-slate-500 p-1 shadow-[0_0_35px_rgba(226,232,240,0.5)] flex flex-col items-center justify-center text-purple-950 transition-all cursor-pointer"
              >
                <div className="w-full rounded-xl border-2 border-white/90 bg-gradient-to-br from-white via-slate-200 to-slate-400 flex flex-col items-center justify-center p-5 text-center shadow-inner">
                  <HeartHandshake className="w-7 h-7 text-purple-950 mb-1.5 animate-pulse" />
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-purple-950 block leading-tight">
                    ABRIR INVITACIÓN
                  </span>
                  <span className="text-xs font-black uppercase tracking-wider text-purple-950 mt-0.5 block">
                    Con Música Ambiental
                  </span>
                  <span className="text-[9px] font-semibold text-purple-900 mt-1.5 flex items-center space-x-1">
                    <Music className="w-3.5 h-3.5" />
                    <span>Sonido activado</span>
                  </span>
                </div>
              </motion.button>
              <div className="text-[11px] text-slate-200/90 font-medium mt-3 text-center">
                ✨ Toca para desplegar la invitación completa con ambientación musical
              </div>
            </div>

            {/* Silent Open Option */}
            <div className="pt-3 border-t border-purple-800/60 flex items-center justify-center">
              <button
                onClick={() => handleOpen(false)}
                className="text-xs text-purple-300 hover:text-amber-300 transition-colors font-medium flex items-center space-x-1 py-1"
              >
                <span>Abrir en modo silencioso</span>
              </button>
            </div>

            {/* Dress Code Reminder */}
            <div className="mt-4 pt-3 border-t border-purple-800/60">
              <p className="text-[10px] font-bold text-amber-300 uppercase tracking-widest mb-1 flex items-center justify-center space-x-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Código de Vestimenta</span>
                <Sparkles className="w-3.5 h-3.5" />
              </p>
              <p className="text-xs text-purple-200 font-medium">
                Ropa Blanca - Etiqueta Formal
              </p>
            </div>

          </div>
        </div>
      </motion.div>
    </div>
  );
};