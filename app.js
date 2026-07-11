// DATA SET DE VEHÍCULOS EXCLUSIVOS
const vehicles = [
    { id: 1, type: 'Auto', brand: 'Ferrari', model: 'Roma Spider', price: 295000, rentPrice: 1200, img: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=600&q=80' },
    { id: 2, type: 'Auto', brand: 'Porsche', model: '911 GT3 RS', price: 260000, rentPrice: 950, img: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=600&q=80' },
    { id: 3, type: 'Moto', brand: 'Ducati', model: 'Panigale V4 R', price: 45000, rentPrice: 350, img: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80' },
    { id: 4, type: 'Auto', brand: 'Aston Martin', model: 'Vantage', price: 190000, rentPrice: 800, img: 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=600&q=80' },
    { id: 5, type: 'Moto', brand: 'BMW Motorrad', model: 'M 1000 RR', price: 38000, rentPrice: 300, img: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80' },
    { id: 6, type: 'Auto', brand: 'Lamborghini', model: 'Huracán Tecnica', price: 310000, rentPrice: 1300, img: 'https://images.unsplash.com/photo-1621135802920-133df287f89c?auto=format&fit=crop&w=600&q=80' }
];

// ESTADO DE LA SPA
let cart = [];
let currentVehicleForRent = null;
let bsRentModal = null;

// INICIALIZACIÓN DE LA SPA
document.addEventListener('DOMContentLoaded', () => {
    bsRentModal = new bootstrap.Modal(document.getElementById('rentModal'));
    renderCatalog(vehicles);
    setupSearch();
    setupRentCalculators();
    
    // Vinculación de botón de checkout para el PDF
    document.getElementById('btn-checkout').addEventListener('click', processCheckout);
});

// RENDERIZAR MÓDULO DE CATÁLOGO
function renderCatalog(items) {
    const container = document.getElementById('catalog-container');
    container.innerHTML = '';
    
    if(items.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center my-5 text-muted">
                <i class="bi bi-exclamation-circle fs-2"></i>
                <p class="mt-2">No se encontraron vehículos que coincidan.</p>
            </div>`;
        return;
    }

    items.forEach(v => {
        const card = document.createElement('div');
        card.className = 'col';
        card.innerHTML = `
            <div class="vehicle-card">
                <div class="vehicle-img-wrapper">
                    <span class="badge-type">${v.type}</span>
                    <img src="${v.img}" alt="${v.brand} ${v.model}" loading="lazy">
                </div>
                <div class="p-4 d-flex flex-column flex-grow-1">
                    <h4 class="fw-bold mb-1">${v.brand}</h4>
                    <p class="text-secondary mb-3">${v.model}</p>
                    <div class="mt-auto">
                        <div class="d-flex justify-content-between mb-2 small text-secondary">
                            <span>Compra: <b class="text-white">$${v.price.toLocaleString()}</b></span>
                            <span>Alquiler: <b class="text-warning">$${v.rentPrice}/día</b></span>
                        </div>
                        <div class="row g-2 mt-2">
                            <div class="col-6">
                                <button class="btn btn-gold btn-sm w-100 py-2" onclick="addToCart(${v.id}, 'compra')">Comprar</button>
                            </div>
                            <div class="col-6">
                                <button class="btn btn-outline-gold btn-sm w-100 py-2" onclick="openRentModal(${v.id})">Alquilar</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

// BUSCADOR EN TIEMPO REAL REACtIVO
function setupSearch() {
    const searchInput = document.getElementById('realtime-search');
    searchInput.addEventListener('input', (e) => {
        const criteria = e.target.value.toLowerCase().trim();
        const filtered = vehicles.filter(v => 
            v.brand.toLowerCase().includes(criteria) || 
            v.model.toLowerCase().includes(criteria) || 
            v.type.toLowerCase().includes(criteria)
        );
        renderCatalog(filtered);
    });
}

// CONTROLADORES DE CARRITO INTELIGENTE
function addToCart(vehicleId, mode, options = {}) {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    const cartId = mode === 'alquiler' ? `${vehicle.id}-rent-${Date.now()}` : `${vehicle.id}-buy`;
    
    let itemPrice = mode === 'compra' ? vehicle.price : (vehicle.rentPrice * options.days);

    cart.push({
        cartId,
        ...vehicle,
        mode,
        options,
        finalPrice: itemPrice
    });

    updateCartUI();
}

function removeFromCart(cartId) {
    cart = cart.filter(item => item.cartId !== cartId);
    updateCartUI();
}

function updateCartUI() {
    document.getElementById('cart-count').innerText = cart.length;
    const container = document.getElementById('cart-items-container');
    container.innerHTML = '';

    let total = 0;

    cart.forEach(item => {
        total += item.finalPrice;
        const div = document.createElement('div');
        div.className = `d-flex align-items-center justify-content-between p-3 mb-2 rounded bg-dark border-start border-3 ${item.mode === 'compra' ? 'border-success' : 'border-warning'}`;
        div.innerHTML = `
            <div class="me-2">
                <h6 class="mb-0 fw-bold">${item.brand} ${item.model}</h6>
                <small class="text-capitalize text-secondary badge bg-black mt-1">${item.mode}</small>
                ${item.mode === 'alquiler' ? `<div style="font-size:0.75rem" class="text-warning mt-1">${item.options.days} días (${item.options.start} al ${item.options.end})</div>` : ''}
            </div>
            <div class="text-end">
                <span class="d-block fw-bold text-white">$${item.finalPrice.toLocaleString()}</span>
                <button class="btn p-0 text-danger btn-sm" onclick="removeFromCart('${item.cartId}')"><i class="bi bi-trash"></i></button>
            </div>
        `;
        container.appendChild(div);
    });

    document.getElementById('cart-total').innerText = `$${total.toLocaleString()}`;
}

// CONFIGURACIONES Y CÁLCULOS DE MODAL DE ALQUILER
function openRentModal(id) {
    currentVehicleForRent = vehicles.find(v => v.id === id);
    document.getElementById('modal-vehicle-img').src = currentVehicleForRent.img;
    document.getElementById('modal-vehicle-name').innerText = `${currentVehicleForRent.brand} ${currentVehicleForRent.model}`;
    document.getElementById('modal-vehicle-rate').innerText = `Tarifa Premium: $${currentVehicleForRent.rentPrice} USD por día`;
    
    document.getElementById('rent-form').reset();
    document.getElementById('calc-days').innerText = '0';
    document.getElementById('calc-subtotal').innerText = '$0';
    
    bsRentModal.show();
}

function setupRentCalculators() {
    const startInput = document.getElementById('rent-start');
    const endInput = document.getElementById('rent-end');

    const calculate = () => {
        if (startInput.value && endInput.value && currentVehicleForRent) {
            const start = new Date(startInput.value);
            const end = new Date(endInput.value);
            const diffTime = end - start;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays > 0) {
                const subtotal = diffDays * currentVehicleForRent.rentPrice;
                document.getElementById('calc-days').innerText = diffDays;
                document.getElementById('calc-subtotal').innerText = `$${subtotal.toLocaleString()}`;
            } else {
                document.getElementById('calc-days').innerText = '0';
                document.getElementById('calc-subtotal').innerText = '$0';
            }
        }
    };

    startInput.addEventListener('change', calculate);
    endInput.addEventListener('change', calculate);

    document.getElementById('btn-confirm-rent').addEventListener('click', () => {
        const days = parseInt(document.getElementById('calc-days').innerText);
        if (days > 0) {
            addToCart(currentVehicleForRent.id, 'alquiler', {
                start: startInput.value,
                end: endInput.value,
                days: days
            });
            bsRentModal.hide();
        } else {
            alert('Por favor verifique las fechas seleccionadas.');
        }
    });
}

// MOTOR DE PROCESAMIENTO: GENERACIÓN DE FACTURAS Y CONTRATOS PDF
// MOTOR DE PROCESAMIENTO ASÍNCRONO CON CORRECCIÓN DE PÁGINA EN BLANCO
function processCheckout() {
    if (cart.length === 0) {
        alert('Su garaje de selección está vacío.');
        return;
    }

    // Generar HTML de la factura
    let facturaHTML = `
        <html>
        <head>
            <title>Factura Apex Premium</title>
            <link rel="stylesheet" href="styles.css">
        </head>
        <body>
            <h2>Factura Apex Premium</h2>
            <p>Fecha: ${new Date().toLocaleDateString('es-DO')}</p>
            <p>ID Transacción: ${Math.floor(100000 + Math.random() * 900000)}</p>
            <table border="1" cellspacing="0" cellpadding="8">
                <thead>
                    <tr>
                        <th>Marca</th><th>Modelo</th><th>Modo</th><th>Detalle</th><th>Precio</th>
                    </tr>
                </thead>
                <tbody>
    `;

    let totalAmount = 0;
    cart.forEach(item => {
        totalAmount += item.finalPrice;
        facturaHTML += `
            <tr>
                <td>${item.brand}</td>
                <td>${item.model}</td>
                <td>${item.mode}</td>
                <td>${item.mode === 'alquiler' 
                    ? `${item.options.days} días (${item.options.start} al ${item.options.end})` 
                    : 'Compra directa'}</td>
                <td>$${item.finalPrice.toLocaleString()}</td>
            </tr>
        `;
    });

    facturaHTML += `
                </tbody>
            </table>
            <h3>Total: $${totalAmount.toLocaleString()} USD</h3>
        </body>
        </html>
    `;

    // Abrir en nueva ventana
    const facturaWin = window.open('', '_blank');
    facturaWin.document.write(facturaHTML);
    facturaWin.document.close();
}
