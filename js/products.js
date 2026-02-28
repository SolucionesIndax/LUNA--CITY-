// LUNA CITY - PRODUCT DATA MANAGER
const ProductManager = {
    async getAll() {
        try {
            // Check localStorage first (for admin overrides)
            const local = localStorage.getItem('lc_catalog');
            if (local) return JSON.parse(local);

            // Otherwise load from static JSON
            const response = await fetch('data/products.json');
            const data = await response.json();

            // Sync with localStorage if empty
            if (!localStorage.getItem('lc_catalog')) {
                localStorage.setItem('lc_catalog', JSON.stringify(data));
            }

            return data;
        } catch (error) {
            console.error("Error loading products:", error);
            return [];
        }
    },

    async getById(id) {
        const products = await this.getAll();
        return products.find(p => p.id == id);
    },

    async getByCategory(category) {
        const products = await this.getAll();
        return products.filter(p => p.category === category);
    }
};

window.ProductManager = ProductManager;
