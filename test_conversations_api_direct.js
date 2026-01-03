// Direct API test - run with: node test_conversations_api_direct.js
const fetch = require('node-fetch');

async function testConversationsAPI() {
    console.log('Testing /api/conversations endpoint...\n');

    // First, login as admin
    const loginRes = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: 'fahadkhalid790@gmail.com',
            password: '123321qwe'
        })
    });

    const loginData = await loginRes.json();
    console.log('✅ Logged in as Admin');
    console.log('Token:', loginData.token?.substring(0, 20) + '...\n');

    // Now fetch conversations
    const convRes = await fetch('http://localhost:5000/api/conversations', {
        headers: { 'Authorization': `Bearer ${loginData.token}` }
    });

    const conversations = await convRes.json();
    console.log(`📬 Received ${conversations.length} conversations\n`);

    // Print first 3 conversations with details
    conversations.slice(0, 3).forEach((c, i) => {
        console.log(`Conversation ${i}:`);
        console.log(`  conversation_id: ${c.conversation_id}`);
        console.log(`  client_id: ${c.client_id}`);
        console.log(`  admin_id: ${c.admin_id}`);
        console.log(`  other_user_id: ${c.other_user_id} (${typeof c.other_user_id})`);
        console.log(`  other_user_name: ${c.other_user_name}`);
        console.log('');
    });
}

testConversationsAPI().catch(console.error);
