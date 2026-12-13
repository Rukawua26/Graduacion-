import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  CheckCircle,
  XCircle,
  UserCheck,
  Users,
  MessageCircle,
  AlertTriangle,
  AlertCircle,
  Lock,
  Sparkles,
  Send,
  RefreshCw,
  QrCode,
  Smartphone,
  CheckCircle2,
  Edit3,
  Check,
  Link2,
} from 'lucide-react';
import { EventDetails } from '../types';
import { VipPassModal } from './VipPassModal';
import { ConfirmationToast, ToastNotificationData } from './ConfirmationToast';
import { CalendarQrModal } from './CalendarQrModal';
import { triggerGoldenConfettiRain } from '../utils/goldenConfetti';
import { useDeviceDetection } from '../hooks/useDeviceDetection';
import {
  fetchInvitation,
  confirmInvitation,
  claimWhatsappNotification,
  InvitationResponse,
} from '../utils/invitationApi';

interface RsvpSectionProps {
  event: EventDetails;
  /** Token de la invitacion (?t=...) */
  token: string;
  /** Familia cargada por App desde /api/invitation */
  invitation: InvitationResponse | null;
  invitationLoading: boolean;
}

export const RsvpSection: React.FC<RsvpSectionProps> = ({
  event,
  token,
  invitation,
  invitationLoading,
}) => {
  const device = useDeviceDetection();

  const [selected, setSelected] = useState<string[]>([]);
  const [responded, setResponded] = useState<string[]>([]);
  const [attemptsUsed, setAttemptsUsed] = useState(0);
  const [note, setNote] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [saved, setSaved] = useState<InvitationResponse['saved'] | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showVipPass, setShowVipPass] = useState(false);
  const [showCalendarQr, setShowCalendarQr] = useState(false);
  const [toastData, setToastData] = useState<ToastNotificationData | null>(null);
  const [touched, setTouched] = useState(false);
  // Telefono del organizador: lo devuelve la API (variable ORGANIZER_PHONE)
  const [organizerPhone, setOrganizerPhone] = useState('573014903726');
  const [whatsappSent, setWhatsappSent] = useState(false);
  const [isClaimingWhatsapp, setIsClaimingWhatsapp] = useState(false);
  const [whatsappError, setWhatsappError] = useState<string | null>(null);
  const [showWhatsappPrompt, setShowWhatsappPrompt] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(null);
  const [focusWhatsapp, setFocusWhatsapp] = useState(false);
  const whatsappActionRef = useRef<HTMLDivElement>(null);

  const family = invitation?.family || null;
  const maxCupos = family?.cupos ?? 0;
  const members = family?.members ?? [];

  // Hidratar la respuesta guardada; una familia nueva empieza sin asistentes seleccionados.
  useEffect(() => {
    if (!family) return;
    setAttemptsUsed(invitation?.attempts?.used ?? 0);
    if (invitation?.saved) {
      setSelected(invitation.saved.attending || []);
      setResponded(family.members);
      setNote(invitation.saved.note || '');
      setSaved(invitation.saved);
      setIsSubmitted(true);
      setWhatsappSent(Boolean(invitation.whatsapp?.sent));
      setShowWhatsappPrompt(invitation.whatsapp?.sent === false);
    } else {
      setSelected([]);
      setResponded([]);
      setNote('');
      setSaved(null);
      setIsSubmitted(false);
      setWhatsappSent(false);
      setShowWhatsappPrompt(false);
    }
    setTouched(false);
  }, [family?.key, invitation?.saved, invitation?.whatsapp?.sent, invitation?.attempts?.used]);

  useEffect(() => {
    if (!focusWhatsapp || !saved || !isSubmitted) return;
    requestAnimationFrame(() => {
      whatsappActionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setFocusWhatsapp(false);
    });
  }, [focusWhatsapp, isSubmitted, saved]);

  const overLimit = selected.length > maxCupos;
  const allAnswered = responded.length === members.length;
  const isLocked = attemptsUsed >= 2;

  const notAttending = useMemo(() => {
    if (!family) return [];
    return family.members.filter((m) => responded.includes(m) && !selected.includes(m));
  }, [family, selected, responded]);

  const setMemberAttendance = (name: string, willAttend: boolean) => {
    if (isLocked) return;
    if (willAttend && !selected.includes(name) && selected.length >= maxCupos) return;
    const isNewAttendingSelection = willAttend && !selected.includes(name);
    setSelected((previous) => willAttend
      ? [...previous.filter((member) => member !== name), name]
      : previous.filter((member) => member !== name));
    setResponded((previous) => previous.includes(name) ? previous : [...previous, name]);
    if (isNewAttendingSelection) triggerGoldenConfettiRain(4000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!family || !token) return;
    setTouched(true);
    setSubmitError(null);
    setConfirmationMessage(null);

    if (overLimit) {
      setSubmitError(`Solo tienen ${maxCupos} cupo(s) disponible(s).`);
      return;
    }
    if (!allAnswered) {
      setSubmitError('Elige Asistiré o No asistiré para cada integrante.');
      return;
    }

    setIsSaving(true);
    try {
      const result = await confirmInvitation(token, selected, notAttending, note.trim());
      if (!result.ok || !result.saved) {
        if (result.locked) setAttemptsUsed(2);
        setSubmitError(result.error || 'No se pudo guardar la confirmacion.');
        return;
      }

      const wasAlreadySubmitted = isSubmitted && Boolean(saved);
      setSaved(result.saved);
      setAttemptsUsed(result.attempts?.used ?? attemptsUsed + 1);
      if (result.whatsapp?.organizerPhone) setOrganizerPhone(result.whatsapp.organizerPhone);
      setWhatsappSent(Boolean(result.whatsappSent));
      setWhatsappError(null);
      setShowWhatsappPrompt(!result.whatsappSent);
      setFocusWhatsapp(!result.whatsappSent);
      setConfirmationMessage(
        result.whatsappSent
          ? 'Tu respuesta fue guardada. Esta version ya tenia la notificacion de WhatsApp abierta.'
          : wasAlreadySubmitted
            ? 'Tu respuesta fue actualizada. Ahora envia la nueva confirmacion por WhatsApp.'
            : 'Tu respuesta fue guardada. Ahora envia tu confirmacion por WhatsApp.'
      );
      setIsSubmitted(true);

      setToastData({
        guestName: family.label,
        isAttending: result.saved.total > 0,
        totalSeats: result.saved.total,
      });

    } catch (err) {
      console.error('Error confirmando', err);
      setSubmitError('Error de conexion. Intenta de nuevo.');
    } finally {
      setIsSaving(false);
    }
  };

  const buildWhatsappUrl = (phone = organizerPhone) => {
    const attending = saved?.attending ?? selected;
    const missing = saved?.notAttending ?? notAttending;

    let msg = `*CONFIRMACION DE ASISTENCIA - GRADUACION DE ${event.graduateName.toUpperCase()}*\n\n`;
    msg += `*Familia:* ${family?.label ?? ''}\n`;
    msg += `*Asisten (${attending.length}):* ${attending.length ? attending.join(', ') : 'Ninguno'}\n`;
    if (missing.length) {
      msg += `*No asisten (${missing.length}):* ${missing.join(', ')}\n`;
    }
    msg += `*Total de asistentes:* ${attending.length} persona(s)\n`;
    const trimmedNote = (saved?.note ?? note).trim();
    if (trimmedNote) msg += `*Nota:* ${trimmedNote}\n`;
    msg += `\nEnviado desde la invitacion digital.`;

    return `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
  };

  const handleWhatsappClick = async () => {
    if (!family || !saved || whatsappSent || isClaimingWhatsapp) return;
    setWhatsappError(null);

    // Abrimos una ventana vacia durante el gesto del usuario para evitar que el
    // navegador bloquee WhatsApp cuando la respuesta de la API tarde unos ms.
    const popup = window.open('', '_blank');
    if (!popup) {
      setWhatsappError('El navegador bloqueo la ventana. Permite ventanas emergentes e intenta de nuevo.');
      return;
    }
    popup.document.title = 'Abriendo WhatsApp...';
    setIsClaimingWhatsapp(true);
    try {
      const result = await claimWhatsappNotification(
        token,
        saved.attending,
        saved.notAttending,
        saved.note
      );
      if (!result.ok) {
        popup.close();
        setWhatsappSent(Boolean(result.alreadySent));
        setWhatsappError(result.error || 'No se pudo registrar la notificacion.');
        return;
      }

      const phone = result.whatsapp?.organizerPhone || organizerPhone;
      setOrganizerPhone(phone);
      setWhatsappSent(true);
      popup.location.href = buildWhatsappUrl(phone);
    } catch (err) {
      popup.close();
      console.error('Error abriendo WhatsApp', err);
      setWhatsappError('No se pudo registrar la notificacion. Intenta de nuevo.');
    } finally {
      setIsClaimingWhatsapp(false);
    }
  };

  const confirmAgain = () => {
    setShowVipPass(false);
    setIsSubmitted(false);
    setTouched(false);
    setConfirmationMessage(null);
    setShowWhatsappPrompt(false);
  };

  const sectionPadding = device.isMobile ? 'py-6 px-3' : device.isTablet ? 'py-16 px-6' : 'py-20 px-4';

  // --- Estados sin familia valida ---
  if (!token) {
    return (
      <section id="rsvp" className={`relative z-10 bg-transparent ${sectionPadding}`}>
        <div className="max-w-3xl mx-auto">
          <SectionHeader device={device} />
          <div className="glass-card-light rounded-3xl border-gold-glow shadow-2xl p-6 sm:p-10 relative overflow-hidden text-center">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-slate-300/20 via-slate-200/10 to-transparent pointer-events-none" />
            <Link2 className="w-12 h-12 text-amber-400 mx-auto mb-4" />
            <h3 className="text-xl sm:text-2xl font-serif font-extrabold text-purple-200 text-lilac-title mb-2">
              Confirmacion con invitacion personalizada
            </h3>
            <p className="text-sm text-slate-200 max-w-lg mx-auto">
              Para confirmar tu asistencia necesitas el enlace que te enviamos por WhatsApp. Si no lo
              encuentras, contacta a la organizadora.
            </p>
            <button
              type="button"
              onClick={() => setShowCalendarQr(true)}
              className="mt-6 inline-flex items-center space-x-2 rounded-full border border-amber-400/50 bg-purple-950/90 hover:bg-purple-900 text-amber-300 text-xs font-bold uppercase tracking-wider px-5 py-2.5"
            >
              <QrCode className="w-4 h-4 text-amber-400" />
              <span>Guardar evento en calendario</span>
            </button>
          </div>
        </div>
        <CalendarQrModal event={event} isOpen={showCalendarQr} onClose={() => setShowCalendarQr(false)} />
      </section>
    );
  }

  if (invitationLoading && !family) {
    return (
      <section id="rsvp" className={`relative z-10 bg-transparent ${sectionPadding}`}>
        <div className="max-w-3xl mx-auto">
          <SectionHeader device={device} />
          <div className="glass-card-light rounded-3xl border-gold-glow p-6 sm:p-10 text-center">
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }} className="w-8 h-8 mx-auto mb-3 border-2 border-amber-400 border-t-transparent rounded-full" />
            <p className="text-sm text-slate-200">Cargando tu invitacion...</p>
          </div>
        </div>
      </section>
    );
  }

  if (invitation && !invitation.ok) {
    return (
      <section id="rsvp" className={`relative z-10 bg-transparent ${sectionPadding}`}>
        <div className="max-w-3xl mx-auto">
          <SectionHeader device={device} />
          <div className="glass-card-light rounded-3xl border border-rose-500/60 p-6 sm:p-10 text-center">
            <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white mb-2">No encontramos tu invitacion</h3>
            <p className="text-xs text-purple-200 max-w-md mx-auto">
              {invitation.error ||
                'El enlace puede ser incorrecto o la lista no esta disponible. Contacta a la organizadora.'}
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (!family) return null;

  // --- Familia valida ---
  return (
    <section id="rsvp" className={`relative z-10 bg-transparent ${sectionPadding}`}>
      <div className="max-w-3xl mx-auto">
        <SectionHeader device={device} />

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="glass-card-light rounded-3xl border-gold-glow shadow-2xl p-5 sm:p-10 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-slate-300/20 via-slate-200/10 to-transparent pointer-events-none" />

          {/* Cabecera de familia */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-11 h-11 rounded-2xl bg-purple-950 border border-slate-300/50 flex items-center justify-center shrink-0">
                <Users className="w-5 h-5 text-slate-200" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-amber-300 uppercase tracking-widest block">
                  Invitacion a nombre de
                </span>
                <span className="text-base sm:text-lg font-extrabold text-white">{family.label}</span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 rounded-full bg-amber-950/80 border border-amber-400 text-amber-300 text-[11px] font-bold uppercase tracking-wider">
                {maxCupos} cupo(s) asignados
              </span>
              {isSubmitted && saved && (
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider border ${
                    saved.total > 0
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                      : 'bg-rose-500/20 border-rose-400 text-rose-300'
                  }`}
                >
                  {saved.total > 0 ? `Confirmado: ${saved.total}` : 'No asistiran'}
                </span>
              )}
            </div>
          </div>

          {/* Banner de estado ya confirmado */}
          {isSubmitted && saved && (
            <div
              className={`p-4 sm:p-5 rounded-2xl mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                saved.total > 0
                  ? 'bg-gradient-to-r from-emerald-950/95 via-purple-950/95 to-emerald-950/95 border-2 border-emerald-400'
                  : 'bg-gradient-to-r from-rose-950/95 via-purple-950/95 to-rose-950/95 border-2 border-rose-400'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                    saved.total > 0 ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                >
                  {saved.total > 0 ? (
                    <CheckCircle2 className="w-5 h-5 text-white" />
                  ) : (
                    <XCircle className="w-5 h-5 text-white" />
                  )}
                </div>
                <div>
                  <h4
                    className={`text-xs sm:text-sm font-extrabold uppercase tracking-wide ${
                      saved.total > 0 ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {saved.total > 0 ? 'Asistencia confirmada' : 'Registrado: no asistiran'}
                  </h4>
                  <p className="text-[11px] text-purple-200">
                    {saved.confirmedAt
                      ? `Guardado el ${new Date(saved.confirmedAt).toLocaleDateString('es-ES', {
                          day: 'numeric',
                          month: 'long',
                        })} a las ${new Date(saved.confirmedAt).toLocaleTimeString('es-ES', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}`
                      : 'Tu respuesta quedo registrada.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {attemptsUsed < 2 && (
                  <button
                    type="button"
                    onClick={confirmAgain}
                    className="py-2 px-3 rounded-xl bg-purple-900/90 hover:bg-purple-800 border border-amber-400/60 text-amber-200 text-[11px] font-bold flex items-center space-x-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Modificar ({2 - attemptsUsed} oportunidad(es))</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {isLocked && (
            <div className="mb-5 rounded-2xl border-2 border-amber-400/70 bg-amber-950/70 p-4 text-center text-amber-100">
              <p className="font-extrabold">La confirmación de esta familia está cerrada.</p>
              <p className="mt-1 text-sm">Ya se utilizaron las 2 oportunidades disponibles.</p>
            </div>
          )}

          {!isLocked && attemptsUsed > 0 && (
            <p className="mb-4 text-center text-sm font-semibold text-amber-200">
              Te queda {2 - attemptsUsed} oportunidad para confirmar o actualizar.
            </p>
          )}

          <form onSubmit={handleSubmit} className={`space-y-6 ${isLocked ? 'pointer-events-none opacity-60' : ''}`}>
            {/* Lista de integrantes */}
            <div>
              <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-amber-300">
                Elige una opción para cada integrante ({responded.length}/{members.length} respondidos · {selected.length}/{maxCupos} cupos)
              </label>

              {/* Aviso para invitaciones registradas sin cupos */}
              {maxCupos === 0 && (
                <p className="mb-3 p-3 rounded-xl bg-purple-950/80 border border-purple-400/50 text-[11px] text-purple-200 leading-relaxed">
                  Esta invitación está registrada sin cupos disponibles. Selecciona “No asistiré”
                  para cada integrante y confirma para avisarnos.
                </p>
              )}

              <div className="space-y-2">
                {members.map((name) => {
                  const willAttend = selected.includes(name);
                  const hasAnswered = responded.includes(name);
                  const cannotAttend = !willAttend && selected.length >= maxCupos;
                  return (
                    <div
                      key={name}
                      className="rounded-xl border border-purple-400/40 bg-purple-950/70 p-4"
                    >
                      <p className="mb-3 text-base font-bold text-white">{name}</p>
                      <div role="group" aria-label={`Respuesta para ${name}`} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <button
                          type="button"
                          aria-pressed={willAttend}
                          disabled={isLocked || cannotAttend}
                          onClick={() => setMemberAttendance(name, true)}
                          className={`min-h-12 rounded-xl border-2 px-4 py-3 text-sm font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                            willAttend
                              ? 'border-emerald-300 bg-emerald-700 text-white'
                              : 'border-emerald-500/50 bg-emerald-950/40 text-emerald-200 hover:bg-emerald-900/70'
                          }`}
                        >
                          {willAttend ? '✓ Asistiré' : 'Asistiré'}
                        </button>
                        <button
                          type="button"
                          aria-pressed={hasAnswered && !willAttend}
                          disabled={isLocked}
                          onClick={() => setMemberAttendance(name, false)}
                          className={`min-h-12 rounded-xl border-2 px-4 py-3 text-sm font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                            hasAnswered && !willAttend
                              ? 'border-rose-300 bg-rose-800 text-white'
                              : 'border-rose-500/50 bg-rose-950/40 text-rose-200 hover:bg-rose-900/70'
                          }`}
                        >
                          {hasAnswered && !willAttend ? '✓ No asistiré' : 'No asistiré'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {!allAnswered && (
                <p className="mt-3 text-sm font-semibold text-amber-200">
                  Falta elegir una opción para {members.length - responded.length} integrante(s).
                </p>
              )}

              {overLimit && (
                <p className="mt-2 text-[11px] font-bold text-rose-300 flex items-center space-x-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Seleccionaste {selected.length} y solo tienes {maxCupos} cupo(s). Quita{' '}
                    {selected.length - maxCupos} persona(s).
                  </span>
                </p>
              )}
            </div>

            {/* Error */}
            {submitError && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-2xl bg-rose-950/90 border border-rose-500/60 text-rose-200 text-xs font-semibold flex items-start space-x-3"
              >
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </motion.div>
            )}

            {/* Enviar */}
            <button
              type="submit"
              disabled={isSaving || overLimit || !allAnswered || isLocked}
              className={`w-full py-4 rounded-2xl text-sm font-extrabold uppercase tracking-wider flex items-center justify-center space-x-2 shadow-xl transition-transform ${
                isSaving || overLimit || !allAnswered || isLocked
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                  : 'btn-gold hover:scale-[1.01] active:scale-95'
              }`}
            >
              {isSaving ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  <span>{isSubmitted ? 'Actualizar confirmacion' : 'Confirmar asistencia'}</span>
                </>
              )}
            </button>
          </form>

          {/* Comprobante + acciones tras confirmar */}
          <AnimatePresence>
            {isSubmitted && saved && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-6 space-y-3"
              >
                <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-400/60 text-emerald-200 text-xs font-bold text-center">
                  {saved.total > 0
                    ? `Confirmacion guardada: ${saved.total} persona(s) asistiran.`
                    : 'Registramos que no asistiran. Gracias por avisar.'}
                </div>

                {confirmationMessage && (
                  <div
                    className={`p-4 rounded-2xl border-2 text-center ${
                      showWhatsappPrompt
                        ? 'bg-amber-950/80 border-amber-400 text-amber-100'
                        : 'bg-purple-950/80 border-purple-400/60 text-purple-100'
                    }`}
                  >
                    <p className="text-sm font-extrabold">{confirmationMessage}</p>
                    {showWhatsappPrompt && (
                      <p className="mt-1 text-[11px] text-amber-200/90">
                        Pulsa el boton verde y luego pulsa Enviar dentro de WhatsApp.
                      </p>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div ref={whatsappActionRef} className="scroll-mt-24">
                    <button
                    type="button"
                    onClick={handleWhatsappClick}
                    disabled={whatsappSent || isClaimingWhatsapp}
                    className={`py-3.5 px-4 rounded-2xl border-2 text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider flex items-center justify-center space-x-2 shadow-lg transition-all ${
                      whatsappSent
                        ? 'border-emerald-500/60 bg-emerald-950/80 text-emerald-300 cursor-not-allowed'
                        : isClaimingWhatsapp
                          ? 'border-slate-400/60 bg-slate-700 text-slate-200 cursor-wait'
                          : 'border-emerald-400 bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-600 hover:scale-[1.01] active:scale-95'
                    }`}
                  >
                    {whatsappSent ? <CheckCircle2 className="w-4 h-4" /> : <MessageCircle className="w-4 h-4" />}
                    <span>
                      {whatsappSent
                        ? 'WhatsApp abierto para esta respuesta'
                        : isClaimingWhatsapp
                          ? 'Abriendo WhatsApp...'
                          : 'Abrir WhatsApp y enviar'}
                    </span>
                    {!whatsappSent && !isClaimingWhatsapp && <Send className="w-4 h-4" />}
                    </button>
                  </div>

                  {saved.total > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowVipPass(true)}
                      className="py-3.5 px-4 rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-purple-950 text-xs sm:text-sm font-extrabold uppercase tracking-wider flex items-center justify-center space-x-2 shadow-lg hover:scale-[1.01] active:scale-95 transition-all"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Ver pase de acceso</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowCalendarQr(true)}
                    className="py-3.5 px-4 rounded-2xl border-2 border-purple-400/60 bg-purple-950 hover:bg-purple-900 text-amber-200 text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center justify-center space-x-2 shadow-lg"
                  >
                    <QrCode className="w-4 h-4 text-amber-400" />
                    <span>Guardar en calendario</span>
                    <Smartphone className="w-3.5 h-3.5" />
                  </button>
                </div>

                {whatsappError && (
                  <p className="text-[11px] text-rose-300 text-center">{whatsappError}</p>
                )}
                <p className="text-[11px] text-purple-300 text-center">
                  WhatsApp se abre una sola vez para esta respuesta. Dentro de WhatsApp debes pulsar
                  Enviar; la invitacion no puede comprobar la entrega del mensaje.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Pase de acceso */}
      {showVipPass && family && (
        <VipPassModal
          guest={{
            id: family.key,
            nombre: family.label,
            telefono: family.phone || '-',
            cupos: family.cupos,
            nombresAcompanantes: (saved?.attending ?? selected).filter((n) => n !== family.label),
          }}
          event={event}
          companions={(saved?.attending ?? selected).filter((n) => n !== family.label)}
          onClose={() => setShowVipPass(false)}
        />
      )}

      <CalendarQrModal event={event} isOpen={showCalendarQr} onClose={() => setShowCalendarQr(false)} />

      <ConfirmationToast toast={toastData} onClose={() => setToastData(null)} />
    </section>
  );
};

function SectionHeader({ device }: { device: { isMobile: boolean } }) {
  return (
    <div className={`text-center ${device.isMobile ? 'mb-8' : 'mb-12'}`}>
      <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-purple-950/80 border border-purple-400/40 mb-3 text-xs font-bold uppercase tracking-widest text-purple-200 shadow-md">
        <ShieldCheck className="w-4 h-4 text-purple-300" />
        <span>Confirmacion de Asistencia</span>
      </div>
      <h2
        className={`font-extrabold text-purple-300 text-lilac-title drop-shadow-md leading-tight ${
          device.isMobile ? 'text-2xl mb-2' : 'text-3xl sm:text-5xl mb-3'
        }`}
      >
        CONFIRMACIÓN DE ASISTENCIA (RSVP)
      </h2>
      <p
        className={`text-slate-200 max-w-xl mx-auto font-medium ${
          device.isMobile ? 'text-xs sm:text-sm mb-3' : 'text-sm sm:text-base mb-4'
        }`}
      >
        Por control de aforo, indica quiénes de tu familia asistirán. Fecha límite de confirmación:
        Tienen un plazo de 15 días a partir de hoy.
      </p>
    </div>
  );
}
