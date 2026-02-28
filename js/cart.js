// LUNA CITY - CART SYSTEM
const Cart = {
    items: JSON.parse(localStorage.getItem('lc_cart')) || [],

    add(product, size = 'M', qty = 1) {
        const existing = this.items.find(i => i.id === product.id && i.size === size);

        if (existing) {
            existing.qty += qty;
        } else {
            this.items.push({
                id: product.id,
                name: product.name,
                price: product.price,
                size: size,
                qty: qty,
                image: product.images[0]
            });
        }

        this.save();
        this.updateCounter();
        this.showNotification(`AGREGADO A LA BOLSA`);
    },

    remove(id, size) {
        this.items = this.items.filter(i => !(i.id === id && i.size === size));
        this.save();
        this.updateCounter();
    },

    updateQty(id, size, delta) {
        const item = this.items.find(i => i.id === id && i.size === size);
        if (item) {
            item.qty += delta;
            if (item.qty <= 0) this.remove(id, size);
        }
        this.save();
        this.updateCounter();
    },

    getTotal() {
        return this.items.reduce((sum, item) => sum + (item.price * item.qty), 0);
    },

    save() {
        localStorage.setItem('lc_cart', JSON.stringify(this.items));
        // Global event for UI sync
        document.dispatchEvent(new CustomEvent('cartUpdated'));
    },

    updateCounter() {
        const counter = document.getElementById('cart-count');
        if (counter) {
            const totalItems = this.items.reduce((sum, i) => sum + i.qty, 0);
            counter.innerText = totalItems;
            counter.style.display = totalItems > 0 ? 'flex' : 'none';
        }
    },

    showNotification(msg) {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed; bottom: 40px; right: 40px; background: #fff; color: #000;
            padding: 1.5rem 3rem; z-index: 10000; font-weight: 900; letter-spacing: 0.1em;
            text-transform: uppercase; animation: slideIn 0.5s ease;
        `;
        toast.innerText = msg;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);

        // Add style if not exists
        if (!document.getElementById('toast-style')) {
            const style = document.createElement('style');
            style.id = 'toast-style';
            style.innerText = `@keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }`;
            document.head.appendChild(style);
        }
    }
};

window.Cart = Cart;
document.addEventListener('DOMContentLoaded', () => Cart.updateCounter());
