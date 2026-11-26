
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { auth } from "./firebase.js";
import { ADMIN_EMAILS } from "./config.js";

const pathPrefix = location.pathname.includes('/admin/') ? '../' : '';

const isAdmin = user =>
    user &&
    ADMIN_EMAILS.map(x => x.toLowerCase())
        .includes((user.email || '').toLowerCase());

// HEADER
const header = document.getElementById('site-header');

if (header) {
    header.innerHTML = `
    <header class="site-header">

        <a class="brand" href="${pathPrefix}index.html">
            AHMED <span>STORE.</span>
        </a>

        <button class="menu-toggle" id="menu-toggle"
            aria-label="Toggle menu">☰</button>

        <nav class="main-nav" id="main-nav">
            <a href="${pathPrefix}index.html">Home</a>
            <a href="${pathPrefix}shop.html">Shop</a>
            <a href="${pathPrefix}about.html">About</a>
            <a href="${pathPrefix}contact.html">Contact</a>
        </nav>

        <div class="header-tools">
            <a href="${pathPrefix}orders.html">My orders</a>

            <a href="${pathPrefix}cart.html">
                Bag (<span id="bag-count">0</span>)
            </a>

            <a id="admin-nav"
               href="${pathPrefix}admin/dashboard.html"
               style="display:none;">
               Dashboard
            </a>
        </div>

    </header>
    `;

    document.getElementById('menu-toggle')
        .addEventListener('click', () => {
            document.getElementById('main-nav')
                .classList.toggle('open');
        });
}

// FOOTER
const footer = document.getElementById('site-footer');

if (footer) {
    footer.innerHTML = `
    <footer class="site-footer">

        <div class="footer-top">

            <div>
                <a class="brand" href="${pathPrefix}index.html">
                    AHMED <span>STORE.</span>
                </a>
                <p>
                    Everyday style, thoughtfully selected.<br>
                    Fashion for every moment.
                </p>
            </div>

            <div>
                <h4>EXPLORE</h4>
                <a href="${pathPrefix}shop.html">Shop all</a><br>
                <a href="${pathPrefix}about.html">Our story</a><br>
                <a href="${pathPrefix}contact.html">Contact</a>
            </div>

            <div>
                <h4>YOUR ACCOUNT</h4>
                <a href="${pathPrefix}cart.html">Shopping bag</a><br>
                <a href="${pathPrefix}orders.html">My orders</a>
            </div>

        </div>

        <div class="footer-bottom">
            © ${new Date().getFullYear()} Ahmed Store · Prices in PKR
        </div>

    </footer>
    `;
}

// CART COUNT
const cart = JSON.parse(
    localStorage.getItem('ahmed_cart') || '[]'
);

const count = cart.reduce((n, x) => n + x.qty, 0);

const badge = document.getElementById('bag-count');

if (badge) badge.textContent = count;


// ADMIN DASHBOARD VISIBILITY
onAuthStateChanged(auth, user => {

    const adminButton = document.getElementById('admin-nav');

    if (!adminButton) return;

    if (isAdmin(user)) {
        adminButton.style.display = 'inline-flex';
        adminButton.textContent = 'Dashboard';
    } else {
        adminButton.style.display = 'none';
    }

});


// COMMON FUNCTIONS

export const money = n =>
    new Intl.NumberFormat('en-PK', {
        style: 'currency',
        currency: 'PKR',
        maximumFractionDigits: 0
    }).format(Number(n) || 0);


export function escapeHTML(s = '') {
    return String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}


export function getCart() {
    return JSON.parse(
        localStorage.getItem('ahmed_cart') || '[]'
    );
}


export function saveCart(items) {
    localStorage.setItem(
        'ahmed_cart',
        JSON.stringify(items)
    );

    const b = document.getElementById('bag-count');

    if (b) {
        b.textContent = items.reduce((n, x) => n + x.qty, 0);
    }
}
