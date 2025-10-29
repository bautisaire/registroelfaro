let tipoCliente = null;
let productos = [];
let cantidades = {};

// --- Pantalla inicial para elegir tipo de cliente ---
function mostrarSelector() {
  document.getElementById('contenido').innerHTML = `
    <div id="selectorCliente">
      <h2>Selecciona el tipo de pedido</h2>
      <button id="clienteBtn" onclick="iniciarApp('cliente')">Cliente directo</button>
      <button id="negocioBtn" onclick="iniciarApp('negocio')">Negocio / Despensa</button>
    </div>
  `;
}
function mostrarPedidos() {
  const pedidosGuardados = JSON.parse(localStorage.getItem('pedidos')) || [];
  const lista = document.getElementById('listaPedidos');
  lista.innerHTML = '';

  pedidosGuardados.forEach((p) => {
    const div = document.createElement('div');
    div.style = "border:1px solid #ccc; padding:10px; margin:10px 0; border-radius:10px; background:white;";
    div.innerHTML = `
      <b>🕒 ${p.fecha}</b><br>
      Total: $${p.total}<br>
      <button onclick="verPedido(${p.id})">👁 Ver</button>
      <button onclick="borrarPedido(${p.id})">🗑 Borrar</button>
    `;
    lista.appendChild(div);
  });
}
mostrarSelector();

// --- Inicia la app con los precios correctos ---
function iniciarApp(tipo) {
  tipoCliente = tipo;
  cargarApp();

}

function cargarApp() {
  productos = [
    { nombre: "Frola                    ", precioCliente: 7000, precioNegocio: 5000, imagen: "./src/frola.jpg" },
    { nombre: "Alfajores de maicena x6  ", precioCliente: 6000, precioNegocio: 4500, imagen: "./src/maicena.jpg" },
    { nombre: "Alfajores de chocolate x6", precioCliente: 7000, precioNegocio: 5500, imagen: "./src/alf.chocolate.jpg" },
    { nombre: "Matera                   ", precioCliente: 6000, precioNegocio: 4000, imagen: "./src/matera.jpg" },
    { nombre: "Pepas 250g               ", precioCliente: 4000, precioNegocio: 2700, imagen: "./src/pepas.jpg" },
    { nombre: "Frolita                  ", precioCliente: 1500, precioNegocio: 1100, imagen: "./src/frolita.jpg" },
    { nombre: "Frolitas x2              ", precioCliente: 3500, precioNegocio: 2700, imagen: "./src/frolitas.jpg" },
    { nombre: "Tofi x2                  ", precioCliente: 4300, precioNegocio: 3000, imagen: "./src/tofi.jpg" },
    { nombre: "Pote de alfajorcitos x18 ", precioCliente: 6000, precioNegocio: 4500, imagen: "./src/alfajorcitosmaicena.jpg" },
    { nombre: "Prepizza                 ", precioCliente: 1500, precioNegocio: 1000, imagen: "./src/prepizza.jpg" },
    { nombre: "Prepizza x2              ", precioCliente: 2700, precioNegocio: 1900, imagen: "./src/prepizza.jpg" },
    { nombre: "Pan de hambur            ", precioCliente: 2500, precioNegocio: 1800, imagen: "./src/hambur.jpg" },
    { nombre: "Pan de panchos           ", precioCliente: 2500, precioNegocio: 1800, imagen: "./src/panchos.jpg" },
    { nombre: "Fajitas                  ", precioCliente: 1300, precioNegocio: 900, imagen: "./src/fajitas.jpg" },
  ];

  const contenedorHTML = `
  <div id="formCliente">
    <label required for="nombreCliente" style="font-weight:bold; font-size:18px; color:white;">Nombre del cliente:</label>
    <input type="text" id="nombreCliente" placeholder="Ej: Juan Pérez" 
      style="padding:8px; border-radius:8px; border:none; width:80%; max-width:300px; margin:10px;">
  </div>

  <div id="productos"></div>
  <div id="totalProd">Total productos: 0</div>
  <div id="total">Total: $0</div>

  <button id="compartir" onclick="compartirPedido()">📤 Enviar</button>
`;
  document.getElementById('contenido').innerHTML = contenedorHTML;

  const contenedor = document.getElementById('productos');
  const totalEl = document.getElementById('total');
  const totalProd = document.getElementById('totalProd');

  productos.forEach((p, i) => {
    cantidades[i] = 0;
    const precio = tipoCliente === "negocio" ? p.precioNegocio : p.precioCliente;
    const div = document.createElement('div');
    div.className = 'producto';
    div.innerHTML = `
   <img src="${p.imagen}" alt="${p.nombre}">
  <div class="info">
    <div class="nombre">${p.nombre}</div>
    <div class="precio">Precio: $${precio}</div>
    <div class="subtotal" id="subtotal${i}">Subtotal: $0</div>
  </div>
  <div class="controles">
    <button onclick="cambiar(${i}, -1)">−</button>
    <div class="cantidad" id="cant${i}">0</div>
    <button onclick="cambiar(${i}, 1)">+</button>
  </div>
    `;



    contenedor.appendChild(div);
  });

  window.cambiar = function (i, delta) {
    cantidades[i] = Math.max(0, cantidades[i] + delta);
    document.getElementById('cant' + i).textContent = cantidades[i];
    actualizarTotal();
  };

  function actualizarTotal() {
    let total = 0;
    let totalpedidos = 0;
    productos.forEach((p, i) => {
      const precio = tipoCliente === "negocio" ? p.precioNegocio : p.precioCliente;
      const subtotal = precio * cantidades[i];
      total += subtotal;
      totalpedidos += cantidades[i];
      document.getElementById('subtotal' + i).textContent = "Subtotal: $" + subtotal.toLocaleString();
    });
    totalEl.textContent = "Total: $" + total.toLocaleString();
    totalProd.textContent = "Total productos: " + totalpedidos.toLocaleString();
  }



  window.compartirPedido = function () {
    const nombreCliente = document.getElementById("nombreCliente").value.trim();

    if (!nombreCliente) {
      alert("⚠️ Por favor, ingresa el nombre del cliente antes de enviar el pedido.");
      return;
    }

    let total = 0;
    const productosPedido = [];

    productos.forEach((p, i) => {
      const cant = cantidades[i];
      if (cant > 0) {
        const precio = tipoCliente === "negocio" ? p.precioNegocio : p.precioCliente;
        const subtotal = precio * cant;
        total += subtotal;
        productosPedido.push({ nombre: p.nombre, cantidad: cant, precio, subtotal });
      }
    });

    if (productosPedido.length === 0) {
      alert("⚠️ No seleccionaste ningún producto.");
      return;
    }

    // 🚀 Enviar pedido al backend (Railway)
    fetch("localhost:3000/api/pedidos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombreCliente,
        tipoCliente,
        productos: productosPedido,
        total,
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Error en la respuesta del servidor");
        return res.json();
      })
      .then((data) => {
        alert("📨 Pedido enviado y guardado correctamente");
        console.log("✅ Respuesta del servidor:", data);
        location.reload();
      })
      .catch((err) => {
        console.error("❌ Error al enviar pedido:", err);
        alert("❌ No se pudo enviar el pedido. Ver consola.");
      });
  };
  window.guardarPedido = function () {
    const pedidosGuardados = JSON.parse(localStorage.getItem('pedidos')) || [];
    let total = 0;
    const productosPedido = [];

    productos.forEach((p, i) => {
      const cant = cantidades[i];
      if (cant > 0) {
        const precio = tipoCliente === "negocio" ? p.precioNegocio : p.precioCliente;
        const subtotal = precio * cant;
        total += subtotal;
        productosPedido.push({ nombre: p.nombre, cantidad: cant, precio, subtotal });
      }
    });

    const nuevoPedido = {
      id: Date.now(),
      fecha: new Date().toLocaleString(),
      productos: productosPedido,
      total,
    };

    pedidosGuardados.push(nuevoPedido);
    localStorage.setItem('pedidos', JSON.stringify(pedidosGuardados));

    alert('✅ Pedido guardado localmente');
    mostrarPedidos();
  }


  window.verPedido = function (id) {
    const pedidos = JSON.parse(localStorage.getItem('pedidos')) || [];
    const pedido = pedidos.find(p => p.id === id);
    if (!pedido) return alert('Pedido no encontrado');
    let detalle = '';
    pedido.productos.forEach(pr => {
      detalle += `${pr.cantidad}x ${pr.nombre} ($${pr.precio}) = $${pr.subtotal}\n`;
    });
    alert(`🧾 Pedido del ${pedido.fecha}\n\n${detalle}\n\n💰 Total: $${pedido.total}`);
  }

  window.borrarPedido = function (id) {
    if (!confirm('¿Seguro que deseas eliminar este pedido?')) return;
    let pedidos = JSON.parse(localStorage.getItem('pedidos')) || [];
    pedidos = pedidos.filter(p => p.id !== id);
    localStorage.setItem('pedidos', JSON.stringify(pedidos));
    mostrarPedidos();
  }

}



