# Transaction & Concurrency

ISYS2099 | ISYS3434 · Database Applications · Week 6

## Today's plan

| # | Part | Content | Time |
|---|---|---|---|
| 01 | Transactions | All or nothing: COMMIT, ROLLBACK, errors, procedures, Node | ≈ 23.5 min |
| 02 | ACID | The four guarantees and how InnoDB keeps them | ≈ 6.5 min |
| 03 | Concurrency problems | Lost update, dirty read, non-repeatable read, phantom | ≈ 12.5 min |
| 04 | Locks | Shared and exclusive, FOR SHARE / UPDATE, deadlocks | ≈ 20 min |
| 05 | Isolation levels | Four levels, snapshots, choosing and setting one | ≈ 16 min |

- **Quick checks:** five quick checks, type your answer in the chat.
- **Solo activities:** four short tasks on your own, post answers in the chat.
- **Live demos:** two sessions on screen, predict in the chat, then run.

Then the tutorial: COMMIT vs ROLLBACK, then two sessions at once to watch locks, a deadlock and isolation levels. Your group project needs all of it.

## Part 01: Transactions

Topics: all or nothing, COMMIT / ROLLBACK, states, autocommit, errors, procedures, Node.

### Where did the 100 go?

Transfer 100 from An to Binh: two UPDATE statements, autocommit on.

```sql
UPDATE account SET balance = balance - 100
WHERE id = 1;   -- An
```

✔ committed, then **crash!**

```sql
UPDATE account SET balance = balance + 100
WHERE id = 2;   -- Binh
```

✘ never runs

| Account | Before | After the restart |
|---|---|---|
| An | 500 | 400 |
| Binh | 200 | 200 (no change) |
| Total | 700 | 600 |

Each statement was correct on its own. **The pair was not.** We need **both steps, or neither**.

### A transaction is one unit of work

**Transaction:** a series of reads and writes that the database treats as **one unit**: all of it happens, or none of it does.

```sql
START TRANSACTION;
  -- 1. does An have at least 100?
  SELECT balance FROM account WHERE id = 1;
  -- 2. take 100 from An
  UPDATE account SET balance = balance - 100
   WHERE id = 1;
  -- 3. give 100 to Binh
  UPDATE account SET balance = balance + 100
   WHERE id = 2;
COMMIT;
```

Everything between START TRANSACTION and COMMIT is **one unit**.

| Example | Steps in one unit |
|---|---|
| ATM withdrawal | check balance, reduce it, record it |
| Online order | insert the order and its items, reduce stock |
| Course enrolment | add the enrolment, take one free seat |
| Concert ticket | hold a seat, take the payment, issue the ticket |

### Two possible endings: COMMIT or ROLLBACK

| COMMIT: success | ROLLBACK: failure (abort) |
|---|---|
| All changes become **permanent** | **Every** change is undone |
| Other users can **now see** them | Back to the state **before START** |
| ROLLBACK can no longer undo them | Other users **never saw** the changes |

**Made a mistake after COMMIT?** You cannot roll it back. Run a **new transaction that reverses it**, like a bank issuing a refund instead of erasing the payment.

### COMMIT vs ROLLBACK, step by step

account starts with An 500 and Binh 200. Same two UPDATEs, two different endings. Run on MySQL 8.

Ending 1: COMMIT

```sql
START TRANSACTION;
UPDATE account SET balance = balance - 100 WHERE id=1;
UPDATE account SET balance = balance + 100 WHERE id=2;
COMMIT;
```

Ending 2: ROLLBACK

```sql
START TRANSACTION;
UPDATE account SET balance = balance - 100 WHERE id=1;
UPDATE account SET balance = balance + 100 WHERE id=2;
ROLLBACK;
```

Afterwards, every session sees:

| owner | After COMMIT | After ROLLBACK |
|---|---|---|
| An | 400 | 500 |
| Binh | 300 | 200 |
| Result | both changes kept: total 700 | both changes undone: total 700 |

**Before the last line**, a second session still saw **An 500, Binh 200**: other sessions only ever see **committed** data.

### The life of a transaction

The textbook's five states. Arrows show every possible move.

![Transaction state diagram: active, partially committed, committed, failed, aborted](images/Week6/08_transaction_states.png)

| State | Meaning |
|---|---|
| ACTIVE | running its statements |
| PARTIALLY COMMITTED | last statement done; saving to disk |
| COMMITTED | changes are permanent |
| FAILED | cannot go on |
| ABORTED | rolled back; may restart |

No arrow leaves COMMITTED or ABORTED: they are **final**.

### Autocommit: every statement is its own transaction

| Mode | Statements | Result |
|---|---|---|
| Autocommit on (MySQL default) | UPDATE (commit), UPDATE (commit), INSERT (commit) | three statements = three transactions = three commits |
| Explicit transaction | START, UPDATE, UPDATE, INSERT, COMMIT | one transaction, one commit |

```sql
SELECT @@autocommit;        -- 1 = on
START TRANSACTION;          -- or BEGIN
  -- your statements
COMMIT;                     -- or ROLLBACK
```

Remember Week 2? The same 100,000 INSERTs:

![Bar chart of the same 100,000 INSERTs: autocommit 41, one transaction 1.6](images/Week6/09_autocommit_chart.png)

| | Disk log writes |
|---|---|
| Autocommit | 108,312 |
| One transaction | 2,075 |

Every COMMIT waits for the log to reach the disk (**Durability**, Part 2). Fewer commits, far less waiting.

### Quick check: what does S2 see?

An has **500**. **S1** runs START TRANSACTION and `UPDATE account SET balance = balance - 100 WHERE id = 1;` but has **not committed**.

**S2** now runs a plain SELECT on An's row. What does S2 see?

1. 400
2. 500
3. Nothing yet: S2 waits for S1 to commit
4. An error

### Who sees your changes, and when?

Two sessions on the same account table. An starts with 500.

![Timeline t1 to t5: S1 updates and commits while S2 reads the old value 500, then 400 after the commit](images/Week6/11_visibility_timeline.png)

- **Locks are held until the end** (Part 4). Keep transactions short: never wait for a user's click inside one.
- **Needs InnoDB**, the default engine. The old MyISAM engine ignores ROLLBACK (warning 1196).

### Surprise 1: an error does not end the transaction

An 500. Run on MySQL 8.

```sql
START TRANSACTION;
UPDATE account SET balance = balance - 100 WHERE id = 1;
INSERT INTO account VALUES (2, 'Dup', 0);
SELECT balance FROM account WHERE id = 1;
```

| Statement | Result |
|---|---|
| UPDATE | ✔ 1 row changed |
| INSERT | ✘ ERROR 1062 duplicate entry |
| SELECT | → 400: UPDATE still there |

Only the **failed statement** is undone. The transaction is **still open**, holding its locks:

- **ROLLBACK** → An back to 500
- **COMMIT** → keeps 400, no INSERT

**Your code must decide.** MySQL will not roll back the whole transaction for you after an ordinary error.

### Surprises 2 and 3: endings you did not ask for

**DDL ends it with an implicit COMMIT**

```sql
START TRANSACTION;
UPDATE account SET balance = balance - 100
 WHERE id = 1;
CREATE TABLE tmp_x (x INT);  -- COMMIT!
ROLLBACK;                    -- too late
```

Result: **An 400**. The UPDATE was committed.

- **CREATE, ALTER, DROP, TRUNCATE** and other DDL commit first.
- After that the session is back in **autocommit**: later statements commit one by one.

**A disconnect ends it with ROLLBACK**

| Step | Session | Action |
|---|---|---|
| 1 | S1 | START TRANSACTION |
| 2 | S1 | UPDATE An - 100 |
| 3 | ✘ | app crashes, tab closed, Wi-Fi drops |
| 4 | S2 | SELECT An → 500 |

The server rolls back any transaction left open when its connection ends. **Nothing half-done survives.**

**Rule of thumb:** keep DDL **out of** transactions. Create tables first, then change data.

### SAVEPOINT: undo part of the work

An 500. A transfer with an optional fee that we decide to cancel.

![Flow START, An - 100, SAVEPOINT before_fee, An - 5 fee, ROLLBACK TO before_fee, COMMIT: only the fee is undone, An 400](images/Week6/14_savepoint_flow.png)

```sql
SAVEPOINT before_fee;
UPDATE account SET balance = balance - 5 WHERE id = 1;
ROLLBACK TO SAVEPOINT before_fee;   -- fee undone
COMMIT;                             -- transfer kept
```

A savepoint is a **bookmark** inside a transaction. Rolling back to it keeps everything before it, and the **transaction stays open**.

Tested on MySQL 8: An 400 after the COMMIT.

### Solo activity 1: predict the balances

Both scripts start from **An 500, Binh 200**. Autocommit is on.

Script A

```sql
START TRANSACTION;
UPDATE account SET balance=balance-100 WHERE id=1;
INSERT INTO account VALUES (2,'Dup',0); -- ERROR 1062
UPDATE account SET balance=balance+100 WHERE id=2;
SAVEPOINT s1;
UPDATE account SET balance=balance-50 WHERE id=2;
ROLLBACK TO SAVEPOINT s1;
COMMIT;
```

Script B

```sql
START TRANSACTION;
UPDATE account SET balance=balance-100 WHERE id=1;
CREATE TABLE audit_tmp (x INT);
UPDATE account SET balance=balance+100 WHERE id=2;
ROLLBACK;
```

- **Task:** predict **An** and **Binh** after each script. Which statements were kept, and why?
- **Time:** 3 min, solo.
- **In the chat:** one message: A An/Binh, B An/Binh, plus a short reason for each.

### Roll back automatically in a procedure

```sql
CREATE PROCEDURE sp_transfer(IN p_from INT, IN p_to INT,
                             IN p_amount DECIMAL(10,2))
BEGIN
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN ROLLBACK; RESIGNAL; END;               -- 1
  START TRANSACTION;
  UPDATE account SET balance = balance - p_amount
   WHERE id = p_from AND balance >= p_amount;  -- 2
  IF ROW_COUNT() = 0 THEN                        -- 3
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Sender missing or balance too low';
  END IF;
  UPDATE account SET balance = balance + p_amount WHERE id = p_to;
  IF ROW_COUNT() = 0 THEN                        -- 4
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Unknown receiver';
  END IF;
  COMMIT;
END
```

1. On **any SQL error**: ROLLBACK everything, then RESIGNAL the error to the caller.
2. Debit **only if the money is there**, in one atomic UPDATE.
3. **ROW_COUNT() = 0**: no row changed, so stop with SIGNAL (Week 5).
4. Check the **receiver** too, then COMMIT.

| Call | Result (tested on MySQL 8) |
|---|---|
| `CALL sp_transfer(1, 2, 100);` | **committed:** An 400, Binh 300 |
| `CALL sp_transfer(1, 2, 1000);` | **ERROR 1644** Sender missing or balance too low; nothing changed |
| `CALL sp_transfer(99, 2, 50);` | **ERROR 1644** Sender missing or balance too low (no account 99); nothing changed |

### Transactions in your Node.js app

```javascript
const conn = await pool.getConnection();  // ONE connection
try {
  await conn.beginTransaction();
  const [r] = await conn.query(
    `UPDATE account SET balance = balance - ?
     WHERE id = ? AND balance >= ?`, [amt, from, amt]);
  if (r.affectedRows === 0)
    throw new Error('Insufficient funds');
  const [r2] = await conn.query(
    'UPDATE account SET balance = balance + ? WHERE id = ?',
    [amt, to]);
  if (r2.affectedRows === 0)
    throw new Error('Unknown receiver');
  await conn.commit();
} catch (err) {
  await conn.rollback();                  // undo on any error
  throw err;
} finally {
  conn.release();                         // back to the pool
}
```

mysql2/promise, tested against MySQL 8.

| Rule | Why |
|---|---|
| Same connection | for every statement of the transaction |
| `rollback()` in catch | on any error, including your own checks |
| `release()` in finally | or the pool runs out of connections |

**Common bug:** calling **pool.query()** for each statement. Each call may get a **different connection** (5 parallel calls used 5 in our test), so the statements are **not one transaction**.

## Part 02: ACID

Topics: Atomicity, Consistency, Isolation, Durability, in action.

### ACID: four guarantees of a transaction

| Property | Guarantee | In the transfer | MySQL uses |
|---|---|---|---|
| **A**tomicity (all or nothing) | Every change in the transaction happens, or none does. | a crash after An − 100 also undoes the − 100. | the undo log |
| **C**onsistency (valid before, valid after) | The transaction leaves the data obeying every rule. | money only moves: An + Binh stays 700, and no balance goes below 0. | constraints (keys, CHECK) + your correct logic |
| **I**solation (as if it ran alone) | Others never see your half-done work, and you never see theirs. | nobody sees An − 100 before Binh + 100 is done. | locks and snapshots (the isolation level) |
| **D**urability (committed means permanent) | Once COMMIT returns, the change survives a crash. | “Transfer complete”, then a power cut: An 400 and Binh 300 are still there. | the redo log, written to disk at COMMIT |

**Who is responsible?** The DBMS guarantees **A, I and D**. **C is shared**: constraints help, but your transaction logic must be correct too.

### A and D in action: surviving a crash

![Two timelines: power cut before COMMIT and power cut after COMMIT, with balances after restart](images/Week6/20_crash_recovery.png)

| Case | An after restart | Binh after restart | Property |
|---|---|---|---|
| Crash before COMMIT | 500 | 200 | **Atomicity**: on restart, InnoDB **rolls back** the unfinished transaction. |
| Crash after COMMIT | 400 | 300 | **Durability**: on restart, the committed changes **are still there**. |

**How:** every change goes to the **redo log**, and COMMIT returns only once that log is **safely on disk**. On restart: redo committed work, undo the rest.

### C and I in action: rules and half-done work

![Consistency: CHECK constraint refuses UPDATE An - 600. Isolation: S2 sees total 700 while S1 is half done](images/Week6/21_consistency_isolation.png)

**Consistency: a rule stops a bad transfer**

- Rule: `CHECK (balance >= 0)`. START, UPDATE An − 600 → **ERROR 3819: rule violated** → ROLLBACK. An stays 500, Binh 200, total 700.
- The database **refuses** a change that breaks a rule, so the data stays valid.
- A rule nobody declared (e.g. “Binh + 10”) is your job.

**Isolation: half-done work stays hidden**

- While S1 is half done, S2 runs `SELECT SUM(balance)` → 700 (never the half-done 600): S2 still sees the state **before** the transfer.
- It sees the new values only after COMMIT: An 400, Binh 300, total 700.

**How:** C uses the rules you declare (keys, foreign keys, CHECK) **plus** correct logic. I uses locks and snapshots (Parts 4 and 5).

### Quick check: which property is broken?

A transfer **subtracts 100** from An but, because of a bug, **adds only 10** to Binh. Then it **commits**.

Nothing crashed, nobody else was running. Which ACID property did this transaction break?

1. Atomicity
2. Consistency
3. Isolation
4. Durability

## Part 03: Concurrency Problems

Topics: why concurrency, lost update, dirty read, non-repeatable read, phantom.

### Why not run one transaction at a time?

![Serial schedule where T2 runs after T1, and concurrent schedule where T1 and T2 are interleaved](images/Week6/24_serial_vs_concurrent.png)

| Schedule | Meaning |
|---|---|
| Serial: one after another | safe, but everyone waits |
| Concurrent: interleaved | fast, but steps can interfere |

**Concurrency control:** managing simultaneous transactions so they do not interfere. Trouble needs **two transactions on the same data**, and **at least one of them writing**.

Imagine **one ATM transaction at a time for the whole country**. We need concurrency, so we need rules. First: what goes wrong without them?

### Lost update: one write overwrites another

| time | T1 | T2 | balance |
|---|---|---|---|
| t1 | | BEGIN | 100 |
| t2 | BEGIN | read balance: 100 | 100 |
| t3 | read balance: 100 | new = 100 + 100 | 100 |
| t4 | new = 100 - 10 | write 200; COMMIT | 200 |
| t5 | write 90 | | **90** |
| t6 | COMMIT | | **90** |

**T2's +100 is lost.** T1 computed its new value from an **old read**, then overwrote T2's write. In any serial order: **190**.

**Tested in MySQL** at the default level (REPEATABLE READ): final balance **90**.

**Fix (Part 4):** let the database do the arithmetic, or lock the row first.

```sql
UPDATE account
SET balance = balance - 10 WHERE id = 1;
```

```sql
SELECT balance FROM account
WHERE id = 1 FOR UPDATE;  -- then UPDATE
```

### Dirty read: reading work that is not committed

| time | T1 | T2 | balance |
|---|---|---|---|
| t1 | | BEGIN | 100 |
| t2 | | read balance: 100 | 100 |
| t3 | | write 200 | 200 |
| t4 | BEGIN | | 200 |
| t5 | read balance: 200 | | 200 |
| t6 | | ROLLBACK | 100 |
| t7 | new = 200 - 10; write 190 | | 190 |
| t8 | COMMIT | | **190** |

**T1 read 200, a value T2 never committed.** T2 rolled back, but T1 had already used it. The correct result is **90**.

Possible **only at READ UNCOMMITTED**. Tutorial **Exercise 3.2** shows it with two sessions.

**Fix (Part 5):** any isolation level above READ UNCOMMITTED. MySQL's default **never shows uncommitted data**.

### Non-repeatable read: same row, two answers

| time | T1 | T2 | balance |
|---|---|---|---|
| t1 | | BEGIN | 100 |
| t2 | BEGIN | read balance: 100 | 100 |
| t3 | read balance: **100** | new = 100 + 100 | 100 |
| t4 | ... | write 200 | 200 |
| t5 | ... | COMMIT | 200 |
| t6 | read balance: **200** | | 200 |
| t7 | COMMIT | | 200 |

**T1 read the same row twice: 100, then 200.** T1 changed nothing itself. A report that uses both reads no longer adds up.

**Tested in MySQL:** happens at READ COMMITTED; at REPEATABLE READ both reads return 100.

**Fix (Part 5):** REPEATABLE READ, MySQL's default: every plain read in the transaction uses **the same snapshot**. Tutorial **Exercise 3.1**.

### Phantom read: new rows appear in a range

| time | T1 | T2 | T1 sees |
|---|---|---|---|
| t1 | BEGIN | | |
| t2 | SELECT ... WHERE gpa >= 3.6 | | 3 rows |
| t3 | | INSERT student 12345, GPA 3.8 | |
| t4 | | COMMIT | |
| t5 | same SELECT again | | **4 rows** |
| t6 | COMMIT | | |

The first three rows are Lan (GPA 3.9), Minh (GPA 3.7) and Hoa (GPA 3.6). Student 12345 (GPA 3.8) is the **phantom**.

- **Non-repeatable:** an existing row **changes**.
- **Phantom:** rows **appear or disappear** in a range.

**Tested in MySQL:** 3 then 4 rows at READ COMMITTED; 3 and 3 at REPEATABLE READ, because plain reads use the **snapshot** (Part 5).

### Solo activity 2: name the problem

| Story | What happens |
|---|---|
| A | A report counts today's orders: **52**. Another user places an order and commits. The report counts again, in the same transaction: **53**. |
| B | Two cashiers both read **stock = 10** for the same item. Each sells one and writes **9**. The shelf really has **8**. |
| C | An analyst reads a price: **20**. A manager changes it to **25** and commits. The analyst reads the same price again: **25**. |
| D | A payment check reads a balance that includes a deposit. The deposit's transaction then **rolls back**. |

Choose from: 1 lost update, 2 dirty read, 3 non-repeatable read, 4 phantom.

- **Task:** match each story **A to D** to one problem.
- **Time:** 3 min, solo.
- **In the chat:** one message: four numbers in order A, B, C, D, plus one **clue word**.

## Part 04: Locks

Topics: shared vs exclusive, snapshots, FOR SHARE / UPDATE, waiting, lost-update fixes, deadlocks.

### Shared and exclusive locks

| Shared lock (S, read lock) | Exclusive lock (X, write lock) |
|---|---|
| **Many** transactions can hold it at once | Only **one** transaction can hold it |
| Holders can **read** the row | The holder can **read and change** the row |
| Nobody can **change** it while any S lock is held | Others **wait** for any lock on that row |

Can I get the lock?

| You ask for… ↓ / Another transaction holds… → | S (shared) | X (exclusive) |
|---|---|---|
| **S** (shared) | ✔ granted | ✘ you wait |
| **X** (exclusive) | ✘ you wait | ✘ you wait |

- Read it as a sentence: you ask for **S** while another transaction holds **S** → granted.
- Any **X**, on either side → you wait until the other commits or rolls back.

**In InnoDB:** UPDATE, DELETE and INSERT take **X locks** on the rows they change and keep them **until COMMIT or ROLLBACK**.

### InnoDB twist: a plain SELECT takes no locks

“Read the last saved copy while someone else edits.”

- T2 is changing John's salary. It holds an **X lock** until COMMIT.
- A **plain SELECT** asks for no lock. It reads the **last saved version**, so it never waits.
- Only **locking reads** (FOR SHARE, FOR UPDATE) ask for a lock, so only they wait.

![Timeline: T2 updates John's salary to 31000; T1's plain SELECT returns 30000 at once, its FOR UPDATE waits](images/Week6/32_plain_select_no_lock.png)

**Readers and writers don't block each other.** Except at SERIALIZABLE (Part 5). You will see this in tutorial Exercise 2.1.

### Locking reads: FOR SHARE and FOR UPDATE

Three ways to read a row. They differ in **what others can still do** until you COMMIT.

| | plain SELECT | SELECT … FOR SHARE | SELECT … FOR UPDATE |
|---|---|---|---|
| Meaning | “Just looking.” | “I'm reading this: don't change it.” | “I'm about to change this: hands off.” |
| Lock | none | S (shared) | X (exclusive), like UPDATE |
| Another session's read | ✔ | ✔ | ✔ (the saved value) |
| Another session's FOR SHARE | ✔ | ✔ | ✘ waits |
| Another session's FOR UPDATE / UPDATE | ✔ | ✘ waits | ✘ waits |
| Use when | Normal reads, lists, reports. | The row must stay the same while you work. | You read a row in order to change it. |

```sql
SELECT … WHERE id = 1;
… WHERE id = 1 FOR SHARE;
… WHERE id = 1 FOR UPDATE;
```

Locks last until **COMMIT or ROLLBACK**, so use FOR SHARE and FOR UPDATE **inside a transaction**. An UPDATE takes the same X lock as FOR UPDATE.

### Live demo: watch a lock

Two sessions on account (An 500, Binh 200). **Type your prediction in the chat before each step runs.**

| Step | Session | Statement | Prediction |
|---|---|---|---|
| 1 | S1 | `START TRANSACTION;` | |
| 2 | S1 | `SELECT * FROM account WHERE id = 1 FOR UPDATE;` | S1 now holds an X lock |
| 3 | S2 | `SELECT * FROM account WHERE id = 1;` | ? |
| 4 | S2 | `UPDATE account SET balance = balance + 1 WHERE id = 1;` | ? |
| 5 | S1 | `COMMIT;` | ? |
| 6 | S2 | `SELECT * FROM account;` | ? |

### What waiting looks like

![Session 2's UPDATE waits for Session 1's lock and finishes after Session 1 commits](images/Week6/35_lock_waiting.png)

**If Session 1 never finishes:** after **innodb_lock_wait_timeout** (50 s by default), Session 2 gets:

```text
ERROR 1205: Lock wait timeout exceeded
```

Only **that statement** is undone. The rest of Session 2's transaction **stays open**: roll back or retry.

**Tutorial tip:** a statement that seems to **hang** is waiting for a lock. Go to the other session and **COMMIT or ROLLBACK**.

To wait less:

```sql
SET SESSION innodb_lock_wait_timeout = 10;
```

### Three ways to prevent a lost update

**1. Atomic UPDATE** (best for: counters, stock, seats)

```sql
UPDATE account
SET balance = balance - 10
WHERE id = 1;
```

**Do the maths inside the UPDATE.** It locks the row and starts from the latest saved value. Our test: **190**.

**2. Lock first: FOR UPDATE** (best for: multi-step logic)

```sql
SELECT balance FROM account
WHERE id = 1 FOR UPDATE;
-- compute, then UPDATE
```

**Reserve the row before you read it.** The other transaction waits, then reads the new value. Our test: **190**.

**3. Version column** (best for: edit forms)

```sql
UPDATE account
SET balance = 90, version = 1
WHERE id = 1 AND version = 0;
```

**Save only if nobody changed it** since you read. **0 rows affected** means someone did: re-read and retry.

**Avoid:** plain SELECT, compute in your app, then write the computed number. That **is** the lost update.

### Solo activity 3: stop the double booking

Concert 7 has **1 seat left**. This runs for **every** buyer, inside a transaction:

```sql
SELECT seats_left FROM concert WHERE id = 7;  -- app sees 1
-- app: if seats_left > 0 then ...
UPDATE concert SET seats_left = 0 WHERE id = 7;
INSERT INTO ticket (concert_id, buyer) VALUES (7, ?);
```

**Two buyers click at the same moment:** both read **1**, both write 0, both get a ticket. **Tested: 2 tickets, 1 seat.**

- **Task:** rewrite the code so **only one** buyer can get the last seat. Name the problem and the fix you used.
- **Time:** 3 min, solo.
- **In the chat:** paste your fixed SQL (**2 to 4 lines**) and say what the **losing buyer** sees.
- Hint: look back at the three fixes. Which one needs the fewest statements?

### Deadlock: two transactions waiting for each other

“Two people each hold one key and wait for the other's key.”

![T1 locks An and T2 locks Binh, then each waits for the other; wait-for graph shows a cycle](images/Week6/38_deadlock.png)

InnoDB checks for this circle every time a transaction starts to wait. It rolls back one transaction, the **victim**:

```text
ERROR 1213 (40001): Deadlock found when trying to get lock; try restarting transaction
```

In our test **T2** was rolled back and T1 finished. **Your app must catch 1213 and run the whole transaction again.**

### Avoiding deadlocks and long waits

| Practice | How |
|---|---|
| Same order everywhere | lock rows in a fixed order, e.g. lower account id first |
| Short transactions | do slow work (APIs, user input) before START TRANSACTION |
| Lock what you will change, up front | use FOR UPDATE if you will change the row: FOR SHARE then UPDATE can deadlock |
| Index your WHERE columns | without an index, an UPDATE locks every row it scans |
| Retry on 1213 | deadlocks will still happen: catch the error, run the whole transaction again |
| Investigate | SHOW ENGINE INNODB STATUS shows the last deadlock: which rows and statements |

**Tested:** `UPDATE ... WHERE owner = 'An'` with **no index** on owner blocked another session's update of **Binh's** row. With an index on owner, it did not.

### Quick check: which one returns at once?

**T1** has run an UPDATE on row 1 and has **not committed**. The level is REPEATABLE READ.

**T2** now runs one of these on **row 1**. Which one returns **immediately**?

1. `SELECT ... FOR SHARE`
2. `SELECT ...` (plain)
3. `UPDATE ...`
4. `DELETE ...`

## Part 05: Isolation Levels

Topics: the trade-off, four levels, snapshots, MySQL vs textbook, setting a level.

### Isolation levels: a trade-off

Most DBMSs let you choose how strictly transactions are kept apart. MySQL offers the four standard levels.

![Four isolation levels on a scale from READ UNCOMMITTED to SERIALIZABLE, with REPEATABLE READ as MySQL default](images/Week6/42_isolation_levels.png)

| Level | In short |
|---|---|
| READ UNCOMMITTED | sees people typing |
| READ COMMITTED | sees the latest saved version, every time |
| REPEATABLE READ (MySQL default) | reads one photo until COMMIT |
| SERIALIZABLE | locks what it reads |

- More isolation: fewer anomalies, safer results.
- More locking and waiting: less concurrency, more deadlocks.

### Level 1: READ UNCOMMITTED

“I see people typing.”

- You see other people's changes **before they press Save** (COMMIT).
- If they undo, you have used a number that **never existed**.

![S2 updates An to 600 without committing, S1 reads 600, then S2 rolls back to 500](images/Week6/43_read_uncommitted.png)

Almost never used. **Problem it allows: dirty read.**

### Level 2: READ COMMITTED

“I see the latest saved version, every time I look.”

- You only see changes that were **saved** (committed).
- **Every SELECT** gets the newest saved version.
- If someone saves between two looks, the same row shows **two values**.

![S1 reads 500, S2 commits 600, S1 reads 600 in the same transaction](images/Week6/44_read_committed.png)

Default in PostgreSQL, Oracle and SQL Server. **Problem it allows: non-repeatable read.**

### Level 3: REPEATABLE READ

“I take a photo at my first look and keep reading the photo.”

- Your **first SELECT** takes a snapshot.
- Every plain SELECT reads it **until you COMMIT**.
- Others keep saving, but **your view doesn't move**.

![S1 reads 500, S2 commits 600, S1 still reads 500 from its snapshot](images/Week6/45_repeatable_read.png)

UPDATE and FOR SHARE / FOR UPDATE still use the latest saved row. **MySQL's default level.**

### Level 4: SERIALIZABLE

“Nobody may touch what I'm reading until I'm done.”

- Your reads **lock** the rows they read.
- Anyone who wants to change them **waits**.
- The result is as if transactions ran **one at a time**.

![S1 reads and locks An, S2's UPDATE waits until S1 commits](images/Week6/46_serializable.png)

Locks only inside a transaction; an autocommit SELECT does not. **Most correct, but slowest**: more waiting and more deadlocks.

### READ COMMITTED vs REPEATABLE READ

The only difference is **when the snapshot is taken**.

- **READ COMMITTED:** a new snapshot for **every SELECT**.
- **REPEATABLE READ:** one snapshot at the **first SELECT**, kept until COMMIT.

Same steps at both levels. **An has 500.** S1 reads An twice; in between, S2 changes it to 600 and commits.

| Step | What happens | READ COMMITTED: S1 sees | REPEATABLE READ: S1 sees |
|---|---|---|---|
| 1 | S1: START TRANSACTION | | |
| 2 | S1: SELECT balance | 500 | 500 (snapshot taken here) |
| 3 | S2: UPDATE to 600, COMMIT | | |
| 4 | S1: SELECT balance again | 600 (new snapshot) | 500 (same snapshot) |
| 5 | S1: COMMIT | | |
| 6 | S1: SELECT balance | 600 | 600 (new transaction, new snapshot) |

**Neither level ever shows uncommitted data.** They only differ in whether your view updates while your transaction is still open.

### Live demo: same query, two levels

account starts with An 500. **Type your answer for each ? in the chat before I press Enter.**

Round 1: READ COMMITTED

| Session | Statement | S1 sees |
|---|---|---|
| S1 | `SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED;` | |
| S1 | `START TRANSACTION;` `SELECT balance ... id = 1;` | 500 |
| S2 | `UPDATE account SET balance = 600 WHERE id = 1;  -- autocommit` | |
| S1 | `SELECT balance ... id = 1;` | ? |
| S1 | `COMMIT;` | |

Round 2: REPEATABLE READ

| Session | Statement | S1 sees |
|---|---|---|
| S1 | `SET SESSION TRANSACTION ISOLATION LEVEL REPEATABLE READ;` | |
| S1 | `START TRANSACTION;` `SELECT balance ... id = 1;` | 600 |
| S2 | `UPDATE account SET balance = 700 WHERE id = 1;  -- autocommit` | |
| S1 | `SELECT balance ... id = 1;` | ? |
| S1 | `COMMIT;  SELECT balance ... id = 1;` | ? |

### Which problems can still happen in MySQL?

| Level | Dirty read | Non-repeatable read | Phantom | Lost update (read, compute, write) |
|---|---|---|---|---|
| **READ UNCOMMITTED** (sees people typing) | **possible**: you read changes before they are saved | **possible**: no snapshot, every read is live | **possible**: no snapshot, new rows show up | **possible**: plain reads lock nothing |
| **READ COMMITTED** (new snapshot every SELECT) | **prevented**: you only see saved data | **possible**: each SELECT takes a new snapshot | **possible**: each SELECT sees newly saved rows | **possible**: plain reads lock nothing |
| **REPEATABLE READ** (one photo until COMMIT, default) | **prevented**: you only see saved data | **prevented**: same snapshot until COMMIT | **prevented**: new rows are not in your snapshot\* | **possible**: you write a number computed from the old snapshot |
| **SERIALIZABLE** (reads lock what they read) | **prevented**: your read waits for unsaved changes | **prevented**: rows you read are locked | **prevented**: the range you read is locked | **prevented**: the writers deadlock; one rolls back and retries |

\* Locking reads (FOR SHARE / FOR UPDATE) also block inserts into the range you read.

**Not the textbook table:** textbooks say REPEATABLE READ allows phantoms but stops lost updates. InnoDB is **better on phantoms** (the snapshot) and **worse on lost updates** (plain reads take no locks).

### Quick check: what does T1 see?

Level: **REPEATABLE READ**. **T1** reads balance: **100**. **T2** sets it to **200** and commits. **T1** runs `UPDATE account SET balance = balance + 1 WHERE id = 1;` and then reads the balance again.

What does T1 see?

1. 101
2. 201
3. 100
4. An error

### Why 201? Two kinds of read

A plain SELECT reads **the photo**. An UPDATE reads **the latest saved row**.

![T1 takes a photo at 100, T2 commits 200, T1's UPDATE reads 200 and writes 201](images/Week6/51_why_201.png)

| Kind | Behaviour |
|---|---|
| Plain SELECT | reads the **photo** (snapshot): 100. |
| UPDATE (and FOR UPDATE) | reads the **latest saved row**, locks it, then writes: 200 + 1. |
| Your own changes | you always **see your own writes**: 201. |

**Why not 101?** 100 + 1 would erase T2's committed 200: a lost update. MySQL avoids it by making UPDATE start from the latest saved row.

### The same story at every level

The level changes what a **plain SELECT** sees. The UPDATE starts from the latest saved row at every level.

| Level | T1 reads again after T2's COMMIT | T1's UPDATE (+ 1) | T1 sees at the end |
|---|---|---|---|
| READ UNCOMMITTED | 200 | 200 + 1 = 201 | **201** |
| READ COMMITTED | 200 (new snapshot) | 200 + 1 = 201 | **201** |
| REPEATABLE READ | **100** (same photo) | 200 + 1 = 201 (latest saved row) | **201** (the quiz) |
| SERIALIZABLE | **T2 can't commit yet** (T1's read locked the row, so T2 waits) | 100 + 1 = 101 | **101** (T2's 200 runs after T1 commits) |

**The real trap:** if your app reads 100 with a plain SELECT and then writes `SET balance = 101`, T2's 200 is lost. Let the UPDATE do the maths (`balance + 1`), or read with FOR UPDATE.

At REPEATABLE READ, rows that T1 did not change keep the old photo: if T2 also changed Binh, T1 still sees Binh's old balance until it commits.

### Setting the isolation level

| Statement | Applies to |
|---|---|
| `SET TRANSACTION ISOLATION LEVEL READ COMMITTED;` | the **next** transaction only |
| `SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED;` | every later transaction in **this session** |
| `SET GLOBAL TRANSACTION ISOLATION LEVEL READ COMMITTED;` | **new** sessions (needs admin rights) |
| `SELECT @@transaction_isolation;` | shows the **session** level |

- **Not after START TRANSACTION:** SET TRANSACTION inside an open transaction fails: **error 1568**. SET SESSION is accepted but only affects **later** transactions.
- **'Next transaction only' means it:** in our test, the transaction after that one was **back to REPEATABLE READ**.

```javascript
await conn.query('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');  // same connection,
await conn.beginTransaction();                                         // right before it starts
```

### Choosing a level for the job

| Scenario | Level | Plus |
|---|---|---|
| Transfers, stock or seat counts | **REPEATABLE READ** (default) | atomic UPDATEs or SELECT ... FOR UPDATE |
| A report with several queries that must agree | **REPEATABLE READ** (default) | run them in **one** transaction: one snapshot |
| Busy app with many lock waits on ranges | **READ COMMITTED** | fewer gap locks; accept non-repeatable reads |
| Consistent backup of the whole database | **REPEATABLE READ** | START TRANSACTION WITH CONSISTENT SNAPSHOT |
| A short check that must never be wrong | **SERIALIZABLE** | keep it tiny; retry on 1213 |
| Rough live counters, nothing important | **READ UNCOMMITTED** | rarely worth it |

**Rule of thumb:** keep the default, keep transactions short, and lock the rows you will change. Raise the level only for the **few transactions** that need it.

## Tutorial preparation and wrap-up

### Tutorial setup: two sessions at once

1. **Open two connections.** Workbench: open the same connection **twice** from the home screen (two tabs at the top), or use two terminal windows.
2. **Check they really differ.** Run `SELECT CONNECTION_ID();` in each: two different numbers = two sessions.
3. **Wait less when testing.** `SET SESSION innodb_lock_wait_timeout = 10;` in each session.
4. **Write down every step.** Time, session, statement and **exactly what you saw**.

Record it like this:

| time | Session 1 | Session 2 | what I saw |
|---|---|---|---|
| t1 | START TRANSACTION | START TRANSACTION | |
| t2 | SELECT ... (Salary) | | a value |
| t3 | | UPDATE ... | at once? waited? |
| t4 | ... | ... | |

**Stuck?** A hanging statement is waiting for a lock: **COMMIT or ROLLBACK** the other session.

- **First: reload COMPANY** (Week 5, Step S1). Last week's triggers would still fire and change your results.
- **Workbench:** leave the **auto-commit** toggle on (START TRANSACTION pauses it until COMMIT or ROLLBACK) and keep **Safe Updates** unticked (Week 1 setup), or UPDATEs may fail with error 1175.

### Solo activity 4: predict the tutorial

COMPANY database. John Smith (Ssn 123456789) earns **30000**.

| Ex | Experiment | Watch for | Post in the chat as |
|---|---|---|---|
| 1 | Make an employee a manager, +2000 salary; COMMIT vs ROLLBACK | what you read back afterwards | 1: COMMIT … / ROLLBACK … |
| 2.1 | S1 reads John; S2 reads and updates him. Then S1 uses FOR SHARE, then FOR UPDATE | does S2 return at once or wait? | 2.1: at once or wait (×3) |
| 2.2 | S1 and S2 each read a different employee FOR SHARE, then update the other's row | which session gets an error, and why | 2.2: S1 or S2, because … |
| 3.1 | Default level: S1 reads John; S2 updates and commits; S1 reads, commits, reads | the three salaries S1 sees | 3.1: …, …, … |
| 3.2 | READ UNCOMMITTED: S1 reads; S2 updates; S1 reads; S2 rolls back; S1 reads | the salaries S1 sees | 3.2: …, …, … |

- **Task:** predict each row **on your own**, using today's slides.
- **Time:** 3 min, solo.
- **In the chat:** **five lines**, one per row. Copy them for the tutorial.

### Quick check: three answers in the chat

**Q1.** A transaction runs two UPDATEs, then ROLLBACK. What is kept?

1. both UPDATEs
2. only the first UPDATE
3. nothing: both are undone

**Q2.** S1 has updated An's row but not committed. S2 runs an UPDATE on the same row. What happens?

1. S2 waits until S1 commits or rolls back
2. S2 overwrites S1's change at once
3. S2 gets an error at once

**Q3.** Default level (REPEATABLE READ). S1 reads An twice in one transaction; S2 commits a change in between. What does S1's second read show?

1. the new value
2. the same value as the first read
3. an error

### Key takeaways

| Takeaway | Detail |
|---|---|
| A transaction is all or nothing | START TRANSACTION ... COMMIT or ROLLBACK; errors do not roll back for you |
| ACID is the promise | InnoDB gives A, I and D; consistency also needs correct logic |
| Locks protect writes, snapshots serve reads | FOR UPDATE before you change; catch 1213 and retry |
| Isolation is a trade-off | REPEATABLE READ by default; it still allows the lost update |

**Next week: Intro to NoSQL.** Tables, joins and ACID are not the only way to store data. What do MongoDB and friends **give up**, and what do they **gain**?

**Before next week:** install MongoDB Server, Shell and Compass.
