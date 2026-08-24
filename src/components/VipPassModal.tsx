import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { X, QrCode, Download, Printer, CheckCircle2, ShieldCheck, Sparkles, Calendar, MapPin, Users } from 'lucide-react';
import { EventConfig, Guest } from '../types';

interface VipPassModalProps {
  guest: Guest;
  event: EventConfig;
  companions: string[];
  onClose: () => void;
}

export const VipPassModal: React.FC<VipPassModalProps> = ({
  guest,
  event,
  companions,
  onClose,
}) => {
  const ticketRef = useRef<HTMLDivElement | null>(null);

  const passCode = `VIP-${guest.telefono.slice(-4)}-${guest.nombre.slice(0, 3).toUpperCase()}`;
  const totalAttending = 1 + companions.length;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-purple-950/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 20 }}
        className="relative w-full max-w-lg my-8"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute -top-3 -right-3 z-20 p-2 rounded-full bg-purple-900 text-amber-300 hover:bg-purple-800 border border-amber-400/50 shadow-xl transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Ticket Outer Wrapper with Luxury Gold Frame */}
        <div
          ref={ticketRef}
          className="rounded-3xl p-1 bg-gradient-to-b from-amber-300 via-amber-500 to-amber-600 shadow-[0_0_40px_rgba(245,158,11,0.35)]"
        >
          <div className="rounded-[22px] bg-[#120726] border border-amber-400/40 p-6 sm:p-8 text-white relative overflow-hidden">
            {/* Background luxury watermark pattern */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-56 h-56 rounded-full bg-amber-500/10 blur-2xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-56 h-56 rounded-full bg-purple-600/15 blur-2xl pointer-events-none" />

            {/* Top Badge */}
            <div className="flex items-center justify-between border-b border-amber-400/30 pb-4 mb-5">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-amber-400/20 border border-amber-400 flex items-center justify-center text-amber-300 text-sm">
                  🎓
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300 block">
                    PASE OFICIAL DE ACCESO VIP
                  </span>
                  <span className="text-xs font-semibold text-purple-200">
                    Gala de Graduación {event.graduateName}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-mono tracking-widest text-amber-400/90 block">
                  CÓDIGO DE ENTRADA
                </span>
                <span className="text-xs font-mono font-extrabold text-amber-300">
                  {passCode}
                </span>
              </div>
            </div>

            {/* Degree & Graduate Highlight */}
            <div className="text-center mb-6">
              <h4 className="text-lg sm:text-xl font-serif font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-300 to-amber-100 mb-1">
                {event.degreeName}
              </h4>
              <p className="text-xs text-purple-200 font-medium tracking-wide">
                {event.universityOrSchool}
              </p>
            </div>

            {/* Guest Details Box */}
            <div className="p-4 rounded-2xl bg-purple-950/80 border border-amber-400/40 mb-5 space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-purple-800/60">
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                  Invitado de Honor:
                </span>
                <span className="text-sm font-extrabold text-white">
                  {guest.nombre}
                </span>
              </div>

              <div className="flex justify-between items-center pb-2 border-b border-purple-800/60">
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                  Cupos Confirmados:
                </span>
                <span className="text-xs font-extrabold text-amber-300 bg-purple-900 border border-amber-400/50 px-3 py-1 rounded-full">
                  🎟️ {totalAttending} de {guest.cupos} Cupos
                </span>
              </div>

              {companions.length > 0 && (
                <div className="pt-1">
                  <span className="text-[11px] font-bold text-purple-300 uppercase tracking-wider block mb-1">
                    Acompañantes Registrados:
                  </span>
                  <div className="text-xs text-white font-medium pl-1">
                    {companions.map((comp, idx) => (
                      <div key={idx} className="flex items-center space-x-1.5 py-0.5">
                        <span className="text-amber-400">•</span>
                        <span>{comp}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Logistics Grid */}
            <div className="grid grid-cols-2 gap-3 mb-5 text-xs">
              <div className="p-3 rounded-xl bg-purple-950/60 border border-purple-400/30">
                <div className="flex items-center space-x-1.5 text-amber-300 font-bold mb-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Fecha & Hora</span>
                </div>
                <p className="text-white font-medium text-[11px]">
                  {event.eventDateDisplay}
                </p>
                <p className="text-purple-200 text-[11px]">
                  {event.eventTimeDisplay}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-purple-950/60 border border-purple-400/30">
                <div className="flex items-center space-x-1.5 text-amber-300 font-bold mb-1">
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

            {/* QR Code & Access Badge */}
            <div className="p-4 rounded-2xl bg-amber-950/60 border border-amber-400/60 flex items-center justify-between mb-5">
              <div className="space-y-1">
                <div className="flex items-center space-x-1.5 text-emerald-400 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Acceso Válido y Verificado</span>
                </div>
                <p className="text-[11px] text-purple-200 max-w-[200px]">
                  Presenta este pase digital o captura en la mesa de recepción del salón.
                </p>
                <span className="inline-block text-[10px] font-bold text-amber-300 uppercase tracking-widest bg-purple-950 px-2 py-0.5 rounded-md border border-amber-400/40">
                  Dress Code: Rigurosa Etiqueta
                </span>
              </div>

              {/* Stylized QR Code Frame */}
              <div className="p-2 rounded-xl bg-white shadow-lg border-2 border-amber-400 shrink-0">
                <svg
                  className="w-20 h-20 text-purple-950"
                  viewBox="0 0 100 100"
                  fill="currentColor"
                >
                  {/* Position detection patterns (Corner squares) */}
                  <rect x="5" y="5" width="28" height="28" fill="#120726" rx="2" />
                  <rect x="9" y="9" width="20" height="20" fill="white" />
                  <rect x="13" y="13" width="12" height="12" fill="#120726" />

                  <rect x="67" y="5" width="28" height="28" fill="#120726" rx="2" />
                  <rect x="71" y="9" width="20" height="20" fill="white" />
                  <rect x="75" y="13" width="12" height="12" fill="#120726" />

                  <rect x="5" y="67" width="28" height="28" fill="#120726" rx="2" />
                  <rect x="9" y="71" width="20" height="20" fill="white" />
                  <rect x="13" y="75" width="12" height="12" fill="#120726" />

                  {/* Stylized Data Pixels */}
                  <rect x="38" y="10" width="8" height="8" fill="#d97706" />
                  <rect x="50" y="10" width="8" height="8" fill="#120726" />
                  <rect x="38" y="22" width="8" height="8" fill="#120726" />
                  <rect x="50" y="22" width="8" height="8" fill="#d97706" />

                  <rect x="10" y="38" width="8" height="8" fill="#120726" />
                  <rect x="22" y="38" width="8" height="8" fill="#d97706" />
                  <rect x="34" y="38" width="8" height="8" fill="#120726" />
                  <rect x="46" y="38" width="8" height="8" fill="#120726" />
                  <rect x="58" y="38" width="8" height="8" fill="#d97706" />
                  <rect x="70" y="38" width="8" height="8" fill="#120726" />
                  <rect x="82" y="38" width="8" height="8" fill="#120726" />

                  <rect x="38" y="50" width="8" height="8" fill="#d97706" />
                  <rect x="50" y="50" width="8" height="8" fill="#120726" />
                  <rect x="62" y="50" width="8" height="8" fill="#d97706" />

                  <rect x="38" y="68" width="8" height="8" fill="#120726" />
                  <rect x="50" y="68" width="8" height="8" fill="#d97706" />
                  <rect x="68" y="68" width="8" height="8" fill="#120726" />
                  <rect x="80" y="68" width="8" height="8" fill="#d97706" />

                  <rect x="38" y="80" width="8" height="8" fill="#d97706" />
                  <rect x="50" y="80" width="8" height="8" fill="#120726" />
                  <rect x="68" y="80" width="8" height="8" fill="#d97706" />
                  <rect x="80" y="80" width="8" height="8" fill="#120726" />
                </svg>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={handlePrint}
                className="flex-1 py-3 px-4 rounded-xl border border-amber-400/70 bg-purple-950 hover:bg-purple-900 text-amber-200 font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-md active:scale-95"
              >
                <Printer className="w-4 h-4 text-amber-400" />
                <span>Imprimir o Guardar PDF</span>
              </button>

              <button
                onClick={onClose}
                className="py-3 px-6 rounded-xl btn-gold font-bold text-xs uppercase tracking-wider text-purple-950 shadow-md active:scale-95 transition-all"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
