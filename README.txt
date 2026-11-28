AHMED STORE - FIXED PROJECT

WHAT WAS FIXED
1. Corrected CSS file references to match the actual filename: Style.css.
2. Corrected JavaScript file paths. The project files are in the root folder, not in missing js/ and css/ folders.
3. Corrected admin dashboard/storefront navigation links for the actual root-level page structure.
4. Updated Firestore and Storage rules to use the admin email configured in config.js: ronixtar@gmail.com.
5. Added Excel bulk product upload to the Admin Products page.

RUN / PUBLISH
1. Extract this folder and open it in VS Code.
2. Run index.html with VS Code Live Server, or publish the folder contents to your GitHub Pages repository.
3. Open login.html to sign in as the admin, then open dashboard.html and Manage products.
4. In Firebase Console, open Firestore Database > Rules, replace the rules with firestore.rules from this folder, and click Publish.
5. In Firebase Console > Storage > Rules, publish storage.rules if you use Firebase Storage.
6. Confirm that ronixtar@gmail.com is the admin account in Firebase Authentication. If you change the admin email in config.js, also change it in firestore.rules and storage.rules.

EXCEL BULK UPLOAD
1. Sign in as admin.
2. Open products.html from the admin dashboard.
3. Click Download Excel Template.
4. Fill the Excel sheet and save it as .xlsx.
5. Required columns: name, price.
6. Optional columns: category, stock, description, imageUrl, featured.
7. imageUrl must be a publicly accessible http/https image URL. Leave it blank if you do not have an image URL.
8. Select the Excel file and click Upload Products.
9. Uploaded products will appear in the product list and the public shop.

Example columns:
name | price | category | stock | description | imageUrl | featured

NOTES
- The Excel importer supports .xlsx, .xls, and .csv files.
- One upload supports up to 5,000 product rows. Rows are saved in safe Firestore batches.
- This project uses Firebase web configuration in config.js. Firebase web config is normally visible in the browser; database access must remain protected by Firebase security rules.
- The Excel library is loaded from jsDelivr, so the browser needs internet access.
- This is a static code check; test sign-in, product creation, checkout and order permissions in your own Firebase project after publishing the rules.
