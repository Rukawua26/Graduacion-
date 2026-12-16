import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import {
  X,
  QrCode,
  Calendar,
  MapPin,
  Clock,
  Sparkles,
  Download,
  Share2,
  Check,
  Smartphone,
  ExternalLink,
  Info
} from 'lucide-react';
import { EventDetails } from '../types';

interface CalendarQrModalProps {
  event: EventDetails;
  isOpen: boolean;
  onClose: () => void;
}

export const CalendarQrModal: React.FC<CalendarQrModalProps> = ({
  event,
  isOpen,
  onClose,
}) => {
  const [qrMode, setQrMode] = useState<'vevent' | 'google' | 'maps'>('vevent');
  const [copied, setCopied] = useState(false);
  const qrRef = useRef<HTMLDivElement | null>(null);

  if (!isOpen) return null;

  // Safely parse start and end dates from event.eventDate
  const startDate = event?.eventDate ? new Date(event.eventDate) : new Date('2026-12-18T18:00:00');
  const validStartDate = isNaN(startDate.getTime()) ? new Date() : startDate;
  const validEndDate = new Date(validStartDate.getTime() + 6 * 60 * 60 * 1000);

  const formatISOForCalendar = (d: Date) => {
    try {
      return d.toISOString().replace(/-|:|\.\d\d\d/g, '');
    } catch {
      return '20261218T180000Z';
    }
  };

  const startIso = formatISOForCalendar(validStartDate);
  const endIso = formatISOForCalendar(validEndDate);
  const gradName = event?.graduateName || 'Miliangel Valeria Oñate Centeno';
  const degreeName = event?.degreeName || 'Bachiller';
  const venue = event?.venueName || 'Conjunto Encanto Caribe - Salón Social 2do Piso';
  const address = event?.venueAddress || 'Calle 122 #9- 153';
  const city = event?.venueCity || 'Barranquilla, Colombia';

  // Standard vCalendar payload recognized natively by iOS/Android camera scanners
  const vCalendarPayload = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Graduacion Gala//ES',
    'BEGIN:VEVENT',
    `SUMMARY:🎓 Graduación - ${gradName}`,
    `DESCRIPTION:Celebración y Gala de Graduación de ${degreeName}. Código de Vestimenta: Rigurosa Etiqueta.`,
    `LOCATION:${venue}, ${address}, ${city}`,
    `DTSTART:${startIso}`,
    `DTEND:${endIso}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  // Google Calendar URL
  const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    `Graduación - ${gradName}`
  )}&dates=${startIso}/${endIso}&details=${encodeURIComponent(
    `Celebración y Gala de Graduación: ${degreeName}. Código de vestimenta: Ropa Blanca - Etiqueta Formal.`
  )}&location=${encodeURIComponent(
    `${venue}, ${address}, ${city}`
  )}`;

  // Google Maps URL
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${venue} ${address} ${city}`
  )}`;

  const getActiveQrValue = () => {
    switch (qrMode) {
      case 'google':
        return googleCalendarUrl;
      case 'maps':
        return googleMapsUrl;
      case 'vevent':
      default:
        return vCalendarPayload;
    }
  };

  const handleDownloadQr = () => {
    const svgElement = qrRef.current?.querySelector('svg');
    if (!svgElement) return;

    const svgData = new XMLSerializer().serializeToString(svgElement);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    canvas.width = 600;
    canvas.height = 600;

    img.onload = () => {
      if (!ctx) return;
      // White background for QR readability
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 50, 50, 500, 500);

      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      const safeFileName = gradName.replace(/\s+/g, '-');
      downloadLink.download = `QR-Calendario-Graduacion-${safeFileName}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  const handleCopyLink = () => {
    const val = getActiveQrValue();
    navigator.clipboard.writeText(val);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#090214]/90 backdrop-blur-xl overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 25 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 25 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-lg my-6"
        >
          {/* Outer Royal Card Frame */}
          <div className="rounded-3xl p-1 bg-gradient-to-b from-slate-200 via-slate-400 to-slate-500 shadow-[0_0_50px_rgba(226,232,240,0.35)]">
            <div className="rounded-[22px] bg-[#16072e] border border-slate-300/40 p-6 sm:p-8 text-white relative overflow-hidden">
              
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-20 p-2 rounded-full bg-purple-950 text-purple-200 hover:bg-purple-900 border border-purple-400/50 shadow-lg transition-colors cursor-pointer"
                aria-label="Cerrar ventana"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Header */}
              <div className="text-center mb-6">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-tr from-slate-200 to-slate-400 flex items-center justify-center text-purple-950 shadow-md mb-3">
                  <QrCode className="w-8 h-8 text-purple-950" />
                </div>

                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-purple-300 block mb-1">
                  CÓDIGO QR INTELIGENTE
                </span>
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-purple-300 text-lilac-title mb-1">
                  Guardar Evento en Calendario
                </h3>
                <p className="text-xs text-slate-200 max-w-xs mx-auto">
                  Escanea directamente con la cámara de tu smartphone para agendar la gala con alarma recordatoria.
                </p>
              </div>

              {/* QR Mode Selector Tabs */}
              <div className="flex rounded-xl bg-purple-950/80 p-1 border border-purple-400/30 mb-6">
                <button
                  onClick={() => setQrMode('vevent')}
                  className={`flex-1 py-2 px-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
                    qrMode === 'vevent'
                      ? 'bg-amber-400 text-purple-950 shadow-md'
                      : 'text-purple-200 hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Cámara Móvil (.ics)</span>
                </button>

                <button
                  onClick={() => setQrMode('google')}
                  className={`flex-1 py-2 px-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
                    qrMode === 'google'
                      ? 'bg-amber-400 text-purple-950 shadow-md'
                      : 'text-purple-200 hover:text-white'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Google Cal</span>
                </button>

                <button
                  onClick={() => setQrMode('maps')}
                  className={`flex-1 py-2 px-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
                    qrMode === 'maps'
                      ? 'bg-amber-400 text-purple-950 shadow-md'
                      : 'text-purple-200 hover:text-white'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Ubicación GPS</span>
                </button>
              </div>

              {/* Interactive QR Code Display Container */}
              <div className="relative mx-auto w-64 p-4 rounded-2xl bg-white shadow-2xl border-4 border-amber-400 flex flex-col items-center justify-center mb-6">
                <div ref={qrRef} className="p-1">
                  <QRCodeSVG
                    value={getActiveQrValue()}
                    size={210}
                    level="H"
                    includeMargin={false}
                    fgColor="#120726"
                    bgColor="#ffffff"
                    imageSettings={{
                      src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23d97706"><path d="M12 2L1 7l11 5 9-4.09V17h2V7L12 2z"/></svg>',
                      height: 36,
                      width: 36,
                      excavate: true,
                    }}
                  />
                </div>

                {/* Scan helper badge */}
                <div className="mt-2 flex items-center space-x-1 text-[10px] font-bold text-purple-950 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-400">
                  <Sparkles className="w-3 h-3 text-amber-600" />
                  <span>
                    {qrMode === 'vevent'
                      ? 'Listo para escanear con iPhone/Android'
                      : qrMode === 'google'
                      ? 'Abre Google Calendar'
                      : 'Abre Google Maps'}
                  </span>
                </div>
              </div>

              {/* Event Details Summary Capsule */}
              <div className="p-3.5 rounded-xl bg-purple-950/70 border border-purple-400/40 text-xs space-y-2 mb-6">
                <div className="flex items-center space-x-2 text-amber-300 font-semibold">
                  <Calendar className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="text-white">{event.eventDateDisplay} • {event.eventTimeDisplay}</span>
                </div>
                <div className="flex items-center space-x-2 text-purple-200">
                  <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="truncate">{event.venueName} — {event.venueAddress}, {event.venueCity}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={handleDownloadQr}
                  className="py-3 px-4 rounded-xl btn-gold text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-2 shadow-lg active:scale-95 transition-transform cursor-pointer"
                >
                  <Download className="w-4 h-4 text-purple-950" />
                  <span>Descargar Imagen QR</span>
                </button>

                <button
                  onClick={handleCopyLink}
                  className="py-3 px-4 rounded-xl border border-amber-400/60 bg-purple-950/80 hover:bg-purple-900 text-amber-200 text-xs font-bold flex items-center justify-center space-x-2 transition-colors active:scale-95 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>¡Copiado al portapapeles!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 text-amber-400" />
                      <span>Copiar Datos del QR</span>
                    </>
                  )}
                </button>
              </div>

              {/* Instruction Hint */}
              <p className="text-[11px] text-purple-300/80 text-center mt-4 flex items-center justify-center space-x-1">
                <Info className="w-3.5 h-3.5 text-amber-400" />
                <span>Abre la app Cámara de tu teléfono y enfoca este código para agendar.</span>
              </p>

            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
