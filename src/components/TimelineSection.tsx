import React from 'react';
import { motion } from 'motion/react';
import { Camera, Wine, GraduationCap, Utensils, Disc, Clock } from 'lucide-react';
import { TimelineItem } from '../types';
import { useDeviceDetection } from '../hooks/useDeviceDetection';

export const defaultTimeline: TimelineItem[] = [
  {
    id: '1',
    time: '05:30 PM',
    title: 'Recepción & Alfombra Dorada',
    description: 'Llegada de los graduados de honor e invitados. Bienvenida con bocadillos de gala.',
    iconName: 'Camera',
  },
  {
    id: '2',
    time: '06:00 PM',
    title: 'Ceremonia Solemne de Graduación',
    description: 'Ingreso triunfal de la generación, palabras de los padrinos y entrega de títulos académicos.',
    iconName: 'GraduationCap',
  },
  {
    id: '3',
    time: '07:30 PM',
    title: 'Brindis de Honor & Fotografías',
    description: 'Palabras de gratitud hacia los padres de familia y brindis protocolar con champagne.',
    iconName: 'Wine',
  },
  {
    id: '4',
    time: '08:30 PM',
    title: 'Cena de Gala',
    description: 'Exquisito banquete de tres tiempos diseñado para celebrar este importante logro.',
    iconName: 'Utensils',
  },
  {
    id: '5',
    time: '10:00 PM',
    title: 'Fiesta & Baile de Graduación',
    description: 'Apertura de la pista de baile, DJ profesional en vivo y fiesta hasta el amanecer.',
    iconName: 'Disc',
  },
];

export const TimelineSection: React.FC = () => {
  const device = useDeviceDetection();

  const getIcon = (iconName: string) => {
    const iconClass = device.isMobile ? 'w-4 h-4 text-amber-300' : 'w-5 h-5 text-amber-300';
    switch (iconName) {
      case 'GraduationCap':
        return <GraduationCap className={iconClass} />;
      case 'Wine':
        return <Wine className={iconClass} />;
      case 'Utensils':
        return <Utensils className={iconClass} />;
      case 'Disc':
        return <Disc className={iconClass} />;
      case 'Camera':
      default:
        return <Camera className={iconClass} />;
    }
  };

  return (
    <section
      id="itinerario"
      className={`relative z-10 bg-transparent ${
        device.isMobile ? 'py-12 px-3' : device.isTablet ? 'py-16 px-6' : 'py-20 px-4'
      }`}
    >
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className={`text-center ${device.isMobile ? 'mb-10' : 'mb-16'}`}
        >
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-purple-950/80 border border-amber-400/50 mb-3 text-xs font-bold uppercase tracking-widest text-amber-200 shadow-md">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Itinerario Hora por Hora</span>
          </div>
          <h2
            className={`font-extrabold text-white drop-shadow-md leading-tight ${
              device.isSmallMobile
                ? 'text-2xl mb-2'
                : device.isMobile
                ? 'text-3xl mb-2.5'
                : 'text-4xl sm:text-5xl mb-3'
            }`}
          >
            CRONOGRAMA DE GALA
          </h2>
          <p
            className={`text-purple-200 max-w-xl mx-auto font-medium ${
              device.isMobile ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
            }`}
          >
            Conoce cada uno de los momentos memorables que compartiremos durante esta noche inolvidable.
          </p>
        </motion.div>

        {/* Timeline Container */}
        <div
          className={`relative border-l-2 border-amber-400/70 ${
            device.isMobile ? 'ml-3 space-y-7' : 'sm:ml-32 md:ml-40 space-y-10 sm:space-y-12'
          }`}
        >
          {defaultTimeline.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 35, x: -15 }}
              whileInView={{ opacity: 1, y: 0, x: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{
                duration: 0.65,
                delay: index * 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`relative group ${device.isMobile ? 'pl-6' : 'pl-8 sm:pl-10'}`}
            >
              {/* Timeline Bullet Node */}
              <motion.div
                whileHover={{ scale: 1.2, rotate: 10 }}
                className={`absolute rounded-full bg-purple-950 border-2 border-amber-400 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.4)] transition-colors group-hover:border-amber-300 ${
                  device.isMobile ? '-left-[15px] top-0.5 w-7 h-7' : '-left-[17px] top-1 w-8 h-8'
                }`}
              >
                {getIcon(item.iconName)}
              </motion.div>

              {/* Time Label on Left for Desktop/Tablet */}
              <div className="hidden sm:block absolute -left-36 md:-left-44 top-1 text-right w-28 md:w-36">
                <span className="text-sm font-bold text-amber-300 bg-purple-950/90 border border-amber-400/60 px-3 py-1 rounded-full inline-block shadow-md">
                  {item.time}
                </span>
              </div>

              {/* Mobile Time Badge */}
              <div className="sm:hidden mb-2">
                <span className="text-[11px] font-bold text-amber-300 bg-purple-950/90 border border-amber-400/60 px-2.5 py-0.5 rounded-full inline-block">
                  {item.time}
                </span>
              </div>

              {/* Content Card */}
              <div
                className={`glass-card-light rounded-2xl border-gold-thin transition-all duration-300 hover:border-amber-400/80 hover:shadow-[0_4px_25px_rgba(245,158,11,0.15)] group-hover:-translate-y-0.5 ${
                  device.isSmallMobile ? 'p-3.5' : device.isMobile ? 'p-4' : 'p-5 sm:p-6'
                }`}
              >
                <h3
                  className={`font-serif font-bold text-amber-300 mb-1 ${
                    device.isMobile ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
                  }`}
                >
                  {item.title}
                </h3>
                <p
                  className={`text-purple-100 leading-relaxed ${
                    device.isMobile ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
                  }`}
                >
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

