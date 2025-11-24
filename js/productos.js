/* productos.js - carga productos desde data/productos.json, filtrado y UI
   Requisitos: cargarProductos(), mostrarProductos(), filtrarPorCategoria(), agregarAlCarrito(), actualizarContadorCarrito(), mostrarMensajeAgregado()
*/

const DATA_URL = './data/productos.json'; // Asegurarse de servir con servidor

let ALL_PRODUCTS = [];
let CATEGORIES = [];
let currentCategory = '';
let currentSearch = '';
let currentSort = '';

/* Cargar productos (fetch al JSON) */
async function cargarProductos() {
  try {
    const res = await fetch(DATA_URL);
    if (!res.ok) throw new Error('No se pudo cargar el JSON');
    const data = await res.json();
    ALL_PRODUCTS = data.productos || [];
    CATEGORIES = data.categorias || [];
    generarFiltros();
    mostrarProductos(ALL_PRODUCTS);
    actualizarContadorCarrito();
  } catch (err) {
    console.error(err);
    mostrarNotificacion('Error cargando productos', 'danger');
  }
}

/* Mostrar productos en grid */
function mostrarProductos(productos) {
  const grid = document.getElementById('productosGrid');
  grid.innerHTML = '';
  const template = document.getElementById('cardTemplate');

  if (!productos.length) {
    grid.innerHTML = `<div class="col-12"><p class="text-muted">No hay productos que mostrar.</p></div>`;
    return;
  }

  productos.forEach(p => {
    const clone = template.content.cloneNode(true);
    const col = clone.querySelector('.col-12');
    const card = clone.querySelector('.product-card');
    const img = clone.querySelector('.product-img');
    const name = clone.querySelector('.product-name');
    const desc = clone.querySelector('.product-desc');
    const price = clone.querySelector('.product-price');
    const addBtn = clone.querySelector('.add-btn');
    const destacado = clone.querySelector('.destacado');

    img.src = p.imagen;
    img.alt = p.nombre;
    name.textContent = p.nombre;
    desc.textContent = p.descripcion;
    price.textContent = formatearPrecio(p.precio);
    if (p.destacado) destacado.style.display = 'inline-block';

    // agregar evento
    addBtn.addEventListener('click', () => {
      agregarAlCarrito(p.id);
      // animación: boton rebota
      addBtn.classList.add('scale');
      setTimeout(()=> addBtn.classList.remove('scale'), 250);
    });

    grid.appendChild(clone);
  });
}

/* Genera botones de categorías */
function generarFiltros() {
  const container = document.getElementById('categories');
  container.innerHTML = '';
  // boton "Todos"
  const btnAll = document.createElement('button');
  btnAll.className = 'btn btn-sm btn-outline-secondary active';
  btnAll.textContent = 'Todos';
  btnAll.addEventListener('click', () => { currentCategory=''; filtrarYMostrar(); activarBoton(btnAll); });
  container.appendChild(btnAll);

  CATEGORIES.forEach(c => {
    const btn = document.createElement('button');
    btn.className = 'btn btn-sm btn-outline-secondary';
    btn.textContent = c.nombre;
    btn.dataset.id = c.id;
    btn.addEventListener('click', () => {
      currentCategory = c.id;
      filtrarYMostrar();
      activarBoton(btn);
    });
    container.appendChild(btn);
  });
}

/* Helper para activar estilo en el botón seleccionado */
function activarBoton(btn) {
  document.querySelectorAll('#categories .btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

/* Filtrado por categoria (retorna array filtrado) */
function filtrarPorCategoria(categoria) {
  if (!categoria) return ALL_PRODUCTS;
  return ALL_PRODUCTS.filter(p => p.categoria === categoria);
}

/* Buscar por nombre (simple) */
function buscarProductos(text) {
  if (!text) return ALL_PRODUCTS;
  const t = text.toLowerCase();
  return ALL_PRODUCTS.filter(p => p.nombre.toLowerCase().includes(t));
}

/* Ordenar productos */
function ordenarProductos(productos, orden) {
  if (!orden) return productos;
  const copy = [...productos];
  if (orden === 'precio-asc') copy.sort((a,b)=> a.precio - b.precio);
  if (orden === 'precio-desc') copy.sort((a,b)=> b.precio - a.precio);
  return copy;
}

/* Filtra con category + search + sort y muestra */
function filtrarYMostrar() {
  let res = filtrarPorCategoria(currentCategory);
  if (currentSearch) res = res.filter(p => p.nombre.toLowerCase().includes(currentSearch.toLowerCase()));
  res = ordenarProductos(res, currentSort);
  mostrarProductos(res);
}

/* agregarAlCarrito - delega a carrito.js (función global) */
function agregarAlCarrito(productoId) {
  const producto = ALL_PRODUCTS.find(p => p.id === productoId);
  if (!producto) return mostrarNotificacion('Producto no encontrado', 'danger');
  // usa función global de carrito
  agregarProductoAlCarrito({ id: producto.id, nombre: producto.nombre, precio: producto.precio, imagen: producto.imagen, stock: producto.stock });
  mostrarMensajeAgregado(producto.nombre);
  actualizarContadorCarrito();
}

/* Actualiza contador del carrito (usa carrito.js) */
function actualizarContadorCarrito() {
  const contador = document.getElementById('cartCount');
  if (!contador) return;
  const cart = cargarCarritoLocal();
  const cantidad = cart.reduce((acc,i)=> acc + i.cantidad, 0);
  contador.textContent = cantidad;
}

/* Mensaje al agregar (toast ligero) */
function mostrarMensajeAgregado(nombreProducto) {
  mostrarNotificacion(`${nombreProducto} agregado al carrito`, 'success');
}

/* Eventos de búsqueda y ordenamiento */
document.addEventListener('DOMContentLoaded', () => {
  cargarProductos();

  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearch = e.target.value.trim();
      filtrarYMostrar();
    });
  }

  const sortSelect = document.getElementById('sortSelect');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      filtrarYMostrar();
    });
  }

  // cerrar sesión si existe botón
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('petshop_session');
      window.location.href = 'login.html';
    });
  }
});
