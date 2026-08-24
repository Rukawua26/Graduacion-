import React, { useState, useEffect } from 'react';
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
import { EventDetails } from './types';
import { ArrowUp, Award, Sparkles, Heart } from 'lucide-react';

export const defaultEventDetails: EventDetails = {
  graduateName: 'Camila Alexandra Morales',
  degreeName: 'Licenciatura en Medicina & Cirugía',
  universityOrSchool: 'Universidad Nacional Autónoma',
  eventDate: '2026-12-18T18:00:00',
  eventDateDisplay: 'Viernes 18 de Diciembre, 2026',
  eventTimeDisplay: '6:00 PM',
  venueName: 'Hacienda San José - Salón Dorado',
  venueAddress: 'Av. Las Palmas #450, Col. San Ángel',
  venueCity: 'Ciudad de México',
  organizerPhone: '5215551234567',
  quoteText: 'El futuro pertenece a quienes creen en la belleza de sus sueños y trabajan incansablemente para alcanzarlos.',
  quoteAuthor: 'Eleanor Roosevelt',
};

export function App() {
  const [eventDetails, setEventDetails] = useState<EventDetails>(() => {
    const saved = localStorage.getItem('graduation_event_details_v2');
    if (saved) {
      try {
        return JSON.parse(saved);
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

  // Entrance Envelope Unveiling State
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(() => {
    const hasSeenEnvelope = sessionStorage.getItem('has_opened_envelope_v2');
    return !hasSeenEnvelope;
  });
  const [autoPlayMusicTrigger, setAutoPlayMusicTrigger] = useState(false);

  useEffect(() => {
    localStorage.setItem('graduation_event_details_v2', JSON.stringify(eventDetails));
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
    <div className="min-h-screen bg-[#120726] text-slate-100 relative selection:bg-amber-400 selection:text-purple-950 font-sans">
      {/* Floating Sparkle Particles */}
      <ParticleBackground />

      {/* Floating Elegant Classical Music Player in Top-Left */}
      <MusicPlayer autoPlayTrigger={autoPlayMusicTrigger} />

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
        <HeroSection event={eventDetails} onConfirmClick={handleScrollToRsvp} />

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
        <RsvpSection event={eventDetails} />
      </main>

      {/* Footer */}
      <footer className="relative z-10 bg-purple-950 text-white py-12 px-4 border-t-2 border-amber-400">
        <div className="max-w-5xl mx-auto text-center space-y-4">
          <div className="w-12 h-12 rounded-full border-2 border-amber-400 bg-purple-900 mx-auto flex items-center justify-center text-amber-300 font-serif font-bold text-lg shadow-md">
            🎓
          </div>
          <h3 className="text-xl font-serif font-extrabold tracking-wider text-amber-300">
            GRADUACIÓN DE {eventDetails.graduateName.toUpperCase()}
          </h3>
          <p className="text-xs text-purple-200 uppercase tracking-widest font-semibold max-w-md mx-auto">
            {eventDetails.degreeName} • {eventDetails.universityOrSchool}
          </p>

          <div className="w-24 h-[1px] bg-amber-400/50 mx-auto my-4" />

          <p className="text-xs text-purple-300 flex items-center justify-center space-x-1">
            <span>Diseñado con elegancia para un logro inolvidable</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </p>
        </div>
      </footer>

      {/* Back to Top Floating Button */}
      {showBackToTop && (
        <button
          onClick={handleScrollToTop}
          aria-label="Volver arriba"
          className="fixed bottom-6 right-6 z-40 p-3 rounded-full btn-gold shadow-2xl transition-all duration-300 active:scale-95 border border-white"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* Luxury Entrance Wax Seal Envelope Intro */}
      <EntranceEnvelopeModal
        event={eventDetails}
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
