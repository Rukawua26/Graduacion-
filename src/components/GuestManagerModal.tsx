import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Users,
  UserPlus,
  Trash2,
  X,
  Search,
  CheckCircle2,
  Clock,
  Download,
  PlusCircle,
  Save,
  ShieldCheck,
  MessageCircle,
  Check,
  Copy,
  ExternalLink,
} from 'lucide-react';
import { AuthorizedGuest } from '../types';
import { getGuestDatabase, saveGuestDatabase } from '../data/guestList';
import { RSVP_EVENT_KEY, saveRsvpRecord } from '../utils/rsvpStorage';

interface GuestManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuestManagerModal: React.FC<GuestManagerModalProps> = ({ isOpen, onClose }) => {
  const [guests, setGuests] = useState<AuthorizedGuest[]>(() => getGuestDatabase());
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'pending'>('all');

  // Reload guest list when RSVP events or window storage change
  useEffect(() => {
    const reload = () => setGuests(getGuestDatabase());
    window.addEventListener(RSVP_EVENT_KEY, reload);
    window.addEventListener('storage', reload);
    return () => {
      window.removeEventListener(RSVP_EVENT_KEY, reload);
      window.removeEventListener('storage', reload);
    };
  }, []);

  // Add new guest state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newNombre, setNewNombre] = useState('');
  const [newTelefono, setNewTelefono] = useState('');
  const [newCupos, setNewCupos] = useState(2);
  const [newAcompanantes, setNewAcompanantes] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopyPersonalizedLink = (guest: AuthorizedGuest) => {
    const baseUrl = window.location.origin + window.location.pathname;
    const personalizedInviteUrl = `${baseUrl}?guest=${encodeURIComponent(guest.nombre)}&phone=${encodeURIComponent(guest.telefono)}&seats=${guest.cupos}#inicio`;
    navigator.clipboard.writeText(personalizedInviteUrl);
    setCopiedId(guest.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSaveGuests = (updatedList: AuthorizedGuest[]) => {
    setGuests(updatedList);
    saveGuestDatabase(updatedList);
  };

  const handleToggleStatus = (id: string) => {
    const guest = guests.find((g) => g.id === id);
    const newConfirmed = !guest?.confirmed;
    const nowIso = new Date().toISOString();

    const updated = guests.map((g) => {
      if (g.id === id) {
        return {
          ...g,
          confirmed: newConfirmed,
          confirmedAt: newConfirmed ? nowIso : undefined,
        };
      }
      return g;
    });
    handleSaveGuests(updated);

    if (guest) {
      if (newConfirmed) {
        saveRsvpRecord({
          id: guest.id,
          guestName: guest.nombre,
          phone: guest.telefono,
          isAttending: true,
          attendingSeats: guest.cupos,
          companions: guest.nombresAcompanantes,
          confirmedAt: nowIso,
        });
      }
    }
  };

  const handleSendInviteWhatsApp = (guest: AuthorizedGuest) => {
    const cleanPhone = (guest?.telefono || '').replace(/\D/g, '');
    const baseUrl = window.location.origin + window.location.pathname;
    const personalizedInviteUrl = `${baseUrl}?guest=${encodeURIComponent(guest.nombre)}&phone=${encodeURIComponent(guest.telefono)}&seats=${guest.cupos}#inicio`;
    const message = `🎓 *¡Hola ${guest.nombre}!* \n\nEstás cordialmente invitado/a a mi *Gala de Graduación*.\n🎟️ Tienes *${guest.cupos} cupo(s) reservados* en lista oficial a tu nombre.\n\nPor favor ingresa en tu invitación personalizada para verificar tus cupos y confirmar tu asistencia:\n👉 ${personalizedInviteUrl}\n\n¡Será un honor celebrar juntos este gran logro! ✨`;
    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${cleanPhone}?text=${encoded}`, '_blank');
  };

  const handleDeleteGuest = (id: string) => {
    if (window.confirm('¿Estás seguro de eliminar este invitado de la lista autorizada?')) {
      const filtered = guests.filter((g) => g.id !== id);
      handleSaveGuests(filtered);
    }
  };

  const handleAddGuestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNombre.trim() || !newTelefono.trim()) return;

    const companionArray = newAcompanantes
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const newGuestRecord: AuthorizedGuest = {
      id: `guest-${Date.now()}`,
      nombre: newNombre.trim(),
      telefono: newTelefono.trim(),
      cupos: Math.max(1, newCupos),
      nombresAcompanantes: companionArray,
      confirmed: false,
    };

    const updated = [newGuestRecord, ...guests];
    handleSaveGuests(updated);

    // Reset Form
    setNewNombre('');
    setNewTelefono('');
    setNewCupos(2);
    setNewAcompanantes('');
    setShowAddForm(false);
  };

  const handleExportCSV = () => {
    let csv = 'ID,Nombre,Telefono,Cupos,Acompanantes,EstadoConfirmacion\n';
    guests.forEach((g) => {
      const acomp = g.nombresAcompanantes.join('; ');
      const conf = g.confirmed ? 'Confirmado' : 'Pendiente';
      csv += `"${g.id}","${g.nombre}","${g.telefono}",${g.cupos},"${acomp}","${conf}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'lista_invitados_graduacion_2026.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredGuests = guests.filter((g) => {
    const matches =
      g.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.telefono.includes(searchTerm);
    if (!matches) return false;
    if (statusFilter === 'confirmed') return g.confirmed;
    if (statusFilter === 'pending') return !g.confirmed;
    return true;
  });

  const totalConfirmed = guests.filter((g) => g.confirmed).length;
  const totalAllocatedSeats = guests.reduce((sum, g) => sum + g.cupos, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-purple-950/70 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass-card-light rounded-3xl p-6 sm:p-8 border-gold-glow max-w-2xl w-full relative my-8 shadow-2xl"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-purple-900/80 text-purple-200 hover:bg-purple-800 transition-colors border border-purple-500/40"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-purple-950 text-slate-100 border border-slate-300 flex items-center justify-center shrink-0 shadow-md">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-purple-300 text-lilac-title drop-shadow-md">
              Administrar Lista de Invitados
            </h3>
            <p className="text-xs text-slate-200 font-medium">
              Base de datos segura para verificación estricta de aforo en el RSVP
            </p>
          </div>
        </div>

        {/* Stats Badges */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-purple-950/80 border border-purple-500/40 text-center">
            <span className="text-[10px] font-bold text-purple-300 uppercase tracking-wider block">
              Total Registros
            </span>
            <span className="text-xl font-bold text-white">{guests.length}</span>
          </div>

          <div className="p-3 rounded-2xl bg-purple-900/80 border border-slate-300/40 text-center">
            <span className="text-[10px] font-bold text-purple-200 uppercase tracking-wider block">
              Cupos Reservados
            </span>
            <span className="text-xl font-bold text-purple-300">{totalAllocatedSeats}</span>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 text-center">
            <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider block">
              Confirmados
            </span>
            <span className="text-xl font-bold text-white">{totalConfirmed}</span>
          </div>
        </div>

        {/* Top Actions: Search + Add + Export */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4">
          <div className="relative w-full sm:w-auto flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar invitado por nombre o teléfono..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-purple-950/80 border border-purple-400/50 text-xs text-white placeholder-purple-300 font-semibold outline-none focus:border-amber-400"
            />
            <Search className="w-4 h-4 text-amber-400 absolute left-3 top-3" />
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto shrink-0">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-3.5 py-2.5 rounded-xl btn-gold text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5 shadow-sm"
            >
              <UserPlus className="w-4 h-4" />
              <span>{showAddForm ? 'Cancelar' : 'Nuevo Invitado'}</span>
            </button>

            <button
              onClick={handleExportCSV}
              title="Exportar a archivo Excel / CSV"
              className="p-2.5 rounded-xl border border-purple-400/50 bg-purple-950/80 hover:bg-purple-900 text-amber-300 text-xs font-bold transition-all"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Status Filter Badges */}
        <div className="flex items-center space-x-2 mb-4 text-xs font-bold">
          <span className="text-purple-300 text-[11px]">Ver:</span>
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1 rounded-full text-[11px] transition-all ${
              statusFilter === 'all'
                ? 'bg-amber-400 text-purple-950 shadow-md font-extrabold'
                : 'bg-purple-950/60 text-purple-200 hover:bg-purple-900 border border-purple-400/30'
            }`}
          >
            Todos ({guests.length})
          </button>
          <button
            onClick={() => setStatusFilter('confirmed')}
            className={`px-3 py-1 rounded-full text-[11px] transition-all ${
              statusFilter === 'confirmed'
                ? 'bg-emerald-500 text-white shadow-md font-extrabold'
                : 'bg-purple-950/60 text-purple-200 hover:bg-purple-900 border border-purple-400/30'
            }`}
          >
            Confirmados ({totalConfirmed})
          </button>
          <button
            onClick={() => setStatusFilter('pending')}
            className={`px-3 py-1 rounded-full text-[11px] transition-all ${
              statusFilter === 'pending'
                ? 'bg-amber-500 text-purple-950 shadow-md font-extrabold'
                : 'bg-purple-950/60 text-purple-200 hover:bg-purple-900 border border-purple-400/30'
            }`}
          >
            Pendientes ({guests.length - totalConfirmed})
          </button>
        </div>

        {/* Add New Guest Collapsible Form */}
        {showAddForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            onSubmit={handleAddGuestSubmit}
            className="p-4 rounded-2xl bg-purple-950/90 border border-purple-400/60 space-y-3 mb-6 text-xs"
          >
            <h4 className="font-bold text-white text-sm flex items-center space-x-1.5">
              <PlusCircle className="w-4 h-4 text-amber-400" />
              <span>Registrar Nuevo Invitado en Base de Datos</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-amber-300 mb-1">Nombre Completo *</label>
                <input
                  type="text"
                  required
                  value={newNombre}
                  onChange={(e) => setNewNombre(e.target.value)}
                  placeholder="Ej. Sofía Ramírez"
                  className="w-full px-3 py-2 rounded-lg bg-purple-900/80 border border-purple-400/50 font-semibold text-white outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-amber-300 mb-1">Teléfono Móvil *</label>
                <input
                  type="text"
                  required
                  value={newTelefono}
                  onChange={(e) => setNewTelefono(e.target.value)}
                  placeholder="Ej. 3009998877"
                  className="w-full px-3 py-2 rounded-lg bg-purple-900/80 border border-purple-400/50 font-semibold text-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-amber-300 mb-1">Cupos Totales *</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  required
                  value={newCupos}
                  onChange={(e) => setNewCupos(parseInt(e.target.value) || 1)}
                  className="w-full px-3 py-2 rounded-lg bg-purple-900/80 border border-purple-400/50 font-semibold text-white outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-amber-300 mb-1">
                  Nombres de Acompañantes (Separados por coma)
                </label>
                <input
                  type="text"
                  value={newAcompanantes}
                  onChange={(e) => setNewAcompanantes(e.target.value)}
                  placeholder="Ej. Juan Ramírez, Gabriel Ramírez"
                  className="w-full px-3 py-2 rounded-lg bg-purple-900/80 border border-purple-400/50 font-semibold text-white outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl btn-purple text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-1"
            >
              <Save className="w-4 h-4 text-amber-300" />
              <span>Guardar Invitado en Base de Datos</span>
            </button>
          </motion.form>
        )}

        {/* Guest List Table / Cards */}
        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
          {filteredGuests.length === 0 ? (
            <p className="text-center text-xs text-purple-300 py-8 italic">
              No se encontraron invitados registrados que coincidan con la búsqueda.
            </p>
          ) : (
            filteredGuests.map((guest) => (
              <div
                key={guest.id}
                className="p-4 rounded-2xl bg-purple-950/80 border border-purple-400/40 flex items-center justify-between shadow-sm hover:border-amber-400 transition-colors"
              >
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <h5 className="text-sm font-extrabold text-white">{guest.nombre}</h5>
                    {guest.confirmed ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-900/80 text-emerald-300 border border-emerald-500/50 text-[10px] font-extrabold flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        <span>Confirmado</span>
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-amber-950/80 text-amber-300 border border-amber-500/50 text-[10px] font-bold flex items-center space-x-1">
                        <Clock className="w-3 h-3 text-amber-400" />
                        <span>Pendiente</span>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-purple-200">
                    <span className="font-semibold text-purple-100">📱 {guest.telefono}</span>
                    <span>•</span>
                    <span className="font-bold text-amber-300">🎟️ {guest.cupos} Cupos</span>
                  </div>

                  {guest.nombresAcompanantes.length > 0 && (
                    <p className="text-[11px] text-purple-300 mt-1 italic">
                      Acompañantes autorizados: {guest.nombresAcompanantes.join(', ')}
                    </p>
                  )}
                </div>

                <div className="flex items-center space-x-1 shrink-0 ml-2">
                  {/* Copy Personalized Link Button */}
                  <button
                    onClick={() => handleCopyPersonalizedLink(guest)}
                    title={copiedId === guest.id ? '¡Enlace copiado!' : 'Copiar enlace personalizado con URL'}
                    className={`p-2 rounded-xl transition-colors border ${
                      copiedId === guest.id
                        ? 'bg-amber-400 text-purple-950 border-amber-300 font-bold'
                        : 'text-amber-300 hover:text-amber-100 hover:bg-purple-900/80 border-amber-400/30'
                    }`}
                  >
                    {copiedId === guest.id ? (
                      <Check className="w-4 h-4 text-purple-950 animate-bounce" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>

                  {/* WhatsApp Direct Invite Link */}
                  <button
                    onClick={() => handleSendInviteWhatsApp(guest)}
                    title="Enviar invitación personalizada por WhatsApp"
                    className="p-2 text-emerald-400 hover:text-emerald-200 hover:bg-emerald-950/60 rounded-xl transition-colors border border-emerald-500/30"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </button>

                  {/* Toggle Check-in / Confirmation */}
                  <button
                    onClick={() => handleToggleStatus(guest.id)}
                    title={guest.confirmed ? 'Marcar como pendiente' : 'Marcar como confirmado / Check-in'}
                    className={`p-2 rounded-xl transition-colors border ${
                      guest.confirmed
                        ? 'text-amber-400 hover:text-amber-200 hover:bg-amber-950/60 border-amber-500/30'
                        : 'text-purple-300 hover:text-purple-100 hover:bg-purple-900 border-purple-500/30'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                  </button>

                  {/* Delete Guest */}
                  <button
                    onClick={() => handleDeleteGuest(guest.id)}
                    title="Eliminar registro"
                    className="p-2 text-rose-400 hover:text-rose-200 hover:bg-rose-950/60 rounded-xl transition-colors border border-rose-500/30"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-purple-800/60 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl btn-gold text-xs font-bold uppercase tracking-wider"
          >
            Cerrar Ventana
          </button>
        </div>
      </motion.div>
    </div>
  );
};
