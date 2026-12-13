import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Gift, Copy, Check, Mail, X, Building } from 'lucide-react';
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
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const paymentAccounts = [
    {
      id: 'nequi1',
      method: 'Nequi',
      label: 'Llave Nequi',
      number: '3014298478',
      badgeColor: 'bg-purple-900 border-purple-400/60 text-purple-200',
    },
    {
      id: 'nequi2',
      method: 'Nequi',
      label: 'Llave Nequi',
      number: '3014903726',
      badgeColor: 'bg-purple-900 border-purple-400/60 text-purple-200',
    },
    {
      id: 'daviplata',
      method: 'Daviplata',
      label: 'Llave Daviplata',
      number: '@PLATA3014298478',
      badgeColor: 'bg-rose-950 border-rose-400/60 text-rose-200',
    },
    {
      id: 'bancolombia',
      method: 'Bancolombia',
      label: 'Cuenta Bancolombia',
      number: '91279508560',
      badgeColor: 'bg-indigo-950 border-indigo-400/60 text-indigo-200',
    },
  ];

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-3 bg-purple-950/70 backdrop-blur-md sm:items-center sm:p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass-card-light my-auto max-h-[calc(100dvh-1.5rem)] rounded-3xl border-gold-glow max-w-lg w-full relative shadow-2xl overflow-hidden"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Cerrar mesa de regalos"
          className="absolute right-3 top-3 z-30 rounded-full border border-purple-200 bg-purple-950 p-2.5 text-white shadow-xl hover:bg-purple-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain p-5 pt-14 sm:p-8 sm:pt-12">

        {/* Modal Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-purple-950 text-slate-100 border border-slate-300 mx-auto flex items-center justify-center mb-3 shadow-lg">
            <Gift className="w-7 h-7" />
          </div>
          <h3 className="text-2xl font-serif font-bold text-purple-300 text-lilac-title drop-shadow-md">
            MESA DE REGALOS & SOBRES
          </h3>
          <p className="text-xs sm:text-sm text-slate-200 font-medium max-w-xs mx-auto mt-1">
            Tu presencia es nuestro regalo principal. Si deseas tener un detalle adicional, ponemos a tu disposición las siguientes opciones:
          </p>
        </div>

        {/* Gift Options Tabs/Cards */}
        <div className="space-y-4 mb-6">
          {/* Envelope option */}
          <div className="p-4 rounded-2xl glass-card-lilac border border-purple-400/40 flex items-start space-x-3">
            <div className="p-2.5 rounded-xl bg-purple-900 text-slate-100 shrink-0 border border-slate-300/40">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">
                Lluvia de Sobres el Día del Evento
              </h4>
              <p className="text-xs text-purple-200 mt-0.5">
                En la recepción habrá un buzón de sobres especial para depositar tu tarjeta de felicitaciones.
              </p>
            </div>
          </div>

          {/* Bank transfer & digital wallets option */}
          <div className="p-5 rounded-2xl bg-purple-950/90 border border-slate-300/60 shadow-md space-y-3">
            <div className="flex items-center justify-between border-b border-purple-800/60 pb-2.5">
              <div className="flex items-center space-x-2 text-slate-100 font-bold text-sm">
                <Building className="w-4 h-4 text-purple-300" />
                <span>Transferencias Digitales & Bancarias</span>
              </div>
            </div>

            <div className="flex justify-between items-center py-1 text-xs border-b border-purple-800/50">
              <span className="text-purple-300 font-medium">Titular:</span>
              <span className="font-bold text-white">{event.graduateName}</span>
            </div>

            <div className="space-y-2.5 pt-1">
              {paymentAccounts.map((acc) => (
                <div
                  key={acc.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-purple-900/60 border border-purple-400/30 text-xs hover:border-purple-300/60 transition-colors"
                >
                  <div className="flex items-center space-x-2.5">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${acc.badgeColor}`}>
                      {acc.method}
                    </span>
                    <div>
                      <span className="text-[10px] text-purple-300 block font-medium">
                        {acc.label}
                      </span>
                      <span className="font-mono font-bold text-slate-100 text-xs sm:text-sm">
                        {acc.number}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => copyToClipboard(acc.number, acc.id)}
                    className="p-1.5 rounded-lg bg-purple-950 hover:bg-purple-800 border border-purple-400/40 text-purple-200 hover:text-white transition-all flex items-center space-x-1 cursor-pointer"
                    title={`Copiar ${acc.label}`}
                  >
                    {copiedKey === acc.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-[10px] text-emerald-300 font-bold">¡Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-purple-300" />
                        <span className="text-[10px] font-medium hidden sm:inline">Copiar</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 rounded-xl btn-gold text-xs font-bold uppercase tracking-wider text-center cursor-pointer"
        >
          Entendido, Gracias
        </button>
        </div>
      </motion.div>
    </div>
  );
};
