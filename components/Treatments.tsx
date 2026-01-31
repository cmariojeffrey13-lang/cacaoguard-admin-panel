import React, { useEffect, useMemo, useState } from 'react';
import { Treatment, DiseasePhase } from '../types';
import Modal from './Modal';
import { listenCollection, removeDoc, upsertDoc } from '../services/firestoreService';

type TreatmentDoc = Omit<Treatment, 'id'>;
const phases: DiseasePhase[] = ['Sana', 'Fase 1', 'Fase 2', 'Fase 3', 'Terminal'];

const emptyForm: TreatmentDoc = {
  phase: 'Fase 1',
  title: '',
  description: '',
  action: '',
  products: [],
  frequency: '',
};

const Treatments = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<TreatmentDoc>(emptyForm);
  const [items, setItems] = useState<Treatment[]>([]);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const unsub = listenCollection<TreatmentDoc>('treatments', { orderByField: 'updatedAt', order: 'desc' })(
      (docs) => setItems(docs.map((d) => ({ id: d.id, ...(d as any) } as Treatment))),
      (e) => setErr(e?.message ?? 'Error leyendo tratamientos')
    );
    return () => unsub();
  }, []);

  const grouped = useMemo(() => {
    const m: Record<string, Treatment[]> = {};
    for (const t of items) {
      m[t.phase] = m[t.phase] || [];
      m[t.phase].push(t);
    }
    return m;
  }, [items]);

  const openNew = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErr(null);
    setIsModalOpen(true);
  };

  const openEdit = (t: Treatment) => {
    setEditingId(t.id);
    const { id, ...rest } = t;
    setForm(rest);
    setErr(null);
    setIsModalOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      await upsertDoc<TreatmentDoc>('treatments', editingId, form);
      setIsModalOpen(false);
    } catch (e: any) {
      setErr(e?.message ?? 'Error guardando');
    } finally {
      setSaving(false);
    }
  };

  const del = async (id: string) => {
    if (!confirm('¿Eliminar este tratamiento?')) return;
    try {
      await removeDoc('treatments', id);
    } catch (e: any) {
      alert(e?.message ?? 'Error eliminando');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Tratamientos por Fase</h2>
          <p className="text-slate-500">CRUD con Firestore ✅</p>
        </div>
        <button
          onClick={openNew}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition-colors"
        >
          + Nuevo Tratamiento
        </button>
      </div>

      {err && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
          {err}
        </div>
      )}

      <div className="space-y-6">
        {phases.map((phase) => (
          <div key={phase} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
              <h3 className="font-bold text-slate-800">{phase}</h3>
              <p className="text-sm text-slate-500">{(grouped[phase] || []).length} recomendaciones</p>
            </div>

            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
              {(grouped[phase] || []).map((t) => (
                <div key={t.id} className="border border-slate-200 rounded-xl p-4 hover:shadow-sm transition-shadow">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-bold text-slate-800">{t.title}</h4>
                      <p className="text-sm text-slate-600 mt-1">{t.description}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(t)}
                        className="px-3 py-1.5 rounded-lg text-sm border border-slate-200 hover:bg-slate-50 text-slate-700"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => del(t.id)}
                        className="px-3 py-1.5 rounded-lg text-sm border border-rose-200 hover:bg-rose-50 text-rose-700"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 text-sm">
                    <div><span className="text-slate-500">Acción:</span> <b className="text-slate-800">{t.action}</b></div>
                    {t.frequency && <div><span className="text-slate-500">Frecuencia:</span> <b className="text-slate-800">{t.frequency}</b></div>}
                    <div className="mt-2">
                      <div className="text-slate-500 text-xs mb-1">Productos</div>
                      <div className="flex flex-wrap gap-2">
                        {t.products?.map((p, i) => (
                          <span key={i} className="px-2 py-1 rounded-full text-xs bg-emerald-50 text-emerald-700 border border-emerald-100">
                            {p}
                          </span>
                        ))}
                        {(!t.products || t.products.length === 0) && (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {(grouped[phase] || []).length === 0 && (
                <div className="text-slate-500 text-sm">
                  No hay tratamientos para esta fase aún.
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? 'Editar Tratamiento' : 'Nuevo Tratamiento'}>
        <form className="space-y-4" onSubmit={save}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Fase</label>
              <select
                value={form.phase}
                onChange={(e) => setForm({ ...form, phase: e.target.value as DiseasePhase })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                {phases.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Título</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                rows={3}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Acción</label>
              <input
                value={form.action}
                onChange={(e) => setForm({ ...form, action: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Frecuencia</label>
              <input
                value={form.frequency || ''}
                onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="Ej: Semanal / Inmediata"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Productos (separados por coma)</label>
              <input
                value={(form.products || []).join(', ')}
                onChange={(e) => setForm({ ...form, products: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="Ej: Fungicida cúprico, Cal viva, Desinfección"
              />
            </div>
          </div>

          {err && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-2">{err}</div>}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50">
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-60">
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Treatments;
