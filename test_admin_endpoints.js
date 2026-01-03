// Quick test script to check which admin endpoint is failing
// Run this with: node test_admin_endpoints.js

const endpoints = [
    '/api/admin/projects/financial-summary',
    '/api/admin/wallet/balance',
    '/api/admin/wallets',
    '/api/admin/invoices',
    '/api/admin/work-progress',
    '/api/admin/users'
];

async function testEndpoints() {
    const token = 'YOUR_ADMIN_TOKEN_HERE'; // Replace with actual admin token from localStorage

    console.log('Testing Admin Endpoints...\n');

    for (const endpoint of endpoints) {
        try {
            const response = await fetch(`http://localhost:5000${endpoint}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const data = await response.json();

            if (response.ok) {
                console.log(`✅ ${endpoint} - OK`);
                console.log(`   Response:`, JSON.stringify(data).substring(0, 100) + '...\n');
            } else {
                console.log(`❌ ${endpoint} - FAILED`);
                console.log(`   Status: ${response.status}`);
                console.log(`   Error:`, data, '\n');
            }
        } catch (error) {
            console.log(`❌ ${endpoint} - ERROR`);
            console.log(`   ${error.message}\n`);
        }
    }
}

// Uncomment and add your admin token to run
// testEndpoints();

console.log('To test endpoints:');
console.log('1. Login as admin in the browser');
console.log('2. Open browser console and run: localStorage.getItem("token")');
console.log('3. Copy the token and replace YOUR_ADMIN_TOKEN_HERE above');
console.log('4. Uncomment testEndpoints() at the bottom');
console.log('5. Run: node test_admin_endpoints.js');
