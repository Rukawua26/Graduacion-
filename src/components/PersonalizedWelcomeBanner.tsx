import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, HeartHandshake, X, ChevronRight, UserCheck, ShieldCheck, Ticket, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { EventDetails } from '../types';
import { useGuestRsvp } from '../utils/rsvpStorage';

interface PersonalizedWelcomeBannerProps {
  guestName: string;
  guestPhone?: string;
  allocatedSeats?: number;
  event: EventDetails;
  onGoToRsvp: () => void;
}

export const PersonalizedWelcomeBanner: React.FC<PersonalizedWelcomeBannerProps> = ({
  guestName,
  guestPhone,
  allocatedSeats,
  event,
  onGoToRsvp,
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [hasDismissed, setHasDismissed] = useState(false);
  const { isConfirmed, record } = useGuestRsvp(guestName);

  useEffect(() => {
    if (guestName) {
      // Trigger a soft celebratory burst of gold stars when opening with custom guest
      const timer = setTimeout(() => {
        try {
          confetti({
            particleCount: isConfirmed ? 70 : 50,
            spread: 65,
            origin: { y: 0.25, x: 0.5 },
            colors: ['#10b981', '#f59e0b', '#fbbf24', '#c084fc', '#ffffff'],
            disableForReducedMotion: true,
          });
        } catch {
          // Ignore if confetti not ready
        }
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [guestName, isConfirmed]);

  if (!guestName || hasDismissed || !isVisible) return null;

  return (
    <AnimatePresence>
      <div className="fixed top-20 sm:top-24 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-xl pointer-events-auto">
        <motion.div
          initial={{ opacity: 0, y: -30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ type: 'spring', damping: 24, stiffness: 300 }}
          className={`rounded-2xl p-[1.5px] shadow-[0_12px_40px_rgba(0,0,0,0.7)] ${
            isConfirmed
              ? 'bg-gradient-to-r from-emerald-400 via-purple-300 to-emerald-400'
              : 'bg-gradient-to-r from-slate-200 via-purple-300 to-slate-300'
          }`}
        >
          <div className="rounded-[15px] bg-[#17062f]/95 backdrop-blur-xl border border-slate-300/50 p-4 sm:p-5 relative overflow-hidden text-white shadow-2xl">
            {/* Background glowing particles */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-500/20 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-slate-300/15 rounded-full blur-2xl pointer-events-none" />

            {/* Close Button */}
            <button
              onClick={() => {
                setIsVisible(false);
                setHasDismissed(true);
              }}
              className="absolute top-3 right-3 p-1.5 rounded-full text-purple-300 hover:text-white hover:bg-purple-900/60 transition-colors z-20"
              aria-label="Cerrar bienvenida"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-start space-x-3.5 relative z-10 pr-6">
              {/* Crest Badge */}
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg shrink-0 mt-0.5 border ${
                isConfirmed
                  ? 'bg-gradient-to-br from-emerald-400 to-emerald-600 text-white border-emerald-200'
                  : 'bg-gradient-to-br from-slate-100 to-slate-300 text-purple-950 border-slate-100'
              }`}>
                {isConfirmed ? (
                  <CheckCircle2 className="w-6 h-6 animate-bounce" />
                ) : (
                  <Sparkles className="w-6 h-6 animate-pulse" />
                )}
              </div>

              {/* Body */}
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-purple-200 bg-purple-950 px-2.5 py-0.5 rounded-full border border-purple-400/40">
                    Invitación de Honor
                  </span>

                  {isConfirmed ? (
                    <span className="text-[10px] font-extrabold text-emerald-300 bg-emerald-950/90 px-2.5 py-0.5 rounded-full border border-emerald-400/60 flex items-center space-x-1 shadow-sm">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span>Confirmado (Confirmed)</span>
                    </span>
                  ) : (
                    allocatedSeats && (
                      <span className="text-[10px] font-bold text-slate-200 bg-purple-900/80 px-2 py-0.5 rounded-full border border-purple-400/30 flex items-center space-x-1">
                        <Ticket className="w-3 h-3 text-purple-300" />
                        <span>{allocatedSeats} cupo(s)</span>
                      </span>
                    )
                  )}
                </div>

                <h3 className="text-base sm:text-lg font-serif font-extrabold text-white leading-snug">
                  ¡Bienvenido/a, <span className="text-purple-300">{guestName}</span>!
                </h3>

                <p className="text-xs text-purple-200 mt-1 leading-relaxed">
                  {isConfirmed
                    ? `¡Tu asistencia ya está registrada en la lista oficial (${record?.attendingSeats || allocatedSeats || 1} cupo${(record?.attendingSeats || allocatedSeats || 1) > 1 ? 's' : ''})! Puedes consultar tu Pase VIP o actualizar tus datos.`
                    : `${event.graduateName} tiene el honor de invitarte a su Gala de Graduación. Tu lugar en la lista oficial está reservado.`}
                </p>

                {/* Direct Action Link */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => {
                      onGoToRsvp();
                      setIsVisible(false);
                    }}
                    className={`py-1.5 px-3.5 rounded-xl text-[11px] font-bold uppercase tracking-wider flex items-center space-x-1.5 shadow-md active:scale-95 transition-transform ${
                      isConfirmed
                        ? 'bg-gradient-to-r from-emerald-400 via-emerald-300 to-amber-300 text-purple-950 hover:brightness-110'
                        : 'btn-gold'
                    }`}
                  >
                    <span>{isConfirmed ? 'Ver Mi Pase VIP / RSVP' : 'Confirmar Mi Asistencia'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <span className="text-[11px] text-amber-200/80 italic hidden sm:inline">
                    {isConfirmed ? '🎉 ¡Te esperamos con alegría!' : '✨ ¡Esperamos celebrar contigo!'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

