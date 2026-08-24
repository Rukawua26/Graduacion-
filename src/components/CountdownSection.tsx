import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Clock, Calendar, Sparkles, CheckCircle2 } from 'lucide-react';
import { EventDetails } from '../types';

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
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
  });

  useEffect(() => {
    const calculateTime = () => {
      const targetDate = new Date(event.eventDate).getTime();
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true });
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
    link.setAttribute('download', `Graduacion_${event.graduateName.replace(/\s+/g, '_')}.ics`);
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
    <section id="contador" className="py-20 px-4 relative z-10 bg-transparent">
      <div className="max-w-4xl mx-auto text-center">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-purple-950/80 border border-amber-400/50 mb-3 text-xs font-bold uppercase tracking-widest text-amber-200 shadow-md">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Tiempo Restante</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-3 drop-shadow-md">
            CUENTA REGRESIVA
          </h2>
          <p className="text-purple-200 text-sm sm:text-base max-w-xl mx-auto font-medium">
            Nos acercamos a esta gran noche. Reserva la fecha en tu agenda para el{' '}
            <span className="text-amber-300 font-bold">{event.eventDateDisplay}</span> a las{' '}
            <span className="text-amber-300 font-bold">{event.eventTimeDisplay}</span>.
          </p>
        </motion.div>

        {/* Countdown Timer Grid */}
        {timeLeft.isExpired ? (
          <div className="glass-card-light p-8 rounded-3xl max-w-md mx-auto border-gold-glow">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
            <h3 className="text-2xl font-bold text-white mb-1">
              ¡Llegó el Gran Día!
            </h3>
            <p className="text-purple-200 text-sm">
              La graduación se está celebrando hoy. ¡Gracias por compartir este triunfo!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-10">
            {timerBlocks.map((block, index) => (
              <motion.div
                key={block.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="glass-card-lilac rounded-2xl p-4 sm:p-6 text-center border-gold-thin flex flex-col justify-center items-center relative overflow-hidden shadow-lg"
              >
                {/* Gold foil top bar */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 opacity-90" />

                <span className="text-4xl sm:text-6xl font-serif font-extrabold text-white tracking-tight drop-shadow-md">
                  {String(block.value).padStart(2, '0')}
                </span>
                <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-amber-300 mt-2">
                  {block.label}
                </span>
              </motion.div>
            ))}
          </div>
        )}

        {/* Add to Calendar Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-wrap items-center justify-center gap-3"
        >
          <button
            onClick={handleAddToCalendar}
            className="px-5 py-3 rounded-full border-2 border-amber-400 bg-purple-950/80 hover:bg-purple-900 text-amber-200 font-bold text-xs sm:text-sm tracking-wider uppercase flex items-center space-x-2 transition-all shadow-lg active:scale-95 hover:border-amber-300"
          >
            <Calendar className="w-4 h-4 text-amber-400" />
            <span>Google Calendar</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </button>

          <button
            onClick={handleDownloadICS}
            className="px-5 py-3 rounded-full border-2 border-purple-400/60 bg-purple-950/80 hover:bg-purple-900 text-purple-200 hover:text-white font-bold text-xs sm:text-sm tracking-wider uppercase flex items-center space-x-2 transition-all shadow-lg active:scale-95 hover:border-purple-300"
          >
            <Calendar className="w-4 h-4 text-purple-300" />
            <span>Apple / Outlook (.ics)</span>
          </button>
        </motion.div>
      </div>
    </section>
  );
};
