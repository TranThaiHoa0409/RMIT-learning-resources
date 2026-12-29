# Week 6 Tutorials

Use the "company" database for the exercises here.

## Exercise 1: Transaction

By default, MySQL does a commit after each SQL statement if that statement does not return an error.

You can execute the statement

```sql
START TRANSACTION;
```

to explicitly start a new transaction. This explicit transaction must end with either COMMIT or ROLLBACK

Execute those two scenarios

### Scenario 1: Commit

- Run START TRANSACTION;
- Assign an employee as the department manager of one department
- Increase the employee's salary by 2000
- COMMIT;
- Read the department and employee data again

### Scenario 2: Rollback

- Run START TRANSACTION;
- Assign an employee as the department manager of one department
- Increase the employee's salary by 2000
- ROLLBACK;
- Read the department and employee data again

## Exercise 2: Locks

Open two sessions to follow the tasks described here.

### 2.1 Shared lock & Exclusive lock

- Session 1 & 2: START TRANSACTION
- Session 1: SELECT one Employee
- Session 2: SELECT and UPDATE the Salary of the Employee selected in Session 1
- Observe the result
- Now, instead of SELECT, use SELECT … FOR SHARE/UPDATE and observe the new result.

### 2.2 Deadlock

- Session 1 & 2: START TRANSACTION
- Session 1: Get the salary of the employee whose Ssn is '123456789' FOR SHARE
- Session 2: Get the salary of the employee whose Ssn is '333445555' FOR SHARE
- Session 1: Update the salary of the employee whose Ssn is '333445555'
- Session 2: Update the salary of the employee whose Ssn is '123456789'

What are your conclusions?

## Exercise 3: Isolation Levels

Open two sessions to follow the tasks described here.

### 3.1 Default level (Repeatable Read)

- Session 1 & 2: START TRANSACTION
- Session 1: Get the salary of the employee whose Ssn is '123456789' (\*)
- Session 2: Update the salary of the employee whose Ssn is '123456789' and COMMIT
- Session 1: Get the salary of the employee whose Ssn is '123456789'
- Session 1: COMMIT and get the salary of the employee whose Ssn is '123456789' again

What are your conclusions?

### 3.2 Read Uncommitted

- Session 1 & 2: Change the isolation level to Read Uncommitted
- Session 1 & 2: START TRANSACTION
- Session 1: Get the salary of the employee whose Ssn is '123456789'
- Session 2: Update the salary of the employee whose Ssn is '123456789'
- Session 1: Get the salary of the employee whose Ssn is '123456789' again
- Session 2: ROLLBACK
- Session 1: Get the salary of the employee whose Ssn is '123456789' again

What are your conclusions?

## Student Guide

### How to use this guide

This guide walks you through every exercise in the Week 6 tutorial above, one statement at a time. It tells you exactly what to run and where, but not what you will see: you discover that yourself, and the questions help you explain it.

For every step, follow the same four moves:

- Predict. Before you press Ctrl+Enter, decide what you expect: a value, an error, or a statement that waits.
- Run. Run exactly one statement, in the session the step names.
- Observe. Write what happened in the What you saw column. Did it return at once or keep spinning? Which value came back?
- Explain. Answer the questions under the table.

Names used in this guide. S1 is Session 1, your left window. S2 is Session 2, your right window. Questions are numbered by exercise (Q1.3 is Exercise 1, question 3) so you can discuss them with your tutor.

A statement that keeps spinning is not broken. It is waiting for the other session. Write "waits" in your table and carry on in the other window, exactly as the steps say.

### Before you start: your predictions

Copy the five lines you posted in the chat for Solo activity 4 in the lecture, or make your predictions now. You will check them at the end.

| Exercise | Watch for | Your prediction |
|---|---|---|
| 1 | What you read back after COMMIT, and after ROLLBACK |  |
| 2.1 | Does S2 return at once or wait, when S1 uses a plain SELECT, FOR SHARE, FOR UPDATE? |  |
| 2.2 | Which session gets an error, and why? |  |
| 3.1 | The three salaries S1 sees |  |
| 3.2 | The three salaries S1 sees |  |

### Setup: two sessions on a fresh COMPANY

Every experiment today needs two separate sessions at the same time, on a freshly loaded COMPANY database. Do these five steps before Exercise 1; they follow the tutorial setup in the lecture.

#### Step S1. Reload COMPANY

Open company_innodb_withkey.sql (on GitHub, click Raw, then save it). In Workbench, make sure no text is selected and run the whole script with Ctrl+Shift+Enter (Cmd+Shift+Return on macOS), or the lightning icon. Check the row counts in the last result grid.

- QS.1 The script starts with DROP DATABASE IF EXISTS company. What happens to the views, procedures and triggers you made in Week 5? Why would last week's triggers spoil today's results?

#### Step S2. Open two sessions

On the Workbench home screen, click your connection tile, go back to the home screen, and click the same tile again. You now have two connection tabs along the top. Place them side by side: the left one is S1, the right one is S2. (In a terminal: open two windows and run mysql -u root -p company in each.)

![Two connection tabs give two sessions; two query tabs share one session](images/Week6/01_two_sessions.png)

Hint: connection tabs vs query tabs in Workbench

Only the left set-up gives each window its own session, and every experiment today depends on that.

#### Step S3. Prove the two sessions are different

Run in S1, then in S2:

```sql
SELECT CONNECTION_ID();
```

| Session | What you saw |
|---|---|
| S1 |  |
| S2 |  |

- QS.2 What would it mean if both windows printed the same number, and what would you do next? (The hint diagram in Step S2 helps.)

#### Step S4. Settings (run in both S1 and S2)

```sql
USE company;
SET SESSION innodb_lock_wait_timeout = 10;
SELECT @@autocommit, @@transaction_isolation, @@innodb_lock_wait_timeout;
```

| Variable | What you saw |
|---|---|
| @@autocommit | |
| @@transaction_isolation | |
| @@innodb_lock_wait_timeout | |

- QS.3 With the autocommit value you see, when is a single UPDATE saved permanently if you do not write START TRANSACTION?
- QS.4 The default lock wait is 50 seconds. Why is 10 seconds more useful today?

#### Step S5. Workbench checks

- Leave the auto-commit toggle in the editor toolbar switched on. START TRANSACTION pauses it for you.
- Keep Safe Updates unticked (Week 1 setup), or some UPDATEs fail with Error 1175.
- Keep DBMS connection read timeout at 600 (Week 2 setup), so Workbench does not drop a session that is waiting.

#### How to run each step

Run one statement at a time with Ctrl+Enter (Cmd+Return on macOS): it runs only the statement under the cursor. Never run a whole exercise at once, because the order and timing between the two windows is the experiment.

If a statement keeps spinning, it is waiting for the other session. Write "waits", switch to the other window, and continue. Before you reload COMPANY at any point, end the transaction in both windows with COMMIT or ROLLBACK, or the reload itself will wait.

### Exercise 1: COMMIT vs ROLLBACK

You will run the same two kinds of change twice. The first time you end with COMMIT, the second time with ROLLBACK. Watch what each session can see before and after the ending.

![A transaction holds pending changes until COMMIT or ROLLBACK](images/Week6/02_transaction_endings.png)

Hint: the life of one transaction

Keep this picture in mind as you run each scenario; the bold questions in it are answered by your own results.

#### Step 0. Look before you change anything (S1)

```sql
SELECT @@autocommit;

SELECT d.Dnumber, d.Dname, d.Mgr_ssn, d.Mgr_start_date, e.Fname, e.Lname, e.Salary
FROM Department d JOIN Employee e ON e.Ssn = d.Mgr_ssn
WHERE d.Dnumber = 5;

SELECT Ssn, Fname, Lname, Salary FROM Employee WHERE Ssn = '123456789';
```

The second query is the department query: it shows a department and its manager's salary together. You will reuse it many times, changing only the department number.

- Q1.1 Who manages Research (department 5) right now, and what does John Smith (123456789) earn? Write both down.

#### Scenario 1: end with COMMIT (John becomes manager of Research)

| Step | Session | Run | What you saw |
|---|---|---|---|
| 1 | S1 | START TRANSACTION; |  |
| 2 | S1 | UPDATE Department SET Mgr_ssn = '123456789', Mgr_start_date = CURDATE() WHERE Dnumber = 5; |  |
| 3 | S1 | UPDATE Employee SET Salary = Salary + 2000 WHERE Ssn = '123456789'; |  |
| 3a | S1 | the department query for department 5 |  |
| 3b | S2 | the department query for department 5, then SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '123456789'; |  |
| 4 | S1 | COMMIT; |  |
| 5 | S1, then S2 | the department query for department 5, and John's salary |  |
| 6 | S1 | ROLLBACK; then John's salary again |  |

- Q1.2 Predict before step 3b. S1 has changed the manager and the salary but has not committed. Will S2 see the old values or the new ones? Will S2 have to wait?
- Q1.3 Compare steps 3a and 3b. Why can two sessions show different data at the same moment? Which session's view matches what is permanently stored?
- Q1.4 Did S2's view change between steps 3b and 5? If so, which statement caused it, and could the ROLLBACK at step 6 undo it? If the raise had been a mistake, how could you reverse it now?

#### Scenario 2: end with ROLLBACK (Alicia becomes manager of Administration)

This scenario uses Alicia Zelaya (999887777) and Administration (department 4). John already manages Research after Scenario 1, so assigning him again would change nothing.

| Step | Session | Run | What you saw |
|---|---|---|---|
| 0 | S1 | the department query for department 4, and SELECT Ssn, Fname, Lname, Salary FROM Employee WHERE Ssn = '999887777'; |  |
| 1 | S1 | START TRANSACTION; |  |
| 2 | S1 | UPDATE Department SET Mgr_ssn = '999887777', Mgr_start_date = CURDATE() WHERE Dnumber = 4; |  |
| 3 | S1 | UPDATE Employee SET Salary = Salary + 2000 WHERE Ssn = '999887777'; |  |
| 3a | S1 | the department query for department 4 |  |
| 4 | S1 | ROLLBACK; |  |
| 5 | S1 | the department query for department 4, and Alicia's salary |  |

- Q1.5 Predict before step 4. After ROLLBACK, who will manage Administration, and what will Alicia earn?
- Q1.6 Compare steps 0, 3a and 5, including Mgr_start_date. Did the two UPDATEs really run? Did ROLLBACK undo only the last statement, or everything since START TRANSACTION?
- Q1.7 Optional. Between steps 3a and 4, run the department query for department 4 in S2. What does S2 see, and does that match your answer to Q1.3?

#### What are your conclusions?

- Q1.8 In one sentence each: what does COMMIT do, what does ROLLBACK do, and who can see a change before COMMIT?
- Q1.9 In the lecture's bank transfer example, 100 went missing. How would START TRANSACTION and COMMIT have prevented it?

#### Challenges (optional)

Try each one in S1. Predict first, then run.

**A. Forget START TRANSACTION.**

```sql
UPDATE Employee SET Salary = Salary + 2000 WHERE Ssn = '999887777';
ROLLBACK;
SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '999887777';
```

- Q1.10 What salary do you see, and why? If it is not Alicia's original salary, write one UPDATE that restores it.

**B. An error in the middle of a transaction.**

```sql
START TRANSACTION;
UPDATE Employee SET Salary = Salary + 2000 WHERE Ssn = '453453453';
UPDATE Department SET Mgr_ssn = '000000000' WHERE Dnumber = 1;
SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '453453453';
ROLLBACK;
SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '453453453';
```

- Q1.11 What happened at the second UPDATE, and why? (Hint: look at the foreign keys in the COMPANY script.) Before the ROLLBACK, was Joyce's raise still there? What does this tell you about errors inside a transaction, and why do the lecture's procedure and Node.js examples add an error handler and try/catch?

**C. A CREATE TABLE in the middle.**

```sql
START TRANSACTION;
UPDATE Employee SET Salary = Salary + 2000 WHERE Ssn = '999887777';
CREATE TABLE tmp_x (x INT);
ROLLBACK;
SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '999887777';
DROP TABLE tmp_x;
```

- Q1.12 Did the ROLLBACK undo the raise? Explain what CREATE TABLE did to the open transaction.

#### Reset before Exercise 2

Run COMMIT or ROLLBACK in both windows, then reload COMPANY (Step S1). Exercise 2 needs John back on his original salary.

### Exercise 2.1: Shared and exclusive locks

You will run the worksheet's steps three times. Only S1's read at step 2 changes: a plain SELECT (Round A), then FOR SHARE (Round B), then FOR UPDATE (Round C). Each round, S2 tries a plain SELECT, a FOR SHARE and an UPDATE on the same row. In every table, write whether each statement returned at once or waits, and what it showed.

![Lock compatibility grid: only shared and shared can be held together](images/Week6/03_lock_rules.png)

Hint: shared and exclusive lock rules from the lecture

Use this grid to make your predictions in Rounds B and C. Round A tests the one statement the grid leaves out.

#### Looking inside: the lock query

Some steps ask you to run this in a session that is not waiting. It lists every row lock InnoDB holds or is waiting for right now.

```sql
SELECT t.PROCESSLIST_ID AS conn, l.OBJECT_NAME AS tbl, l.INDEX_NAME AS idx,
       l.LOCK_TYPE AS type, l.LOCK_MODE AS mode, l.LOCK_STATUS AS status, l.LOCK_DATA AS data
FROM performance_schema.data_locks l
JOIN performance_schema.threads t ON t.THREAD_ID = l.THREAD_ID
ORDER BY conn, type DESC, data;
```

How to read it: conn is the session's CONNECTION_ID(). In mode, S means shared and X means exclusive; IS and IX are table-level "intention" locks InnoDB takes first; REC_NOT_GAP means a lock on one row only. status is GRANTED or WAITING. data is the key of the locked row.

To see who is waiting for whom:

```sql
SELECT waiting_pid, waiting_query, blocking_pid, wait_age_secs FROM sys.innodb_lock_waits;
```

#### Round A: S1 uses a plain SELECT

| Step | Session | Run | At once or waits? | What you saw |
|---|---|---|---|---|
| 1 | S1, then S2 | START TRANSACTION; |  |  |
| 2 | S1 | SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '123456789'; |  |  |
| 2a | S1 | the lock query |  |  |
| 3 | S2 | SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '123456789'; |  |  |
| 4 | S2 | UPDATE Employee SET Salary = Salary + 1000 WHERE Ssn = '123456789'; |  |  |
| 5 | S2 | the SELECT from step 3 |  |  |
| 6 | S1 | the SELECT from step 2 |  |  |
| 6a | S1 | the lock query |  |  |
| 7 | S2 | COMMIT; |  |  |
| 8 | S1 | the SELECT from step 2 |  |  |
| 9 | S1 | COMMIT; then the SELECT again |  |  |

- Q2.1 Predict before steps 3 and 4. S1 has just read John's row inside a transaction. Will S2's SELECT have to wait? Will S2's UPDATE?
- Q2.2 At step 2a, does S1 hold any lock on John's row? At step 6a, which session holds a lock on it, and in which mode?
- Q2.3 At steps 6 and 8, did S1's SELECT wait, and which salary did it show, even after S2 committed? Where did InnoDB find that value? (Exercise 3.1 returns to step 8)

#### Round B: S1 uses FOR SHARE

| Step | Session | Run | At once or waits? | What you saw |
|---|---|---|---|---|
| 1 | S1, then S2 | START TRANSACTION; |  |  |
| 2 | S1 | SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '123456789' FOR SHARE; |  |  |
| 2a | S1 | the lock query |  |  |
| 3 | S2 | SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '123456789'; |  |  |
| 4 | S2 | SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '123456789' FOR SHARE; |  |  |
| 5 | S2 | UPDATE Employee SET Salary = Salary + 1000 WHERE Ssn = '123456789'; |  |  |
| 6 | S1 | the lock query, then the sys.innodb_lock_waits query |  |  |
| 7 | S1 | COMMIT; (now watch S2's window) |  |  |
| 8 | S2 | the SELECT from step 3, then COMMIT; |  |  |

- Q2.4 Predict before step 3. Which of S2's three statements (steps 3, 4 and 5) will wait?
- Q2.5 Check the lock query at steps 2a and 6: S1 and S2 both held a FOR SHARE lock on the same row. Why was that allowed, when S2's UPDATE was not? Use the lock rules in the hint diagram.
- Q2.6 At exactly which moment did S2's UPDATE finish? What does that tell you about when a transaction releases its locks?

#### Round C: S1 uses FOR UPDATE

| Step | Session | Run | At once or waits? | What you saw |
|---|---|---|---|---|
| 1 | S1, then S2 | START TRANSACTION; |  |  |
| 2 | S1 | SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '123456789' FOR UPDATE; |  |  |
| 2a | S1 | the lock query |  |  |
| 3 | S2 | SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '123456789'; |  |  |
| 4 | S2 | SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '123456789' FOR SHARE; (leave it for about 10 seconds) |  |  |
| 5 | S2 | UPDATE Employee SET Salary = Salary + 1000 WHERE Ssn = '123456789'; |  |  |
| 6 | S1 | COMMIT; (now watch S2's window) |  |  |
| 7 | S2 | COMMIT; then the SELECT from step 3 |  |  |

- Q2.7 Predict before step 3. Which of S2's three statements will wait this time?
- Q2.8 What happened at step 4 after about 10 seconds? Copy any message you saw. Is S2's transaction still open afterwards, and how does step 5 help you tell?
- Q2.9 Compare the mode at step 2a of Round C with step 2a of Round B. What is the difference, and how does it explain your results?

John's salary goes up by 1000 in each round. That is expected: each round's UPDATE commits.

#### Round D (optional): S1 has an UPDATE that is not committed

| Step | Session | Run | At once or waits? | What you saw |
|---|---|---|---|---|
| 1 | S1 | START TRANSACTION; then UPDATE Employee SET Salary = Salary + 1000 WHERE Ssn = '123456789'; |  |  |
| 2 | S2 | SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '123456789'; |  |  |
| 3 | S2 | the same SELECT with FOR SHARE |  |  |
| 4 | S1 | ROLLBACK; (now watch S2's window) |  |  |
| 5 | S1 | START TRANSACTION; then the UPDATE from step 1 again |  |  |
| 6 | S2 | UPDATE Employee SET Salary = Salary + 1000 WHERE Ssn = '123456789'; |  |  |
| 7 | S1 | ROLLBACK; (now watch S2's window) |  |  |

- Q2.10 Which salary did S2's plain SELECT show at step 2: the one before or after S1's UPDATE? Why?

#### Your results grid

Read each row as a sentence: S1 has run this and not committed; then S2 runs the statement at the top of the column. Fill each cell with at once or waits, from your three (or four) rounds. This is the answer to the worksheet's "Observe the result".

| S1 has done this, not committed | S2: plain SELECT | S2: SELECT … FOR SHARE | S2: UPDATE |
|---|---|---|---|
| plain SELECT (Round A) |  |  |  |
| SELECT … FOR SHARE (Round B) |  |  |  |
| SELECT … FOR UPDATE (Round C) |  |  |  |
| UPDATE (Round D, optional) |  |  |  |

#### What are your conclusions?

- Q2.11 Compare the three columns of your grid. Which statements take row locks, which never wait, and why?
- Q2.12 Most web apps run far more reads than writes. Why would a database designer want plain SELECTs never to wait?
- Q2.13 In your group project, a user reads a product's stock and then buys one. Should that read use FOR SHARE or FOR UPDATE? Why?

#### Reset before Exercise 2.2

COMMIT or ROLLBACK in both windows, then reload COMPANY (Step S1).

### Exercise 2.2: Deadlock

Each session will lock one employee for reading, then try to update the other session's employee. Predict carefully at steps 4 and 5, and keep your eyes on both windows at step 5.

The two employees are John Smith (123456789) and Franklin Wong (333445555). Both sessions should still have innodb_lock_wait_timeout = 10 from Step S4.

| Step | Session | Run | At once or waits? | What you saw |
|---|---|---|---|---|
| 1 | S1, then S2 | START TRANSACTION; |  |  |
| 2 | S1 | SELECT Salary FROM Employee WHERE Ssn = '123456789' FOR SHARE; |  |  |
| 3 | S2 | SELECT Salary FROM Employee WHERE Ssn = '333445555' FOR SHARE; |  |  |
| 3a | S1 | the lock query (Exercise 2.1) |  |  |
| 4 | S1 | UPDATE Employee SET Salary = Salary + 1000 WHERE Ssn = '333445555'; |  |  |
| 4a | S2 | the lock query |  |  |
| 5 | S2 | UPDATE Employee SET Salary = Salary + 1000 WHERE Ssn = '123456789'; |  |  |
| 5a | S1 | nothing to type: look at S1's window right after step 5 |  |  |
| 6 | S1 | SELECT trx_mysql_thread_id, trx_state FROM information_schema.innodb_trx; |  |  |
| 7 | S1 | SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn IN ('123456789','333445555'); then COMMIT; |  |  |
| 8 | S2 | ROLLBACK; then the SELECT from step 7 |  |  |
| 9 | S1 | SHOW ENGINE INNODB STATUS; (open the Status cell and find LATEST DETECTED DEADLOCK) |  |  |

![Template for the locks and the wait-for graph of Exercise 2.2](images/Week6/04_wait_for_graph.png)

Template: locks and wait-for graph for Exercise 2.2

Copy this into your notes. Replace the two question marks in each box after step 3, then draw each dashed line as an arrow pointing the right way once you have run steps 4 and 5.

#### Questions

- Q2.14 Predict before steps 4 and 5. Will S1's UPDATE of Franklin return at once? What will happen when S2 then tries to update John, and which session, if any, will get an error?
- Q2.15 Complete the diagram: from step 3a, who holds which lock on which row; then draw the arrows after steps 4 and 5. Is the situation after step 4 already a deadlock? What changes after step 5?
- Q2.16 What happened in each window at step 5? Copy any message you saw. Use steps 6 and 7 to say what was undone, compare it with step 4 of Exercise 2.1 Round C, and explain what an application should do when this happens.

#### Challenges (optional)

End both transactions before each challenge. Predict first, then run.

**A. Use FOR UPDATE instead.** Repeat steps 1 to 5, but end steps 2 and 3 with FOR UPDATE instead of FOR SHARE.

- Q2.17 Did the deadlock go away? Explain why or why not, thinking about the order in which the two sessions lock the rows.

**B. Lock in the same order.**

| Step | Session | Run | At once or waits? | What you saw |
|---|---|---|---|---|
| 1 | S1, then S2 | START TRANSACTION; |  |  |
| 2 | S1 | SELECT Ssn, Salary FROM Employee WHERE Ssn IN ('123456789','333445555') ORDER BY Ssn FOR UPDATE; |  |  |
| 3 | S2 | the same statement as step 2 |  |  |
| 4 | S1 | UPDATE Employee SET Salary = Salary + 1000 WHERE Ssn = '333445555'; then COMMIT; |  |  |
| 5 | S2 | UPDATE Employee SET Salary = Salary + 1000 WHERE Ssn = '123456789'; then COMMIT; |  |  |

- Q2.18 Did either session get an error? What happened at step 3, and why does locking the rows in the same order matter?

**C. One row is enough.** Both sessions start a transaction and read John with FOR SHARE; then S1 updates John; then S2 updates John.

- Q2.19 Predict, then run. Explain the result with the lock rules from Exercise 2.1. Why does the lecture advise using FOR UPDATE, not FOR SHARE followed by UPDATE, when you will change the row?

#### What are your conclusions?

- Q2.20 In three sentences: what caused the deadlock, how did InnoDB resolve it, and which two habits would prevent it in your group project?

#### Reset before Exercise 3

COMMIT or ROLLBACK in both windows, then reload COMPANY (Step S1).

### Exercise 3.1: Default level (REPEATABLE READ)

S1 reads John's salary, S2 changes it and commits, then S1 reads again. The question is whether S1's second read inside the same transaction sees S2's committed change.

| Step | Session | Run | At once or waits? | What you saw |
|---|---|---|---|---|
| 0 | S1 and S2 | SELECT @@transaction_isolation; |  |  |
| 1 | S1, then S2 | START TRANSACTION; |  |  |
| 2 (\*) | S1 | SELECT Salary FROM Employee WHERE Ssn = '123456789'; |  |  |
| 3 | S2 | UPDATE Employee SET Salary = Salary + 5000 WHERE Ssn = '123456789'; then COMMIT; |  |  |
| 4 | S1 | SELECT Salary FROM Employee WHERE Ssn = '123456789'; |  |  |
| 5 | S1 | COMMIT; then the same SELECT again |  |  |

![Timeline of S1 reads at REPEATABLE READ and READ COMMITTED](images/Week6/05_snapshot_timeline.png)

Template: S1's reads in Exercise 3.1 and variant 4

Copy the timeline and replace each question mark with the salary you saw. Fill the second lane when you run variant 4.

#### Questions

- Q3.1 Predict before steps 3 and 4. Will S2's UPDATE have to wait because S1 has read the row? (Use your Exercise 2.1 grid.) After S2 commits, will S1 see the old salary or the new one?
- Q3.2 At step 4, did reading the same row twice inside one transaction give the same answer? What is the problem called when it does not? Did the result change at step 5, after S1's COMMIT, and why?
- Q3.3 The worksheet marks step 2 with (\*). What do you think is special about that first read? Variant 1 below lets you test your idea.

#### Variants (try at least two)

Before each variant, end both transactions, then undo S2's raise in S1 with no transaction open:

```sql
UPDATE Employee SET Salary = Salary - 5000 WHERE Ssn = '123456789';
```

| Variant | What to change in the steps above | Your prediction | What you saw |
|---|---|---|---|
| 1. What the (\*) is about | Skip step 2. S1's first read happens only at step 4 |  |  |
| 2. Snapshot up front | At step 1, S1 runs START TRANSACTION WITH CONSISTENT SNAPSHOT; instead. Skip step 2 |  |  |
| 3. A locking read | At step 4, S1 runs the SELECT with FOR SHARE added, then the plain SELECT once more |  |  |
| 4. READ COMMITTED | Before step 1, S1 runs SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED; |  |  |
| 5. The lecture quiz: UPDATE after a snapshot | At step 4, S1 runs UPDATE Employee SET Salary = Salary + 1 WHERE Ssn = '123456789'; then the SELECT; finish with ROLLBACK; |  |  |

After variant 4, put S1 back: SET SESSION TRANSACTION ISOLATION LEVEL REPEATABLE READ;

- Q3.4 Variants 1 and 2: when does InnoDB take S1's snapshot, at START TRANSACTION or at the first read? What does WITH CONSISTENT SNAPSHOT change, and why is that useful for backing up a whole database?
- Q3.5 Variants 3 and 5: which statements read the snapshot, and which read the latest committed row? Why does this protect against lost updates?
- Q3.6 Variant 4: did S1's two reads agree this time? Which problem from Part 3 of the lecture does this variant test for?

#### What are your conclusions?

- Q3.7 In two sentences: what does REPEATABLE READ guarantee for plain SELECTs inside one transaction, and when does a transaction see other sessions' commits?
- Q3.8 REPEATABLE READ still allows one problem in MySQL. Which one, and why does a snapshot not prevent it?

### Exercise 3.2: READ UNCOMMITTED

This time both sessions run at the lowest isolation level. S2 changes John's salary but never commits it, and S1 keeps reading.

First end both transactions and reload COMPANY (Step S1), so John is back on his original salary.

| Step | Session | Run | At once or waits? | What you saw |
|---|---|---|---|---|
| 1 | S1 and S2 | COMMIT; then SET SESSION TRANSACTION ISOLATION LEVEL READ UNCOMMITTED; then SELECT @@transaction_isolation; (one statement per line, each run with Ctrl+Enter) |  |  |
| 2 | S1, then S2 | START TRANSACTION; |  |  |
| 3 | S1 | SELECT Salary FROM Employee WHERE Ssn = '123456789'; |  |  |
| 4 | S2 | UPDATE Employee SET Salary = Salary + 5000 WHERE Ssn = '123456789'; (do not commit) |  |  |
| 5 | S1 | the SELECT from step 3 |  |  |
| 6 | S2 | ROLLBACK; |  |  |
| 7 | S1 | the SELECT from step 3, then COMMIT; |  |  |

Why COMMIT first? It ends any transaction still open in that window, so the new level really applies to the transaction you start in step 2. Run each statement on its own line.

![Timeline of S1 reads around the uncommitted change of S2](images/Week6/06_dirty_read_timeline.png)

Template: S1's reads around S2's uncommitted change

S2's change exists only between steps 4 and 6. Replace each question mark with the salary S1 saw, then draw a line from each read to the version it came from.

#### Questions

- Q3.9 Predict before steps 5 and 7. S2's change is not committed. At READ UNCOMMITTED, will S1 see it? And after S2's ROLLBACK, what will S1 read?
- Q3.10 At step 5, S2 held an exclusive lock on John's row. Did S1's SELECT have to wait? Explain using Exercise 2.1.
- Q3.11 After step 6, does the value S1 read at step 5 exist anywhere in the database? What is this problem called? Give one real example, in a shop or a bank, where acting on that value would cause harm.

#### Checks (optional)

End both transactions before each check.

| Check | What to do | Your prediction | What you saw |
|---|---|---|---|
| A. Whose level matters? | S2 runs SET SESSION TRANSACTION ISOLATION LEVEL REPEATABLE READ;. S1 stays at READ UNCOMMITTED. Repeat steps 2 to 6 |  |  |
| B. One level up | S1 runs SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED;. Repeat steps 2 to 7 |  |  |
| C. The wrong moment | In S1: START TRANSACTION;, the SELECT, then SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;, then COMMIT; |  |  |

- Q3.12 Check A: does the dirty read depend on the reader's level, the writer's level, or both?
- Q3.13 Check B: which levels prevent dirty reads?
- Q3.14 Check C: what happened? When must you choose the isolation level for a transaction?

#### What are your conclusions?

- Q3.15 In two sentences: what is a dirty read, and which isolation level allows it?
- Q3.16 MySQL lets you choose READ UNCOMMITTED, yet almost nobody uses it. Why does it save so little in InnoDB?

#### Clean up

In both windows run SET SESSION TRANSACTION ISOLATION LEVEL REPEATABLE READ; (or close and reopen the connection tabs). Then reload COMPANY so the next class starts clean.

### Before you leave

#### Check your predictions

Go back to the prediction table at the start of this guide. For each row, write what really happened and circle the predictions you got wrong: those are the ideas to review before the final test.

| Exercise | What really happened | Right or wrong? | Which lecture topic explains it? |
|---|---|---|---|
| 1 |  |  |  |
| 2.1 |  |  |  |
| 2.2 |  |  |  |
| 3.1 |  |  |  |
| 3.2 |  |  |  |

#### Pull it together

- Q4.1 Fill in the sentence: "A plain SELECT reads from ______ and takes ______ locks, so it never waits, except at the ______ isolation level."
- Q4.2 Match each experiment to an ACID letter it demonstrates: Exercise 1 (COMMIT vs ROLLBACK), Exercise 2 (locks), Exercise 3 (isolation levels).
- Q4.3 Pick one feature in your group project that changes several rows, or a counter that many users update (stock, seats, likes, a balance), and write the SQL steps it runs. Does it need a transaction? Should it use an atomic UPDATE (SET x = x - 1), SELECT … FOR UPDATE, or both? What should the code do if it receives Error 1213?

## Further Reading

- [company_innodb_withkey.sql (COMPANY script on GitHub)](https://github.com/TomHuynhSG/ISYS2099-ISYS3434-database-applications/blob/main/dataset/company_innodb_withkey.sql)
