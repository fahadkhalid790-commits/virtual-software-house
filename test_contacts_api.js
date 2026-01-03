// Simple test script to verify /api/contacts endpoint
// Save as test_contacts_api.js and run with: node test_contacts_api.js

const http = require('http');

// Test users from database
const testUsers = [
    { email: 'fahadkhalid790@gmail.com', password: '123321qwe', role: 'admin', id: 8 },
    { email: 'fahadkhalid@gmail.com', password: '123321qwe', role: 'manager', id: 34 },
    { email: 'fahadkhalid11@gmail.com', password: '123321qwe', role: 'developer', id: 35 },
    { email: 'fahadmirza7490@gmail.com', password: '123321qwe', role: 'client', id: 4 }
];

async function testContactsForUser(email, password, expectedRole) {
    return new Promise((resolve, reject) => {
        // First, login to get token
        const loginData = JSON.stringify({ email, password });

        const loginOptions = {
            hostname: 'localhost',
            port: 5000,
            path: '/api/login',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': loginData.length
            }
        };

        const loginReq = http.request(loginOptions, (loginRes) => {
            let loginBody = '';

            loginRes.on('data', (chunk) => {
                loginBody += chunk;
            });

            loginRes.on('end', () => {
                if (loginRes.statusCode !== 200) {
                    console.error(`❌ Login failed for ${email}: ${loginBody}`);
                    resolve({ role: expectedRole, error: 'Login failed', contacts: [] });
                    return;
                }

                const loginResponse = JSON.parse(loginBody);
                const token = loginResponse.token;

                console.log(`✅ Logged in as ${expectedRole}: ${email}`);

                // Now fetch contacts
                const contactsOptions = {
                    hostname: 'localhost',
                    port: 5000,
                    path: '/api/contacts',
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                };

                const contactsReq = http.request(contactsOptions, (contactsRes) => {
                    let contactsBody = '';

                    contactsRes.on('data', (chunk) => {
                        contactsBody += chunk;
                    });

                    contactsRes.on('end', () => {
                        if (contactsRes.statusCode !== 200) {
                            console.error(`❌ Contacts fetch failed for ${expectedRole}: ${contactsBody}`);
                            resolve({ role: expectedRole, error: 'Contacts fetch failed', contacts: [] });
                            return;
                        }

                        const contacts = JSON.parse(contactsBody);
                        console.log(`\n📋 ${expectedRole.toUpperCase()} CONTACTS (${contacts.length} total):`);
                        console.log('─'.repeat(80));

                        contacts.forEach((contact, index) => {
                            const projectInfo = contact.project_name ? ` [Project: ${contact.project_name}]` : '';
                            const permanentFlag = contact.is_permanent ? ' 🔒 PERMANENT' : '';
                            console.log(`${index + 1}. ${contact.name} (${contact.role})${projectInfo}${permanentFlag}`);
                        });

                        console.log('─'.repeat(80));
                        console.log('');

                        resolve({ role: expectedRole, contacts, success: true });
                    });
                });

                contactsReq.on('error', (error) => {
                    console.error(`❌ Contacts request error for ${expectedRole}:`, error);
                    resolve({ role: expectedRole, error: error.message, contacts: [] });
                });

                contactsReq.end();
            });
        });

        loginReq.on('error', (error) => {
            console.error(`❌ Login request error for ${email}:`, error);
            resolve({ role: expectedRole, error: error.message, contacts: [] });
        });

        loginReq.write(loginData);
        loginReq.end();
    });
}

async function runTests() {
    console.log('🧪 Testing Contact List API for All Roles');
    console.log('='.repeat(80));
    console.log('');

    const results = [];

    for (const user of testUsers) {
        const result = await testContactsForUser(user.email, user.password, user.role);
        results.push(result);
        await new Promise(resolve => setTimeout(resolve, 500)); // Small delay between tests
    }

    // Summary
    console.log('\n📊 SUMMARY:');
    console.log('='.repeat(80));
    results.forEach(result => {
        const status = result.success ? '✅' : '❌';
        const count = result.contacts ? result.contacts.length : 0;
        console.log(`${status} ${result.role.toUpperCase()}: ${count} contacts`);
    });

    console.log('\n✨ Expected Results:');
    console.log('  • ADMIN: Should see ALL users (8 total based on database)');
    console.log('  • MANAGER: Should see Admin + Clients + Developers from managed projects');
    console.log('  • DEVELOPER: Should see Admin + Managers from assigned projects');
    console.log('  • CLIENT: Should see Admin + Managers from APPROVED projects');
    console.log('');
}

runTests().catch(console.error);
