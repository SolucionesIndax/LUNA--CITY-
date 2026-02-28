// LUNA CITY - UI COMMON INTERACTIONS
document.addEventListener('DOMContentLoaded', () => {
    // Navbar Scroll Effect
    const nav = document.querySelector('nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    });

    // Simple Smooth Scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Animation on scroll trigger
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('section').forEach(section => observer.observe(section));
});

// Helper to generate dynamic product HTML
function createProductCard(product) {
    const isSoldOut = product.stock <= 0 || product.status === 'sold out';
    return `
        <div class="product-card" data-id="${product.id}">
            <div class="product-image">
                <a href="product.html?id=${product.id}">
                    <img src="${product.images[0]}" alt="${product.name}" onerror="this.src='https://placehold.co/400x533/111/fff?text=${product.name}'">
                </a>
                ${isSoldOut ? `<div style="position: absolute; top: 1rem; right: 1rem; background: #fff; color: #000; padding: 0.3rem 0.8rem; font-size: 0.6rem; font-weight: 800;">AGOTADO</div>` : ''}
            </div>
            <div class="product-info">
                <p style="color: #444; font-size: 0.6rem; letter-spacing: 0.2rem; margin-bottom: 0.5rem; text-transform: uppercase;">${product.category}</p>
                <h3 style="font-size: 0.9rem; margin-bottom: 0.5rem; letter-spacing: 0.1rem;"><a href="product.html?id=${product.id}">${product.name}</a></h3>
                <p style="font-weight: 800;">$${product.price} MXN</p>
                <button class="btn-chrome add-to-cart-grid" data-id="${product.id}" style="width: 100%; padding: 0.8rem; margin-top: 1.5rem; font-size: 0.7rem;" ${isSoldOut ? 'disabled' : ''}>
                    ${isSoldOut ? 'NO DISPONIBLE' : 'AGREGAR A LA BOLSA'}
                </button>
            </div>
        </div>
    `;
}

// Grid-wide event listener for "Add to Bag"
document.addEventListener('click', async (e) => {
    if (e.target.classList.contains('add-to-cart-grid')) {
        const id = e.target.dataset.id;
        const product = await window.ProductManager.getById(id);
        if (product) {
            window.Cart.add(product, product.sizes[0] || 'M');
        }
    }
});
