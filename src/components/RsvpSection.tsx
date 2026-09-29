import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  Search,
  CheckCircle,
  XCircle,
  UserCheck,
  Users,
  MessageCircle,
  AlertTriangle,
  AlertCircle,
  Lock,
  Sparkles,
  Phone,
  Send,
  RefreshCw,
  QrCode,
  Calendar,
  Smartphone,
  CheckCircle2,
  Clock,
  ExternalLink,
  Edit3,
  Check,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { EventDetails, AuthorizedGuest } from '../types';
import { findGuestInDatabase, getGuestDatabase, saveGuestDatabase } from '../data/guestList';
import { VipPassModal } from './VipPassModal';
import { ConfirmationToast, ToastNotificationData } from './ConfirmationToast';
import { CalendarQrModal } from './CalendarQrModal';
import { triggerGoldenConfettiRain } from '../utils/goldenConfetti';
import { useDeviceDetection } from '../hooks/useDeviceDetection';
import {
  saveRsvpRecord,
  getGuestRsvpStatus,
  getAllRsvpRecords,
  RSVP_EVENT_KEY,
  RsvpRecord,
} from '../utils/rsvpStorage';

interface RsvpSectionProps {
  event: EventDetails;
  initialGuestName?: string;
  initialPhone?: string;
}

export const RsvpSection: React.FC<RsvpSectionProps> = ({
  event,
  initialGuestName = '',
  initialPhone = '',
}) => {
  const device = useDeviceDetection();
  // Input states
  const [inputName, setInputName] = useState(initialGuestName);
  const [inputPhone, setInputPhone] = useState(initialPhone);
  const [nameTouched, setNameTouched] = useState(false);
  const [phoneTouched, setPhoneTouched] = useState(false);

  // Real-time validation computation for Guest Name
  const nameValidation = useMemo(() => {
    const trimmed = inputName.trim();
    if (!trimmed) {
      return {
        isValid: false,
        error: nameTouched ? 'El nombre completo es obligatorio para consultar la lista.' : null,
      };
    }
    if (trimmed.length < 3) {
      return {
        isValid: false,
        error: 'El nombre debe tener al menos 3 letras.',
      };
    }
    // Check if contains digits
    if (/\d/.test(trimmed)) {
      return {
        isValid: false,
        error: 'El nombre no debe contener números.',
      };
    }
    // Check for weird symbols
    if (/[!@#$%^&*()_+=\[\]{};:"\\|<>/?~`]/.test(trimmed)) {
      return {
        isValid: false,
        error: 'El nombre contiene caracteres especiales no válidos.',
      };
    }
    return { isValid: true, error: null };
  }, [inputName, nameTouched]);

  // Real-time validation computation for Phone
  const phoneValidation = useMemo(() => {
    const trimmed = inputPhone.trim();
    const cleanDigits = inputPhone.replace(/\D/g, '');

    if (!trimmed) {
      return {
        isValid: false,
        error: phoneTouched ? 'El número de teléfono registrado es obligatorio.' : null,
      };
    }
    // Check if user accidentally typed letters
    if (/[a-zA-Z]/.test(inputPhone)) {
      return {
        isValid: false,
        error: 'El teléfono solo debe contener números (sin letras).',
      };
    }
    if (cleanDigits.length > 0 && cleanDigits.length < 7) {
      return {
        isValid: false,
        error: `Número incompleto: ingresa al menos 7 dígitos (${cleanDigits.length}/7-10).`,
      };
    }
    if (cleanDigits.length > 15) {
      return {
        isValid: false,
        error: 'El número excede el máximo permitido de 15 dígitos.',
      };
    }
    return { isValid: true, error: null };
  }, [inputPhone, phoneTouched]);

  // Live match check against database when both fields are syntactically valid
  const liveMatchedGuest = useMemo(() => {
    if (!nameValidation.isValid || !phoneValidation.isValid) return null;
    return findGuestInDatabase(inputName, inputPhone);
  }, [inputName, inputPhone, nameValidation.isValid, phoneValidation.isValid]);

  // Lookup state
  const [verifiedGuest, setVerifiedGuest] = useState<AuthorizedGuest | null>(null);
  const [savedRsvpRecord, setSavedRsvpRecord] = useState<RsvpRecord | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [allConfirmedRecords, setAllConfirmedRecords] = useState<Record<string, RsvpRecord>>(() =>
    getAllRsvpRecords()
  );

  // Form confirmation options
  const [isAttending, setIsAttending] = useState<boolean>(true);
  const [selectedCompanions, setSelectedCompanions] = useState<string[]>([]);
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [congratulations, setCongratulations] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showVipPass, setShowVipPass] = useState(false);
  const [showCalendarQr, setShowCalendarQr] = useState(false);
  const [toastData, setToastData] = useState<ToastNotificationData | null>(null);

  // Listen for RSVP updates across tabs / window events
  useEffect(() => {
    const handleStorageUpdate = () => {
      setAllConfirmedRecords(getAllRsvpRecords());
      if (verifiedGuest) {
        const currentStatus = getGuestRsvpStatus(verifiedGuest.id || verifiedGuest.nombre);
        setSavedRsvpRecord(currentStatus);
      }
    };
    window.addEventListener(RSVP_EVENT_KEY, handleStorageUpdate);
    window.addEventListener('storage', handleStorageUpdate);
    return () => {
      window.removeEventListener(RSVP_EVENT_KEY, handleStorageUpdate);
      window.removeEventListener('storage', handleStorageUpdate);
    };
  }, [verifiedGuest]);

  // Sync initial values if passed later
  useEffect(() => {
    if (initialGuestName && !inputName) {
      setInputName(initialGuestName);
    }
    if (initialPhone && !inputPhone) {
      setInputPhone(initialPhone);
    }
  }, [initialGuestName, initialPhone]);

  // Hydrate form from existing RSVP state if guest has already confirmed
  const hydrateGuestData = (guest: AuthorizedGuest) => {
    const existing = getGuestRsvpStatus(guest.id || guest.nombre || guest.telefono);
    if (existing) {
      setSavedRsvpRecord(existing);
      setIsAttending(existing.isAttending);
      setSelectedCompanions(existing.companions || []);
      setDietaryNotes(existing.dietaryRestrictions || '');
      setCongratulations(existing.congratulations || '');
    } else {
      setSavedRsvpRecord(null);
      setIsAttending(true);
      setSelectedCompanions([...guest.nombresAcompanantes]);
      setDietaryNotes('');
      setCongratulations('');
    }
  };

  // Step 1: Verification against Guest List Database
  const handleVerifyGuest = (e: React.FormEvent) => {
    e.preventDefault();
    setNameTouched(true);
    setPhoneTouched(true);
    setSearchError(null);

    if (!nameValidation.isValid || !phoneValidation.isValid) {
      if (nameValidation.error) {
        setSearchError(nameValidation.error);
      } else if (phoneValidation.error) {
        setSearchError(phoneValidation.error);
      } else {
        setSearchError('Por favor verifica los campos obligatorios antes de continuar.');
      }
      return;
    }

    const matchedGuest = findGuestInDatabase(inputName, inputPhone);

    if (matchedGuest) {
      setVerifiedGuest(matchedGuest);
      hydrateGuestData(matchedGuest);
      setSearchError(null);
    } else {
      setSearchError(
        'Lo sentimos, no encontramos tu registro en la lista oficial de invitados o los datos no coinciden. Por favor verifica la ortografía o contacta al graduado.'
      );
      setVerifiedGuest(null);
      setSavedRsvpRecord(null);
    }
  };

  const toggleCompanion = (companionName: string) => {
    setSelectedCompanions((prev) =>
      prev.includes(companionName)
        ? prev.filter((c) => c !== companionName)
        : [...prev, companionName]
    );
  };

  // Reset verification to allow searching another guest name
  const handleResetSearch = () => {
    setVerifiedGuest(null);
    setSavedRsvpRecord(null);
    setSearchError(null);
    setIsSubmitted(false);
    setInputName('');
    setInputPhone('');
    setNameTouched(false);
    setPhoneTouched(false);
    setSelectedCompanions([]);
    setDietaryNotes('');
    setCongratulations('');
  };

  // Step 2: Final Confirmation & WhatsApp Redirect
  const handleFinalConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifiedGuest) return;

    // Trigger luxury golden confetti rain automatically
    if (isAttending) {
      triggerGoldenConfettiRain(4500);
    }

    // Format WhatsApp message text strictly as requested
    const totalPeopleAttending = isAttending ? 1 + selectedCompanions.length : 0;
    const companionsText =
      selectedCompanions.length > 0
        ? selectedCompanions.join(', ')
        : 'Sin acompañantes adicionales';

    const nowIso = new Date().toISOString();

    // 1. Save persistent RSVP record in localStorage using our robust manager
    const newRecord: RsvpRecord = {
      id: verifiedGuest.id,
      guestName: verifiedGuest.nombre,
      phone: verifiedGuest.telefono,
      isAttending,
      attendingSeats: totalPeopleAttending,
      companions: selectedCompanions,
      dietaryRestrictions: dietaryNotes,
      congratulations,
      confirmedAt: nowIso,
    };

    saveRsvpRecord(newRecord);
    setSavedRsvpRecord(newRecord);
    setIsSubmitted(true);

    // Show luxury confirmation toast feedback
    setToastData({
      guestName: verifiedGuest.nombre,
      isAttending,
      totalSeats: totalPeopleAttending,
    });

    if (isAttending) {
      setTimeout(() => {
        setShowVipPass(true);
      }, 1500);
    }

    let messageText = `*CONFIRMACIÓN DE ASISTENCIA - GRADUACIÓN DE ${event.graduateName.toUpperCase()}*\n\n`;
    messageText += `👤 *Invitado Principal:* ${verifiedGuest.nombre}\n`;
    messageText += `📱 *Teléfono:* ${verifiedGuest.telefono}\n`;
    messageText += `🎟️ *Cupos Asignados:* ${verifiedGuest.cupos}\n`;
    messageText += `✨ *Estado de Asistencia:* ${isAttending ? '¡SÍ ASISTIRÉ! 🎉 (CONFIRMADO)' : 'No podré asistir'}\n`;

    if (isAttending) {
      messageText += `👥 *Acompañantes Confirmados (${selectedCompanions.length}):* ${companionsText}\n`;
      messageText += `📊 *Total Asistentes:* ${totalPeopleAttending} persona(s)\n`;
    }

    if (dietaryNotes.trim()) {
      messageText += `🍽️ *Restricciones Alimenticias / Notas:* ${dietaryNotes}\n`;
    }

    if (congratulations.trim()) {
      messageText += `💬 *Felicitaciones:* "${congratulations}"\n`;
    }

    const cleanPhone = (event?.organizerPhone || '5215551234567').replace(/\D/g, '');
    const encodedMessage = encodeURIComponent(messageText);
    const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;

    // Open WhatsApp after brief feedback delay
    setTimeout(() => {
      window.open(whatsappUrl, '_blank');
    }, 1200);
  };

  const isConfirmedGuest = Boolean(savedRsvpRecord || verifiedGuest?.confirmed);

  return (
    <section
      id="rsvp"
      className={`relative z-10 bg-transparent ${
        device.isMobile ? 'py-12 px-3' : device.isTablet ? 'py-16 px-6' : 'py-20 px-4'
      }`}
    >
      <div className="max-w-3xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className={`text-center ${device.isMobile ? 'mb-8' : 'mb-12'}`}
        >
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-purple-950/80 border border-purple-400/40 mb-3 text-xs font-bold uppercase tracking-widest text-purple-200 shadow-md">
            <ShieldCheck className="w-4 h-4 text-purple-300" />
            <span>Validación Segura de Invitados</span>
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
            CONFIRMACIÓN DE ASISTENCIA (RSVP)
          </h2>
          <p
            className={`text-slate-200 max-w-xl mx-auto font-medium ${
              device.isMobile ? 'text-xs sm:text-sm mb-3' : 'text-sm sm:text-base mb-4'
            }`}
          >
            Por control de aforo y seguridad del evento, ingresa tu nombre y teléfono registrados para verificar tus cupos asignados.
          </p>

          {/* Quick QR Generation Pill */}
          <div className="flex justify-center">
            <button
              onClick={() => setShowCalendarQr(true)}
              className={`inline-flex items-center space-x-2 rounded-full bg-purple-950/90 hover:bg-purple-900 border border-slate-300/60 text-slate-100 hover:text-white font-bold transition-all shadow-md active:scale-95 cursor-pointer hover:border-slate-200 ${
                device.isMobile ? 'px-3.5 py-1 text-[11px]' : 'px-4 py-1.5 text-xs'
              }`}
            >
              <QrCode className="w-3.5 h-3.5 text-slate-200" />
              <span>Escanear y Guardar en Calendario (QR)</span>
              <Smartphone className="w-3 h-3 text-slate-200" />
            </button>
          </div>
        </motion.div>

        {/* Main Verification Card */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className={`glass-card-light rounded-3xl border-gold-glow shadow-2xl relative overflow-hidden ${
            device.isSmallMobile ? 'p-4 sm:p-6' : device.isMobile ? 'p-5 sm:p-8' : 'p-6 sm:p-10'
          }`}
        >
          {/* Silver Decorative Corner Banner */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-slate-300/20 via-slate-200/10 to-transparent pointer-events-none" />

          {!verifiedGuest ? (
            /* STEP 1: VERIFICATION FORM */
            <motion.form
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onSubmit={handleVerifyGuest}
              className="space-y-6"
            >
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-300/50 flex items-start space-x-3 text-slate-200 text-xs sm:text-sm font-medium">
                <Lock className="w-5 h-5 text-slate-200 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-100">Lista Oficial Restringida:</strong> Solo las personas previamente invitadas por el graduado pueden verificar y confirmar asistencia.
                </div>
              </div>

              {/* Campo: Nombre Completo */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider">
                    Nombre Completo del Invitado *
                  </label>
                  {nameValidation.isValid && (
                    <span className="text-[11px] font-bold text-emerald-400 flex items-center space-x-1 animate-in fade-in">
                      <Check className="w-3.5 h-3.5" />
                      <span>Nombre válido</span>
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={inputName}
                    onFocus={() => setNameTouched(true)}
                    onChange={(e) => {
                      setInputName(e.target.value);
                      if (!nameTouched) setNameTouched(true);
                      if (searchError) setSearchError(null);
                    }}
                    placeholder="Ej. Carlos Pérez"
                    className={`w-full px-4 py-3.5 pl-11 pr-11 rounded-xl text-white placeholder-purple-300/60 text-sm font-semibold outline-none transition-all ${
                      nameValidation.error && nameTouched
                        ? 'bg-rose-950/40 border-2 border-rose-500 text-white focus:ring-2 focus:ring-rose-500/30'
                        : nameValidation.isValid
                        ? 'bg-emerald-950/25 border-2 border-emerald-400/80 text-white focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/30'
                        : 'bg-purple-950/80 border border-purple-400/50 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30'
                    }`}
                  />
                  <Search
                    className={`w-5 h-5 absolute left-3.5 top-3.5 transition-colors ${
                      nameValidation.error && nameTouched
                        ? 'text-rose-400'
                        : nameValidation.isValid
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    }`}
                  />
                  {nameValidation.isValid && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 absolute right-3.5 top-3.5 animate-in zoom-in-50 duration-200" />
                  )}
                  {nameValidation.error && nameTouched && (
                    <AlertCircle className="w-5 h-5 text-rose-400 absolute right-3.5 top-3.5 animate-pulse" />
                  )}
                </div>

                {/* Integrated Error Message for Name */}
                <AnimatePresence>
                  {nameValidation.error && nameTouched && (
                    <motion.div
                      initial={{ opacity: 0, y: -4, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: 'auto' }}
                      exit={{ opacity: 0, y: -4, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="mt-1.5 px-3 py-1.5 rounded-xl bg-rose-950/90 border border-rose-500/60 text-rose-200 text-xs font-semibold flex items-center space-x-2 shadow-sm"
                    >
                      <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>{nameValidation.error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Campo: Teléfono Móvil */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-amber-300 uppercase tracking-wider">
                    Teléfono Móvil Registrado *
                  </label>
                  <div className="flex items-center space-x-2">
                    {inputPhone.replace(/\D/g, '').length > 0 && (
                      <span className="text-[10px] text-purple-300 font-mono bg-purple-900/60 px-2 py-0.5 rounded-md border border-purple-400/20">
                        {inputPhone.replace(/\D/g, '').length} dígitos
                      </span>
                    )}
                    {phoneValidation.isValid && (
                      <span className="text-[11px] font-bold text-emerald-400 flex items-center space-x-1 animate-in fade-in">
                        <Check className="w-3.5 h-3.5" />
                        <span>Teléfono válido</span>
                      </span>
                    )}
                  </div>
                </div>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    value={inputPhone}
                    onFocus={() => setPhoneTouched(true)}
                    onChange={(e) => {
                      setInputPhone(e.target.value);
                      if (!phoneTouched) setPhoneTouched(true);
                      if (searchError) setSearchError(null);
                    }}
                    placeholder="Ej. 3001234567 o +573001234567"
                    className={`w-full px-4 py-3.5 pl-11 pr-11 rounded-xl text-white placeholder-purple-300/60 text-sm font-semibold outline-none transition-all ${
                      phoneValidation.error && phoneTouched
                        ? 'bg-rose-950/40 border-2 border-rose-500 text-white focus:ring-2 focus:ring-rose-500/30'
                        : phoneValidation.isValid
                        ? 'bg-emerald-950/25 border-2 border-emerald-400/80 text-white focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/30'
                        : 'bg-purple-950/80 border border-purple-400/50 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30'
                    }`}
                  />
                  <Phone
                    className={`w-5 h-5 absolute left-3.5 top-3.5 transition-colors ${
                      phoneValidation.error && phoneTouched
                        ? 'text-rose-400'
                        : phoneValidation.isValid
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    }`}
                  />
                  {phoneValidation.isValid && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 absolute right-3.5 top-3.5 animate-in zoom-in-50 duration-200" />
                  )}
                  {phoneValidation.error && phoneTouched && (
                    <AlertCircle className="w-5 h-5 text-rose-400 absolute right-3.5 top-3.5 animate-pulse" />
                  )}
                </div>

                {/* Integrated Error Message for Phone */}
                <AnimatePresence>
                  {phoneValidation.error && phoneTouched && (
                    <motion.div
                      initial={{ opacity: 0, y: -4, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: 'auto' }}
                      exit={{ opacity: 0, y: -4, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="mt-1.5 px-3 py-1.5 rounded-xl bg-rose-950/90 border border-rose-500/60 text-rose-200 text-xs font-semibold flex items-center space-x-2 shadow-sm"
                    >
                      <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>{phoneValidation.error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Live Match Notification Banner (when both valid and in list) */}
              <AnimatePresence>
                {liveMatchedGuest && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -6 }}
                    className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/95 via-purple-950/95 to-emerald-950/95 border border-emerald-400/80 shadow-[0_0_20px_rgba(16,185,129,0.25)] flex items-center justify-between gap-3 text-white"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-xl bg-emerald-500 text-purple-950 flex items-center justify-center font-bold text-sm shrink-0 shadow-md">
                        <Sparkles className="w-4 h-4 text-purple-950 animate-pulse" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-300">
                            Invitación Oficial Detectada
                          </span>
                        </div>
                        <p className="text-xs font-bold text-white">
                          ¡Hola, <strong className="text-amber-300">{liveMatchedGuest.nombre}</strong>! Tienes {liveMatchedGuest.cupos} cupo(s) reservados.
                        </p>
                      </div>
                    </div>

                    <span className="text-[10px] bg-emerald-500/30 text-emerald-200 px-2 py-0.5 rounded-full border border-emerald-400/50 uppercase font-black tracking-wider shrink-0 hidden sm:inline-block">
                      Listo
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Error Message */}
              {searchError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-2xl bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs sm:text-sm font-semibold flex items-start space-x-3"
                >
                  <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <span>{searchError}</span>
                </motion.div>
              )}

              <button
                type="submit"
                className="w-full py-4 rounded-2xl btn-gold text-sm font-bold uppercase tracking-wider flex items-center justify-center space-x-2 shadow-lg hover:scale-[1.01] active:scale-95 transition-transform"
              >
                <ShieldCheck className="w-5 h-5" />
                <span>Verificar Mi Invitación</span>
              </button>

              {/* Quick Action: Generate Calendar QR Code Directly */}
              <div className="pt-2 border-t border-purple-800/60">
                <button
                  type="button"
                  onClick={() => setShowCalendarQr(true)}
                  className="w-full py-3 px-4 rounded-xl border border-amber-400/50 bg-purple-950/90 hover:bg-purple-900 text-amber-300 hover:text-amber-200 text-xs font-bold tracking-wider uppercase flex items-center justify-center space-x-2 transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  <QrCode className="w-4 h-4 text-amber-400" />
                  <span>Generar Código QR para Calendario Móvil</span>
                  <Smartphone className="w-3.5 h-3.5 text-amber-300 opacity-80" />
                </button>
              </div>

              {/* Sample guest hint for demonstration (Only visible in Development or when ?admin=true is passed) */}
              {(() => {
                if (typeof window === 'undefined') return false;
                const isDev =
                  window.location.hostname.includes('ais-dev-') ||
                  window.location.hostname === 'localhost' ||
                  window.location.hostname.includes('127.0.0.1');
                const urlParams = new URLSearchParams(window.location.search);
                return isDev || urlParams.get('admin') === 'true' || urlParams.get('test') === '1';
              })() && (
                <div className="text-center pt-2 space-y-2">
                  <p className="text-xs text-purple-300 italic font-medium">
                    ¿Probando el sistema? Selecciona o escribe alguno de los invitados de prueba:
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {[
                      { name: 'Carlos Pérez', phone: '3001234567' },
                      { name: 'María Gómez', phone: '3109876543' },
                      { name: 'Alejandro Martínez', phone: '3201112233' },
                    ].map((sample, idx) => {
                      const sampleConfirmed = getGuestRsvpStatus(sample.name) !== null;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setInputName(sample.name);
                            setInputPhone(sample.phone);
                            setNameTouched(true);
                            setPhoneTouched(true);
                            setSearchError(null);
                          }}
                          className={`text-xs px-3 py-1.5 rounded-xl border transition-all flex items-center space-x-1.5 cursor-pointer ${
                            sampleConfirmed
                              ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200 hover:bg-emerald-900'
                              : 'bg-purple-950/80 border-purple-400/40 text-amber-200 hover:bg-purple-900'
                          }`}
                        >
                          <span className="font-bold">{sample.name}</span>
                          {sampleConfirmed ? (
                            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-extrabold px-1.5 py-0.2 rounded-full border border-emerald-400/40 flex items-center space-x-0.5">
                              <CheckCircle2 className="w-2.5 h-2.5" />
                              <span>Confirmado</span>
                            </span>
                          ) : (
                            <span className="text-[10px] text-purple-300">({sample.phone})</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.form>
          ) : (
            /* STEP 2: VERIFIED GUEST CONFIRMATION FORM */
            <motion.form
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              onSubmit={handleFinalConfirm}
              className="space-y-6"
            >
              {/* Confirmed Status Label / Alert Banner if guest has previously confirmed or just confirmed */}
              {isConfirmedGuest ? (
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-950/95 via-purple-950/95 to-emerald-950/95 border-2 border-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.25)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-11 h-11 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-lg ring-2 ring-emerald-300/60">
                      <CheckCircle2 className="w-6 h-6 animate-pulse" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm sm:text-base font-extrabold text-emerald-300 uppercase tracking-wide">
                          Estado: Asistencia Confirmada (Confirmed)
                        </h4>
                        <span className="text-[10px] bg-emerald-500/25 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-400 font-black tracking-wider">
                          ✅ CONFIRMADO
                        </span>
                      </div>
                      <p className="text-xs text-purple-200 mt-0.5">
                        {savedRsvpRecord?.confirmedAt
                          ? `Registrado el ${new Date(savedRsvpRecord.confirmedAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })} a las ${new Date(savedRsvpRecord.confirmedAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`
                          : 'Tu confirmación oficial está guardada en la base de datos.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
                    <button
                      type="button"
                      onClick={() => triggerGoldenConfettiRain(4000)}
                      className="py-2 px-3 rounded-xl bg-purple-900/90 hover:bg-purple-800 border border-amber-400/60 text-amber-200 text-xs font-bold flex items-center space-x-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
                      title="Lanzar Lluvia de Confeti Dorado"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                      <span>Confeti ✨</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowVipPass(true)}
                      className="py-2 px-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-purple-950 text-xs font-black uppercase tracking-wider flex items-center space-x-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-purple-950" />
                      <span>Ver Mi Pase VIP</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleResetSearch}
                      className="p-2 text-amber-300 hover:text-white font-semibold text-xs flex items-center space-x-1 underline"
                      title="Buscar otro invitado"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                /* Standard Success Verification Banner */
                <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/60 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">
                        ¡Invitación Verificada Exitosamente!
                      </h4>
                      <p className="text-xs text-emerald-300">
                        Registro encontrado en la lista oficial
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetSearch}
                    className="p-2 text-amber-300 hover:text-white font-semibold text-xs flex items-center space-x-1 underline"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Buscar otro</span>
                  </button>
                </div>
              )}

              {/* Locked Guest Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-2xl bg-purple-950/80 border border-purple-400/40">
                <div>
                  <span className="text-[11px] font-bold text-amber-300 uppercase tracking-widest block mb-0.5">
                    Invitado Principal (Bloqueado)
                  </span>
                  <div className="flex items-center space-x-2 text-white font-extrabold text-base">
                    <span>{verifiedGuest.nombre}</span>
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-amber-300 uppercase tracking-widest block mb-0.5">
                    Teléfono Registrado
                  </span>
                  <div className="flex items-center space-x-2 text-white font-extrabold text-base">
                    <span>{verifiedGuest.telefono}</span>
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                </div>
              </div>

              {/* Total Allocated Spots Banner */}
              <div className="p-5 rounded-2xl bg-amber-950/80 border-2 border-amber-400 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Users className="w-6 h-6 text-amber-400" />
                  <div>
                    <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block">
                      Cupos Totales Asignados
                    </span>
                    <span className="text-xs text-purple-200">
                      Incluye a ti y tus acompañantes pre-autorizados
                    </span>
                  </div>
                </div>

                <div className="text-3xl font-serif font-extrabold text-amber-300 px-4 py-1 rounded-xl bg-purple-900 border border-amber-400/60">
                  {verifiedGuest.cupos}
                </div>
              </div>

              {/* Attendance Selection */}
              <div>
                <label className="block text-xs font-bold text-amber-300 uppercase tracking-wider mb-3">
                  ¿Asistirás al Evento? *
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setIsAttending(true)}
                    className={`py-3.5 px-4 rounded-xl border font-bold text-sm flex items-center justify-center space-x-2 transition-all ${
                      isAttending
                        ? 'bg-amber-500 text-purple-950 border-amber-300 shadow-md ring-2 ring-amber-400'
                        : 'bg-purple-950/80 text-purple-200 border-purple-400/40 hover:bg-purple-900'
                    }`}
                  >
                    <CheckCircle className="w-5 h-5" />
                    <span>Sí Asistiré</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsAttending(false)}
                    className={`py-3.5 px-4 rounded-xl border font-bold text-sm flex items-center justify-center space-x-2 transition-all ${
                      !isAttending
                        ? 'bg-rose-900 text-white border-rose-500 shadow-md ring-2 ring-rose-400'
                        : 'bg-purple-950/80 text-purple-200 border-purple-400/40 hover:bg-purple-900'
                    }`}
                  >
                    <XCircle className="w-5 h-5" />
                    <span>No Podré Asistir</span>
                  </button>
                </div>
              </div>

              {/* Companion Confirmation Checkboxes */}
              {isAttending && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-3"
                >
                  <label className="block text-xs font-bold text-amber-300 uppercase tracking-wider">
                    Confirmar Acompañantes Autorizados ({selectedCompanions.length} de {verifiedGuest.nombresAcompanantes.length} seleccionados):
                  </label>

                  {verifiedGuest.nombresAcompanantes.length === 0 ? (
                    <p className="text-xs text-purple-300 italic p-3 bg-purple-950/70 rounded-xl border border-purple-400/40">
                      Tu invitación es individual (1 cupo).
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {verifiedGuest.nombresAcompanantes.map((companionName, idx) => {
                        const isChecked = selectedCompanions.includes(companionName);
                        return (
                          <div
                            key={idx}
                            onClick={() => toggleCompanion(companionName)}
                            className={`p-3.5 rounded-xl border cursor-pointer flex items-center justify-between transition-all ${
                              isChecked
                                ? 'bg-amber-950/80 border-amber-400 text-amber-200 shadow-sm'
                                : 'bg-purple-950/70 border-purple-400/40 text-purple-200 hover:bg-purple-900'
                            }`}
                          >
                            <div className="flex items-center space-x-3">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleCompanion(companionName)}
                                className="w-4 h-4 text-amber-500 rounded border-purple-400 focus:ring-amber-400"
                              />
                              <span className="text-sm font-semibold text-white">{companionName}</span>
                            </div>
                            <span className="text-[11px] font-bold text-amber-300 bg-purple-900 border border-amber-400/50 px-2 py-0.5 rounded-full">
                              Acompañante Autorizado
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}

              {/* Dietary Restrictions Note */}
              {isAttending && (
                <div>
                  <label className="block text-xs font-bold text-amber-300 uppercase tracking-wider mb-2">
                    Restricciones Alimenticias o Notas Especiales (Opcional)
                  </label>
                  <input
                    type="text"
                    value={dietaryNotes}
                    onChange={(e) => setDietaryNotes(e.target.value)}
                    placeholder="Ej. Menú vegetariano, alergia a frutos secos..."
                    className="w-full px-4 py-3 rounded-xl bg-purple-950/80 border border-purple-400/50 focus:border-amber-400 text-white placeholder-purple-300 text-sm outline-none"
                  />
                </div>
              )}

              {/* Congratulations Message */}
              <div>
                <label className="block text-xs font-bold text-amber-300 uppercase tracking-wider mb-2">
                  Mensaje de Felicitación para el Graduado (Opcional)
                </label>
                <textarea
                  rows={2}
                  value={congratulations}
                  onChange={(e) => setCongratulations(e.target.value)}
                  placeholder="¡Muchas felicidades por este gran logro académico!..."
                  className="w-full px-4 py-3 rounded-xl bg-purple-950/80 border border-purple-400/50 focus:border-amber-400 text-white placeholder-purple-300 text-sm outline-none resize-none"
                />
              </div>

              {/* Final Submit Button */}
              <button
                type="submit"
                className={`w-full py-4 rounded-2xl text-sm font-extrabold uppercase tracking-wider flex items-center justify-center space-x-2 shadow-xl hover:scale-[1.01] active:scale-95 transition-transform ${
                  isConfirmedGuest
                    ? 'bg-gradient-to-r from-emerald-600 via-purple-700 to-emerald-600 text-white border border-emerald-400/60'
                    : 'btn-purple'
                }`}
              >
                {isConfirmedGuest ? (
                  <>
                    <Edit3 className="w-5 h-5 text-amber-300" />
                    <span>Actualizar Respuesta y Notificar por WhatsApp</span>
                    <Send className="w-4 h-4 text-amber-300" />
                  </>
                ) : (
                  <>
                    <MessageCircle className="w-5 h-5 text-amber-300" />
                    <span>Confirmar Asistencia y Enviar por WhatsApp</span>
                    <Send className="w-4 h-4 text-amber-300" />
                  </>
                )}
              </button>

              {(isSubmitted || isConfirmedGuest) && (
                <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setShowVipPass(true)}
                    className="py-3.5 px-4 rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-purple-950 text-xs sm:text-sm font-extrabold uppercase tracking-wider flex items-center justify-center space-x-1.5 shadow-lg hover:scale-[1.01] active:scale-95 transition-all cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-purple-950" />
                    <span>Ver Pase VIP Digital con QR</span>
                    <span>🎟️</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCalendarQr(true)}
                    className="py-3.5 px-4 rounded-2xl border-2 border-purple-400/60 bg-purple-950 hover:bg-purple-900 text-amber-200 hover:text-white text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center justify-center space-x-1.5 shadow-lg hover:scale-[1.01] active:scale-95 transition-all cursor-pointer"
                  >
                    <QrCode className="w-4 h-4 text-amber-400" />
                    <span>QR de Calendario Móvil</span>
                    <Smartphone className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {isSubmitted && (
                <div className="p-4 rounded-2xl bg-emerald-950/90 border border-emerald-400 text-emerald-200 text-xs font-bold text-center animate-pulse">
                  ✨ ¡Confirmación procesada y guardada con éxito! Abriendo WhatsApp y generando tu Pase VIP de Acceso...
                </div>
              )}
            </motion.form>
          )}
        </motion.div>
      </div>

      {/* VIP Entrance Pass Modal */}
      {showVipPass && verifiedGuest && (
        <VipPassModal
          guest={verifiedGuest}
          event={event}
          companions={selectedCompanions}
          onClose={() => setShowVipPass(false)}
        />
      )}

      {/* Calendar Event QR Code Generator Modal */}
      <CalendarQrModal
        event={event}
        isOpen={showCalendarQr}
        onClose={() => setShowCalendarQr(false)}
      />

      {/* Confirmation Elegant Toast Notification */}
      <ConfirmationToast
        toast={toastData}
        onClose={() => setToastData(null)}
      />
    </section>
  );
};
