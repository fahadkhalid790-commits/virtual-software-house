module.exports = function (app, db, authenticateToken) {
    // =====================================================================
    // WITHDRAWAL SYSTEM ENDPOINTS (PRODUCTION-READY)
    // =====================================================================

    // POST /api/wallet/withdraw - Submit withdrawal request (ALL ROLES)
    app.post("/api/wallet/withdraw", authenticateToken, (req, res) => {
        const { amount, method, destination_details } = req.body;
        const userId = req.user.id;

        // Validate inputs
        if (!amount || amount <= 0) {
            return res.status(400).json({ message: "Invalid withdrawal amount" });
        }

        if (!method || !['bank', 'paypal', 'stripe', 'crypto'].includes(method)) {
            return res.status(400).json({ message: "Invalid withdrawal method" });
        }

        if (!destination_details || typeof destination_details !== 'object') {
            return res.status(400).json({ message: "Destination details required" });
        }

        const withdrawalAmount = parseFloat(amount);

        console.log(`💰 User ${userId} requesting withdrawal of $${withdrawalAmount} via ${method}`);

        // =====================================================================
        // ATOMIC TRANSACTION: Lock amount to prevent double-spending
        // =====================================================================
        db.beginTransaction((err) => {
            if (err) {
                console.error("Error starting transaction:", err);
                return res.status(500).json({ message: "Transaction error" });
            }

            // Step 1: Lock user row and check wallet status
            db.query(
                'SELECT id, wallet_balance, wallet_status FROM users WHERE id = ? FOR UPDATE',
                [userId],
                (err, rows) => {
                    if (err) {
                        console.error("Error locking user:", err);
                        return db.rollback(() => res.status(500).json({ message: "Database error" }));
                    }

                    if (!rows || rows.length === 0) {
                        return db.rollback(() => res.status(404).json({ message: "User not found" }));
                    }

                    const user = rows[0];
                    const balance = parseFloat(user.wallet_balance);
                    const walletStatus = user.wallet_status;

                    // Check wallet status
                    if (walletStatus !== 'active') {
                        return db.rollback(() => res.status(403).json({
                            message: `Wallet is ${walletStatus}. Cannot process withdrawal.`
                        }));
                    }

                    // Step 2: Calculate locked amounts from pending withdrawals
                    db.query(
                        'SELECT COALESCE(SUM(amount), 0) as locked_amount FROM withdrawal_requests WHERE user_id = ? AND status = \'pending\' AND amount_locked = 1',
                        [userId],
                        (err, lockRows) => {
                            if (err) {
                                console.error("Error calculating locked amount:", err);
                                return db.rollback(() => res.status(500).json({ message: "Database error" }));
                            }

                            const lockedAmount = parseFloat(lockRows[0].locked_amount || 0);
                            const availableBalance = balance - lockedAmount;

                            console.log(`💵 User ${userId} - Balance: $${balance}, Locked: $${lockedAmount}, Available: $${availableBalance}`);

                            // Step 3: Check if sufficient available balance
                            if (availableBalance < withdrawalAmount) {
                                return db.rollback(() => res.status(400).json({
                                    message: "Insufficient available balance",
                                    total_balance: balance,
                                    locked_amount: lockedAmount,
                                    available: availableBalance,
                                    requested: withdrawalAmount,
                                    shortfall: withdrawalAmount - availableBalance
                                }));
                            }

                            // Step 4: Create withdrawal request with amount_locked = 1
                            db.query(
                                `INSERT INTO withdrawal_requests 
                                 (user_id, amount, method, destination_details, status, amount_locked)
                                 VALUES (?, ?, ?, ?, 'pending', 1)`,
                                [userId, withdrawalAmount, method, JSON.stringify(destination_details)],
                                (err, result) => {
                                    if (err) {
                                        console.error("Error creating withdrawal request:", err);
                                        return db.rollback(() => res.status(500).json({ message: "Error creating withdrawal request" }));
                                    }

                                    const withdrawalId = result.insertId;

                                    // Step 5: Log the request
                                    db.query(
                                        `INSERT INTO wallet_transactions 
                                         (from_user_id, amount, transaction_type, reference_id, description)
                                         VALUES (?, ?, 'withdrawal_request', ?, 'Withdrawal request submitted (amount locked)')`,
                                        [userId, withdrawalAmount, withdrawalId],
                                        (logErr) => {
                                            if (logErr) {
                                                console.error("Error logging withdrawal request:", logErr);
                                                return db.rollback(() => res.status(500).json({ message: "Logging failed" }));
                                            }

                                            // Step 6: Commit transaction
                                            db.commit((err) => {
                                                if (err) {
                                                    console.error("Error committing transaction:", err);
                                                    return db.rollback(() => res.status(500).json({ message: "Commit failed" }));
                                                }

                                                console.log(`✅ Withdrawal request #${withdrawalId} created and locked for user ${userId}`);

                                                res.json({
                                                    message: "Withdrawal request submitted successfully",
                                                    withdrawalId: withdrawalId,
                                                    amount: withdrawalAmount,
                                                    status: "pending",
                                                    amount_locked: true,
                                                    available_balance_after: availableBalance - withdrawalAmount
                                                });
                                            });
                                        }
                                    );
                                }
                            );
                        }
                    );
                }
            );
        });
    });

    // GET /api/wallet/withdrawals - View own withdrawal requests
    app.get("/api/wallet/withdrawals", authenticateToken, (req, res) => {
        const userId = req.user.id;

        db.query(
            `SELECT 
      withdrawal_id,
      amount,
      method,
      destination_details,
      status,
      admin_note,
      requested_at,
      processed_at
     FROM withdrawal_requests
     WHERE user_id = ?
     ORDER BY requested_at DESC`,
            [userId],
            (err, withdrawals) => {
                if (err) {
                    console.error("Error fetching withdrawal requests:", err);
                    return res.status(500).json({ message: "Database error" });
                }

                // Parse JSON destination_details
                const parsed = withdrawals.map(w => ({
                    ...w,
                    destination_details: typeof w.destination_details === 'string'
                        ? JSON.parse(w.destination_details)
                        : w.destination_details
                }));

                res.json(parsed);
            }
        );
    });

    // GET /api/admin/withdrawals - View ALL withdrawal requests (ADMIN ONLY)
    app.get("/api/admin/withdrawals", authenticateToken, (req, res) => {
        if (req.user.role !== "admin") {
            return res.status(403).json({ message: "Admins only" });
        }

        const { status } = req.query;
        let sql = `
    SELECT 
      wr.*,
      u.name AS user_name,
      u.email AS user_email,
      u.role AS user_role,
      u.wallet_balance AS current_balance,
      pa.name AS processed_by_name
    FROM withdrawal_requests wr
    JOIN users u ON wr.user_id = u.id
    LEFT JOIN users pa ON wr.processed_by = pa.id
  `;

        const params = [];
        if (status) {
            sql += ' WHERE wr.status = ?';
            params.push(status);
        }

        sql += ' ORDER BY wr.requested_at DESC LIMIT 500';

        db.query(sql, params, (err, withdrawals) => {
            if (err) {
                console.error("Error fetching all withdrawals:", err);
                return res.status(500).json({ message: "Database error" });
            }

            // Parse JSON destination_details
            const parsed = withdrawals.map(w => ({
                ...w,
                destination_details: typeof w.destination_details === 'string'
                    ? JSON.parse(w.destination_details)
                    : w.destination_details
            }));

            res.json(parsed);
        });
    });

    // PUT /api/admin/withdrawals/:id/process - Process withdrawal (ADMIN ONLY, TRANSACTIONAL)
    app.put("/api/admin/withdrawals/:id/process", authenticateToken, (req, res) => {
        if (req.user.role !== "admin") {
            return res.status(403).json({ message: "Admins only" });
        }

        const withdrawalId = parseInt(req.params.id, 10);
        const adminId = req.user.id;
        const { admin_note } = req.body || {};

        if (!withdrawalId || Number.isNaN(withdrawalId)) {
            return res.status(400).json({ message: "Invalid withdrawal ID" });
        }

        console.log(`💸 Admin ${adminId} processing withdrawal #${withdrawalId}`);

        // Begin transaction
        db.beginTransaction(err => {
            if (err) {
                console.error("Error starting transaction:", err);
                return res.status(500).json({ message: "Transaction error" });
            }

            // Step 1: Lock withdrawal row
            db.query(
                `SELECT * FROM withdrawal_requests WHERE withdrawal_id = ? FOR UPDATE`,
                [withdrawalId],
                (err, withdrawals) => {
                    if (err) {
                        console.error("Error locking withdrawal:", err);
                        return db.rollback(() => res.status(500).json({ message: "Database error" }));
                    }

                    if (!withdrawals || withdrawals.length === 0) {
                        return db.rollback(() => res.status(404).json({ message: "Withdrawal request not found" }));
                    }

                    const wr = withdrawals[0];

                    // Step 2: Prevent double processing
                    if (wr.status !== 'pending') {
                        return db.rollback(() => res.status(400).json({
                            message: `Withdrawal is already ${wr.status}`,
                            currentStatus: wr.status
                        }));
                    }

                    const amount = parseFloat(wr.amount);
                    const userId = wr.user_id;

                    // Step 3: Lock user row and validate balance
                    db.query(
                        `SELECT id, wallet_balance FROM users WHERE id = ? FOR UPDATE`,
                        [userId],
                        (err, users) => {
                            if (err) {
                                console.error("Error locking user:", err);
                                return db.rollback(() => res.status(500).json({ message: "Database error" }));
                            }

                            if (!users || users.length === 0) {
                                return db.rollback(() => res.status(404).json({ message: "User not found" }));
                            }

                            const userBalance = parseFloat(users[0].wallet_balance);

                            if (userBalance < amount) {
                                return db.rollback(() => res.status(400).json({
                                    message: "User has insufficient balance",
                                    available: userBalance,
                                    required: amount
                                }));
                            }

                            // Step 4: Deduct wallet balance
                            db.query(
                                `UPDATE users 
               SET wallet_balance = wallet_balance - ?
               WHERE id = ? AND wallet_balance >= ?`,
                                [amount, userId, amount],
                                (err, result) => {
                                    if (err) {
                                        console.error("Error deducting balance:", err);
                                        return db.rollback(() => res.status(500).json({ message: "Balance deduction failed" }));
                                    }

                                    if (result.affectedRows === 0) {
                                        return db.rollback(() => res.status(400).json({ message: "Insufficient balance (race condition)" }));
                                    }

                                    // Step 5: Mark withdrawal as processed
                                    db.query(
                                        `UPDATE withdrawal_requests 
                   SET status = 'processed', 
                       processed_at = NOW(), 
                       processed_by = ?,
                       admin_note = ?
                   WHERE withdrawal_id = ?`,
                                        [adminId, admin_note || null, withdrawalId],
                                        (err) => {
                                            if (err) {
                                                console.error("Error updating withdrawal status:", err);
                                                return db.rollback(() => res.status(500).json({ message: "Status update failed" }));
                                            }

                                            // Step 6: Log transaction
                                            db.query(
                                                `INSERT INTO wallet_transactions 
                       (from_user_id, amount, transaction_type, reference_id, description)
                       VALUES (?, ?, 'withdrawal_processed', ?, ?)`,
                                                [userId, amount, withdrawalId, `Withdrawal processed by admin${admin_note ? ': ' + admin_note : ''}`],
                                                (err) => {
                                                    if (err) {
                                                        console.error("Error logging transaction:", err);
                                                        return db.rollback(() => res.status(500).json({ message: "Transaction log failed" }));
                                                    }

                                                    // Step 7: Commit
                                                    db.commit(err => {
                                                        if (err) {
                                                            console.error("Error committing transaction:", err);
                                                            return db.rollback(() => res.status(500).json({ message: "Commit failed" }));
                                                        }

                                                        console.log(`✅ Withdrawal #${withdrawalId} processed successfully - $${amount} deducted`);

                                                        res.json({
                                                            message: "Withdrawal processed successfully",
                                                            withdrawalId: withdrawalId,
                                                            amount: amount,
                                                            userId: userId
                                                        });
                                                    });
                                                }
                                            );
                                        }
                                    );
                                }
                            );
                        }
                    );
                }
            );
        });
    });

    // PUT /api/admin/withdrawals/:id/reject - Reject withdrawal (ADMIN ONLY)
    app.put("/api/admin/withdrawals/:id/reject", authenticateToken, (req, res) => {
        if (req.user.role !== "admin") {
            return res.status(403).json({ message: "Admins only" });
        }

        const withdrawalId = parseInt(req.params.id, 10);
        const adminId = req.user.id;
        const { admin_note } = req.body || {};

        if (!withdrawalId || Number.isNaN(withdrawalId)) {
            return res.status(400).json({ message: "Invalid withdrawal ID" });
        }

        console.log(`❌ Admin ${adminId} rejecting withdrawal #${withdrawalId}`);

        db.query(
            `UPDATE withdrawal_requests 
     SET status = 'rejected', 
         amount_locked = 0,
         processed_at = NOW(), 
         processed_by = ?,
         admin_note = ?
     WHERE withdrawal_id = ? AND status = 'pending'`,
            [adminId, admin_note || "Rejected by admin", withdrawalId],
            (err, result) => {
                if (err) {
                    console.error("Error rejecting withdrawal:", err);
                    return res.status(500).json({ message: "Database error" });
                }

                if (result.affectedRows === 0) {
                    return res.status(400).json({ message: "Withdrawal not found or already processed" });
                }

                // Log rejection
                db.query(
                    `SELECT user_id, amount FROM withdrawal_requests WHERE withdrawal_id = ?`,
                    [withdrawalId],
                    (err, rows) => {
                        if (!err && rows && rows.length > 0) {
                            db.query(
                                `INSERT INTO wallet_transactions 
               (from_user_id, amount, transaction_type, reference_id, description)
               VALUES (?, ?, 'withdrawal_rejected', ?, ?)`,
                                [rows[0].user_id, rows[0].amount, withdrawalId, `Withdrawal rejected (amount unlocked)${admin_note ? ': ' + admin_note : ''}`]
                            );
                        }
                    }
                );

                console.log(`✅ Withdrawal #${withdrawalId} rejected and amount unlocked`);

                res.json({
                    message: "Withdrawal rejected and amount unlocked",
                    withdrawalId: withdrawalId
                });
            }
        );
    });
};

