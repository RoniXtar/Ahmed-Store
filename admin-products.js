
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
    orderBy,
    writeBatch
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


// EXCEL BULK PRODUCT UPLOAD
const excelFile = document.getElementById("excel-file");
const excelMessage = document.getElementById("excel-message");
const excelUploadButton = document.getElementById("upload-excel");
const templateButton = document.getElementById("download-template");

function normalizedHeader(value) {
    return String(value ?? "").trim().toLowerCase().replace(/[\s_-]+/g, "");
}

function cell(row, ...names) {
    for (const name of names) {
        const key = normalizedHeader(name);
        if (Object.prototype.hasOwnProperty.call(row, key)) return row[key];
    }
    return "";
}

function excelBoolean(value) {
    return ["true", "yes", "1", "y"].includes(String(value ?? "").trim().toLowerCase());
}

templateButton?.addEventListener("click", () => {
    if (!window.XLSX) {
        excelMessage.textContent = "Excel library could not load. Refresh the page and try again.";
        return;
    }
    const headings = [[
        "name", "price", "category", "stock", "description", "imageUrl", "featured"
    ]];
    const sheet = window.XLSX.utils.aoa_to_sheet(headings);
    sheet["!cols"] = [
        { wch: 28 }, { wch: 14 }, { wch: 18 }, { wch: 12 },
        { wch: 45 }, { wch: 55 }, { wch: 12 }
    ];
    const book = window.XLSX.utils.book_new();
    window.XLSX.utils.book_append_sheet(book, sheet, "Products");
    window.XLSX.writeFile(book, "Ahmed-Store-Product-Template.xlsx");
    excelMessage.textContent = "Excel template downloaded. Fill it and upload it here.";
});

excelUploadButton?.addEventListener("click", async () => {
    const file = excelFile?.files?.[0];
    if (!file) {
        excelMessage.textContent = "Please choose an Excel file first.";
        return;
    }
    if (!window.XLSX) {
        excelMessage.textContent = "Excel library could not load. Refresh the page and try again.";
        return;
    }
    if (file.size > 10 * 1024 * 1024) {
        excelMessage.textContent = "File is too large. Please upload a file under 10 MB.";
        return;
    }

    excelUploadButton.disabled = true;
    templateButton.disabled = true;
    excelMessage.textContent = "Reading Excel file...";

    try {
        const workbook = window.XLSX.read(await file.arrayBuffer(), { type: "array" });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        if (!firstSheet) throw new Error("The Excel file does not contain a worksheet.");

        const rawRows = window.XLSX.utils.sheet_to_json(firstSheet, { defval: "" });
        if (!rawRows.length) throw new Error("The selected worksheet is empty.");
        if (rawRows.length > 5000) throw new Error("Maximum 5,000 products can be uploaded in one file.");

        const rows = rawRows.map((source, index) => {
            const row = {};
            for (const [key, value] of Object.entries(source)) row[normalizedHeader(key)] = value;

            const name = String(cell(row, "name", "product name", "productName")).trim();
            const priceRaw = cell(row, "price", "sale price", "selling price");
            const stockRaw = cell(row, "stock", "quantity", "qty");
            const price = Number(priceRaw);
            const stock = stockRaw === "" ? 0 : Number(stockRaw);

            if (!name) throw new Error(`Row ${index + 2}: product name is missing.`);
            if (priceRaw === "" || !Number.isFinite(price) || price < 0)
                throw new Error(`Row ${index + 2}: enter a valid price for "${name}".`);
            if (!Number.isFinite(stock) || stock < 0)
                throw new Error(`Row ${index + 2}: stock must be zero or a positive number for "${name}".`);

            // Images are optional during Excel import. If the cell contains a
            // local path or an invalid URL, import the product without an image.
            let imageUrl = String(cell(row, "imageUrl", "image url", "image")).trim();
            if (imageUrl) {
                try {
                    const parsedImageUrl = new URL(imageUrl);
                    if (!["http:", "https:"].includes(parsedImageUrl.protocol) || !parsedImageUrl.hostname.includes(".")) {
                        imageUrl = "";
                    }
                } catch {
                    imageUrl = "";
                }
            }

            return {
                name: name.slice(0, 90),
                price,
                category: String(cell(row, "category")).trim() || "General",
                stock,
                description: String(cell(row, "description", "details")).trim(),
                imageUrl,
                imagePath: "",
                featured: excelBoolean(cell(row, "featured", "show on homepage")),
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            };
        });

        excelMessage.textContent = `Validating complete. Uploading ${rows.length} products...`;

        // Firestore batches support at most 500 writes; keep each batch below the limit.
        const chunkSize = 400;
        for (let start = 0; start < rows.length; start += chunkSize) {
            const chunk = rows.slice(start, start + chunkSize);
            const batch = writeBatch(db);
            for (const product of chunk) {
                batch.set(doc(collection(db, "products")), product);
            }
            await batch.commit();
            excelMessage.textContent = `Uploaded ${Math.min(start + chunk.length, rows.length)} of ${rows.length} products...`;
        }

        excelMessage.textContent = `Success! ${rows.length} products uploaded to Ahmed Store. Products with blank or invalid image links were uploaded without images.`;
        excelFile.value = "";
        await load();
    } catch (err) {
        console.error(err);
        excelMessage.textContent = err.message || "Excel upload failed. Please check the file and try again.";
    } finally {
        excelUploadButton.disabled = false;
        templateButton.disabled = false;
    }
});
