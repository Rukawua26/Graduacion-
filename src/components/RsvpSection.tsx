import React, { useState } from 'react';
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
  Lock,
  Sparkles,
  Phone,
  Send,
  RefreshCw,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { EventDetails, AuthorizedGuest } from '../types';
import { findGuestInDatabase, getGuestDatabase, saveGuestDatabase } from '../data/guestList';
import { VipPassModal } from './VipPassModal';

interface RsvpSectionProps {
  event: EventDetails;
}

export const RsvpSection: React.FC<RsvpSectionProps> = ({ event }) => {
  // Input states
  const [inputName, setInputName] = useState('');
  const [inputPhone, setInputPhone] = useState('');

  // Lookup state
  const [verifiedGuest, setVerifiedGuest] = useState<AuthorizedGuest | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Form confirmation options
  const [isAttending, setIsAttending] = useState<boolean>(true);
  const [selectedCompanions, setSelectedCompanions] = useState<string[]>([]);
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [congratulations, setCongratulations] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showVipPass, setShowVipPass] = useState(false);

  // Step 1: Verification against Guest List Database
  const handleVerifyGuest = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError(null);

    if (!inputName.trim() || !inputPhone.trim()) {
      setSearchError('Por favor ingresa tu nombre completo y teléfono registrado.');
      return;
    }

    const matchedGuest = findGuestInDatabase(inputName, inputPhone);

    if (matchedGuest) {
      setVerifiedGuest(matchedGuest);
      // Pre-select all companions by default for convenient confirmation
      setSelectedCompanions([...matchedGuest.nombresAcompanantes]);
      setSearchError(null);
    } else {
      setSearchError(
        'Lo sentimos, no encontramos tu registro en la lista oficial de invitados o los datos no coinciden. Por favor verifica la ortografía o contacta al organizador.'
      );
      setVerifiedGuest(null);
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
    setSearchError(null);
    setIsSubmitted(false);
    setInputName('');
    setInputPhone('');
    setSelectedCompanions([]);
  };

  // Step 2: Final Confirmation & WhatsApp Redirect
  const handleFinalConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifiedGuest) return;

    // Trigger celebration confetti
    if (isAttending) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#d97706', '#f59e0b', '#7e22ce', '#c084fc'],
      });
    }

    // Save confirmation status in localStorage database
    const db = getGuestDatabase();
    const updatedDb = db.map((g) => {
      if (g.id === verifiedGuest.id || g.telefono === verifiedGuest.telefono) {
        return {
          ...g,
          confirmed: true,
          confirmedAt: new Date().toISOString(),
        };
      }
      return g;
    });
    saveGuestDatabase(updatedDb);

    setIsSubmitted(true);
    if (isAttending) {
      setTimeout(() => {
        setShowVipPass(true);
      }, 1500);
    }

    // Format WhatsApp message text strictly as requested
    const totalPeopleAttending = isAttending ? 1 + selectedCompanions.length : 0;
    const companionsText =
      selectedCompanions.length > 0
        ? selectedCompanions.join(', ')
        : 'Sin acompañantes adicionales';

    let messageText = `*CONFIRMACIÓN DE ASISTENCIA - GRADUACIÓN DE ${event.graduateName.toUpperCase()}*\n\n`;
    messageText += `👤 *Invitado Principal:* ${verifiedGuest.nombre}\n`;
    messageText += `📱 *Teléfono:* ${verifiedGuest.telefono}\n`;
    messageText += `🎟️ *Cupos Asignados:* ${verifiedGuest.cupos}\n`;
    messageText += `✨ *Estado de Asistencia:* ${isAttending ? '¡SÍ ASISTIRÉ! 🎉' : 'No podré asistir'}\n`;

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

    const cleanPhone = event.organizerPhone.replace(/\D/g, '');
    const encodedMessage = encodeURIComponent(messageText);
    const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;

    // Open WhatsApp after brief feedback delay
    setTimeout(() => {
      window.open(whatsappUrl, '_blank');
    }, 1200);
  };

  return (
    <section id="rsvp" className="py-20 px-4 relative z-10 bg-transparent">
      <div className="max-w-3xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-purple-950/80 border border-amber-400/50 mb-3 text-xs font-bold uppercase tracking-widest text-amber-200 shadow-md">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>Validación Segura de Invitados</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-3 drop-shadow-md">
            CONFIRMACIÓN DE ASISTENCIA (RSVP)
          </h2>
          <p className="text-purple-200 text-sm sm:text-base max-w-xl mx-auto font-medium">
            Por control de aforo y seguridad del evento, ingresa tu nombre y teléfono registrados para verificar tus cupos asignados.
          </p>
        </motion.div>

        {/* Main Verification Card */}
        <div className="glass-card-light rounded-3xl p-6 sm:p-10 border-gold-glow shadow-2xl relative overflow-hidden">
          {/* Gold Decorative Corner Banner */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-amber-400/20 via-amber-300/10 to-transparent pointer-events-none" />

          {!verifiedGuest ? (
            /* STEP 1: VERIFICATION FORM */
            <motion.form
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onSubmit={handleVerifyGuest}
              className="space-y-6"
            >
              <div className="p-4 rounded-2xl bg-amber-950/70 border border-amber-500/40 flex items-start space-x-3 text-amber-200 text-xs sm:text-sm font-medium">
                <Lock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-amber-300">Lista Oficial Restringida:</strong> Solo las personas previamente invitadas por el graduado pueden verificar y confirmar asistencia.
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-amber-300 uppercase tracking-wider mb-2">
                  Nombre Completo del Invitado *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={inputName}
                    onChange={(e) => setInputName(e.target.value)}
                    placeholder="Ej. Carlos Pérez"
                    className="w-full px-4 py-3.5 pl-11 rounded-xl bg-purple-950/80 border border-purple-400/50 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 text-white placeholder-purple-300 text-sm font-semibold outline-none transition-all"
                  />
                  <Search className="w-5 h-5 text-amber-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-amber-300 uppercase tracking-wider mb-2">
                  Teléfono Móvil Registrado *
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    value={inputPhone}
                    onChange={(e) => setInputPhone(e.target.value)}
                    placeholder="Ej. 3001234567 o 5551234567"
                    className="w-full px-4 py-3.5 pl-11 rounded-xl bg-purple-950/80 border border-purple-400/50 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 text-white placeholder-purple-300 text-sm font-semibold outline-none transition-all"
                  />
                  <Phone className="w-5 h-5 text-amber-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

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
                className="w-full py-4 rounded-2xl btn-gold text-sm font-bold uppercase tracking-wider flex items-center justify-center space-x-2 shadow-lg"
              >
                <ShieldCheck className="w-5 h-5" />
                <span>Verificar Mi Invitación</span>
              </button>

              {/* Sample guest hint for demonstration */}
              <div className="text-center pt-2">
                <p className="text-xs text-purple-300 italic">
                  ¿Probando el sistema? Ejemplos válidos: "Carlos Pérez" (Tel: 3001234567) o "María Gómez" (Tel: 3109876543)
                </p>
              </div>
            </motion.form>
          ) : (
            /* STEP 2: VERIFIED GUEST CONFIRMATION FORM */
            <motion.form
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              onSubmit={handleFinalConfirm}
              className="space-y-6"
            >
              {/* Success Verification Banner */}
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
                className="w-full py-4 rounded-2xl btn-purple text-sm font-bold uppercase tracking-wider flex items-center justify-center space-x-2 shadow-xl hover:scale-[1.01] active:scale-95 transition-transform"
              >
                <MessageCircle className="w-5 h-5 text-amber-300" />
                <span>Confirmar y Enviar por WhatsApp</span>
                <Send className="w-4 h-4 text-amber-300" />
              </button>

              {(isSubmitted || verifiedGuest.confirmed) && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setShowVipPass(true)}
                    className="w-full py-3.5 px-4 rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-purple-950 text-xs sm:text-sm font-extrabold uppercase tracking-wider flex items-center justify-center space-x-2 shadow-lg hover:scale-[1.01] active:scale-95 transition-all"
                  >
                    <Sparkles className="w-4 h-4 text-purple-950" />
                    <span>Ver Pase VIP Digital con Código QR</span>
                    <span>🎟️</span>
                  </button>
                </div>
              )}

              {isSubmitted && (
                <div className="p-4 rounded-2xl bg-amber-950/90 border border-amber-400 text-amber-200 text-xs font-bold text-center animate-pulse">
                  ✨ ¡Confirmación procesada! Abriendo WhatsApp y generando tu Pase VIP de Acceso...
                </div>
              )}
            </motion.form>
          )}
        </div>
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
    </section>
  );
};
