import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Music, Volume2, Award, MailOpen, ChevronDown, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { EventDetails } from '../types';
import { useGuestRsvp } from '../utils/rsvpStorage';

interface EntranceEnvelopeModalProps {
  event: EventDetails;
  isOpen: boolean;
  guestName?: string;
  onOpenInvitation: (enableAudio: boolean) => void;
}

export const EntranceEnvelopeModal: React.FC<EntranceEnvelopeModalProps> = ({
  event,
  isOpen,
  guestName,
  onOpenInvitation,
}) => {
  const [isOpening, setIsOpening] = useState(false);
  const { isConfirmed } = useGuestRsvp(guestName);


  if (!isOpen) return null;

  const handleOpenEnvelope = (withAudio: boolean) => {
    setIsOpening(true);

    // Burst golden gala confetti
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#f59e0b', '#fbbf24', '#7e22ce', '#ffffff', '#fb7185'],
    });

    setTimeout(() => {
      onOpenInvitation(withAudio);
    }, 700);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090214]/95 backdrop-blur-xl overflow-hidden">
        {/* Luxury Glowing Background Orbs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-1/3 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={
            isOpening
              ? { opacity: 0, scale: 1.08, y: -40 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          exit={{ opacity: 0, scale: 1.1 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          className="relative w-full max-w-md my-auto"
        >
          {/* Royal Silver Envelope Card */}
          <div className="rounded-3xl p-1 bg-gradient-to-b from-slate-200 via-slate-400 to-slate-500 shadow-[0_0_50px_rgba(226,232,240,0.4)]">
            <div className="rounded-[22px] bg-[#16072e] border border-slate-300/40 p-6 sm:p-8 text-center relative overflow-hidden">
              
              {/* Envelope Flap Triangular Decorative Header */}
              <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-slate-300/20 via-purple-900/30 to-transparent pointer-events-none" />

              {/* Monogram Crest */}
              <div className="relative mx-auto w-20 h-20 rounded-full bg-gradient-to-tr from-purple-950 via-purple-900 to-purple-950 border-2 border-slate-300 flex items-center justify-center mb-4 shadow-[0_0_25px_rgba(226,232,240,0.35)]">
                <span className="text-3xl">🎓</span>
                <span className="absolute -top-1 -right-1 flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-300 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-slate-200"></span>
                </span>
              </div>

              {/* Personalized Recipient Badge if present */}
              {guestName && (
                <div className="mb-3 flex flex-col items-center gap-1.5">
                  <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-300/60 text-slate-200 text-xs font-bold shadow-md">
                    <Sparkles className="w-3.5 h-3.5 text-slate-200 animate-pulse" />
                    <span>Especialmente para: <strong className="text-white font-serif">{guestName}</strong></span>
                  </div>

                  {isConfirmed && (
                    <span className="inline-flex items-center space-x-1 px-3 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400 text-emerald-300 text-[11px] font-extrabold shadow-sm">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span>Asistencia Confirmada (Confirmed) ✅</span>
                    </span>
                  )}
                </div>
              )}

              {/* Elegant Text */}
              <span className="inline-block text-[11px] font-bold uppercase tracking-[0.25em] text-purple-300 mb-2 border-b border-purple-400/40 pb-1">
                INVITACIÓN EXCLUSIVA DE GALA
              </span>

              <h2 className="text-2xl sm:text-3xl font-serif font-extrabold text-purple-200 text-lilac-title mb-1 drop-shadow-md">
                {event.graduateName}
              </h2>

              <p className="text-xs sm:text-sm font-medium text-purple-200 mb-6 max-w-xs mx-auto">
                {event.degreeName}
              </p>

              <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-slate-300 to-transparent mx-auto mb-6" />

              {/* Silver Wax Seal Button (Main Interactive Trigger) */}
              <div className="relative py-2 mb-6">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleOpenEnvelope(true)}
                  className="relative group w-44 h-44 mx-auto rounded-full bg-gradient-to-br from-slate-200 via-slate-300 to-slate-500 p-1 shadow-[0_0_35px_rgba(226,232,240,0.5)] flex flex-col items-center justify-center text-purple-950 transition-all cursor-pointer"
                >
                  {/* Wax Seal Inner Ring */}
                  <div className="w-full h-full rounded-full border-2 border-white/90 bg-gradient-to-br from-white via-slate-200 to-slate-400 flex flex-col items-center justify-center p-3 text-center shadow-inner">
                    <Sparkles className="w-6 h-6 text-purple-950 mb-1 animate-pulse" />
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-purple-950 block leading-tight">
                      SELLO REAL
                    </span>
                    <span className="text-xs font-black uppercase tracking-wider text-purple-950 mt-0.5 block">
                      TOCAR PARA ABRIR
                    </span>
                    <span className="text-[9px] font-semibold text-purple-900 mt-1 flex items-center space-x-1">
                      <Music className="w-3 h-3" />
                      <span>Con Música</span>
                    </span>
                  </div>
                </motion.button>
                <div className="text-[11px] text-slate-200/90 font-medium mt-3">
                  ✨ Haz clic en el sello para desplegar la invitación con ambientación musical
                </div>
              </div>

              {/* Alternative Silent Open Option */}
              <div className="pt-2 border-t border-purple-800/60 flex items-center justify-center">
                <button
                  onClick={() => handleOpenEnvelope(false)}
                  className="text-xs text-purple-300 hover:text-amber-300 transition-colors font-medium flex items-center space-x-1 py-1"
                >
                  <span>Abrir en modo silencioso</span>
                </button>
              </div>

            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
