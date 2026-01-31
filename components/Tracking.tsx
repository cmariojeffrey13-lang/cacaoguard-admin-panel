import React, { useEffect, useMemo, useState } from 'react';
import { Detection } from '../types';
import { Activity, MapPin, Search } from './Icons';
import Modal from './Modal';
import { listenCollection } from '../services/firestoreService';

type DetectionDoc = Omit<Detection, 'id'>;

const Tracking = () => {
  const [selectedPod, setSelectedPod] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [detections, setDetections] = useState<Detection[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const unsub = listenCollection<DetectionDoc>('detections', { orderByField: 'updatedAt', order: 'desc' })(
      (docs) => setDetections(docs.map((d) => ({ id: d.id, ...(d as any) } as Detection))),
      (e) => setErr(e?.message ?? 'Error leyendo detecciones')
    );
    return () => unsub();
  }, []);

  const byPod = useMemo(() => {
    const m: Record<string, Detection[]> = {};
    for (const d of detections) {
      const key = d.podId || 'SIN-ID';
      m[key] = m[key] || [];
      m[key].push(d);
    }
    return m;
  }, [detections]);

  const podList = useMemo(() => {
    const pods = Object.keys(byPod).sort();
    const s = q.trim().toUpperCase();
    return s ? pods.filter((p) => p.includes(s)) : pods;
  }, [byPod, q]);

  const history = selectedPod ? (byPod[selectedPod] || []) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-1/3 space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Tracking por Mazorca</h2>
            <p className="text-slate-500">Agrupado desde Firestore (detections) 🧾</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar podId (Ej: MZ-001)"
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div className="mt-3 max-h-[420px] overflow-y-auto space-y-2">
              {podList.map((podId) => (
                <button
                  key={podId}
                  onClick={() => setSelectedPod(podId)}
                  className={`w-full text-left p-3 rounded-xl border ${
                    selectedPod === podId ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-semibold text-slate-800">{podId}</div>
                    <div className="text-xs text-slate-500">{byPod[podId].length} eventos</div>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Último: {new Date(byPod[podId][0]?.date || Date.now()).toLocaleString()}
                  </div>
                </button>
              ))}
              {podList.length === 0 && (
                <div className="text-slate-500 text-sm py-6 text-center">Sin resultados.</div>
              )}
            </div>
            {err && <div className="mt-3 text-sm text-red-600">{err}</div>}
          </div>
        </div>

        <div className="lg:w-2/3">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            {!selectedPod ? (
              <div className="text-slate-600">
                Selecciona una mazorca (podId) para ver su historial 📌
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">Historial: {selectedPod}</h3>
                    <p className="text-slate-500 text-sm">{history.length} registros</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {history.map((d) => (
                    <div key={d.id} className="border border-slate-200 rounded-xl p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center">
                            <Activity className="w-5 h-5 text-slate-600" />
                          </div>
                          <div>
                            <div className="font-semibold text-slate-800">{d.phase} · {d.infectionPercentage}%</div>
                            <div className="text-xs text-slate-500">{new Date(d.date).toLocaleString()} · {d.workerName || '—'}</div>
                          </div>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          d.treated ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {d.treated ? 'Tratado' : 'Pendiente'}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-700">
                        <div><span className="text-slate-500">Lote:</span> <b>{d.lot || '—'}</b></div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-slate-500" />
                          <span className="font-mono text-xs">{d.location.lat}, {d.location.lng}</span>
                        </div>
                        {d.notes && <div className="md:col-span-2"><span className="text-slate-500">Notas:</span> {d.notes}</div>}
                      </div>

                      <button
                        onClick={() => window.open(d.imageUrl, '_blank')}
                        className="mt-3 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm text-slate-700"
                        type="button"
                      >
                        Ver imagen
                      </button>
                    </div>
                  ))}

                  {history.length === 0 && (
                    <div className="text-slate-500 text-sm">No hay registros para este podId.</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Optional modal: quick view last image */}
      <Modal isOpen={false} onClose={() => {}} title="">
        {/* placeholder */}
      </Modal>
    </div>
  );
};

export default Tracking;
