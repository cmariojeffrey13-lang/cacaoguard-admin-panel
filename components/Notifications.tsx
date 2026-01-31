import React, { useEffect, useState } from 'react';
import { listenCollection, upsertDoc } from '../services/firestoreService';

type NotificationDoc = {
  recipient: string; // all / supervisors / group_north ...
  title: string;
  message: string;
  priority: 'Baja' | 'Media' | 'Alta';
  sentAt: string; // ISO
};

type NotificationItem = NotificationDoc & { id: string };

const Notifications = () => {
  const [recipient, setRecipient] = useState('all');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState<'Baja' | 'Media' | 'Alta'>('Media');
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [history, setHistory] = useState<NotificationItem[]>([]);

  useEffect(() => {
    const unsub = listenCollection<NotificationDoc>('notifications', { orderByField: 'updatedAt', order: 'desc' })(
      (docs) => setHistory(docs.map((d) => ({ id: d.id, ...(d as any) }))),
      (e) => setErr(e?.message ?? 'Error leyendo notificaciones')
    );
    return () => unsub();
  }, []);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setErr(null);
    setOk(null);
    try {
      const payload: NotificationDoc = {
        recipient,
        title: title.trim(),
        message: message.trim(),
        priority,
        sentAt: new Date().toISOString(),
      };
      await upsertDoc<NotificationDoc>('notifications', null, payload);
      setOk('Notificación registrada en Firestore ✅ (para push real, conecta FCM en backend).');
      setTitle('');
      setMessage('');
      setPriority('Media');
      setRecipient('all');
    } catch (e: any) {
      setErr(e?.message ?? 'Error enviando');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center mb-2">
        <h2 className="text-2xl font-bold text-slate-800">Centro de Notificaciones</h2>
        <p className="text-slate-500">
          Guardamos el envío en Firestore ✅ (si quieres notificación push real, lo siguiente es Firebase Cloud Messaging).
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-6 md:p-8">
        <form className="space-y-5" onSubmit={send}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Destinatario</label>
              <select
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              >
                <option value="all">Todos los Trabajadores</option>
                <option value="supervisors">Solo Supervisores</option>
                <option value="group_north">Lote Norte</option>
                <option value="group_south">Lote Sur</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Prioridad</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              >
                <option>Baja</option>
                <option>Media</option>
                <option>Alta</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Título</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              placeholder="Ej: Alerta Moniliasis"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Mensaje</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              rows={4}
              placeholder="Escribe la instrucción o alerta..."
              required
            />
          </div>

          {err && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-2">{err}</div>}
          {ok && <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2">{ok}</div>}

          <button
            type="submit"
            disabled={sending}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-60"
          >
            {sending ? 'Enviando...' : 'Enviar / Registrar'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h3 className="font-bold text-slate-800 mb-4">Historial reciente</h3>
        <div className="space-y-3">
          {history.slice(0, 10).map((n) => (
            <div key={n.id} className="p-4 border border-slate-200 rounded-xl">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-slate-800">{n.title}</div>
                  <div className="text-xs text-slate-500">
                    {new Date(n.sentAt).toLocaleString()} · {n.recipient}
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                  n.priority === 'Alta' ? 'bg-rose-100 text-rose-700' : n.priority === 'Media' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                }`}>
                  {n.priority}
                </span>
              </div>
              <div className="text-sm text-slate-600 mt-2 whitespace-pre-wrap">{n.message}</div>
            </div>
          ))}
          {history.length === 0 && (
            <div className="text-slate-500 text-sm">Aún no hay notificaciones registradas.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notifications;
