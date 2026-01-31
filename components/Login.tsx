import React, { useState } from "react";
import { useAuth } from "../services/authContext";

export default function Login() {
  const { signIn, signUp, resetPassword } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup" | "reset">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    setErr(null);
    try {
      if (mode === "signin") await signIn(email.trim(), password);
      if (mode === "signup") await signUp(email.trim(), password);
      if (mode === "reset") {
        await resetPassword(email.trim());
        setMsg("Listo ✅ Revisa tu correo para restablecer la contraseña.");
      }
    } catch (e: any) {
      setErr(e?.message ?? "Error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800">CacaoGuard Admin</h1>
          <p className="text-slate-500 text-sm mt-1">
            Inicia sesión para acceder al panel.
          </p>
        </div>

        <div className="flex gap-2 mb-4">
          <button
            className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium border ${
              mode === "signin" ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "border-slate-200 text-slate-600"
            }`}
            onClick={() => setMode("signin")}
            type="button"
          >
            Ingresar
          </button>
          <button
            className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium border ${
              mode === "signup" ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "border-slate-200 text-slate-600"
            }`}
            onClick={() => setMode("signup")}
            type="button"
          >
            Crear cuenta
          </button>
          <button
            className={`px-3 py-2 rounded-lg text-sm font-medium border ${
              mode === "reset" ? "bg-amber-50 border-amber-200 text-amber-700" : "border-slate-200 text-slate-600"
            }`}
            onClick={() => setMode("reset")}
            type="button"
            title="Recuperar contraseña"
          >
            ?
          </button>
        </div>

        <form onSubmit={handle} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              required
            />
          </div>

          {mode !== "reset" && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Contraseña</label>
              <input
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="********"
                minLength={6}
                required
              />
              <p className="text-xs text-slate-500 mt-1">Mínimo 6 caracteres.</p>
            </div>
          )}

          {err && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-2">{err}</div>}
          {msg && <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2">{msg}</div>}

          <button
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 rounded-lg transition-colors disabled:opacity-60"
            disabled={busy}
            type="submit"
          >
            {busy ? "Procesando..." : mode === "signin" ? "Ingresar" : mode === "signup" ? "Crear cuenta" : "Enviar enlace"}
          </button>

          <p className="text-xs text-slate-500">
            Tip: En Firebase Console activa Authentication → Email/Password ✅
          </p>
        </form>
      </div>
    </div>
  );
}
