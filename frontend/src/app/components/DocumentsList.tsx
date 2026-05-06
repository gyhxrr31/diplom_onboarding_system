import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, CheckCircle2, Clock, Download, Shield } from 'lucide-react';
import { EmployeeDocument } from '../App';

interface DocumentsListProps {
  documents: EmployeeDocument[];
  onUpdateStatus: (documentId: number, status: 'pending' | 'signed') => void;
}

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export function DocumentsList({ documents, onUpdateStatus }: DocumentsListProps) {
  const [signingId, setSigningId] = useState<number | null>(null);
  const [code, setCode] = useState('');
  const [input, setInput] = useState('');

  const openSigning = (docId: number) => {
    setSigningId(docId);
    setCode(generateCode());
    setInput('');
  };

  const closeSigning = () => {
    setSigningId(null);
    setInput('');
  };

  const confirmSign = (docId: number) => {
    if (input.trim().toUpperCase() === code) {
      onUpdateStatus(docId, 'signed');
      closeSigning();
    }
  };

  if (documents.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
        <p className="text-slate-500 dark:text-slate-400">Нет доступных документов</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {documents.map((doc, index) => (
        <motion.div
          key={doc.document_id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 rounded-lg overflow-hidden hover:shadow-md dark:hover:shadow-slate-900/50 transition-shadow"
        >
          <div className="flex items-start gap-4 p-4">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
              doc.status === 'signed'
                ? 'bg-green-100 dark:bg-green-900/30'
                : 'bg-orange-100 dark:bg-orange-900/30'
            }`}>
              {doc.status === 'signed' ? (
                <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
              ) : (
                <Clock className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              )}
            </div>

            <div className="flex-1">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="text-slate-800 dark:text-white mb-1">
                    {doc.document?.name || 'Документ'}
                    {doc.document?.version && doc.document.version > 1 && (
                      <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                        v{doc.document.version}
                      </span>
                    )}
                  </h3>
                  {doc.document?.type && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 capitalize">
                      Тип: {doc.document.type}
                    </p>
                  )}
                </div>
                <span className={`text-xs px-3 py-1 rounded-full border flex-shrink-0 ${
                  doc.status === 'signed'
                    ? 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800'
                    : 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/30 border-orange-200 dark:border-orange-800'
                }`}>
                  {doc.status === 'signed' ? 'Подписано' : 'Ожидает подписи'}
                </span>
              </div>

              {doc.signed_at && (
                <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 mb-3">
                  <CheckCircle2 className="w-4 h-4" />
                  Подписано: {new Date(doc.signed_at).toLocaleDateString('ru-RU', {
                    year: 'numeric', month: 'long', day: 'numeric',
                    hour: '2-digit', minute: '2-digit',
                  })}
                </div>
              )}

              <div className="flex gap-2">
                {doc.document?.file_path && (
                  <a
                    href={doc.document.file_path}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Скачать
                  </a>
                )}
                {doc.status === 'pending' && (
                  <button
                    onClick={() => openSigning(doc.document_id)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-white bg-gradient-to-r from-green-500 to-emerald-600 hover:shadow-lg rounded-lg transition-all"
                  >
                    <Shield className="w-4 h-4" />
                    Подписать
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Signing confirmation panel */}
          <AnimatePresence>
            {signingId === doc.document_id && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="border-t border-slate-200 dark:border-slate-700 bg-amber-50 dark:bg-amber-900/10 px-4 py-4"
              >
                <p className="text-sm text-slate-700 dark:text-slate-300 mb-3">
                  Для подтверждения подписи введите код:
                </p>
                <div className="flex items-center gap-3 mb-3">
                  <span className="font-mono text-2xl tracking-[0.3em] text-indigo-700 dark:text-indigo-300 bg-white dark:bg-slate-800 px-4 py-2 rounded-lg border border-indigo-200 dark:border-indigo-700 select-none">
                    {code}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    autoFocus
                    value={input}
                    onChange={(e) => setInput(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && confirmSign(doc.document_id)}
                    placeholder="Введите код..."
                    maxLength={6}
                    className="font-mono px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-36"
                  />
                  <button
                    onClick={() => confirmSign(doc.document_id)}
                    disabled={input.length < 6}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm rounded-lg transition-colors"
                  >
                    Подтвердить
                  </button>
                  <button
                    onClick={closeSigning}
                    className="px-4 py-2 text-slate-600 dark:text-slate-300 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                  >
                    Отмена
                  </button>
                </div>
                {input.length === 6 && input !== code && (
                  <p className="text-xs text-red-500 mt-2">Код не совпадает</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      ))}
    </div>
  );
}
