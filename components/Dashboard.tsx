import React, { useEffect, useMemo, useState } from 'react';
import { Leaf, ScanEye, Users, FirstAid } from './Icons';
import { listenCollection } from '../services/firestoreService';
import { Detection, Treatment, Worker } from '../types';

type WorkerDoc = Omit<Worker, 'id'>;
type DetectionDoc = Omit<Detection, 'id'>;
type TreatmentDoc = Omit<Treatment, 'id'>;

const Dashboard = () => {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [treatments, setTreatments] = useState<Treatment[]>([]);

  useEffect(() => {
    const un1 = listenCollection<WorkerDoc>('workers', { orderByField: 'updatedAt', order: 'desc' })(
      (docs) => setWorkers(docs.map((d) => ({ id: d.id, ...(d as any) } as Worker)))
    );
    const un2 = listenCollection<DetectionDoc>('detections', { orderByField: 'updatedAt', order: 'desc' })(
      (docs) => setDetections(docs.map((d) => ({ id: d.id, ...(d as any) } as Detection)))
    );
    const un3 = listenCollection<TreatmentDoc>('treatments', { orderByField: 'updatedAt', order: 'desc' })(
      (docs) => setTreatments(docs.map((d) => ({ id: d.id, ...(d as any) } as Treatment)))
    );
    return () => { un1(); un2(); un3(); };
  }, []);

  const kpis = useMemo(() => {
    const activeWorkers = workers.filter((w) => w.status === 'Activo').length;
    const pending = detections.filter((d) => !d.treated).length;
    const avgInfection = detections.length ? Math.round(detections.reduce((a, d) => a + (d.infectionPercentage || 0), 0) / detections.length) : 0;
    const healthy = detections.filter((d) => d.phase === 'Sana').length;
    return { activeWorkers, pending, avgInfection, healthy, treatmentCount: treatments.length };
  }, [workers, detections, treatments]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Dashboard General</h2>
          <p className="text-slate-500">Resumen en tiempo real desde Firebase 🔥</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 text-sm font-medium hover:bg-slate-50"
          >
            Exportar (Imprimir)
          </button>
          <button
            onClick={() => alert('Tip: puedes exportar desde Firestore o crear reportes con BigQuery + Looker Studio 😉')}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700"
          >
            Siguiente paso
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-500">Trabajadores activos</div>
              <div className="text-3xl font-bold text-slate-800">{kpis.activeWorkers}</div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center">
              <Users className="w-6 h-6 text-emerald-700" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-500">Detecciones pendientes</div>
              <div className="text-3xl font-bold text-slate-800">{kpis.pending}</div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center">
              <ScanEye className="w-6 h-6 text-amber-700" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-500">Promedio infección</div>
              <div className="text-3xl font-bold text-slate-800">{kpis.avgInfection}%</div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-rose-50 flex items-center justify-center">
              <Leaf className="w-6 h-6 text-rose-700" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-500">Tratamientos cargados</div>
              <div className="text-3xl font-bold text-slate-800">{kpis.treatmentCount}</div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-slate-50 flex items-center justify-center">
              <FirstAid className="w-6 h-6 text-slate-700" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent detections */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="font-bold text-slate-800">Últimas detecciones</h3>
          <p className="text-sm text-slate-500">Las 8 más recientes</p>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {detections.slice(0, 8).map((d) => (
              <div key={d.id} className="border border-slate-200 rounded-xl overflow-hidden">
                <img
                  src={d.imageUrl || 'https://via.placeholder.com/600x320?text=Sin+imagen'}
                  className="w-full h-28 object-cover"
                />
                <div className="p-3">
                  <div className="font-semibold text-slate-800 text-sm">{d.podId} · {d.phase}</div>
                  <div className="text-xs text-slate-500">{new Date(d.date).toLocaleString()}</div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="text-sm font-bold text-slate-800">{d.infectionPercentage}%</div>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      d.treated ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {d.treated ? 'Tratado' : 'Pendiente'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {detections.length === 0 && (
              <div className="text-slate-500 text-sm md:col-span-2 xl:col-span-4">
                Aún no hay datos. Empieza creando un trabajador y registrando una detección 👇
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
