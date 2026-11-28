
/* =================================
   AHMED STORE SCROLL REVEAL
================================= */

document.addEventListener("DOMContentLoaded", () => {

    const selectors = [
        ".hero-copy",
        ".hero-photo",
        ".section-head",
        ".product-card",
        ".category-tile",
        ".newsletter",
        ".form-card",
        ".stat-card",
        ".site-footer",
        ".page-title",
        ".order-card"
    ];

    const observer = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("revealed");

                observer.unobserve(entry.target);
            }

        });

    }, {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
    });

    function animateElements() {

        document.querySelectorAll(selectors.join(","))
            .forEach((element, index) => {

                if (element.dataset.animated) return;

                element.dataset.animated = "true";
                element.setAttribute("data-reveal", "up");

                element.dataset.delay = String((index % 4) + 1);

                observer.observe(element);

            });

    }

    animateElements();

    // Automatically animate dynamically loaded products
    const mutationObserver = new MutationObserver(() => {
        animateElements();
    });

    mutationObserver.observe(document.body, {
        childList: true,
        subtree: true
    });

});
