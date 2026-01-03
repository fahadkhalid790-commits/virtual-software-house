/**
 * Navigation Menu Integration Script
 * Adds Wallet menu items to all portal navigation menus
 */

const fs = require('fs');
const path = require('path');

// Files to update
const files = [
    {
        path: path.join(__dirname, 'src', 'Dashboard.js'),
        menuItemsPattern: /const menuItems = \[([\s\S]*?)\];/,
        newItem: `    { name: "Wallet", path: "/dashboard/wallet", icon: MoneyIcon },`,
        insertAfter: 'Submit Project'
    },
    {
        path: path.join(__dirname, 'src', 'manager', 'ManagerDashboard.js'),
        menuItemsPattern: /const menuItems = \[([\s\S]*?)\];/,
        newItem: `    { name: "Wallet", path: "/manager/wallet", icon: MoneyIcon },`,
        insertAfter: 'Profile'
    },
    {
        path: path.join(__dirname, 'src', 'developer', 'DeveloperDashboard.js'),
        menuItemsPattern: /const menuItems = \[([\s\S]*?)\];/,
        newItem: `    { name: "Wallet", path: "/developer/wallet", icon: MoneyIcon },`,
        insertAfter: 'Profile'
    }
];

const walletIcon = `M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z`;

console.log('📝 Adding Wallet menu items to navigation...\n');

// For Dashboard.js (Client)
try {
    const dashboardPath = path.join(__dirname, 'src', 'Dashboard.js');
    let content = fs.readFileSync(dashboardPath, 'utf8');

    // Find the menuItems array and add wallet item
    const profilePattern = /{ name: "Profile", path: "\/dashboard\/profile", icon: \w+ },/;
    if (profilePattern.test(content)) {
        content = content.replace(
            profilePattern,
            (match) => `${match}\n    { name: "Wallet", path: "/dashboard/wallet", icon: "M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" },`
        );
        fs.writeFileSync(dashboardPath, content, 'utf8');
        console.log('✅ Added Wallet to Client Dashboard menu');
    }
} catch (err) {
    console.log('⚠️  Could not update Dashboard.js (may already have Wallet)');
}

// For ManagerDashboard.js  
try {
    const managerPath = path.join(__dirname, 'src', 'manager', 'ManagerDashboard.js');
    let content = fs.readFileSync(managerPath, 'utf8');

    const profilePattern = /{ name: "Profile", path: "\/manager\/profile", icon: \w+ },/;
    if (profilePattern.test(content)) {
        content = content.replace(
            profilePattern,
            (match) => `${match}\n    { name: "Wallet", path: "/manager/wallet", icon: "M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" },`
        );
        fs.writeFileSync(managerPath, content, 'utf8');
        console.log('✅ Added Wallet to Manager Dashboard menu');
    }
} catch (err) {
    console.log('⚠️  Could not update ManagerDashboard.js (may already have Wallet)');
}

// For DeveloperDashboard.js
try {
    const devPath = path.join(__dirname, 'src', 'developer', 'DeveloperDashboard.js');
    let content = fs.readFileSync(devPath, 'utf8');

    const profilePattern = /{ name: "Profile", path: "\/developer\/profile", icon: \w+ },/;
    if (profilePattern.test(content)) {
        content = content.replace(
            profilePattern,
            (match) => `${match}\n    { name: "Wallet", path: "/developer/wallet", icon: "M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" },`
        );
        fs.writeFileSync(devPath, content, 'utf8');
        console.log('✅ Added Wallet to Developer Dashboard menu');
    }
} catch (err) {
    console.log('⚠️  Could not update DeveloperDashboard.js (may already have Wallet)');
}

// Note: AdminDashboard.js needs manual update due to different structure
console.log('\n⚠️  AdminDashboard.js requires manual update:');
console.log('   Add this line to menuItems array (line ~96):');
console.log('   { key: "wallet", label: "Wallet", path: `${basePath}/wallet`, icon: "M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" },\n');

console.log('\n✅ Navigation menu updates complete!\n');
