/* auth.js - lógica de registro, login y sesión usando LocalStorage
   Dependencias: main.js para utilidades como mostrarNotificacion y validarCorreo.
*/

// Keys en LocalStorage
const USERS_KEY = 'petshop_users';
const SESSION_KEY = 'petshop_session';

// --- UTILIDADES LOCALES ---
function obtenerUsuarios() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
}

function guardarUsuarios(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Validaciones básicas
function validarEmail(email) {
  // simple regex
  return /\S+@\S+\.\S+/.test(email);
}

function validarPassword(password) {
  return password && password.length >= 6;
}

// --- FUNCIONES REQUERIDAS ---
function registrarUsuario(nombre, email, password) {
  const usuarios = obtenerUsuarios();
  // ver si email ya existe
  if (usuarios.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    return { ok: false, mensaje: 'El email ya está registrado.' };
  }
  const nuevo = { id: Date.now(), nombre, email, password };
  usuarios.push(nuevo);
  guardarUsuarios(usuarios);
  return { ok: true, mensaje: 'Registro exitoso.' };
}

function loginUsuario(email, password) {
  const usuarios = obtenerUsuarios();
  const user = usuarios.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (!user) {
    return { ok: false, mensaje: 'Credenciales incorrectas.' };
  }
  // guardar sesión (simple)
  localStorage.setItem(SESSION_KEY, JSON.stringify({ id: user.id, nombre: user.nombre, email: user.email }));
  return { ok: true, mensaje: 'Login exitoso.' };
}

function verificarSesion() {
  return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
}

function cerrarSesion() {
  localStorage.removeItem(SESSION_KEY);
  // redirigir a login
  window.location.href = 'login.html';
}

// --- Interacción con formularios (si la página contiene los formularios) ---
document.addEventListener('DOMContentLoaded', () => {
  // REGISTER
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nombre = document.getElementById('name').value.trim();
      const email = document.getElementById('emailReg').value.trim();
      const password = document.getElementById('passwordReg').value;
      const confirm = document.getElementById('confirmPassword').value;

      // Validaciones en tiempo real simples
      if (!nombre) return mostrarNotificacion('Ingrese su nombre', 'danger');
      if (!validarEmail(email)) return mostrarNotificacion('Email inválido', 'danger');
      if (!validarPassword(password)) return mostrarNotificacion('La contraseña debe tener al menos 6 caracteres', 'danger');
      if (password !== confirm) return mostrarNotificacion('Las contraseñas no coinciden', 'danger');

      const res = registrarUsuario(nombre, email, password);
      if (!res.ok) return mostrarNotificacion(res.mensaje, 'danger');

      mostrarNotificacion('Registro exitoso. Redirigiendo...', 'success');
      setTimeout(() => window.location.href = 'login.html', 900);
    });
  }

  // LOGIN
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      if (!validarEmail(email)) return mostrarNotificacion('Email inválido', 'danger');
      if (!validarPassword(password)) return mostrarNotificacion('Contraseña inválida', 'danger');

      const res = loginUsuario(email, password);
      if (!res.ok) return mostrarNotificacion(res.mensaje, 'danger');

      mostrarNotificacion('Bienvenido. Redirigiendo a la tienda...', 'success');
      setTimeout(() => window.location.href = 'productos.html', 700);
    });
  }

  // Si hay botón de cerrar sesión (ej. en la navbar)
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', cerrarSesion);
  }
});
