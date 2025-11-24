/* carrito.js - gestión completa del carrito con LocalStorage
   Funciones requeridas:
   - cargarCarrito()
   - mostrarCarrito()
   - modificarCantidad(productoId, accion)
   - eliminarProducto(productoId)
   - calcularTotal()
   - vaciarCarrito()
   - finalizarCompra()
   - guardarCarrito()
*/

/* Key en localStorage para el carrito */
const CART_KEY = 'petshop_cart';

/* cargarCarrito - obtiene carrito desde LocalStorage */
function cargarCarritoLocal() {
  return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
}

/* guardarCarrito */
function guardarCarritoLocal(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  // actualizar contador si existe
  const counter = document.getElementById('cartCount');
  if (counter) counter.textContent = cart.reduce((acc,i)=> acc + i.cantidad, 0);
}

/* agregarProductoAlCarrito - público para productos.js */
function agregarProductoAlCarrito(producto) {
  const cart = cargarCarritoLocal();
  const existing = cart.find(i => i.id === producto.id);
  if (existing) {
    if (existing.cantidad < producto.stock) {
      existing.cantidad += 1;
    } else {
      mostrarNotificacion('No hay suficiente stock', 'warning');
      return;
    }
  } else {
    cart.push({ id: producto.id, nombre: producto.nombre, precio: producto.precio, imagen: producto.imagen, cantidad: 1, stock: producto.stock });
  }
  guardarCarritoLocal(cart);
  // animación simple del icono de carrito
  const cartIcon = document.querySelector('a[href="carrito.html"]');
  if (cartIcon) {
    cartIcon.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }], { duration: 300 });
  }
}

/* mostrarCarrito - renderiza la página carrito.html */
function mostrarCarrito() {
  const root = document.getElementById('cartContent');
  if (!root) return;
  const cart = cargarCarritoLocal();
  root.innerHTML = '';

  if (!cart.length) {
    root.innerHTML = `<div class="empty-msg">Tu carrito está vacío.<br><a href="productos.html" class="btn btn-link mt-3">Ir a la tienda</a></div>`;
    return;
  }

  // items list
  const list = document.createElement('div');
  cart.forEach(item => {
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <img src="${item.imagen}" alt="${escapeHtml(item.nombre)}" />
      <div class="flex-grow-1">
        <div class="fw-bold">${escapeHtml(item.nombre)}</div>
        <div class="text-muted small">${formatearPrecio(item.precio)} c/u</div>
      </div>
      <div class="d-flex align-items-center gap-2">
        <button class="btn btn-outline-secondary counter-btn btn-decrease" data-id="${item.id}">-</button>
        <div class="px-2">${item.cantidad}</div>
        <button class="btn btn-outline-secondary counter-btn btn-increase" data-id="${item.id}">+</button>
      </div>
      <div class="ms-3 text-end">
        <div class="fw-bold">${formatearPrecio(item.precio * item.cantidad)}</div>
        <button class="btn btn-sm btn-link text-danger btn-remove" data-id="${item.id}">Eliminar</button>
      </div>
    `;
    list.appendChild(div);
  });

  // summary
  const subtotal = calcularSubtotal(cart);
  const envio = calcularEnvio(subtotal);
  const total = subtotal + envio;

  const summary = document.createElement('div');
  summary.className = 'summary mt-3';
  summary.innerHTML = `
    <div class="d-flex justify-content-between"><div>Subtotal</div><div>${formatearPrecio(subtotal)}</div></div>
    <div class="d-flex justify-content-between mt-2"><div>Envío</div><div>${envio === 0 ? 'Gratis' : formatearPrecio(envio)}</div></div>
    <hr>
    <div class="d-flex justify-content-between total"><div>Total</div><div>${formatearPrecio(total)}</div></div>
  `;

  root.appendChild(list);
  root.appendChild(summary);

  // listeners para botones
  root.querySelectorAll('.btn-increase').forEach(btn => {
    btn.addEventListener('click', () => modificarCantidad(parseInt(btn.dataset.id), 'aumentar'));
  });
  root.querySelectorAll('.btn-decrease').forEach(btn => {
    btn.addEventListener('click', () => modificarCantidad(parseInt(btn.dataset.id), 'disminuir'));
  });
  root.querySelectorAll('.btn-remove').forEach(btn => {
    btn.addEventListener('click', () => eliminarProducto(parseInt(btn.dataset.id)));
  });

  // acciones vaciar y finalizar (si existen en DOM)
  const vaciar = document.getElementById('vaciarBtn');
  if (vaciar) vaciar.onclick = vaciarCarrito;

  const finalizar = document.getElementById('finalizarBtn');
  if (finalizar) finalizar.onclick = finalizarCompra;
}

/* modificarCantidad */
function modificarCantidad(productoId, accion) {
  const cart = cargarCarritoLocal();
  const item = cart.find(i => i.id === productoId);
  if (!item) return;
  if (accion === 'aumentar') {
    if (item.cantidad < item.stock) item.cantidad++;
    else return mostrarNotificacion('No hay más stock', 'warning');
  } else {
    item.cantidad = Math.max(1, item.cantidad - 1);
  }
  guardarCarritoLocal(cart);
  mostrarCarrito();
  mostrarNotificacion('Carrito actualizado', 'info');
}

/* eliminarProducto */
function eliminarProducto(productoId) {
  let cart = cargarCarritoLocal();
  cart = cart.filter(i => i.id !== productoId);
  guardarCarritoLocal(cart);
  mostrarCarrito();
  mostrarNotificacion('Producto eliminado', 'warning');
}

/* calcularSubtotal */
function calcularSubtotal(cart) {
  return cart.reduce((acc, i) => acc + i.precio * i.cantidad, 0);
}

/* calcularEnvio - ejemplo simple: gratis si subtotal >= 50 */
function calcularEnvio(subtotal) {
  if (subtotal === 0) return 0;
  return subtotal >= 50 ? 0 : 5.99;
}

/* vaciarCarrito */
function vaciarCarrito() {
  if (!confirm('¿Deseas vaciar el carrito?')) return;
  guardarCarritoLocal([]);
  mostrarCarrito();
  mostrarNotificacion('Carrito vaciado', 'info');
}

/* finalizarCompra */
function finalizarCompra() {
  const cart = cargarCarritoLocal();
  if (!cart.length) return mostrarNotificacion('El carrito está vacío', 'warning');

  // aquí se simula la compra: limpiar carrito y mostrar mensaje
  guardarCarritoLocal([]);
  mostrarCarrito();
  mostrarNotificacion('¡Compra finalizada! Gracias por tu pedido.', 'success');
  // redirigir a productos
  setTimeout(()=> window.location.href = 'productos.html', 1500);
}

/* escape html simple para seguridad en nombres */
function escapeHtml(text) {
  return text.replace(/[&<>"']/g, function (m) {
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m];
  });
}

/* init: si estamos en carrito.html renderiza */
document.addEventListener('DOMContentLoaded', () => {
  mostrarCarrito();
  // actualizar contador (si se carga desde otras páginas)
  const counter = document.getElementById('cartCount');
  if (counter) {
    const cart = cargarCarritoLocal();
    counter.textContent = cart.reduce((acc,i)=> acc + i.cantidad, 0);
  }
});
