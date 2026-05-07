import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Plus, Pencil, Trash2, FileText, Upload, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '../../api/client';
import { ConfirmModal } from '../ui/ConfirmModal';

interface DocumentRow {
  document_id: number;
  name: string;
  type?: string;
  file_path?: string;
  version: number;
}

type FormMode = 'create' | 'edit' | null;

export function DocumentsLibraryPage() {
  const [documents, setDocuments] = useState<DocumentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [formMode, setFormMode] = useState<FormMode>(null);
  const [editDoc, setEditDoc] = useState<DocumentRow | null>(null);
  const [form, setForm] = useState({ name: '', type: '', version: '1' });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmModal, setConfirmModal] = useState<{ title: string; onConfirm: () => void } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadDocs();
  }, []);

  const loadDocs = async () => {
    setLoading(true);
    try {
      const docs = await apiClient.get<DocumentRow[]>('/api/documents/');
      setDocuments(docs);
    } catch {
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditDoc(null);
    setForm({ name: '', type: '', version: '1' });
    setSelectedFile(null);
    setError('');
    setFormMode('create');
  };

  const openEdit = (d: DocumentRow) => {
    setEditDoc(d);
    setForm({ name: d.name, type: d.type ?? '', version: d.version.toString() });
    setSelectedFile(null);
    setError('');
    setFormMode('edit');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (formMode === 'create') {
        if (!selectedFile) {
          setError('Выберите файл для загрузки');
          return;
        }
        const fd = new FormData();
        fd.append('name', form.name);
        if (form.type) fd.append('type', form.type);
        fd.append('file', selectedFile);
        await apiClient.postForm('/api/documents/upload', fd);
      } else if (editDoc) {
        let filePath = editDoc.file_path ?? null;
        if (selectedFile) {
          const fd = new FormData();
          fd.append('file', selectedFile);
          const res = await apiClient.postForm<{ file_path: string }>('/api/documents/upload-only', fd);
          filePath = res.file_path;
        }
        await apiClient.put(`/api/documents/${editDoc.document_id}`, {
          name: form.name,
          type: form.type || null,
          file_path: filePath,
          version: Number(form.version) || 1,
        });
      }
      setFormMode(null);
      await loadDocs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (docId: number) => {
    setDocuments((prev) => prev.filter((d) => d.document_id !== docId));
    try {
      await apiClient.delete(`/api/documents/${docId}`);
      toast.success('Документ удалён');
    } catch (err) {
      await loadDocs();
      toast.error(err instanceof Error ? err.message : 'Ошибка удаления');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors text-sm"
        >
          <Plus className="w-4 h-4" />
          Новый документ
        </button>
      </div>

      {formMode && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6"
        >
          <h3 className="text-slate-800 dark:text-white mb-4">
            {formMode === 'create' ? 'Новый документ' : 'Редактировать документ'}
          </h3>
          <form onSubmit={handleSave} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
                {error}
              </div>
            )}
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Название *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputCls}
                placeholder="Трудовой договор"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Тип</label>
                <input
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className={inputCls}
                  placeholder="contract, nda, policy..."
                />
              </div>
              {formMode === 'edit' && (
                <div>
                  <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Версия</label>
                  <input
                    type="number"
                    min="1"
                    value={form.version}
                    onChange={(e) => setForm({ ...form, version: e.target.value })}
                    className={inputCls}
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                {formMode === 'create' ? 'Файл *' : 'Заменить файл'}
              </label>
              {formMode === 'edit' && editDoc?.file_path && !selectedFile && (
                <a
                  href={editDoc.file_path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs text-indigo-600 dark:text-indigo-400 mb-2 hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {editDoc.file_path.split('/').pop()}
                </a>
              )}
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border border-dashed cursor-pointer transition-colors ${
                  selectedFile
                    ? 'border-indigo-400 bg-indigo-50 dark:bg-indigo-900/20'
                    : 'border-slate-300 dark:border-slate-600 hover:border-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                }`}
              >
                <Upload className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span className="text-sm text-slate-600 dark:text-slate-300 truncate">
                  {selectedFile ? selectedFile.name : 'Нажмите для выбора файла'}
                </span>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setFormMode(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-sm"
              >
                Отмена
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 transition-colors text-sm"
              >
                {saving ? 'Загрузка...' : 'Сохранить'}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700">
          {documents.length === 0 ? (
            <div className="text-center py-16">
              <FileText className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500 dark:text-slate-400">Нет документов в библиотеке</p>
            </div>
          ) : (
            documents.map((doc, i) => (
              <motion.div
                key={doc.document_id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-4 p-5 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
              >
                <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-800 dark:text-white">{doc.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {doc.type && `${doc.type} · `}v{doc.version}
                    {doc.file_path && (
                      <a
                        href={doc.file_path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-1 text-indigo-500 hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        · {doc.file_path.split('/').pop()}
                      </a>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => openEdit(doc)}
                    className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setConfirmModal({ title: `Удалить «${doc.name}»?`, onConfirm: () => handleDelete(doc.document_id) })}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}
      <ConfirmModal
        open={!!confirmModal}
        title={confirmModal?.title ?? ''}
        confirmLabel="Удалить"
        onConfirm={() => { confirmModal?.onConfirm(); setConfirmModal(null); }}
        onCancel={() => setConfirmModal(null)}
      />
    </div>
  );
}

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500';
