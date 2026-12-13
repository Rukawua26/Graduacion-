import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CountdownSection } from './components/CountdownSection';
import { TimelineSection } from './components/TimelineSection';
import { LocationSection } from './components/LocationSection';
import { RsvpSection } from './components/RsvpSection';
import { GiftRegistryModal } from './components/GiftRegistryModal';
import { CustomizeModal } from './components/CustomizeModal';
import { ParticleBackground } from './components/ParticleBackground';
import { MusicPlayer } from './components/MusicPlayer';
import { PresentationCardModal } from './components/PresentationCardModal';
import { getInvitationToken } from './utils/urlParams';
import { fetchInvitation, InvitationResponse } from './utils/invitationApi';
import { EventDetails } from './types';
import { ArrowUp, Award, Sparkles, Heart } from 'lucide-react';

export const defaultEventDetails: EventDetails = {
  graduateName: 'Miliangel Valeria Oñate Centeno',
  degreeName: 'Bachiller',
  universityOrSchool: 'Monterrosales Home School',
  eventDate: '2026-12-18T18:00:00',
  eventDateDisplay: 'Viernes 18 de Diciembre, 2026',
  eventTimeDisplay: '6:00 PM',
  venueName: 'Conjunto Encanto Caribe - Salón Social 2do Piso',
  venueAddress: 'Calle 122 #9- 153',
  venueCity: 'Barranquilla, Colombia',
  organizerPhone: '573001234567',
  quoteText: '“Así es que no dejemos de hacer lo que está bien, porque al debido tiempo cosecharemos si no nos cansamos”. Gálatas 6:9\n\n“Cada esfuerzo, cada sacrificio y cada día de perseverancia han valido la pena. Hoy celebramos el fruto de no rendirse y el comienzo de nuevos sueños. ¡Lo lograste!” 🎓✨',
  quoteAuthor: '',
};

export function App() {
  const [eventDetails, setEventDetails] = useState<EventDetails>(() => {
    const saved =
      localStorage.getItem('graduation_event_details_v5') ||
      localStorage.getItem('graduation_event_details_v4') ||
      localStorage.getItem('graduation_event_details_v3');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure default replaces old placeholder names
        if (
          !parsed.graduateName ||
          parsed.graduateName.includes('Camila') ||
          parsed.degreeName?.includes('Medicina') ||
          parsed.universityOrSchool?.includes('Uninorte')
        ) {
          parsed.graduateName = defaultEventDetails.graduateName;
          parsed.degreeName = defaultEventDetails.degreeName;
          parsed.universityOrSchool = defaultEventDetails.universityOrSchool;
        }
        if (
          parsed.venueCity === 'Ciudad de México' ||
          !parsed.venueCity ||
          parsed.venueName?.includes('Dann Carlton') ||
          parsed.venueName?.includes('Hacienda') ||
          parsed.venueAddress?.includes('Calle 98') ||
          parsed.venueName?.includes('BBQ') ||
          !parsed.venueName?.includes('Salón Social')
        ) {
          parsed.venueCity = 'Barranquilla, Colombia';
          parsed.venueName = 'Conjunto Encanto Caribe - Salón Social 2do Piso';
          parsed.venueAddress = 'Calle 122 #9- 153';
        }
        if (
          parsed.quoteText === 'El futuro pertenece a quienes creen en la belleza de sus sueños y trabajan incansablemente para alcanzarlos.' &&
          parsed.quoteAuthor === 'Eleanor Roosevelt'
        ) {
          parsed.quoteText = defaultEventDetails.quoteText;
          parsed.quoteAuthor = defaultEventDetails.quoteAuthor;
        }
        if (
          parsed.quoteText === 'Así es que no dejemos de hacer lo que está bien, porque al debido tiempo cosecharemos si no nos cansamos.\n\nCada esfuerzo, cada sacrificio y cada día de perseverancia han valido la pena. Hoy celebramos el fruto de no rendirse y el comienzo de nuevos sueños. ¡Lo lograste! 🎓✨' &&
          parsed.quoteAuthor === 'Gálatas 6:9'
        ) {
          parsed.quoteText = defaultEventDetails.quoteText;
          parsed.quoteAuthor = defaultEventDetails.quoteAuthor;
        }
        localStorage.setItem('graduation_event_details_v5', JSON.stringify(parsed));
        return parsed;
      } catch {
        return defaultEventDetails;
      }
    }
    return defaultEventDetails;
  });

  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Determine if this is a guest view (no admin params)
  const [isGuestView] = useState(() => {
    if (typeof window === 'undefined') return true;
    const urlParams = new URLSearchParams(window.location.search);
    const isDevEnv =
      window.location.hostname.includes('ais-dev-') ||
      window.location.hostname === 'localhost' ||
      window.location.hostname.includes('127.0.0.1');
    const hasAdminParam = urlParams.get('admin') === 'true' || urlParams.get('host') === '1';
    return !(isDevEnv || hasAdminParam);
  });

  // Token de invitacion privado (?t=...)
  const [{ token, hasToken }] = useState(() => getInvitationToken());

  // Familia resuelta por la API (nunca se embebe en el bundle)
  const [invitation, setInvitation] = useState<InvitationResponse | null>(null);
  const [invitationLoading, setInvitationLoading] = useState(false);

  useEffect(() => {
    if (!hasToken) return;
    let alive = true;
    setInvitationLoading(true);
    fetchInvitation(token)
      .then((data) => {
        if (!alive) return;
        setInvitation(data);
      })
      .catch((err) => {
        if (!alive) return;
        console.error('Error cargando invitacion', err);
        setInvitation({ ok: false, error: 'Error de conexion con la lista de invitados.' });
      })
      .finally(() => {
        if (alive) setInvitationLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [hasToken, token]);

  // Presentation Card Unveiling State
  const [isPresentationOpen, setIsPresentationOpen] = useState(() => {
    const hasSeenPresentation = sessionStorage.getItem('has_seen_presentation_v1');
    return !hasSeenPresentation;
  });
  const [autoPlayMusicTrigger, setAutoPlayMusicTrigger] = useState(false);

  useEffect(() => {
    localStorage.setItem('graduation_event_details_v5', JSON.stringify(eventDetails));
  }, [eventDetails]);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleScrollToRsvp = () => {
    const el = document.getElementById('rsvp');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPresentation = (enableAudio: boolean) => {
    setIsPresentationOpen(false);
    sessionStorage.setItem('has_seen_presentation_v1', 'true');
    if (enableAudio) {
      setAutoPlayMusicTrigger(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#120726] text-slate-100 relative selection:bg-slate-200 selection:text-purple-950 font-sans">
      {/* Floating Sparkle Particles */}
      <ParticleBackground />

      {/* Floating Elegant Classical Music Player in Top-Left */}
      <MusicPlayer autoPlayTrigger={autoPlayMusicTrigger} />

      {/* Main Top Navigation Bar */}
      <Navbar
        isGuestView={isGuestView}
        onOpenCustomize={() => setIsCustomizeOpen(true)}
        onOpenGiftModal={() => setIsGiftModalOpen(true)}
        onOpenPresentation={() => setIsPresentationOpen(true)}
      />

      {/* Page Sections */}
      <main>
        {/* 1. Hero / Welcome Section */}
        <HeroSection
          event={eventDetails}
          guestName={invitation?.family?.label}
          allocatedSeats={invitation?.family?.cupos}
          hasConfirmed={Boolean(invitation?.saved)}
          isAttending={(invitation?.saved?.total ?? 0) > 0}
          onConfirmClick={handleScrollToRsvp}
          isGuestView={isGuestView}
        />

        {/* 2. Real-Time Countdown Timer */}
        <CountdownSection event={eventDetails} />

        {/* 3. Event Schedule / Chronogram */}
        <TimelineSection />

        {/* 4. Location, Dress Code & Gifts */}
        <LocationSection
          event={eventDetails}
          onOpenGiftModal={() => setIsGiftModalOpen(true)}
        />

        {/* 5. Confirmacion de asistencia (familia resuelta por la API) */}
        <RsvpSection
          event={eventDetails}
          token={token}
          invitation={invitation}
          invitationLoading={invitationLoading}
        />
      </main>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 bg-purple-950 text-white py-12 px-4 border-t-2 border-slate-300/80"
      >
        <div className="max-w-5xl mx-auto text-center space-y-4">
          <div className="w-12 h-12 rounded-full border-2 border-slate-300 bg-purple-900 mx-auto flex items-center justify-center text-slate-100 font-serif font-bold text-lg shadow-md">
            🎓
          </div>
          <h3 className="text-xl font-serif font-extrabold tracking-wider text-slate-100">
            GRADUACIÓN DE {eventDetails.graduateName.toUpperCase()}
          </h3>
          <p className="text-xs text-purple-200 uppercase tracking-widest font-semibold max-w-md mx-auto">
            {eventDetails.degreeName} • {eventDetails.universityOrSchool}
          </p>

          <div className="w-24 h-[1px] bg-slate-300/50 mx-auto my-4" />

          <p className="text-xs text-purple-300 flex items-center justify-center space-x-1">
            <span>Diseñado con elegancia para un logro inolvidable</span>
            <Sparkles className="w-3.5 h-3.5 text-slate-200" />
          </p>
        </div>
      </motion.footer>

      {/* Back to Top Floating Button */}
      {showBackToTop && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleScrollToTop}
          aria-label="Volver arriba"
          className="fixed bottom-6 right-6 z-40 p-3 rounded-full btn-gold shadow-2xl transition-all duration-300 border border-white cursor-pointer"
        >
          <ArrowUp className="w-5 h-5" />
        </motion.button>
      )}

      {/* Elegant Presentation Card Intro */}
      <PresentationCardModal
        event={eventDetails}
        guestName={invitation?.family?.label}
        hasConfirmed={Boolean(invitation?.saved)}
        isAttending={(invitation?.saved?.total ?? 0) > 0}
        isOpen={isPresentationOpen}
        onOpenInvitation={handleOpenPresentation}
      />

      {/* Modals */}
      <GiftRegistryModal
        isOpen={isGiftModalOpen}
        onClose={() => setIsGiftModalOpen(false)}
        event={eventDetails}
      />

      {!isGuestView && (
        <CustomizeModal
          isOpen={isCustomizeOpen}
          onClose={() => setIsCustomizeOpen(false)}
          eventDetails={eventDetails}
          onSave={(updated) => setEventDetails(updated)}
          onReset={() => {
            setEventDetails(defaultEventDetails);
            localStorage.removeItem('graduation_event_details_v2');
          }}
        />
      )}
    </div>
  );
}

export default App;
