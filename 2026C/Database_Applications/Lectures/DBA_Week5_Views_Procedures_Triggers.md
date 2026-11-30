# Views, Stored Procedures, Functions, Triggers

ISYS2099 | ISYS3434 · Database Applications · Week 5

## Today's plan

| # | Part | Content | Time |
|---|---|---|---|
| 01 | Views | Stored queries: create, use, update safely | ≈ 18 min |
| 02 | Materialized views | Stored results, and keeping them fresh | ≈ 10 min |
| 03 | Stored procedures | Parameters, IF, CASE, variables, loops | ≈ 21 min |
| 04 | Functions | Built-in and your own, inside SQL | ≈ 8 min |
| 05 | Triggers | Automatic actions, summaries, business rules | ≈ 22 min |

Then the tutorial: on the COMPANY database, build a view, a stored procedure, a function and two triggers.

Where this counts: CLO 2, the Midterm and Final Tests, and your group project database.

### Five things you can store in a database

| Object | What is stored | How you use it | It runs |
|---|---|---|---|
| View | a saved query, no data | `SELECT * FROM DeptEmp` | every time you query it |
| Materialized view | a query and its stored result | `SELECT * FROM dept_sum` | when you refresh it |
| Stored procedure | a named program of SQL steps | `CALL sp_get_mgr(5, @m)` | when you CALL it |
| Function | a program that returns one value | `SELECT getMgrSal(5)` | inside an expression |
| Trigger | a program tied to one table | (never called directly) | by itself, on INSERT, UPDATE or DELETE |

Navy = stores a query or data · red = a program you run · amber = a program that runs by itself

### Meet the data: the COMPANY database

Source script: company_innodb_withkey.sql, the COMPANY script from Weeks 1 and 3. Every result on today's slides comes from a fresh load.

6 tables, 45 rows: EMPLOYEE, DEPARTMENT, DEPT_LOCATIONS, PROJECT, WORKS_ON, DEPENDENT.

**EMPLOYEE: 8 rows**

| Employee | Ssn | Dno | Salary | Supervisor |
|---|---|---|---|---|
| John Smith | 123456789 | 5 | 30,000 | Franklin |
| Franklin Wong | 333445555 | 5 | 40,000 | James |
| Joyce English | 453453453 | 5 | 25,000 | Franklin |
| Ramesh Narayan | 666884444 | 5 | 38,000 | Franklin |
| James Borg | 888665555 | 1 | 55,000 | (none) |
| Jennifer Wallace | 987654321 | 4 | 43,000 | James |
| Ahmad Jabbar | 987987987 | 4 | 25,000 | Jennifer |
| Alicia Zelaya | 999887777 | 4 | 25,000 | Jennifer |

**DEPARTMENT: 3 rows**

| Dnumber | Dname | Manager |
|---|---|---|
| 5 | Research | Franklin Wong |
| 4 | Administration | Jennifer Wallace |
| 1 | Headquarters | James Borg |

Our demos add one employee: Tri Dang (Ssn 222222222) joins Research at 24,000.

## Part 01: Views

Topics: what a view is, creating one, updatable views, WITH CHECK OPTION.

### One question, written again and again

The same query is copy-pasted into every place that needs it:

- Monthly HR report
- Manager dashboard
- Mobile app screen

```sql
SELECT Dnumber, Dname, COUNT(*) ... JOIN ...
GROUP BY Dnumber, Dname;
```

The copy-paste problem: change the rule once (say, count only active staff) and you must find and fix every copy.

Save it once, as a view:

```sql
CREATE VIEW DeptEmp AS
SELECT Dnumber, Dname, COUNT(*) AS NoEmp
FROM Department JOIN Employee
  ON Dnumber = Dno
GROUP BY Dnumber, Dname;
```

Every app now writes:

```sql
SELECT * FROM DeptEmp WHERE NoEmp > 3;
```

### A view is a stored query with a name

![Department and Employee base tables feed the virtual table DeptEmp, which stores the SELECT, not the rows](images/Week5/07_view_stored_query.png)

| Use | Description |
|---|---|
| Simplify | Hide joins and calculations behind one simple name. |
| Restrict | Show only some columns or rows to a user or an app. |
| Summarize | Ready-made report data, always computed the same way. |

### Creating and querying a view

Syntax:

```sql
CREATE [OR REPLACE] VIEW view_name [(column_list)]
AS select_statement
[WITH CHECK OPTION];
```

Example:

```sql
CREATE VIEW DeptEmp AS
SELECT Dnumber, Dname, COUNT(*) AS NoEmp
FROM Department JOIN Employee
  ON Dnumber = Dno
GROUP BY Dnumber, Dname;

SELECT * FROM DeptEmp ORDER BY NoEmp;
```

Result:

| Dnumber | Dname | NoEmp |
|---|---|---|
| 1 | Headquarters | 1 |
| 4 | Administration | 3 |
| 5 | Research | 4 |

Rename the columns with a column list:

```sql
CREATE VIEW DeptEmp2 (DeptNo, DeptName, Headcount)
AS SELECT Dnumber, Dname, COUNT(*) ...
```

`SELECT * FROM DeptEmp2` returns the same three rows under these new column names (DeptNo, DeptName, Headcount).

- `DROP VIEW DeptEmp;` removes only the definition, never data
- `CREATE OR REPLACE VIEW` redefines it in one step

### What MySQL does when you query a view

![Four steps: you query the view, MySQL reads the definition, it combines the two, it runs on the base tables](images/Week5/09_query_view_steps.png)

`EXPLAIN SELECT * FROM DeptEmp` shows Department and Employee, plus a `<derived2>` temporary result for the GROUP BY.

### Views as a security filter

![Employee base table where only Fname, Lname and Dno are visible through the view, the other columns are locked](images/Week5/10_view_security_filter.png)

```sql
CREATE VIEW EmpPublic AS
SELECT Fname, Lname, Dno FROM Employee;

GRANT SELECT ON company.EmpPublic TO 'intern'@'localhost';
```

The intern can query EmpPublic but has no privilege on Employee itself: no Ssn, no salaries.

Rows can be filtered too:

```sql
CREATE VIEW ResearchStaff AS
SELECT Fname, Lname FROM Employee WHERE Dno = 5;
```

A team lead sees only their own department: same table, different window.

### Your turn: write a view

Solo task, 3 minutes, online: no pair or group work. Post in the chat: your CREATE VIEW, your SELECT and your row-count prediction.

1. Write CREATE VIEW EmpDeptName that shows each employee's first name, last name and department name.
2. Write a SELECT on your view that lists only the Research staff.
3. Predict: how many rows does your SELECT return? Use the data slide.
4. Hint: join Employee and Department on Dno = Dnumber.

Starter skeleton:

```sql
CREATE VIEW EmpDeptName AS
SELECT ...
FROM Employee JOIN Department ON ...;

SELECT ... FROM EmpDeptName WHERE ...;
```

### The definition is frozen at CREATE time

Step 1: create a table and a view.

```sql
CREATE TABLE t1 (c1 INT, c2 INT);
INSERT INTO t1 VALUES
  (1,11),(2,12),(3,13),(4,14);
CREATE VIEW v1 AS
SELECT * FROM t1
WHERE MOD(c2, 2) = 0;
```

| c1 | c2 |
|---|---|
| 2 | 12 |
| 4 | 14 |

Step 2: add a column to t1.

```sql
ALTER TABLE t1
  ADD COLUMN c3 INT DEFAULT 0;
SELECT * FROM v1;
```

| c1 | c2 |
|---|---|
| 2 | 12 |
| 4 | 14 |

Still only c1 and c2: no c3.

Step 3: drop a column v1 uses.

```sql
ALTER TABLE t1
  DROP COLUMN c1;
SELECT * FROM v1;
```

```text
ERROR 1356: View 'company.v1' references invalid table(s) or column(s) ...
```

```sql
SHOW CREATE VIEW v1; -- ... select `t1`.`c1` AS `c1`, `t1`.`c2` AS `c2` from `t1` where ...
```

Why: MySQL expands SELECT * into a fixed column list when the view is created. After changing base tables, re-create the view.

### Can you UPDATE through a view?

![Updatable: one view row maps to one Employee row. Not updatable: DeptEmp row Research | 4 maps to many Employee rows, with the list of constructs that make a view not updatable](images/Week5/13_updatable_views.png)

- One view row = one base row: `UPDATE EmpPublic SET Lname = 'Wong' ...` changes rows in Employee.
- One view row = many base rows: `UPDATE DeptEmp SET NoEmp = 10 ...` gives ERROR 1288: the target table DeptEmp is not updatable.

A view is NOT updatable if it uses: aggregate functions, DISTINCT, GROUP BY, HAVING, UNION, a subquery in the SELECT list.

### Rows can escape through a view

```sql
INSERT INTO v1 VALUES (5, 15);
```

```text
Query OK, 1 row affected
```

![t1 base table now holds (5, 15) but the view v1 does not show it](images/Week5/14_rows_escape_view.png)

v1 shows only rows where c2 is even. 15 is odd, yet MySQL accepted the row and stored it in t1.

Look through v1 and the new row is invisible.

Why it matters: if a view is how a user is allowed to see or change data, they can still write rows they will never be able to see again. Fix it with WITH CHECK OPTION.

### WITH CHECK OPTION closes the gap

```sql
CREATE OR REPLACE VIEW v1 AS
SELECT * FROM t1 WHERE MOD(c2, 2) = 0 WITH CHECK OPTION;
```

| Statement through v1 | Result | Why |
|---|---|---|
| `INSERT INTO v1 VALUES (7, 17);` | ERROR 1369 | 17 is odd: the new row would be invisible |
| `INSERT INTO v1 VALUES (6, 16);` | OK | 16 is even: the row stays inside the view |
| `UPDATE v1 SET c2 = 21 WHERE c1 = 2;` | ERROR 1369 | the row would move out of the view |
| `UPDATE v1 SET c2 = 22 WHERE c1 = 2;` | OK | still even, still visible |

The rule: every row you INSERT or UPDATE through the view must still satisfy the view's WHERE clause. The error message: `CHECK OPTION failed 'company.v1'`.

### Checkpoint 1 of 5: which view can you UPDATE?

Poll: type A, B, C or D in the chat. Each option is the SELECT inside `CREATE VIEW v AS ...`. Which view lets you change Employee rows with UPDATE?

```sql
CREATE VIEW v AS
  -- option A, B, C or D
UPDATE v SET ... WHERE ...;
```

A

```sql
SELECT Dno, COUNT(*) AS n
FROM Employee GROUP BY Dno
```

B

```sql
SELECT DISTINCT Dno
FROM Employee
```

C

```sql
SELECT Ssn, Fname, Salary
FROM Employee WHERE Dno = 5
```

D

```sql
SELECT Dno FROM Employee
UNION SELECT Dnumber FROM Department
```

## Part 02: Materialized Views

Topics: stored results, data warehouses, refresh (how and when), view vs MV.

### A materialized view stores the result

| View (the recipe) | Materialized view (the cooked dish) |
|---|---|
| Stores only the query | Stores the query and its result |
| Runs it every time you read | Reading is just a table scan |
| Always current, never faster | Fast, but can go stale |

MySQL has no CREATE MATERIALIZED VIEW, so we build one from a real table:

```sql
CREATE TABLE dept_sum (
  Dno INT NOT NULL PRIMARY KEY,
  Dname VARCHAR(50) NOT NULL,
  NoEmp INT);

INSERT INTO dept_sum
SELECT Dnumber, Dname, COUNT(*)
FROM Department JOIN Employee ON Dnumber = Dno
GROUP BY Dnumber, Dname;
```

Shortcut: `CREATE TABLE dept_sum AS SELECT ...` does both steps, but copies no keys: add the PRIMARY KEY afterwards.

Costs: extra disk space, and the copy must be kept consistent with the base tables.

### Summaries make reports fast

![sales table with 50 million rows is summed nightly into a 36-row materialized view that the dashboard reads](images/Week5/19_summary_mv_dashboard.png)

- Data warehouses call them summaries: pre-computed sums, counts and averages
- Some DBMSs use them automatically: Oracle can rewrite your query to read the MV instead
- PostgreSQL and Oracle have them built in: `CREATE MATERIALIZED VIEW ...;` in MySQL you build them

### The catch: stored results go stale

![Timeline 09:00 to next refresh: Research employees real count vs dept_sum, which goes stale after the INSERT](images/Week5/20_mv_stale_timeline.png)

Every INSERT, UPDATE or DELETE on a base table can make the MV stale. Two questions: how do we refresh it, and when?

### How to refresh: full rebuild or incremental

**Full refresh: rebuild from scratch.** Re-run the whole query. Simple and always correct, but slow on big tables.

```sql
DELIMITER $$
CREATE PROCEDURE sp_refresh_dept_sum()
BEGIN
  TRUNCATE TABLE dept_sum;
  INSERT INTO dept_sum
  SELECT Dnumber, Dname, COUNT(*) ...;
END $$
DELIMITER ;
```

Tip: readers see an empty table between TRUNCATE and INSERT. To avoid that gap, fill dept_sum_new, then swap names in one step with RENAME TABLE.

**Incremental (fast) refresh.** Apply only what changed since the last refresh. Fast, but more logic to get right.

- Oracle: keeps a materialized view log of changes and applies it
- MySQL: a trigger adjusts the summary as each row changes (Part 5)

```sql
UPDATE dept_sum SET NoEmp = NoEmp + 1
WHERE Dno = NEW.Dno;
```

One new employee: change one number, not rebuild everything.

### When to refresh: never, on a schedule, or at once

**Never** (static data only): build once: country codes, last year's closed accounts.

**On demand or on a schedule** (stale between refreshes): refresh when asked, or nightly with the MySQL Event Scheduler:

```sql
CREATE EVENT ev_refresh_dept_sum
ON SCHEDULE EVERY 1 DAY
STARTS CURRENT_DATE + INTERVAL 1 DAY + INTERVAL 2 HOUR
DO CALL sp_refresh_dept_sum();
```

**Immediately, on every change** (always current, slower writes): in MySQL: a trigger on the base table. Oracle also offers REFRESH ON COMMIT.

### View or materialized view?

| | View | Materialized view (in MySQL) |
|---|---|---|
| Create with | CREATE VIEW | CREATE TABLE + INSERT ... SELECT |
| Stores | the definition only | the definition and the data |
| Reading | runs the query every time | reads stored rows: fast |
| Freshness | always current | stale until refreshed |
| Extra cost | none | disk space and refresh work |
| Pick it when | you want simplicity or security | a heavy query is read far more often than data changes |

A trade-off, not a rule: you buy read speed with storage and freshness. Tutorial Ex 4 builds one and keeps it fresh with a trigger.

### Checkpoint 2 of 5: what does the dashboard show?

Poll: type A, B, C or D in the chat.

dept_sum is a materialized view, fully refreshed every night at 02:00.

- 10:00 Joyce English moves from Research (5) to Administration (4).
- 11:00 The dashboard runs this query:

```sql
SELECT NoEmp FROM dept_sum
WHERE Dno = 5;
```

What number does the dashboard show?

- A: 3: the live count
- B: 4: the count from the last refresh
- C: An error, because Employee changed
- D: No row until the next refresh

## Part 03: Stored Procedures

Topics: why procedures, DELIMITER, parameters, IF and CASE, variables, loops.

### SQL says what, not how

**Declarative SQL**: you say what you want; the optimizer decides how (Week 3). No variables, no IF, no loops.

**Procedural code**: step by step: variables, IF, CASE and loops. Stored procedures bring this into the database.

![Without a procedure the App makes 5 round trips to MySQL; with a procedure one CALL sp(...) runs all 5 steps](images/Week5/26_round_trips.png)

| Pros | Cons |
|---|---|
| Reuse tested code | Harder to version and test |
| Fewer round trips | MySQL-specific syntax |
| Security: GRANT EXECUTE only | |
| Logic in one place | |

You already ran one: `insert_random_sales()` in Week 4.

### Anatomy of a procedure, and why DELIMITER

```sql
DELIMITER $$                               (1)
CREATE PROCEDURE sp_name(parameters)       (2)
BEGIN                                      (3)
  -- one or more statements;
  SELECT ...;
END $$                                     (4)
DELIMITER ;                                (5)
```

1. Change the end marker to $$
2. Name and parameters
3. BEGIN ... END holds the body
4. $$ ends the whole CREATE
5. Back to ; for normal SQL

Why DELIMITER? The client sends a statement at every ; it sees. Without $$, it would cut here:

```sql
CREATE PROCEDURE p() BEGIN SELECT 1; END;
```

MySQL gets half a statement: syntax error.

### Your first procedure: sp_emp_family

```sql
DELIMITER $$
CREATE PROCEDURE sp_emp_family()
BEGIN
  SELECT Fname, Lname, Dependent_name, Relationship
  FROM Employee JOIN Dependent ON Ssn = Essn;
END $$
DELIMITER ;

CALL sp_emp_family();
```

| Fname | Lname | Dependent_name | Relationship |
|---|---|---|---|
| John | Smith | Alice | Daughter |
| John | Smith | Elizabeth | Spouse |
| John | Smith | Michael | Son |
| Franklin | Wong | Alice | Daughter |
| Franklin | Wong | Joy | Spouse |
| Franklin | Wong | Theodore | Son |
| Jennifer | Wallace | Abner | Spouse |

- Find it: Workbench: Schemas, Stored Procedures; or `SHOW PROCEDURE STATUS WHERE Db = 'company';`
- Change it: `DROP PROCEDURE IF EXISTS sp_emp_family;` then CREATE again. MySQL has no CREATE OR REPLACE PROCEDURE.

### Parameters: IN, OUT and INOUT

```sql
CREATE PROCEDURE name ([IN | OUT | INOUT] param_name DATA_TYPE, ...)
```

![IN: caller sends a value to the procedure; OUT: procedure hands a value back; INOUT: both directions](images/Week5/29_in_out_inout.png)

For OUT and INOUT, pass a session variable: `CALL sp_get_mgr(5, @mgr_name);` then read it with `SELECT @mgr_name;`

### IN parameter: dependents of one employee

```sql
DROP PROCEDURE IF EXISTS sp_emp_family;
DELIMITER $$
CREATE PROCEDURE sp_emp_family(IN EmpName VARCHAR(50))
BEGIN
  SELECT Fname, Lname, Dependent_name, Relationship
  FROM Employee JOIN Dependent ON Ssn = Essn
  WHERE Fname = EmpName;
END $$
DELIMITER ;

CALL sp_emp_family('Franklin');
```

| Fname | Lname | Dependent_name | Relationship |
|---|---|---|---|
| Franklin | Wong | Alice | Daughter |
| Franklin | Wong | Joy | Spouse |
| Franklin | Wong | Theodore | Son |

Classic bug: a parameter named like a column.

```sql
CREATE PROCEDURE sp_bug(IN Fname VARCHAR(50))
  ...
  WHERE Fname = Fname;   -- always true
```

`CALL sp_bug('Franklin')` matches all 8 employees: MySQL reads both sides as the parameter. Use names like p_fname or EmpName.

### OUT parameter: hand a value back

```sql
DELIMITER $$
CREATE PROCEDURE sp_get_mgr(IN DeptID INT,
                            OUT MgrName VARCHAR(50))
BEGIN
  SELECT CONCAT(Fname, ' ', Lname) INTO MgrName
  FROM Employee JOIN Department ON Ssn = Mgr_ssn
  WHERE Dnumber = DeptID;
END $$
DELIMITER ;
```

1. `CALL sp_get_mgr(5, @mgr_name);` DeptID = 5 goes in
2. `SELECT ... INTO MgrName` MgrName = 'Franklin Wong'
3. `SELECT @mgr_name;` 'Franklin Wong' comes back

| @mgr_name |
|---|
| Franklin Wong |

`SELECT ... INTO` copies a single row into variables. If no row matches, the variable stays as it was. An OUT parameter always starts as NULL, so here it stays NULL.

Next: return a friendlier answer with IF.

### IF: handle the not-found case

```sql
IF condition THEN
  statements;
ELSEIF other_condition THEN
  statements;
ELSE
  statements;
END IF;
```

![Flowchart: if MgrName IS NULL then 'Not found', otherwise keep the name found](images/Week5/32_if_not_found_flow.png)

```sql
  SELECT CONCAT(Fname, ' ', Lname)
  INTO MgrName
  FROM Employee JOIN Department
    ON Ssn = Mgr_ssn
  WHERE Dnumber = DeptID;

  IF MgrName IS NULL THEN
    SET MgrName = 'Not found';
  END IF;
```

```sql
CALL sp_get_mgr(10, @mgr_name);
SELECT @mgr_name;
```

| @mgr_name |
|---|
| Not found |

Department 10 does not exist.

### CASE: choose an action by value

```sql
DELIMITER $$
CREATE PROCEDURE show_what(IN a_name VARCHAR(50))
BEGIN
  CASE a_name
    WHEN 'E' THEN SELECT * FROM Employee;
    WHEN 'D' THEN SELECT * FROM Department;
    ELSE SELECT 'Invalid option';
  END CASE;
END $$
DELIMITER ;

CALL show_what('D');
```

| Dname | Dnumber | Mgr_ssn | Mgr_start_date |
|---|---|---|---|
| Headquarters | 1 | 888665555 | 1981-06-19 |
| Administration | 4 | 987654321 | 1995-01-01 |
| Research | 5 | 333445555 | 1988-05-22 |

Without the ELSE: `CALL show_what('X')` fails with ERROR 1339: Case not found.

Two kinds of CASE: the CASE statement here chooses which statements to run, and ends with END CASE. The CASE expression you know from SELECT returns a value and ends with END.

Next: your turn to complete a procedure, then the three kinds of variables.

### Your turn: complete the procedure

Solo task, 3 minutes, online: no pair or group work. Post in the chat: 1 = ..., 2 = ..., 3 = ..., and your value of @n.

1. Fill in blanks [1], [2] and [3] so the procedure returns a department's head count.
2. Predict what SELECT @n shows for department 4.

```sql
DELIMITER $$
CREATE PROCEDURE sp_dept_count(IN p_dno INT,
                               [1] p_count INT)
BEGIN
  SELECT COUNT(*) [2] p_count
  FROM Employee WHERE Dno = p_dno;
END $$
DELIMITER ;

CALL sp_dept_count(4, [3]);
SELECT @n;
```

### Three kinds of variables

| Kind | Looks like | Created by | Lives for | Example |
|---|---|---|---|---|
| Session (user) variable | `@mgr_name` | using it, or `SET @x = ...` | until you disconnect | `SET @n = 5;` |
| Local variable | `i` | `DECLARE` at the start of `BEGIN ... END` | that block only | `DECLARE i INT DEFAULT 1;` |
| System variable | `@@autocommit` | the server | the whole server (GLOBAL) or your connection (SESSION) | `SELECT @@autocommit;` |

- Declare first: all DECLAREs come before any other statement in a block
- Session variables leak: they keep their value between calls in the same connection
- `@@autocommit = 1`: every statement commits by itself: more in Week 6

### Three loops: WHILE, REPEAT, LOOP

![Flowcharts of WHILE (checks first), REPEAT (checks last) and LOOP (never checks, exits with LEAVE) with their syntax](images/Week5/36_three_loops.png)

Try it with n = 0: the WHILE version of calc_sum (next slide) returns 0, while a REPEAT version returns 1, because REPEAT runs its body once before testing.

### WHILE in action: calc_sum

```sql
DELIMITER $$
CREATE PROCEDURE calc_sum(IN stop_num INT,
                          OUT result INT)
BEGIN
  DECLARE i INT DEFAULT 1;
  SET result = 0;
  WHILE i <= stop_num DO
    SET result = result + i;
    SET i = i + 1;
  END WHILE;
END $$
DELIMITER ;

CALL calc_sum(5, @sum);
SELECT @sum;   -- 15
```

Trace it: stop_num = 5

| pass | i before | result after | i after |
|---|---|---|---|
| 1 | 1 | 1 | 2 |
| 2 | 2 | 3 | 3 |
| 3 | 3 | 6 | 4 |
| 4 | 4 | 10 | 5 |
| 5 | 5 | 15 | 6 |
| stop | 6 | 15 | 6 <= 5 is false |

1 + 2 + 3 + 4 + 5 = 15. Tracing on paper is the fastest way to debug a loop.

Forgot `SET i = i + 1`? The loop never ends. In Workbench, stop it with the Stop button or KILL QUERY.

### Labels: ITERATE and LEAVE (not RETURN)

```sql
CREATE PROCEDURE sum_odd(IN stop_num INT, OUT result INT)
BEGIN
  DECLARE i INT DEFAULT 0;
  SET result = 0;
  add_loop: LOOP                                      (1)
    SET i = i + 1;
    IF i > stop_num THEN LEAVE add_loop; END IF;      (2)
    IF MOD(i, 2) = 0 THEN ITERATE add_loop; END IF;   (3)
    SET result = result + i;
  END LOOP add_loop;
END
```

```sql
CALL sum_odd(10, @odd); SELECT @odd;   -- 1+3+5+7+9 = 25
```

1. `add_loop:` is the loop's label
2. LEAVE: exit the loop
3. ITERATE: next pass

A label names a block or loop. LEAVE label jumps out of it; ITERATE label jumps back to its start.

RETURN is for functions only. In a procedure: ERROR 1313. To stop early, label the BEGIN and LEAVE it:

```sql
proc: BEGIN
  IF n < 0 THEN
    LEAVE proc;
  END IF;
  ...
END proc
```

### Checkpoint 3 of 5: trace the loop

Poll: type A, B, C or D in the chat. What is r when the loop ends?

```sql
DECLARE i INT DEFAULT 1;
SET r = 1;
WHILE i <= 3 DO
  SET r = r * 2;
  SET i = i + 1;
END WHILE;
```

- A: 3
- B: 6
- C: 8
- D: 16

## Part 04: Functions

Topics: built-in functions, your own functions, characteristics, procedure vs function.

### Built-in functions you will use often

Examples run on James Borg (Ssn 888665555).

Date and time:

```sql
DATEDIFF('2026-12-25', '2026-10-21')        -- 65
DATE_ADD('2026-10-21', INTERVAL 30 DAY)     -- 2026-11-20
DATE_FORMAT('2026-10-21', '%d/%m/%Y')       -- 21/10/2026
```

Strings:

```sql
CONCAT(Fname, ' ', Lname)   -- 'James Borg'
UPPER(Lname)                -- 'BORG'
LEFT(Ssn, 3)                -- '888'
```

Type conversion:

```sql
CAST('2024-01-31' AS DATE)
  + INTERVAL 1 MONTH        -- 2024-02-29
```

Control flow:

```sql
IF(Salary > 30000, 'high', 'normal')   -- 'high'
IFNULL(Super_ssn, 'no boss')           -- 'no boss'
```

More: MySQL 8.4 manual, Built-In Function and Operator Reference.

### Creating your own function

```sql
CREATE FUNCTION func_name (param TYPE, ...)       (1)
RETURNS return_type                               (2)
[NOT] DETERMINISTIC                               (3)
CONTAINS SQL | NO SQL |                           (4)
READS SQL DATA | MODIFIES SQL DATA
BEGIN
  ...
  RETURN value;                                   (5)
END
```

1. Parameters are always IN
2. Type of the one value returned
3. Same inputs, same output?
4. What it does with data
5. At least one RETURN

| Characteristic | Use it when the function | Example |
|---|---|---|
| CONTAINS SQL | the default: no table reads or writes | `SET @n = 1` |
| NO SQL | only calculates, reads no tables | yearly pay = Salary * 12 |
| READS SQL DATA | runs SELECT statements | `getMgrSal(5)` |
| MODIFIES SQL DATA | changes data (rarely a good idea) | logging a call |

Skip 3 and 4 and MySQL 8 refuses: ERROR 1418, because binary logging is on by default and the defaults are NOT DETERMINISTIC CONTAINS SQL. Declare DETERMINISTIC, NO SQL or READS SQL DATA.

### Function example: getMgrSal

```sql
DELIMITER $$
CREATE FUNCTION getMgrSal(DeptNo INT)
RETURNS INT
NOT DETERMINISTIC READS SQL DATA       (1)
BEGIN
  DECLARE sal INT;
  SELECT Salary INTO sal
  FROM Employee JOIN Department ON Ssn = Mgr_ssn
  WHERE Dnumber = DeptNo;
  RETURN sal;
END $$
DELIMITER ;
```

1. needed in MySQL 8

| Call | Result | Why |
|---|---|---|
| `SELECT getMgrSal(5);` | 40000 | Franklin Wong manages Research |
| `SELECT getMgrSal(99);` | NULL | no department 99, so no row |

Why NOT DETERMINISTIC? The answer depends on table data, so the same input can give a different result tomorrow. Declaring only NOT DETERMINISTIC is not enough: MySQL 8 rejects it with error 1418.

### Functions work inside queries

```sql
SELECT Dname, getMgrSal(Dnumber) AS Salary
FROM Department
ORDER BY Salary DESC;
```

| Dname | Salary |
|---|---|
| Headquarters | 55000 |
| Administration | 43000 |
| Research | 40000 |

Also in WHERE (within 10% of their manager):

```sql
SELECT Fname, Salary, Dno FROM Employee
WHERE Salary > 0.9 * getMgrSal(Dno);
```

| Fname | Salary | Dno |
|---|---|---|
| Franklin | 40000 | 5 |
| Ramesh | 38000 | 5 |
| James | 55000 | 1 |
| Jennifer | 43000 | 4 |

Watch the cost: a function that runs a SELECT is called once per row. On a million rows that is a million small queries. A JOIN lets the optimizer do the same work in one set-based plan (Week 3).

### Procedure or function?

| | Stored procedure | Function |
|---|---|---|
| How you run it | `CALL sp_get_mgr(5, @m);` | `SELECT getMgrSal(5);` |
| Where it can appear | as its own statement | inside SELECT, WHERE, SET, other expressions |
| Gives back | nothing, OUT parameters or result sets | exactly one value, with RETURN |
| Parameters | IN, OUT and INOUT | IN only |
| Result sets | yes: a SELECT inside shows rows | not allowed (error 1415) |
| Typical job | a task: update salaries, refresh a summary | a calculation: manager salary, yearly pay |
| In the tutorial | Ex 2: sp_update_salary | Ex 3: fn_maxSalary |

Rule of thumb: if you want to use the answer inside a query, write a function; if you want something done, write a procedure.

### Checkpoint 4 of 5: fix ERROR 1418

Poll: type A, B, C or D in the chat. MySQL 8 answers ERROR 1418. What is the smallest fix?

```sql
DELIMITER $$
CREATE FUNCTION fn_top_earner(p_dno INT)
RETURNS CHAR(9)
BEGIN
  DECLARE v_ssn CHAR(9);
  SELECT Ssn INTO v_ssn FROM Employee
  WHERE Dno = p_dno
  ORDER BY Salary DESC LIMIT 1;
  RETURN v_ssn;
END $$
DELIMITER ;
```

- A: Wrap the code in DELIMITER $$ ... DELIMITER ;
- B: Add READS SQL DATA after RETURNS CHAR(9)
- C: Change RETURNS CHAR(9) to RETURNS INT
- D: Run it with CALL instead of SELECT

## Part 05: Triggers

Topics: BEFORE / AFTER, OLD and NEW, syncing a summary, business rules, errors.

### A trigger runs by itself when data changes

```sql
UPDATE Employee SET Salary = Salary + 1000 WHERE Dno = 5;
```

![MySQL changes 4 rows (John, Franklin, Joyce, Ramesh) and for each row runs BEFORE trigger, row is updated, AFTER trigger](images/Week5/48_trigger_per_row.png)

Trigger:

- A named object attached to one table
- Fires on INSERT, UPDATE or DELETE
- Runs once for each row the statement changes
- You never call it: the data change does

Same idea as a smoke alarm: nobody presses it; it reacts to an event. Every app that changes the table sets it off, whether it knows about the trigger or not.

### What triggers are used for

| Use | When | Then |
|---|---|---|
| Audit log | Updating a table | add a row to a log table with the time and the old and new values |
| Keep a summary in sync | Inserting an employee | add 1 to that department's count in dept_sum |
| Recalculate derived data | Deleting a dependent | update the employee's personal income tax allowance |
| Enforce a business rule | Adding a project for an employee | check weekly hours stay within the legal limit |

Tutorial: Ex 4 keeps a summary in sync, Ex 5 enforces the 40-hour rule.

### Six kinds of trigger: timing × event

![Grid of six trigger kinds: BEFORE and AFTER crossed with INSERT, UPDATE and DELETE, with the typical use of each](images/Week5/50_trigger_six_kinds.png)

BEFORE runs before the row is written, so it can check or change it. AFTER runs once the row is written. Some DBMSs also have INSTEAD OF triggers (often on views); MySQL does not.

### Writing and managing triggers

```sql
CREATE TRIGGER trigger_name
{BEFORE | AFTER} {INSERT | UPDATE | DELETE}
ON table_name FOR EACH ROW
[{FOLLOWS | PRECEDES} other_trigger]
trigger_body;
```

- One statement? Write it directly.
- Several? Wrap them in BEGIN ... END and use DELIMITER, as for procedures.
- Two triggers with the same timing and event? FOLLOWS or PRECEDES sets their order.

Managing triggers:

```sql
SHOW TRIGGERS LIKE 'Employee';      -- list triggers on a table
SHOW CREATE TRIGGER ins_emp;        -- see the full code
DROP TRIGGER IF EXISTS ins_emp;     -- remove one
```

No CREATE OR REPLACE TRIGGER: drop it, then create it again.

Inside the body you can use variables, IF, CASE, loops and SIGNAL: everything from Part 3. Two extra names, OLD and NEW, give you the row.

### OLD and NEW: the row before and after

```sql
UPDATE Employee SET Salary = 35000 WHERE Ssn = '123456789';
```

![OLD row has Salary 30000 and NEW row has Salary 35000; table of which of OLD and NEW exist for INSERT, UPDATE, DELETE](images/Week5/52_old_new.png)

`OLD.Salary` = 30000, `NEW.Salary` = 35000

- OLD is read-only: it is history: you cannot change it
- BEFORE can change NEW: `SET NEW.Salary = ...` before the row is written
- AFTER cannot change NEW: too late: error 1362, the row is already written

### A BEFORE trigger can fix the value

Rule: even_col must always hold an even number. Round odd values up.

```sql
CREATE TABLE t_even (
  id INT NOT NULL,
  even_col INT NOT NULL);

DELIMITER $$
CREATE TRIGGER trg_make_even
BEFORE INSERT ON t_even
FOR EACH ROW
BEGIN
  IF NEW.even_col % 2 = 1 THEN
    SET NEW.even_col = NEW.even_col + 1;
  END IF;
END $$
DELIMITER ;

INSERT INTO t_even VALUES (1, 2);
INSERT INTO t_even VALUES (5, 5);
SELECT * FROM t_even;
```

| id | even_col |
|---|---|
| 1 | 2 |
| 5 | 6 |

5 became 6 before it was stored.

Fixing silently vs refusing: often it is better to raise an error (SIGNAL) so the app knows.

Same idea for real tables: trim spaces, set a default status, fill a created_at time, round prices.

### Checkpoint 5 of 5: OLD or NEW?

Poll: type A, B, C or D in the chat. This trigger logs every removed project assignment. What goes in place of ???

```sql
CREATE TRIGGER trg_log_unassign
AFTER DELETE ON Works_on
FOR EACH ROW
  INSERT INTO unassign_log
  VALUES (OLD.Essn, ???, NOW());
```

- A: NEW.Hours
- B: OLD.Hours
- C: Works_on.Hours
- D: DELETED.Hours

### Keep a summary in sync with a trigger

dept_sum is the materialized view from Part 2.

```sql
DELIMITER $$
CREATE TRIGGER ins_emp
AFTER INSERT ON Employee
FOR EACH ROW
BEGIN
  UPDATE dept_sum SET NoEmp = NoEmp + 1
  WHERE Dno = NEW.Dno;
END $$
DELIMITER ;
```

```sql
INSERT INTO Employee (Fname, Minit, Lname, Ssn,
    Bdate, Address, Sex, Salary, Super_ssn, Dno)
VALUES ('Tri', 'T', 'Dang', '222222222', '1982-07-19',
    '101 Main Street', 'M', 24000, '333445555', 5);
```

dept_sum before:

| Dno | Dname | NoEmp |
|---|---|---|
| 5 | Research | 4 |
| 4 | Administration | 3 |
| 1 | Headquarters | 1 |

dept_sum after:

| Dno | Dname | NoEmp |
|---|---|---|
| 5 | Research | 5 |
| 4 | Administration | 3 |
| 1 | Headquarters | 1 |

Your turn: which other changes can make dept_sum wrong? Think about every statement that could change how many employees a department has.

### One trigger is not enough

| Event | Effect on dept_sum | Trigger |
|---|---|---|
| INSERT an employee | +1 for NEW.Dno | ins_emp (done) |
| DELETE an employee | -1 for OLD.Dno | del_emp |
| UPDATE Dno (transfer) | -1 for OLD.Dno, +1 for NEW.Dno | upd_emp_dno |
| INSERT a department | needs a new dept_sum row | one more trigger, or a refresh |

Tested: with only ins_emp, inserting and then deleting Tri left dept_sum at 5 for Research; the real count was 4.

```sql
CREATE TRIGGER del_emp
AFTER DELETE ON Employee FOR EACH ROW
  UPDATE dept_sum SET NoEmp = NoEmp - 1
  WHERE Dno = OLD.Dno;
```

```sql
CREATE TRIGGER upd_emp_dno
AFTER UPDATE ON Employee FOR EACH ROW
BEGIN
  IF NEW.Dno <> OLD.Dno THEN
    UPDATE dept_sum SET NoEmp = NoEmp - 1 WHERE Dno = OLD.Dno;
    UPDATE dept_sum SET NoEmp = NoEmp + 1 WHERE Dno = NEW.Dno;
  END IF;
END
```

Lesson: list every event that can change the summary, and cover each one. Tutorial Ex 4 does this for salaries.

### Enforce a business rule with SIGNAL

Rule: an employee may not earn more than the manager of their department.

```sql
DELIMITER $$
CREATE TRIGGER emp_sal_update
BEFORE UPDATE ON Employee
FOR EACH ROW
ok: BEGIN                                                  (1)
  DECLARE mgr_id CHAR(9);
  IF OLD.Salary = NEW.Salary THEN LEAVE ok; END IF;        (2)
  SELECT Mgr_ssn INTO mgr_id
  FROM Department WHERE Dnumber = NEW.Dno;
  IF mgr_id = NEW.Ssn THEN LEAVE ok; END IF;               (3)
  IF NEW.Salary > getMgrSal(NEW.Dno) THEN                  (4)
    SIGNAL SQLSTATE '45000'                                (5)
      SET MESSAGE_TEXT = 'Salary cannot be higher than manager';
  END IF;
END $$
DELIMITER ;
```

1. label from Part 3
2. salary unchanged: nothing to check
3. managers are exempt
4. function from Part 4
5. raise an error: the UPDATE fails

`SIGNAL SQLSTATE '45000'` is the generic "user-defined error". The client sees error 1644 and your message.

### The rule in action

Department 5: manager Franklin Wong earns 40,000. Tri Dang starts at 24,000.

1. OK (36000 ≤ 40000):

```sql
UPDATE ... SET Salary = 36000
WHERE Ssn = '222222222';
```

2. ERROR 1644 (45000): Salary cannot be higher than manager:

```sql
UPDATE ... SET Salary = 48000
WHERE Ssn = '222222222';
```

Tri's salary stays 36000: the failed UPDATE changed nothing.

Is the rule airtight? No: the trigger is BEFORE UPDATE only. An INSERT of a new employee earning 90,000 was accepted in our test. A BEFORE INSERT trigger closes that gap.

### Your turn: spot the three bugs

Solo task, 3 minutes, online: no pair or group work. Post in the chat: for each bug: line, problem, fix. Bonus: the error codes.

Rule: a new employee's salary below 20,000 is stored as 20,000.

1. Find the three bugs: give the line number, what goes wrong and the fix.
2. Bonus: which error code does each bug cause?

```sql
DELIMITER $$
CREATE TRIGGER trg_min_salary
AFTER INSERT ON Employee
FOR EACH ROW
BEGIN
  IF OLD.Salary < 20000 THEN
    UPDATE Employee SET Salary = 20000
    WHERE Ssn = NEW.Ssn;
  END IF;
END $$
DELIMITER ;
```

### Why put rules in the database?

![Web app (Java), Mobile app (Kotlin) and Admin script (Python) all go through the COMPANY database where a trigger enforces the rule](images/Week5/60_rules_in_database.png)

- One rule, every client: apps in any language, scripts and manual SQL all pass the same check
- Nobody can forget it: a new app or a quick fix in Workbench cannot skip the rule
- But it is hidden: developers may not know a trigger exists: document it

### When a trigger fails

![BEFORE trigger, row change, AFTER trigger and what happens when each fails; s1 and s2 succeed while s3 fails](images/Week5/61_trigger_fails.png)

```sql
UPDATE Employee SET Salary = Salary + 5000 WHERE Dno = 5;
```

Tri's row breaks the rule: error 1644.

Result: none of the 5 rows changed. InnoDB undoes every change made by the failed statement, including work its triggers did.

But each statement stands alone (autocommit is on): s1 and s2 stay in the database even though s3 failed.

Next week: transactions make s1, s2 and s3 succeed or fail together.

### Trigger limits and cautions

| You try to... | MySQL says |
|---|---|
| update the same table that fired the trigger | 1442: can't update table ... already used by statement |
| COMMIT or ROLLBACK inside a trigger | 1422: explicit or implicit commit is not allowed |
| create a trigger on a view | 1347: 'company.DeptEmp' is not BASE TABLE |
| change NEW in an AFTER trigger | 1362: updating of NEW row is not allowed |
| read OLD in an INSERT trigger | 1363: there is no OLD row in on INSERT trigger |

- Hidden logic: an INSERT that "does more" surprises people: document triggers
- Cost per row: a slow trigger body slows every INSERT, UPDATE or DELETE
- Chains: a trigger that updates another table can fire that table's triggers too

## Tutorial this week: five exercises on COMPANY

| Ex | Task | Part |
|---|---|---|
| Ex 1 View | dept_stats: dept id, name, manager's first name, number of employees. Test: filter NoEmp > 3, change Employee, query again. | Part 1 |
| Ex 2 Stored procedure | sp_update_salary(Ssn, increment) adds the increment to one employee's salary. Test: CALL it, then SELECT that salary. | Part 3 |
| Ex 3 Function | fn_maxSalary(Dnumber) returns the Ssn of the top earner. Test: one SELECT that lists each department's top earner. | Part 4 |
| Ex 4 Trigger 1 | Materialized view dept_avg_salary plus an UPDATE trigger on Employee. Test: change one salary, compare with AVG(Salary). | Parts 2 and 5 |
| Ex 5 Trigger 2 | An INSERT into Works_on must not push an employee's total above 40 hours. Test: one insert that should pass, one that should fail. | Part 5 |

Start from a fresh COMPANY database. For Ex 5, check SUM(Hours) per employee first so you know which insert should fail.

### Debugging checklist and error decoder

Checklist:

- DELIMITER $$ before, DELIMITER ; after
- DROP ... IF EXISTS before you create again
- SHOW CREATE PROCEDURE / FUNCTION / TRIGGER
- Test with one row, then check with SELECT
- Name parameters differently from columns

| Error | Usually means | Fix |
|---|---|---|
| 1064 near '' | DELIMITER missing: the statement was cut at a ; | add DELIMITER $$ ... $$ |
| 1304 / 1359 | routine / trigger already exists | DROP ... IF EXISTS first |
| 1418 | function declares no data characteristic | add READS SQL DATA or DETERMINISTIC |
| 1442 | trigger updates the table that fired it | use a BEFORE trigger and SET NEW.col |
| 1644 | your SIGNAL fired | working as designed: read the message |
| 1288 / 1369 | view not updatable / CHECK OPTION failed | check IS_UPDATABLE and the WHERE |

All of these errors were reproduced on MySQL 8.0.

### Quick check: vote 1, 2 or 3

Q1. v1 was created as `SELECT * FROM t1`. Then a column is added to t1. What does `SELECT * FROM v1` show?

1. the new column too
2. only the original columns
3. an error

Q2. Which one can you use inside a SELECT list?

1. a stored procedure
2. a trigger
3. a function

Q3. An UPDATE should change 5 rows. Its trigger raises an error on row 2. What is stored?

1. no rows changed
2. row 1 changed, rest not
3. rows 1, 3, 4, 5 changed

### Key takeaways

- **Views are saved queries**: simplify and secure; add WITH CHECK OPTION if users write through them
- **Materialized views trade freshness for speed**: in MySQL: a real table plus a refresh plan
- **Procedures do tasks, functions compute values**: DELIMITER, IN and OUT, IF, CASE, loops; READS SQL DATA
- **Triggers react to every change**: BEFORE fixes or blocks, AFTER syncs; SIGNAL enforces rules

Next week · W6: Transaction and Concurrency Management. s1 and s2 succeeded, s3 failed. How do we make all three succeed or fail together, even with many users at once?

Before next week: reload COMPANY, a fresh copy, without today's triggers.
