
/* formatearPrecio (USD / o moneda) */
function formatearPrecio(precio) {
  // usa Intl para formato, adaptar a moneda local si se desea
  return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', maximumFractionDigits: 2 }).format(precio);
}

/* mostrarNotificacion - usa toasts simples de Bootstrap o fallback */
function mostrarNotificacion(mensaje, tipo = 'info') {
  // Crear un toast simple en el DOM (no requiere bootstrap JS pero lo usa si está)
  const containerId = 'notiContainer';
  let container = document.getElementById(containerId);
  if (!container) {
    container = document.createElement('div');
    container.id = containerId;
    container.style.position = 'fixed';
    container.style.right = '16px';
    container.style.top = '16px';
    container.style.zIndex = '9999';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast align-items-center text-bg-${mapTipo(tipo)} border-0 show`;
  toast.style.minWidth = '220px';
  toast.style.marginTop = '8px';
  toast.setAttribute('role', 'alert');

  toast.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">${mensaje}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" aria-label="Close"></button>
    </div>
  `;

  container.appendChild(toast);

  // cerrar
  toast.querySelector('.btn-close').addEventListener('click', () => toast.remove());
  // auto-remover
  setTimeout(()=> toast.remove(), 3200);
}

function mapTipo(tipo) {
  switch (tipo) {
    case 'success': return 'success';
    case 'danger': return 'danger';
    case 'warning': return 'warning';
    case 'info': return 'info';
    default: return 'secondary';
  }
}

/* validarFormulario simple (por si se requiere) */
function validarFormulario(form) {
  // disparar validaciones HTML5
  if (!form) return false;
  if (!form.checkValidity()) {
    form.classList.add('was-validated');
    return false;
  }
  return true;
}
