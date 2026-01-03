# Quick Test: Verify Messages are Persisting

## Run this test to verify the issue

1. **Login as Client** (fahadkhalid7490@gmail.com / 123321qwe)
2. **Go to Messages**
3. **Open browser console** (F12)
4. **Click on "Admin Support"**
5. **Look at console output** - you should see:
   - "Loading contacts..."
   - "Loading conversations..."  
   - "Conversations found: X"
   - "Selected contact ID: 8"
   - "Looking for conversation with other_user_id: 8"

## What to check:

**If you see messages disappear:**
- Check console for error messages
- Look for "Conversation found: null" or similar
- Check Network tab for /api/conversations and /api/messages calls

**Current Database State:**
```
Conversation 5: Client (54) ↔ Admin (8) - 7 messages
Last message: 2025-12-30 01:09:12
```

This conversation DOES exist in the database.

## Expected behavior:
1. Click Admin contact
2. Console shows: "Found conversation ID: 5"
3. Messages load from database
4. 7 messages should appear

## If messages don't load:
The issue is in the conversation finding logic. The `other_user_id` field should match the selected contact's ID (8 for admin).

Check if the API response for `/api/conversations` includes `other_user_id: 8` for conversation 5.
