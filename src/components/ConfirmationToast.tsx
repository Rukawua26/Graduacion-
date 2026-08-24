import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, CheckCircle2, Heart, Award, X, MessageCircle } from 'lucide-react';

export interface ToastNotificationData {
  guestName: string;
  isAttending: boolean;
  totalSeats: number;
}

interface ConfirmationToastProps {
  toast: ToastNotificationData | null;
  onClose: () => void;
}

export const ConfirmationToast: React.FC<ConfirmationToastProps> = ({ toast, onClose }) => {
  return (
    <AnimatePresence>
      {toast && (
        <div className="fixed top-6 right-4 sm:right-6 z-50 max-w-md w-[calc(100vw-32px)] sm:w-auto pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, y: -25, scale: 0.92, x: 20 }}
            animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
            exit={{ opacity: 0, y: -20, scale: 0.92, x: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="rounded-2xl p-[1.5px] bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 shadow-[0_10px_35px_rgba(0,0,0,0.6)]"
          >
            <div className="rounded-[15px] bg-[#16072e] border border-amber-400/50 p-4 sm:p-4.5 relative overflow-hidden backdrop-blur-xl">
              {/* Background ambient lighting */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/15 rounded-full blur-xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-20 h-20 bg-purple-600/20 rounded-full blur-lg pointer-events-none" />

              <div className="flex items-start space-x-3 relative z-10">
                {/* Gold Crest Monogram / Success Icon */}
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-purple-950 shadow-md shrink-0 mt-0.5">
                  {toast.isAttending ? (
                    <Sparkles className="w-5 h-5 animate-pulse" />
                  ) : (
                    <Heart className="w-5 h-5 text-purple-950 fill-purple-950" />
                  )}
                </div>

                {/* Message Body */}
                <div className="flex-1 pr-2">
                  <div className="flex items-center space-x-1.5 mb-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300 bg-purple-900/90 px-2 py-0.5 rounded-full border border-amber-400/30">
                      {toast.isAttending ? '¡Asistencia Confirmada!' : 'Respuesta Registrada'}
                    </span>
                    <span className="text-xs">✨</span>
                  </div>

                  <h4 className="text-sm font-bold text-white leading-tight font-serif mb-1">
                    ¡Muchas gracias, {toast.guestName}!
                  </h4>

                  <p className="text-xs text-purple-200 leading-snug font-normal">
                    {toast.isAttending ? (
                      <>
                        Tu mensaje ha sido enviado por WhatsApp y tus <strong className="text-amber-300">{toast.totalSeats} cupo(s)</strong> quedan asegurados. ¡Nos vemos en la gala! 🎓
                      </>
                    ) : (
                      <>
                        Lamentamos que no puedas acompañarnos físicamente, pero agradecemos de corazón tus buenos deseos. 💜
                      </>
                    )}
                  </p>
                </div>

                {/* Close Button */}
                <button
                  onClick={onClose}
                  className="text-purple-300 hover:text-white p-1 rounded-lg hover:bg-purple-900/60 transition-colors shrink-0"
                  aria-label="Cerrar notificación"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Gold Bottom Accent Progress Line */}
              <motion.div
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: 6, ease: 'linear' }}
                className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500"
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
