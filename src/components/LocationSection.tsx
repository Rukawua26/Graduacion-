import React from 'react';
import { motion } from 'motion/react';
import { MapPin, Navigation, Shirt, Gift, ExternalLink, Sparkles, AlertCircle } from 'lucide-react';
import { EventDetails } from '../types';
import { useDeviceDetection } from '../hooks/useDeviceDetection';

interface LocationSectionProps {
  event: EventDetails;
  onOpenGiftModal: () => void;
}

export const LocationSection: React.FC<LocationSectionProps> = ({ event, onOpenGiftModal }) => {
  const device = useDeviceDetection();

  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${event.venueName} ${event.venueAddress} ${event.venueCity}`
  )}`;

  const wazeUrl = `https://waze.com/ul?q=${encodeURIComponent(
    `${event.venueName} ${event.venueAddress}`
  )}`;

  return (
    <section
      id="ubicacion"
      className={`relative z-10 bg-transparent ${
        device.isMobile ? 'py-6 px-3' : device.isTablet ? 'py-16 px-6' : 'py-20 px-4'
      }`}
    >
      <div className="max-w-5xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className={`text-center ${device.isMobile ? 'mb-8' : 'mb-14'}`}
        >
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-purple-950/80 border border-purple-400/40 mb-3 text-xs font-bold uppercase tracking-widest text-purple-200 shadow-md">
            <MapPin className="w-3.5 h-3.5 text-purple-300" />
            <span>Lugar de la Celebración</span>
          </div>
          <h2
            className={`font-extrabold text-purple-300 text-lilac-title drop-shadow-md leading-tight ${
              device.isSmallMobile
                ? 'text-2xl mb-2'
                : device.isMobile
                ? 'text-3xl mb-2.5'
                : 'text-3xl sm:text-5xl mb-3'
            }`}
          >
            UBICACIÓN Y CÓDIGO DE VESTIMENTA
          </h2>
          <p
            className={`text-purple-200 max-w-xl mx-auto font-medium ${
              device.isMobile ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
            }`}
          >
            Todo está listo para recibirte en una atmósfera elegante y festiva.
          </p>
        </motion.div>

        {/* Content Grid */}
        <div
          className={`grid grid-cols-1 md:grid-cols-2 ${
            device.isMobile ? 'gap-4 mb-4' : 'gap-8 mb-12'
          }`}
        >
          {/* Venue Details Card */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className={`glass-card-light rounded-3xl border-gold-glow flex flex-col justify-between hover:shadow-[0_8px_35px_rgba(226,232,240,0.2)] transition-shadow duration-300 ${
              device.isSmallMobile ? 'p-4' : device.isMobile ? 'p-5' : 'p-6 sm:p-8'
            }`}
          >
            <div>
              <div
                className={`rounded-2xl bg-purple-950 text-slate-100 border border-slate-300 flex items-center justify-center shadow-md ${
                  device.isMobile ? 'w-10 h-10 mb-4' : 'w-12 h-12 mb-6'
                }`}
              >
                <MapPin className={device.isMobile ? 'w-5 h-5' : 'w-6 h-6'} />
              </div>
              <h3
                className={`font-serif font-bold text-purple-200 mb-2 ${
                  device.isMobile ? 'text-xl' : 'text-2xl'
                }`}
              >
                {event.venueName}
              </h3>
              <p
                className={`text-purple-100 font-medium mb-1 ${
                  device.isMobile ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
                }`}
              >
                {event.venueAddress}
              </p>
              <p
                className={`text-slate-200 font-semibold mb-4 sm:mb-6 ${
                  device.isMobile ? 'text-xs' : 'text-sm'
                }`}
              >
                {event.venueCity}
              </p>

              <div
                className={`rounded-2xl bg-purple-950/70 border border-purple-400/40 text-purple-200 flex items-start space-x-2.5 ${
                  device.isMobile ? 'p-3 text-[11px] mb-4' : 'p-4 text-xs mb-6 space-x-3'
                }`}
              >
                <AlertCircle className="w-4 h-4 text-slate-200 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-100">Ingreso por portería:</strong> Presentar la invitación en la recepción del conjunto para el acceso al Salón Social (2do piso).
                </span>
              </div>
            </div>

            {/* Navigation Map Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 pt-3 sm:pt-4 border-t border-slate-300/30">
              <a
                href={mapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`rounded-xl btn-gold uppercase font-bold tracking-wider flex items-center justify-center space-x-2 text-center shadow-md hover:scale-[1.02] active:scale-95 transition-all ${
                  device.isMobile ? 'px-3 py-2.5 text-[11px]' : 'px-4 py-3 text-xs'
                }`}
              >
                <Navigation className="w-4 h-4" />
                <span>Google Maps</span>
                <ExternalLink className="w-3 h-3 opacity-80" />
              </a>

              <a
                href={wazeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`rounded-xl btn-outline-gold uppercase font-bold tracking-wider flex items-center justify-center space-x-2 text-center hover:scale-[1.02] active:scale-95 transition-all ${
                  device.isMobile ? 'px-3 py-2.5 text-[11px]' : 'px-4 py-3 text-xs'
                }`}
              >
                <span>Waze</span>
                <ExternalLink className="w-3 h-3 opacity-80" />
              </a>
            </div>
          </motion.div>

          {/* Dress Code & Gift Registry Cards Stack */}
          <div className={`flex flex-col justify-between ${device.isMobile ? 'space-y-4' : 'space-y-6'}`}>
            {/* Dress Code Card */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className={`glass-card-lilac rounded-3xl border border-purple-400/40 shadow-md hover:border-purple-300/60 transition-colors duration-300 ${
                device.isSmallMobile ? 'p-4' : device.isMobile ? 'p-5' : 'p-6 sm:p-8'
              }`}
            >
              <div className={`flex items-center ${device.isMobile ? 'space-x-3 mb-3' : 'space-x-4 mb-4'}`}>
                <div
                  className={`rounded-2xl bg-purple-900 text-slate-100 border border-slate-300 flex items-center justify-center shrink-0 ${
                    device.isMobile ? 'w-10 h-10' : 'w-12 h-12'
                  }`}
                >
                  <Shirt className={device.isMobile ? 'w-5 h-5' : 'w-6 h-6'} />
                </div>
                <div>
                  <h3 className={`font-serif font-bold text-white ${device.isMobile ? 'text-lg' : 'text-xl'}`}>
                    Código de Vestimenta
                  </h3>
                  <p className="text-[11px] sm:text-xs font-bold text-purple-300 uppercase tracking-wider">
                    Ropa Blanca - Etiqueta Formal
                  </p>
                </div>
              </div>
              <p className={`text-purple-100 leading-relaxed mb-3 ${device.isMobile ? 'text-xs' : 'text-sm'}`}>
                Agradecemos a todos nuestros invitados asistir vistiendo <strong className="text-white font-bold bg-purple-900/90 px-2 py-0.5 rounded border border-purple-300/50">ropa blanca</strong> con etiqueta formal.
              </p>
              <div className="p-2.5 sm:p-3 rounded-xl bg-purple-950/80 border border-purple-400/40 text-[11px] sm:text-xs text-purple-200 font-semibold">
                ✨ Reservado el color morado y lila exclusivamente para la graduada.
              </div>
            </motion.div>

            {/* Gift Registry Trigger Card */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.7, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className={`glass-card-light rounded-3xl border-gold-glow flex flex-col sm:flex-row items-center justify-between gap-3 hover:shadow-[0_8px_35px_rgba(226,232,240,0.2)] transition-shadow duration-300 ${
                device.isSmallMobile ? 'p-4' : device.isMobile ? 'p-5' : 'p-6 sm:p-8'
              }`}
            >
              <div className="flex items-center space-x-3 sm:space-x-4 w-full sm:w-auto">
                <div
                  className={`rounded-2xl bg-gradient-to-tr from-slate-300 to-slate-500 text-purple-950 flex items-center justify-center shrink-0 shadow-md ${
                    device.isMobile ? 'w-10 h-10' : 'w-12 h-12'
                  }`}
                >
                  <Gift className={device.isMobile ? 'w-5 h-5' : 'w-6 h-6'} />
                </div>
                <div>
                  <h4 className={`font-bold text-white ${device.isMobile ? 'text-base' : 'text-lg'}`}>
                    Mesa de Regalos & Lluvia de Sobres
                  </h4>
                  <p className="text-[11px] sm:text-xs text-purple-200 font-medium">
                    Tu presencia es nuestro mejor regalo.
                  </p>
                </div>
              </div>

              <button
                onClick={onOpenGiftModal}
                className={`w-full sm:w-auto rounded-full btn-purple font-bold uppercase tracking-wider shrink-0 flex items-center justify-center space-x-1 hover:scale-105 active:scale-95 transition-all cursor-pointer ${
                  device.isMobile ? 'px-3.5 py-2 text-[11px]' : 'px-4 py-2.5 text-xs'
                }`}
              >
                <span>Ver Datos</span>
                <Sparkles className="w-3.5 h-3.5 text-slate-200" />
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
