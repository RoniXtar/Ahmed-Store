
import "./common.js";
import { auth, db } from "./firebase.js";
import { ADMIN_EMAILS } from "./config.js";
import { uploadProductImage } from "./imageUpload.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
    collection,
    addDoc,
    getDocs,
    doc,
    updateDoc,
    deleteDoc,
    getDoc,
    serverTimestamp,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

import {
    money,
    escapeHTML
} from "./common.js";

const form = document.getElementById("product-form");
const list = document.getElementById("admin-products");
const msg = document.getElementById("product-message");

let ready = false;

const allowed = u =>
    u &&
    ADMIN_EMAILS.map(x => x.toLowerCase())
        .includes((u.email || "").toLowerCase());

onAuthStateChanged(auth, u => {
    if (!allowed(u)) {
        location.href = "login.html";
        return;
    }

    ready = true;
    load();
});


// LOAD PRODUCTS
async function load() {
    try {
        const s = await getDocs(
            query(
                collection(db, "products"),
                orderBy("createdAt", "desc")
            )
        );

        list.innerHTML = s.empty
            ? '<div class="empty-state">No products yet. Add your first product above.</div>'
            : s.docs.map(d => {
                const p = d.data();

                return `
                <div class="admin-product-row">

                    <img
                        src="${escapeHTML(p.imageUrl || '')}"
                        alt="${escapeHTML(p.name || 'Product')}"
                    >

                    <div>
                        <b>${escapeHTML(p.name)}</b>
                        <p>
                            ${escapeHTML(p.category || '')}
                            · ${money(p.price)}
                            · Stock ${p.stock || 0}
                        </p>
                    </div>

                    <div class="row-actions">
                        <button data-edit="${d.id}">Edit</button>
                        <button class="danger" data-delete="${d.id}">
                            Delete
                        </button>
                    </div>

                </div>
                `;
            }).join("");

        list.querySelectorAll("[data-edit]").forEach(b => {
            b.onclick = () => edit(b.dataset.edit);
        });

        list.querySelectorAll("[data-delete]").forEach(b => {
            b.onclick = () => remove(b.dataset.delete);
        });

    } catch (e) {
        list.textContent = "Could not load products.";
        console.error(e);
    }
}


// SAVE PRODUCT
form.addEventListener("submit", async e => {
    e.preventDefault();

    if (!ready) return;

    const btn = form.querySelector('[type="submit"]');

    btn.disabled = true;
    msg.textContent = "Saving product...";

    try {
        const d = Object.fromEntries(
            new FormData(form).entries()
        );

        const file = form.elements.image.files[0];

        let imageUrl = d.currentImage || "";
        let imagePath = d.imagePath || "";

        // CLOUDINARY IMAGE UPLOAD
        if (file) {
            msg.textContent = "Uploading image...";

            imageUrl = await uploadProductImage(file);

            // New images are hosted on Cloudinary
            imagePath = "";
        }

        const data = {
            name: d.name.trim(),
            price: Number(d.price),
            category: d.category,
            stock: Number(d.stock) || 0,
            description: d.description.trim(),

            imageUrl,
            imagePath,

            featured: form.elements.featured.checked,

            updatedAt: serverTimestamp()
        };

        if (d.id) {
            await updateDoc(
                doc(db, "products", d.id),
                data
            );
        } else {
            await addDoc(
                collection(db, "products"),
                {
                    ...data,
                    createdAt: serverTimestamp()
                }
            );
        }

        form.reset();

        form.elements.id.value = "";

        const ci = form.querySelector('[name="currentImage"]');
        if (ci) ci.value = "";

        const ip = form.querySelector('[name="imagePath"]');
        if (ip) ip.value = "";

        document.getElementById("product-form-title")
            .textContent = "Add a product";

        msg.textContent = "Product saved successfully!";

        await load();

    } catch (err) {
        msg.textContent =
            err.message || "Could not save product.";

        console.error(err);

    } finally {
        btn.disabled = false;
    }
});


// EDIT PRODUCT
async function edit(id) {
    try {
        const s = await getDoc(doc(db, "products", id));

        if (!s.exists()) return;

        const p = s.data();

        form.elements.id.value = id;
        form.elements.name.value = p.name || "";
        form.elements.price.value = p.price || "";
        form.elements.category.value = p.category || "Men";
        form.elements.stock.value = p.stock ?? 0;
        form.elements.description.value = p.description || "";

        form.elements.featured.checked = !!p.featured;
        form.elements.image.value = "";

        let hidden = form.querySelector('[name="currentImage"]');

        if (!hidden) {
            hidden = document.createElement("input");
            hidden.type = "hidden";
            hidden.name = "currentImage";
            form.append(hidden);
        }

        hidden.value = p.imageUrl || "";

        let path = form.querySelector('[name="imagePath"]');

        if (!path) {
            path = document.createElement("input");
            path.type = "hidden";
            path.name = "imagePath";
            form.append(path);
        }

        path.value = p.imagePath || "";

        document.getElementById("product-form-title")
            .textContent = "Edit product";

        form.scrollIntoView({
            behavior: "smooth"
        });

    } catch (e) {
        alert("Could not open product: " + e.message);
    }
}


// DELETE PRODUCT
async function remove(id) {
    if (!confirm("Delete this product?")) return;

    try {
        await deleteDoc(doc(db, "products", id));

        await load();

        msg.textContent = "Product deleted successfully.";

    } catch (e) {
        alert("Could not delete product: " + e.message);
    }
}


// CANCEL EDIT
document.getElementById("cancel-edit")
    .addEventListener("click", () => {

        form.reset();

        form.elements.id.value = "";

        const ci = form.querySelector('[name="currentImage"]');
        if (ci) ci.value = "";

        const ip = form.querySelector('[name="imagePath"]');
        if (ip) ip.value = "";

        document.getElementById("product-form-title")
            .textContent = "Add a product";

        msg.textContent = "";
    });
