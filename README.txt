AHMED STORE - Firebase setup

1. Open folder in VS Code and install Live Server.
2. Create Firebase project and add a Web App.
3. Copy Firebase config values into js/config.js.
4. Enable Email/Password and Anonymous sign-in in Firebase Authentication. Create your admin user.
5. Replace admin@example.com in js/config.js, firestore.rules and storage.rules with your admin email.
6. Create Firestore and publish firestore.rules. Create Storage and publish storage.rules.
7. Replace STORE_EMAIL and WHATSAPP_NUMBER in js/config.js.
8. Run index.html with Live Server. Visit admin/login.html to manage products.

Firebase web config is public. Security is enforced by Authentication and the rules. Do not publish permissive rules. Orders can be viewed from the same browser session that placed them.
