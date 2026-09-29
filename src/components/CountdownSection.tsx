import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Clock, Calendar, Sparkles, CheckCircle2, PartyPopper } from 'lucide-react';
import { EventDetails } from '../types';
import { triggerGoldenConfettiRain } from '../utils/goldenConfetti';
import { useDeviceDetection } from '../hooks/useDeviceDetection';

interface CountdownSectionProps {
  event: EventDetails;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

export const CountdownSection: React.FC<CountdownSectionProps> = ({ event }) => {
  const device = useDeviceDetection();
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
  });
  const hasTriggeredExpiryConfetti = useRef<boolean>(false);

  useEffect(() => {
    const calculateTime = () => {
      const targetDate = new Date(event.eventDate).getTime();
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true });
        if (!hasTriggeredExpiryConfetti.current) {
          hasTriggeredExpiryConfetti.current = true;
          triggerGoldenConfettiRain(5000);
        }
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      setTimeLeft({ days, hours, minutes, seconds, isExpired: false });
    };

    calculateTime();
    const timer = setInterval(calculateTime, 1000);
    return () => clearInterval(timer);
  }, [event.eventDate]);

  const handleTimerBlockClick = (label: string) => {
    triggerGoldenConfettiRain(3000);
  };

  const handleAddToCalendar = () => {
    const title = encodeURIComponent(`Graduación de ${event.graduateName}`);
    const details = encodeURIComponent(
      `Te esperamos para celebrar la graduación de ${event.graduateName} (${event.degreeName}). ¡Un momento memorable!`
    );
    const location = encodeURIComponent(`${event.venueName}, ${event.venueAddress}`);

    const startDate = new Date(event.eventDate);
    const endDate = new Date(startDate.getTime() + 4 * 60 * 60 * 1000);

    const formatGCalDate = (d: Date) =>
      d.toISOString().replace(/-|:|\.\d\d\d/g, '');

    const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}&dates=${formatGCalDate(
      startDate
    )}/${formatGCalDate(endDate)}`;

    window.open(gcalUrl, '_blank');
  };

  const handleDownloadICS = () => {
    const startDate = new Date(event.eventDate);
    const endDate = new Date(startDate.getTime() + 4 * 60 * 60 * 1000);
    const formatICSDate = (d: Date) => d.toISOString().replace(/-|:|\.\d\d\d/g, '');

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Graduation Invitation//ES',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `SUMMARY:Graduación de ${event.graduateName}`,
      `DESCRIPTION:Celebración de Graduación de ${event.graduateName} (${event.degreeName}). Lugar: ${event.venueName}, ${event.venueAddress}.`,
      `LOCATION:${event.venueName}, ${event.venueAddress}`,
      `DTSTART:${formatICSDate(startDate)}`,
      `DTEND:${formatICSDate(endDate)}`,
      'STATUS:CONFIRMED',
      'BEGIN:VALARM',
      'TRIGGER:-PT24H',
      'ACTION:DISPLAY',
      'DESCRIPTION:Recordatorio: Graduación mañana',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    const safeName = (event?.graduateName || 'Graduacion').replace(/\s+/g, '_');
    link.setAttribute('download', `Graduacion_${safeName}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const timerBlocks = [
    { label: 'Días', value: timeLeft.days },
    { label: 'Horas', value: timeLeft.hours },
    { label: 'Minutos', value: timeLeft.minutes },
    { label: 'Segundos', value: timeLeft.seconds },
  ];

  return (
    <section
      id="contador"
      className={`relative z-10 bg-transparent ${
        device.isMobile ? 'py-12 px-3' : device.isTablet ? 'py-16 px-6' : 'py-20 px-4'
      }`}
    >
      <div className="max-w-4xl mx-auto text-center">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className={device.isMobile ? 'mb-8' : 'mb-12'}
        >
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-purple-950/80 border border-purple-400/40 mb-3 text-xs font-bold uppercase tracking-widest text-purple-200 shadow-md">
            <Clock className="w-3.5 h-3.5 text-purple-300" />
            <span>Tiempo Restante</span>
          </div>
          <h2
            className={`font-extrabold text-purple-300 text-lilac-title drop-shadow-md leading-tight ${
              device.isSmallMobile
                ? 'text-2xl mb-2'
                : device.isMobile
                ? 'text-3xl mb-2.5'
                : 'text-4xl sm:text-5xl mb-3'
            }`}
          >
            CUENTA REGRESIVA
          </h2>
          <p
            className={`text-slate-200 max-w-xl mx-auto font-medium ${
              device.isMobile ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
            }`}
          >
            Nos acercamos a esta gran noche. Reserva la fecha en tu agenda para el{' '}
            <span className="text-purple-300 font-bold">{event.eventDateDisplay}</span> a las{' '}
            <span className="text-purple-300 font-bold">{event.eventTimeDisplay}</span>.
          </p>
        </motion.div>

        {/* Countdown Timer Grid */}
        {timeLeft.isExpired ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 25 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className={`glass-card-light rounded-3xl max-w-md mx-auto border-gold-glow text-center shadow-[0_0_40px_rgba(226,232,240,0.3)] mb-8 ${
              device.isMobile ? 'p-5' : 'p-8'
            }`}
          >
            <CheckCircle2 className={`${device.isMobile ? 'w-10 h-10' : 'w-12 h-12'} text-emerald-400 mx-auto mb-3`} />
            <h3 className={`font-bold text-white mb-1 font-serif ${device.isMobile ? 'text-xl' : 'text-2xl'}`}>
              ¡Llegó el Gran Día!
            </h3>
            <p className="text-purple-200 text-sm mb-5">
              La graduación se está celebrando hoy. ¡Gracias por compartir este triunfo inolvidable!
            </p>
            <button
              type="button"
              onClick={() => triggerGoldenConfettiRain(5000)}
              className="px-6 py-3 rounded-full btn-gold text-purple-950 font-bold text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center space-x-2 mx-auto shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <PartyPopper className="w-4 h-4 text-purple-950 animate-bounce" />
              <span>¡Lanzar Confeti de Graduación! ✨</span>
            </button>
          </motion.div>
        ) : (
          <div
            className={`grid ${
              device.isSmallMobile ? 'grid-cols-2 gap-2.5 mb-8' : device.isMobile ? 'grid-cols-2 gap-3 sm:gap-4 mb-8' : 'grid-cols-4 gap-4 sm:gap-6 mb-10'
            }`}
          >
            {timerBlocks.map((block, index) => (
              <motion.button
                type="button"
                key={block.label}
                onClick={() => handleTimerBlockClick(block.label)}
                initial={{ opacity: 0, y: 40, scale: 0.92 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{
                  duration: 0.65,
                  delay: index * 0.12,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`group glass-card-lilac rounded-2xl text-center border-gold-thin flex flex-col justify-center items-center relative overflow-hidden shadow-lg transition-all hover:scale-[1.05] hover:border-slate-300 hover:shadow-[0_0_25px_rgba(226,232,240,0.35)] active:scale-95 duration-300 cursor-pointer ${
                  device.isSmallMobile ? 'p-3' : device.isMobile ? 'p-4' : 'p-6'
                }`}
                title={`Toca para celebrar (${block.label})`}
              >
                {/* Silver foil top bar */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-slate-300 via-white to-slate-400 opacity-90 group-hover:h-1.5 transition-all" />

                <span
                  className={`font-serif font-extrabold text-white tracking-tight drop-shadow-md group-hover:text-slate-100 transition-colors ${
                    device.isSmallMobile
                      ? 'text-3xl'
                      : device.isMobile
                      ? 'text-4xl'
                      : 'text-5xl sm:text-6xl'
                  }`}
                >
                  {String(block.value).padStart(2, '0')}
                </span>
                <span
                  className={`font-bold uppercase tracking-widest text-slate-200 flex items-center space-x-1 ${
                    device.isSmallMobile ? 'text-[11px] mt-1' : 'text-xs sm:text-sm mt-2'
                  }`}
                >
                  <span>{block.label}</span>
                  <Sparkles className="w-3 h-3 text-slate-200 opacity-0 group-hover:opacity-100 transition-opacity" />
                </span>
              </motion.button>
            ))}
          </div>
        )}

        {/* Add to Calendar & Celebration Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className={`flex flex-wrap items-center justify-center ${device.isMobile ? 'gap-2' : 'gap-3'}`}
        >
          <button
            type="button"
            onClick={() => triggerGoldenConfettiRain(4000)}
            className={`rounded-full border-2 border-slate-300 bg-gradient-to-r from-slate-200/20 via-purple-900 to-slate-200/20 hover:from-slate-200/30 text-slate-100 hover:text-white font-bold tracking-wider uppercase flex items-center space-x-2 transition-all shadow-[0_0_20px_rgba(226,232,240,0.25)] hover:scale-105 active:scale-95 cursor-pointer ${
              device.isMobile ? 'px-4 py-2.5 text-xs' : 'px-5 py-3 text-xs sm:text-sm'
            }`}
            title="Lanzar Lluvia de Confeti Plateado"
          >
            <PartyPopper className="w-4 h-4 text-slate-200 animate-bounce" />
            <span>Lluvia Plateada ✨</span>
          </button>

          <button
            onClick={handleAddToCalendar}
            className={`rounded-full border-2 border-slate-300 bg-purple-950/80 hover:bg-purple-900 text-slate-100 font-bold tracking-wider uppercase flex items-center space-x-2 transition-all shadow-lg hover:scale-105 active:scale-95 hover:border-slate-200 cursor-pointer ${
              device.isMobile ? 'px-4 py-2.5 text-xs' : 'px-5 py-3 text-xs sm:text-sm'
            }`}
          >
            <Calendar className="w-4 h-4 text-slate-200" />
            <span>Google Calendar</span>
            <Sparkles className="w-3.5 h-3.5 text-slate-200" />
          </button>

          <button
            onClick={handleDownloadICS}
            className={`rounded-full border-2 border-purple-400/60 bg-purple-950/80 hover:bg-purple-900 text-purple-200 hover:text-white font-bold tracking-wider uppercase flex items-center space-x-2 transition-all shadow-lg hover:scale-105 active:scale-95 hover:border-purple-300 cursor-pointer ${
              device.isMobile ? 'px-4 py-2.5 text-xs' : 'px-5 py-3 text-xs sm:text-sm'
            }`}
          >
            <Calendar className="w-4 h-4 text-purple-300" />
            <span>Apple / Outlook (.ics)</span>
          </button>
        </motion.div>
      </div>
    </section>
  );
};

