import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Gift, CreditCard, Copy, Check, Mail, X, Building, DollarSign } from 'lucide-react';
import { EventDetails } from '../types';

interface GiftRegistryModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: EventDetails;
}

export const GiftRegistryModal: React.FC<GiftRegistryModalProps> = ({
  isOpen,
  onClose,
  event,
}) => {
  const [copiedBank, setCopiedBank] = useState(false);
  const [copiedClabe, setCopiedClabe] = useState(false);

  if (!isOpen) return null;

  const sampleClabe = '012180015551234567';
  const sampleCard = '4152 3138 9012 3456';

  const copyToClipboard = (text: string, setCopied: (v: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-purple-950/70 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass-card-light rounded-3xl p-6 sm:p-8 border-gold-glow max-w-lg w-full relative shadow-2xl overflow-hidden"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-purple-900/80 text-purple-200 hover:bg-purple-800 transition-colors border border-purple-500/40"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-purple-950 text-amber-300 border border-amber-400 mx-auto flex items-center justify-center mb-3 shadow-lg">
            <Gift className="w-7 h-7" />
          </div>
          <h3 className="text-2xl font-serif font-bold text-white drop-shadow-md">
            MESA DE REGALOS & SOBRES
          </h3>
          <p className="text-xs sm:text-sm text-purple-200 font-medium max-w-xs mx-auto mt-1">
            Tu presencia es nuestro regalo principal. Si deseas tener un detalle adicional, ponemos a tu disposición las siguientes opciones:
          </p>
        </div>

        {/* Gift Options Tabs/Cards */}
        <div className="space-y-4 mb-6">
          {/* Envelope option */}
          <div className="p-4 rounded-2xl glass-card-lilac border border-purple-400/40 flex items-start space-x-3">
            <div className="p-2.5 rounded-xl bg-purple-900 text-amber-300 shrink-0 border border-amber-400/40">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">
                Lluvia de Sobres el Día del Evento
              </h4>
              <p className="text-xs text-purple-200 mt-0.5">
                En la recepción habrá un buzón de sobres especial para depositar tu tarjeta o augurios de felicitaciones.
              </p>
            </div>
          </div>

          {/* Bank transfer option */}
          <div className="p-5 rounded-2xl bg-purple-950/90 border border-amber-400/60 shadow-md space-y-3">
            <div className="flex items-center space-x-2 text-amber-300 font-bold text-sm">
              <Building className="w-4 h-4 text-amber-400" />
              <span>Transferencia Bancaria Directa</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-purple-800/60">
                <span className="text-purple-300 font-medium">Titular:</span>
                <span className="font-bold text-white">{event.graduateName}</span>
              </div>

              <div className="flex justify-between items-center py-1 border-b border-purple-800/60">
                <span className="text-purple-300 font-medium">Banco:</span>
                <span className="font-bold text-white">BBVA / Santander</span>
              </div>

              <div className="flex justify-between items-center py-1 border-b border-purple-800/60">
                <span className="text-purple-300 font-medium">CLABE Interbancaria:</span>
                <div className="flex items-center space-x-2">
                  <span className="font-mono font-bold text-amber-300">{sampleClabe}</span>
                  <button
                    onClick={() => copyToClipboard(sampleClabe, setCopiedClabe)}
                    className="p-1 text-amber-400 hover:text-amber-200"
                    title="Copiar CLABE"
                  >
                    {copiedClabe ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-center py-1">
                <span className="text-purple-300 font-medium">Tarjeta:</span>
                <div className="flex items-center space-x-2">
                  <span className="font-mono font-bold text-amber-300">{sampleCard}</span>
                  <button
                    onClick={() => copyToClipboard(sampleCard, setCopiedBank)}
                    className="p-1 text-amber-400 hover:text-amber-200"
                    title="Copiar Tarjeta"
                  >
                    {copiedBank ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 rounded-xl btn-gold text-xs font-bold uppercase tracking-wider text-center"
        >
          Entendido, Gracias
        </button>
      </motion.div>
    </div>
  );
};
