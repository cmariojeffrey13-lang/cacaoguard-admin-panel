
import { auth } from "./firebase";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";

const appEl = document.getElementById("app");

function renderLogin() {
  appEl.innerHTML = `
    <div style="max-width:360px;margin:60px auto;font-family:Arial">
      <h2>Login Admin</h2>
      <input id="email" placeholder="Email" style="width:100%;padding:10px;margin:6px 0" />
      <input id="pass" type="password" placeholder="Password" style="width:100%;padding:10px;margin:6px 0" />
      <button id="btnLogin" style="width:100%;padding:10px;margin-top:10px">Ingresar</button>
      <p id="err" style="color:#c00;margin-top:10px"></p>
    </div>
  `;

  document.getElementById("btnLogin").onclick = async () => {
    const email = document.getElementById("email").value.trim();
    const pass = document.getElementById("pass").value.trim();
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (e) {
      document.getElementById("err").textContent = e.message;
    }
  };
}

function renderApp(user) {
  appEl.innerHTML = `
    <div style="max-width:900px;margin:40px auto;font-family:Arial">
      <h1>CacaoGuard Admin</h1>
      <p>Sesión: ${user.email}</p>
      <button id="btnLogout" style="padding:10px">Cerrar sesión</button>
      <hr />
      <p>✅ Panel listo. (Aquí va tu dashboard / CRUD)</p>
    </div>
  `;

  document.getElementById("btnLogout").onclick = async () => {
    await signOut(auth);
  };
}

onAuthStateChanged(auth, (user) => {
  if (user) renderApp(user);
  else renderLogin();
});
