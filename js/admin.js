// LUNA CITY - ADMIN CONTROLLER
const Admin = {
    async init() {
        this.renderStats();
        this.renderProducts();
        this.renderOrders();
        this.loadSettings();

        // Escucha de subida de archivos (Base64)
        const fileInput = document.getElementById('p-image-file');
        if (fileInput) {
            fileInput.addEventListener('change', function (e) {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = function (event) {
                        document.getElementById('p-image-base64').value = event.target.result;
                        document.getElementById('p-image-preview').innerText = "Imagen cargada: " + file.name;
                    };
                    reader.readAsDataURL(file);
                }
            });
        }
    },

    loadSettings() {
        const s = window.Store.settings;
        document.getElementById('s-hero-text').value = s.hero_text;
        document.getElementById('s-hero-sub').value = s.hero_sub;
        document.getElementById('s-ig').value = s.ig_handle;
        document.getElementById('s-wa').value = s.whatsapp;
    },

    renderStats() {
        const products = JSON.parse(localStorage.getItem('lc_catalog') || '[]');
        const orders = JSON.parse(localStorage.getItem('lc_orders') || '[]');

        const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
        const totalStock = products.reduce((sum, p) => sum + p.stock, 0);

        document.getElementById('stat-revenue').innerText = `$${totalRevenue.toLocaleString()}.00`;
        document.getElementById('stat-orders').innerText = orders.length;
        document.getElementById('stat-stock').innerText = totalStock;
    },

    async renderProducts() {
        // Obtenemos los productos desde Manager, que ya verifica LocalStorage
        const products = await window.ProductManager.getAll();
        const container = document.getElementById('admin-product-list');
        if (!container) return;

        container.innerHTML = products.map(p => {
            const statusDisplay = p.stock <= 0 ? 'AGOTADO' : 'DISPONIBLE';
            return `
            <tr>
                <td>
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <img src="${p.images[0]}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 5px;">
                        <strong>${p.name}</strong>
                    </div>
                </td>
                <td>${p.category}</td>
                <td>$${p.price}</td>
                <td><input type="number" onchange="Admin.updateStock(${p.id}, this.value)" value="${p.stock}" style="width: 70px; background: #000; border: 1px solid #333; color: white; padding: 5px;"></td>
                <td style="font-size: 0.6rem; color: ${p.stock <= 0 ? '#ff5252' : '#1de9b6'}; font-weight: 800;">${statusDisplay}</td>
                <td>
                    <button onclick="openEditModal(${p.id})" style="background: none; border: none; color: #fff; cursor: pointer; font-size: 0.8rem; margin-right: 15px;"><i class="fa-solid fa-pen"></i></button>
                    <button onclick="Admin.deleteProduct(${p.id})" style="background: none; border: none; color: #ff5252; cursor: pointer; font-size: 0.8rem;"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>
            `;
        }).join('');
    },

    renderOrders() {
        const orders = JSON.parse(localStorage.getItem('lc_orders') || '[]');
        const container = document.getElementById('admin-order-list');
        if (!container) return;

        container.innerHTML = orders.map(o => {
            let badgeClass = 'badge-processing';
            if (o.status.includes('PAGADO')) badgeClass = 'badge-paid';
            if (o.status === 'ENVIADO') badgeClass = 'badge-paid';
            if (o.status === 'ENTREGADO') badgeClass = 'badge-paid';

            return `
            <tr>
                <td style="font-family: monospace;">${o.orderId}</td>
                <td>${o.name}<br><small style="color: #444;">${o.email}</small></td>
                <td>$${o.total}.00</td>
                <td>${new Date(o.date || Date.now()).toLocaleDateString()}</td>
                <td><span class="badge ${badgeClass}">${o.status}</span></td>
                <td>
                    <select onchange="Admin.updateOrderStatus('${o.orderId}', this.value)" style="font-size: 0.6rem; background: #000; color: #fff; border: 1px solid #333;">
                        <option value="PROCESANDO" ${o.status.includes('PROCESANDO') ? 'selected' : ''}>PROCESANDO</option>
                        <option value="PAGADO" ${o.status.includes('PAGADO') ? 'selected' : ''}>PAGADO</option>
                        <option value="ENVIADO" ${o.status === 'ENVIADO' ? 'selected' : ''}>ENVIADO</option>
                        <option value="ENTREGADO" ${o.status === 'ENTREGADO' ? 'selected' : ''}>ENTREGADO</option>
                    </select>
                </td>
            </tr>
            `;
        }).join('');
    },

    updateStock(id, newStock) {
        let products = JSON.parse(localStorage.getItem('lc_catalog') || '[]');
        const p = products.find(i => i.id == id);
        if (p) {
            p.stock = parseInt(newStock);
            p.status = p.stock <= 0 ? 'sold out' : 'available';
            localStorage.setItem('lc_catalog', JSON.stringify(products));
            this.renderStats();
            this.renderProducts();
        }
    },

    updateOrderStatus(orderId, newStatus) {
        let orders = JSON.parse(localStorage.getItem('lc_orders') || '[]');
        const o = orders.find(i => i.orderId === orderId);
        if (o) {
            o.status = newStatus;
            localStorage.setItem('lc_orders', JSON.stringify(orders));
            this.renderOrders();
        }
    },

    deleteProduct(id) {
        if (confirm("¿Estás seguro de eliminar permanentemente este producto?")) {
            let products = JSON.parse(localStorage.getItem('lc_catalog') || '[]');
            products = products.filter(p => p.id != id);
            localStorage.setItem('lc_catalog', JSON.stringify(products));
            this.renderProducts();
            this.renderStats();
        }
    }
};

// Functions Modal (Añadir / Editar)
function openAddModal() {
    document.getElementById('p-edit-id').value = "";
    document.getElementById('p-name').value = "";
    document.getElementById('p-price').value = "";
    document.getElementById('p-cat').value = "";
    document.getElementById('p-stock').value = "";
    document.getElementById('p-desc').value = "";
    document.getElementById('p-image-file').value = "";
    document.getElementById('p-image-base64').value = "";
    document.getElementById('p-image-preview').innerText = "Sin imagen nueva, se usará una por defecto.";

    document.getElementById('modal-title').innerText = "NUEVO PRODUCTO";
    document.getElementById('item-modal').style.display = 'flex';
}

function openEditModal(id) {
    const products = JSON.parse(localStorage.getItem('lc_catalog') || '[]');
    const p = products.find(i => i.id == id);
    if (p) {
        document.getElementById('p-edit-id').value = p.id;
        document.getElementById('p-name').value = p.name;
        document.getElementById('p-price').value = p.price;
        document.getElementById('p-cat').value = p.category;
        document.getElementById('p-stock').value = p.stock;
        document.getElementById('p-desc').value = p.description;

        document.getElementById('p-image-file').value = "";
        document.getElementById('p-image-base64').value = ""; // Vaciamos para saber si sube otra
        document.getElementById('p-image-preview').innerHTML = `Imagen actual guardada. <a href="${p.images[0]}" target="_blank" style="color:#1de9b6">Ver</a>`;

        document.getElementById('modal-title').innerText = "EDITAR PRODUCTO";
        document.getElementById('item-modal').style.display = 'flex';
    }
}

function closeModal() {
    document.getElementById('item-modal').style.display = 'none';
}

function saveProduct() {
    const products = JSON.parse(localStorage.getItem('lc_catalog') || '[]');

    const editId = document.getElementById('p-edit-id').value;
    const name = document.getElementById('p-name').value.trim();
    const price = parseInt(document.getElementById('p-price').value);
    const cat = document.getElementById('p-cat').value.trim();
    const stock = parseInt(document.getElementById('p-stock').value);
    const desc = document.getElementById('p-desc').value.trim();
    const newImageB64 = document.getElementById('p-image-base64').value; // Base64 de la nueva pic

    if (!name || !price || !cat) {
        alert("Por favor, llena los campos básicos (Nombre, Precio, Categoría).");
        return;
    }

    if (editId) {
        // MODO EDICIÓN
        const idx = products.findIndex(p => p.id == editId);
        if (idx !== -1) {
            products[idx].name = name.toUpperCase();
            products[idx].price = price;
            products[idx].category = cat.toUpperCase();
            products[idx].stock = stock;
            products[idx].description = desc;
            products[idx].status = stock <= 0 ? 'sold out' : 'available';

            if (newImageB64 !== "") {
                products[idx].images = [newImageB64];
            }
        }
    } else {
        // MODO NUEVO PRODUCTO
        const newP = {
            id: Date.now(),
            name: name.toUpperCase(),
            price: price,
            category: cat.toUpperCase(),
            stock: stock,
            description: desc,
            sizes: ["S", "M", "L", "XL"],
            images: [newImageB64 !== "" ? newImageB64 : "https://placehold.co/400x533/111/fff?text=NUEVO"],
            status: stock <= 0 ? 'sold out' : 'available'
        };
        products.unshift(newP);
    }

    localStorage.setItem('lc_catalog', JSON.stringify(products));
    Admin.renderProducts();
    Admin.renderStats();
    closeModal();
}

function saveAdminSettings() {
    const newS = {
        hero_text: document.getElementById('s-hero-text').value,
        hero_sub: document.getElementById('s-hero-sub').value,
        ig_handle: document.getElementById('s-ig').value,
        whatsapp: document.getElementById('s-wa').value
    };
    window.Store.updateSettings(newS);
    alert('CONFIGURACIÓN GUARDADA. Reflejado en tiempo real en la tienda.');
}

document.addEventListener('DOMContentLoaded', () => Admin.init());
