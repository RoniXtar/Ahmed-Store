import "./common.js";
import { STORE_EMAIL } from "./config.js";
document.getElementById('contact-form').addEventListener('submit', e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.currentTarget).entries());
  if (!STORE_EMAIL || STORE_EMAIL === 'yourstore@example.com') {
    alert('Please add your store email in js/config.js first.');
    return;
  }
  const subject = encodeURIComponent('Ahmed Store enquiry from ' + d.name);
  const body = encodeURIComponent(`${d.message}\n\nFrom: ${d.name}\nEmail: ${d.email}`);
  location.href = `mailto:${STORE_EMAIL}?subject=${subject}&body=${body}`;
});
