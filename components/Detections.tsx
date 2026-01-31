import React, { useEffect, useMemo, useState } from 'react';
import { Detection, DiseasePhase } from '../types';
import { MapPin } from './Icons';
import Modal from './Modal';
import { listenCollection, uploadImage, upsertDoc } from '../services/firestoreService';

type DetectionDoc = Omit<Detection, 'id'>;

const phaseOptions: DiseasePhase[] = ['Sana', 'Fase 1', 'Fase 2', 'Fase 3', 'Terminal'];

const emptyForm: DetectionDoc = {
  podId: '',
  imageUrl: '',
  phase: 'Fase 1',
  infectionPercentage: 0,
  lot: '',
  workerId: '',
  workerName: '',
  date: new Date().toISOString(),
  location: { lat: 0, lng: 0 },
  notes: '',
  treated: false,
};

const Detections = () => {
  const [selectedDetection, setSelectedDetection] = useState<Detection | null>(null);
  const [items, setItems] = useState<Detection[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<DetectionDoc>(emptyForm);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const unsub = listenCollection<DetectionDoc>('detections', { orderByField: 'updatedAt', order: 'desc' })(
      (docs) => setItems(docs.map((d) => ({ id: d.id, ...(d as any) } as Detection))),
      (e) => setErr(e?.message ?? 'Error leyendo detecciones')
    );
    return () => unsub();
  }, []);

  const stats = useMemo(() => {
    const total = items.length;
    const pending = items.filter((d) => !d.treated).length;
    const treated = items.filter((d) => d.treated).length;
    const avg = total ? Math.round(items.reduce((a, d) => a + (d.infectionPercentage || 0), 0) / total) : 0;
    return { total, pending, treated, avg };
  }, [items]);

  const handleNew = () => {
    setForm({ ...emptyForm, date: new Date().toISOString() });
    setFile(null);
    setErr(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      let imageUrl = form.imageUrl;
      if (file) {
        const p = `detections/${form.podId || 'pod'}/${Date.now()}_${file.name}`;
        imageUrl = await uploadImage(file, p);
      }
      const payload: DetectionDoc = { ...form, imageUrl };
      await upsertDoc<DetectionDoc>('detections', null, payload);
      setIsModalOpen(false);
    } catch (e: any) {
      setErr(e?.message ?? 'Error guardando detección');
    } finally {
      setSaving(false);
    }
  };

  const toggleTreated = async (d: Detection) => {
    try {
      const { id, ...rest } = d;
      await upsertDoc<DetectionDoc>('detections', id, { ...(rest as any), treated: !d.treated });
    } catch (e: any) {
      alert(e?.message ?? 'Error actualizando');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Detecciones</h2>
          <p className="text-slate-500">Lectura + carga de imagen a Storage + guardado en Firestore 📸🔥</p>
        </div>
        <button
          onClick={handleNew}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition-colors"
        >
          + Registrar detección
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <div className="text-slate-500 text-sm">Total</div>
          <div className="text-2xl font-bold text-slate-800">{stats.total}</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <div className="text-slate-500 text-sm">Pendientes</div>
          <div className="text-2xl font-bold text-slate-800">{stats.pending}</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <div className="text-slate-500 text-sm">Tratadas</div>
          <div className="text-2xl font-bold text-slate-800">{stats.treated}</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <div className="text-slate-500 text-sm">Promedio infección</div>
          <div className="text-2xl font-bold text-slate-800">{stats.avg}%</div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {items.map((item) => (
          <div key={item.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="relative">
              <img
                src={item.imageUrl || 'https://via.placeholder.com/600x320?text=Sin+imagen'}
                alt="Detección"
                className="w-full h-48 object-cover cursor-pointer"
                onClick={() => setSelectedDetection(item)}
              />
              <div className="absolute top-3 left-3">
                <span className="px-2 py-1 rounded-full text-xs font-semibold bg-slate-900/70 text-white">
                  {item.phase}
                </span>
              </div>
              <div className="absolute top-3 right-3">
                <button
                  onClick={() => toggleTreated(item)}
                  className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    item.treated ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white'
                  }`}
                  title="Marcar tratado / pendiente"
                >
                  {item.treated ? 'Tratado' : 'Pendiente'}
                </button>
              </div>
            </div>

            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="font-bold text-slate-800">{item.lot || '—'}</h4>
                  <p className="text-xs text-slate-500">{new Date(item.date).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <span className="block font-bold text-slate-800">{item.infectionPercentage}%</span>
                  <span className="text-xs text-slate-500">Infección</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-600 text-sm">
                  <MapPin className="w-4 h-4" />
                  <span className="font-mono text-xs">
                    {item.location?.lat?.toFixed?.(3) ?? '0.000'}, {item.location?.lng?.toFixed?.(3) ?? '0.000'}
                  </span>
                </div>
                <div className="text-xs text-slate-500">{item.workerName || '—'}</div>
              </div>
            </div>
          </div>
        ))}

        {items.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 text-slate-600 md:col-span-2 xl:col-span-3">
            Aún no hay detecciones en Firestore. Registra la primera arriba ⬆️
            {err && <div className="mt-2 text-sm text-red-600">{err}</div>}
          </div>
        )}
      </div>

      {/* Detail modal */}
      <Modal isOpen={!!selectedDetection} onClose={() => setSelectedDetection(null)} title="Detalle de detección">
        {selectedDetection && (
          <div className="space-y-4">
            <img
              src={selectedDetection.imageUrl || 'https://via.placeholder.com/800x420?text=Sin+imagen'}
              className="w-full rounded-xl border border-slate-200"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div><span className="text-slate-500">Mazorca:</span> <b>{selectedDetection.podId}</b></div>
              <div><span className="text-slate-500">Lote:</span> <b>{selectedDetection.lot}</b></div>
              <div><span className="text-slate-500">Fase:</span> <b>{selectedDetection.phase}</b></div>
              <div><span className="text-slate-500">Infección:</span> <b>{selectedDetection.infectionPercentage}%</b></div>
              <div className="md:col-span-2">
                <span className="text-slate-500">Ubicación:</span>{' '}
                <span className="font-mono text-xs">
                  {selectedDetection.location.lat}, {selectedDetection.location.lng}
                </span>
              </div>
              <div className="md:col-span-2">
                <span className="text-slate-500">Notas:</span>{' '}
                <span>{selectedDetection.notes || '—'}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Create modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Registrar detección">
        <form className="space-y-4" onSubmit={handleSave}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">ID Mazorca (podId)</label>
              <input
                value={form.podId}
                onChange={(e) => setForm({ ...form, podId: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="Ej: MZ-001"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Lote</label>
              <input
                value={form.lot}
                onChange={(e) => setForm({ ...form, lot: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="Ej: San Antonio - Lote 3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Fase</label>
              <select
                value={form.phase}
                onChange={(e) => setForm({ ...form, phase: e.target.value as DiseasePhase })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                {phaseOptions.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Infección (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={form.infectionPercentage}
                onChange={(e) => setForm({ ...form, infectionPercentage: Number(e.target.value) })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Trabajador (nombre)</label>
              <input
                value={form.workerName}
                onChange={(e) => setForm({ ...form, workerName: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="Ej: Juan Pérez"
              />
              <p className="text-xs text-slate-500 mt-1">Tip: puedes guardar el workerId si lo tienes.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Imagen (Storage)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Latitud</label>
              <input
                type="number"
                step="any"
                value={form.location.lat}
                onChange={(e) => setForm({ ...form, location: { ...form.location, lat: Number(e.target.value) } })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Longitud</label>
              <input
                type="number"
                step="any"
                value={form.location.lng}
                onChange={(e) => setForm({ ...form, location: { ...form.location, lng: Number(e.target.value) } })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-mono"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Notas</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                rows={3}
                placeholder="Observaciones..."
              />
            </div>
          </div>

          {err && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-2">{err}</div>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Detections;
