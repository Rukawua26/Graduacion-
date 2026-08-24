import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Settings, Save, X, RotateCcw } from 'lucide-react';
import { EventDetails } from '../types';

interface CustomizeModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventDetails: EventDetails;
  onSave: (updated: EventDetails) => void;
  onReset: () => void;
}

export const CustomizeModal: React.FC<CustomizeModalProps> = ({
  isOpen,
  onClose,
  eventDetails,
  onSave,
  onReset,
}) => {
  const [formData, setFormData] = useState<EventDetails>(eventDetails);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-purple-950/70 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass-card-light rounded-3xl p-6 sm:p-8 border-gold-glow max-w-xl w-full relative my-8 shadow-2xl"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-purple-900/80 text-purple-200 hover:bg-purple-800 transition-colors border border-purple-500/40"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-purple-950 text-amber-300 border border-amber-400 flex items-center justify-center shrink-0 shadow-md">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-serif font-bold text-white drop-shadow-md">
              Personalizar Datos de la Invitación
            </h3>
            <p className="text-xs text-purple-200">Edita los textos y detalles de graduación</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-amber-300 mb-1">Nombre del Graduado</label>
              <input
                type="text"
                name="graduateName"
                value={formData.graduateName}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg bg-purple-950/80 border border-purple-400/50 focus:border-amber-400 font-semibold text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-amber-300 mb-1">Título / Licenciatura</label>
              <input
                type="text"
                name="degreeName"
                value={formData.degreeName}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg bg-purple-950/80 border border-purple-400/50 focus:border-amber-400 font-semibold text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-amber-300 mb-1">Universidad / Escuela</label>
              <input
                type="text"
                name="universityOrSchool"
                value={formData.universityOrSchool}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg bg-purple-950/80 border border-purple-400/50 focus:border-amber-400 font-semibold text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-amber-300 mb-1">WhatsApp del Organizador</label>
              <input
                type="text"
                name="organizerPhone"
                value={formData.organizerPhone}
                onChange={handleChange}
                placeholder="5215551234567"
                className="w-full px-3 py-2 rounded-lg bg-purple-950/80 border border-purple-400/50 focus:border-amber-400 font-semibold text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-amber-300 mb-1">Fecha Visible</label>
              <input
                type="text"
                name="eventDateDisplay"
                value={formData.eventDateDisplay}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg bg-purple-950/80 border border-purple-400/50 focus:border-amber-400 font-semibold text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-amber-300 mb-1">Hora Visible</label>
              <input
                type="text"
                name="eventTimeDisplay"
                value={formData.eventTimeDisplay}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg bg-purple-950/80 border border-purple-400/50 focus:border-amber-400 font-semibold text-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-amber-300 mb-1">Lugar del Evento</label>
            <input
              type="text"
              name="venueName"
              value={formData.venueName}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded-lg bg-purple-950/80 border border-purple-400/50 focus:border-amber-400 font-semibold text-white mb-2"
            />
            <input
              type="text"
              name="venueAddress"
              value={formData.venueAddress}
              onChange={handleChange}
              placeholder="Dirección del salón"
              className="w-full px-3 py-2 rounded-lg bg-purple-950/80 border border-purple-400/50 focus:border-amber-400 font-semibold text-white"
            />
          </div>

          <div>
            <label className="block font-bold text-amber-300 mb-1">Frase Inspiradora</label>
            <textarea
              rows={2}
              name="quoteText"
              value={formData.quoteText}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded-lg bg-purple-950/80 border border-purple-400/50 focus:border-amber-400 font-semibold text-white resize-none"
            />
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-purple-800/60">
            <button
              type="button"
              onClick={onReset}
              className="px-3 py-2 rounded-lg border border-rose-500/50 bg-rose-950/60 text-rose-300 hover:bg-rose-900 font-bold flex items-center space-x-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restablecer</span>
            </button>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl btn-gold font-bold uppercase tracking-wider flex items-center space-x-1.5 shadow-md"
            >
              <Save className="w-4 h-4" />
              <span>Guardar Cambios</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
