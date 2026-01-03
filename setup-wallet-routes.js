/**
 * Wallet Integration Script
 * Automatically adds wallet page imports and routes to App.js
 */

const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, 'src', 'App.js');

console.log('📝 Reading App.js...');
let content = fs.readFileSync(appJsPath, 'utf8');

// Add imports after line with AdminTicketsPage
const importSection = `import AdminTicketsPage from "./admin/AdminTicketsPage";
import AdminWalletPage from "./admin/AdminWalletPage";
import ManagerWalletPage from "./manager/ManagerWalletPage";
import DeveloperWalletPage from "./developer/DeveloperWalletPage";
import ClientWalletPage from "./dashboard/ClientWalletPage";`;

content = content.replace(
    'import AdminTicketsPage from "./admin/AdminTicketsPage";',
    importSection
);

console.log('✅ Added wallet page imports');

// Add Client wallet route (after profile route in dashboard section)
content = content.replace(
    '<Route path="profile" element={<DashboardProfileSettings />} />',
    `<Route path="profile" element={<DashboardProfileSettings />} />
          <Route path="wallet" element={<ClientWalletPage />} />`
);

console.log('✅ Added Client wallet route');

// Add Admin wallet route (after profile route in admin section)
content = content.replace(
    '<Route path="profile" element={<AdminProfilePage />} />',
    `<Route path="profile" element={<AdminProfilePage />} />
          <Route path="wallet" element={<AdminWalletPage />} />`
);

console.log('✅ Added Admin wallet route');

// Add Manager wallet route (after profile route in manager section)
content = content.replace(
    '<Route path="profile" element={<ManagerProfilePage />} />',
    `<Route path="profile" element={<ManagerProfilePage />} />
          <Route path="wallet" element={<ManagerWalletPage />} />`
);

console.log('✅ Added Manager wallet route');

// Add Developer wallet route (after profile route in developer section)
content = content.replace(
    '<Route path="profile" element={<DeveloperProfilePage />} />',
    `<Route path="profile" element={<DeveloperProfilePage />} />
          <Route path="wallet" element={<DeveloperWalletPage />} />`
);

console.log('✅ Added Developer wallet route');

// Write back to file
fs.writeFileSync(appJsPath, content, 'utf8');

console.log('\n✅ SUCCESS! Wallet pages integrated into App.js');
console.log('\n📋 Next steps:');
console.log('1. Restart your React development server (npm start)');
console.log('2. Navigate to any portal and look for "Wallet" in the menu');
console.log('3. Test the wallet functionality\n');
