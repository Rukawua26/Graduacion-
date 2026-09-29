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
import { GuestManagerModal } from './components/GuestManagerModal';
import { ParticleBackground } from './components/ParticleBackground';
import { MusicPlayer } from './components/MusicPlayer';
import { EntranceEnvelopeModal } from './components/EntranceEnvelopeModal';
import { PersonalizedWelcomeBanner } from './components/PersonalizedWelcomeBanner';
import { getGuestFromUrl } from './utils/urlParams';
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
  quoteText: 'El futuro pertenece a quienes creen en la belleza de sus sueños y trabajan incansablemente para alcanzarlos.',
  quoteAuthor: 'Eleanor Roosevelt',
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
  const [isGuestManagerOpen, setIsGuestManagerOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Extract personalized guest info from URL parameters (?guest=Nombre, ?invitado=Nombre, etc.)
  const [guestParamInfo] = useState(() => getGuestFromUrl());

  // Entrance Envelope Unveiling State
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(() => {
    const hasSeenEnvelope = sessionStorage.getItem('has_opened_envelope_v2');
    return !hasSeenEnvelope;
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

  const handleOpenInvitationEnvelope = (enableAudio: boolean) => {
    setIsEnvelopeOpen(false);
    sessionStorage.setItem('has_opened_envelope_v2', 'true');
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

      {/* Personalized Welcome Banner Alert (Triggered when guest parameter is present in URL) */}
      {guestParamInfo.hasParams && (
        <PersonalizedWelcomeBanner
          guestName={guestParamInfo.guestName}
          guestPhone={guestParamInfo.phone}
          allocatedSeats={guestParamInfo.seats}
          event={eventDetails}
          onGoToRsvp={handleScrollToRsvp}
        />
      )}

      {/* Main Top Navigation Bar */}
      <Navbar
        onOpenCustomize={() => setIsCustomizeOpen(true)}
        onOpenGiftModal={() => setIsGiftModalOpen(true)}
        onOpenGuestManagerModal={() => setIsGuestManagerOpen(true)}
        onOpenEnvelope={() => setIsEnvelopeOpen(true)}
      />

      {/* Page Sections */}
      <main>
        {/* 1. Hero / Welcome Section */}
        <HeroSection
          event={eventDetails}
          guestName={guestParamInfo.guestName}
          allocatedSeats={guestParamInfo.seats}
          onConfirmClick={handleScrollToRsvp}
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

        {/* 5. Secure RSVP Database Verification */}
        <RsvpSection
          event={eventDetails}
          initialGuestName={guestParamInfo.guestName}
          initialPhone={guestParamInfo.phone}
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

      {/* Luxury Entrance Wax Seal Envelope Intro */}
      <EntranceEnvelopeModal
        event={eventDetails}
        guestName={guestParamInfo.guestName}
        isOpen={isEnvelopeOpen}
        onOpenInvitation={handleOpenInvitationEnvelope}
      />

      {/* Modals */}
      <GiftRegistryModal
        isOpen={isGiftModalOpen}
        onClose={() => setIsGiftModalOpen(false)}
        event={eventDetails}
      />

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

      <GuestManagerModal
        isOpen={isGuestManagerOpen}
        onClose={() => setIsGuestManagerOpen(false)}
      />
    </div>
  );
}

export default App;
