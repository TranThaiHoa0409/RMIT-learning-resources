# Week 5 Tutorials

Use the "Company" database for this week's exercises

## Exercise 1: Views

Create a view dept_stats that stores the department id, department name, department manager's first name, and the number of employees in that department.

Write an SQL query accessing the dept_stats view to display departments whose number of employees is greater than 3.

Update the employee table and access the view again.

## Exercise 2: Stored Procedures

Create a stored procedure sp_update_salary that accepts an employee's Ssn and an increment salary amount. When called, it updates that employee's salary. For example, if employee '123456789' has a current salary of 40000, calling the procedure with '123456789' and 5000 updates the salary to 45000.

Call sp_update_salary once or more times to verify its correctness.

## Exercise 3: Functions

Create a function fn_maxSalary(Dnumber) that accepts a department number and returns the SSN of the employee with the highest salary in that department.

Write a SELECT statement that uses fn_maxSalary() to display, for each department, the department number, department name, and the first name and salary of its highest-paid employee.

## Exercise 4: Trigger 1

Create a materialized view dept_avg_salary that displays the department number, department name, and average salary in that department.

Create an UPDATE trigger on the Employee table to update dept_avg_salary automatically. Assume that department information does not change: Dno is not updated, only salary is.

Verify the correctness of the trigger.

## Exercise 5: Trigger 2

Create a trigger for inserts into works_on. When an employee is assigned a new project, their total working hours must not exceed 40. If this rule is violated, prevent the insert and raise an appropriate error message.

Verify the correctness of the trigger.

## Student Guide

#### How to use this guide

Work through these steps after reading the tutorial questions above. Each step gives you the SQL to run and questions to answer from what you see on your own screen. No outputs are shown here: finding and explaining them is the exercise.

#### Before you start

Today you store five kinds of objects inside the COMPANY database (a view, a stored procedure, a function, a materialized view and two triggers) and then prove that each one works.

By the end you should be able to:

- build a view over a join and explain why it is always current;
- write a stored procedure with IN parameters and call it safely;
- write a function that MySQL 8 accepts and use it inside a SELECT;
- keep a materialized view correct with an AFTER trigger;
- enforce a business rule with a BEFORE trigger and SIGNAL.

You need: MySQL Server 8 and Workbench from Week 1, and this week's lecture slides open.

#### How to work through each step

- Predict. Before running anything, write down what you expect. Wrong guesses are fine; they are where you learn the most.
- Run. To run one statement, click inside it and press Ctrl+Enter (Cmd+Enter on macOS). For a block that starts with DELIMITER $$, select everything from DELIMITER $$ down to DELIMITER ; and press Ctrl+Shift+Enter.
- Explain. Answer the numbered questions (QS.1, Q1.1, and so on) in your own notes. Your tutor will go through them at the end of the class.

Four habits that save time:

- Before each exercise, check which database you are in: SELECT DATABASE();.
- Errors appear in the Output panel as Error Code: NNNN. <message>. Write the number down; the error decoder at the end of this guide says what each one usually means.
- Lines marked Restore put data back. Do not skip them: later exercises assume the original values.
- Steps marked Experiment break something on purpose. Run them, read the error, answer the questions, then carry on.

#### Your results table

Copy this table into your notes and fill it in as you go.

| Exercise | Object you created (name and type) | How you tested it | What on screen proved it works | Error codes you met |
|---|---|---|---|---|
| Ex 1 |  |  |  |  |
| Ex 2 |  |  |  |  |
| Ex 3 |  |  |  |  |
| Ex 4 |  |  |  |  |
| Ex 5 |  |  |  |  |

### Setup: a fresh COMPANY database

#### Step S1: Load the script

- Download company_innodb_withkey.sql (on GitHub, click Raw, then save the file).
- Open it in Workbench. Make sure no text is selected, then run the whole script (Ctrl+Shift+Enter, or the lightning icon).
- Refresh SCHEMAS in the Navigator and expand company.

If you changed COMPANY in an earlier week (for example salaries in Week 3), you must reload it: every question below assumes the original data.

**Questions**

- QS.1 The script starts with DROP DATABASE IF EXISTS company. Later today you will create views, procedures, functions and triggers. What will happen to them if you run this script again? When could that be useful?
- QS.2 The last result grid counts the rows in each table. How many rows does WORKS_ON have?

#### Step S2: Get to know the data

```sql
USE company;
SELECT DATABASE();

SELECT Fname, Lname, Ssn, Dno, Salary, Super_ssn
FROM Employee
ORDER BY Dno, Salary DESC;

SELECT Dnumber, Dname, Mgr_ssn
FROM Department
ORDER BY Dnumber;
```

Keep both result grids visible: you will check your answers in Exercises 1 to 4 against them.

**Questions**

- QS.3 For each department, write down the manager's first name (match Mgr_ssn to an employee's Ssn), the number of employees, and the top earner with their salary.
- QS.4 What is the average salary of department 5? Work it out by hand now; Exercise 4 will compute it for you.
- QS.5 Ssn is stored as CHAR(9). Why should you write WHERE Ssn = '123456789' with quotes, even though it looks like a number?

### Exercise 1: Views (dept_stats)

You will build the view's SELECT in small pieces, test it, and only then save it as a view. This is the same idea as DeptEmp in the lecture, plus the manager's first name.

#### Step 1.1: Find each department's manager

```sql
SELECT d.Dnumber, d.Dname, m.Fname AS Mgr_fname
FROM Department d
JOIN Employee m ON m.Ssn = d.Mgr_ssn
ORDER BY d.Dnumber;
```

**Questions**

- Q1.1 Which column in Department points to the manager's row in Employee? Do the names match your answer to QS.3?
- Q1.2 The alias m stands for "Employee in its manager role". In the next step Employee appears a second time with a different alias. Why can one table appear twice in the same query?

#### Step 1.2: Add the staff, then count them

![Employee joined twice in two roles](images/Week5/01_ex1_two_roles.png)

Hint for Steps 1.1 and 1.2: the two joins behind dept_stats

The same Employee table is joined twice, under two aliases, for two different jobs. Keep this picture in mind while you answer Q1.3.

First look at the rows before any counting:

```sql
SELECT d.Dnumber, d.Dname, m.Fname AS Mgr_fname, e.Fname AS Staff_fname
FROM Department d
JOIN Employee m      ON m.Ssn = d.Mgr_ssn     -- manager role
LEFT JOIN Employee e ON e.Dno = d.Dnumber     -- staff role
ORDER BY d.Dnumber;
```

Now fold those rows into one row per department. Predict NoEmp for each department before you run it:

```sql
SELECT d.Dnumber, d.Dname, m.Fname AS Mgr_fname, COUNT(e.Ssn) AS NoEmp
FROM Department d
JOIN Employee m      ON m.Ssn = d.Mgr_ssn
LEFT JOIN Employee e ON e.Dno = d.Dnumber
GROUP BY d.Dnumber, d.Dname, m.Fname
ORDER BY d.Dnumber;
```

Experiment: delete the GROUP BY line from the second query and run it again.

**Questions**

- Q1.3 How many rows does the first query return, and why does each manager's name repeat? After the second query, check your predicted NoEmp values: is each manager also counted in their own department?
- Q1.4 Which error number did the experiment give? In your own words, what rule did the query break?
- Q1.5 Why does the staff join use LEFT JOIN and COUNT(e.Ssn) rather than JOIN and COUNT(*)? Write down your guess; Step 1.6 lets you test it.

#### Step 1.3: Save the query as a view (tutorial question 1)

```sql
DROP VIEW IF EXISTS dept_stats;

CREATE VIEW dept_stats AS
SELECT d.Dnumber, d.Dname, m.Fname AS Mgr_fname, COUNT(e.Ssn) AS NoEmp
FROM Department d
JOIN Employee m      ON m.Ssn = d.Mgr_ssn
LEFT JOIN Employee e ON e.Dno = d.Dnumber
GROUP BY d.Dnumber, d.Dname, m.Fname;

SHOW FULL TABLES WHERE Table_type = 'VIEW';
SHOW CREATE VIEW dept_stats;
```

Experiment: run the CREATE VIEW statement a second time.

**Questions**

- Q1.6 How many rows did CREATE VIEW affect? What does that tell you about what a view stores?
- Q1.7 Read the output of SHOW CREATE VIEW (right-click the cell and choose Open Value in Viewer). How is the stored text different from what you typed?
- Q1.8 What error did the experiment give? Name two ways to avoid it.

#### Step 1.4: Query the view (tutorial question 2)

```sql
SELECT * FROM dept_stats WHERE NoEmp > 3;

EXPLAIN SELECT * FROM dept_stats WHERE NoEmp > 3;
```

**Questions**

- Q1.9 Which department(s) are returned? Does this match your answer to QS.3?
- Q1.10 In Step 1.2 the count came from GROUP BY, so filtering on it would need HAVING. Why does a plain WHERE work here?
- Q1.11 In the EXPLAIN output, which table name appears that is neither d, m nor e? What do you think it is? (Hint: lecture slide "What MySQL does when you query a view".)

#### Step 1.5: Change Employee, then query the view again (tutorial question 3)

Joyce English (453453453) moves from Research to Administration:

```sql
UPDATE Employee SET Dno = 4 WHERE Ssn = '453453453';

SELECT * FROM dept_stats ORDER BY Dnumber;
SELECT * FROM dept_stats WHERE NoEmp > 3;
```

Restore (do not skip):

```sql
UPDATE Employee SET Dno = 5 WHERE Ssn = '453453453';
SELECT * FROM dept_stats ORDER BY Dnumber;
```

**Questions**

- Q1.12 Predict both results before running them. Were you right?
- Q1.13 You never refreshed or re-created the view. Why did its numbers change? Complete the sentence: "A view stores the \_\_\_\_\_\_, not the \_\_\_\_\_\_."

#### Step 1.6: Going further

Experiment A: try to change the count through the view.

```sql
UPDATE dept_stats SET NoEmp = 10 WHERE Dnumber = 5;

SELECT TABLE_NAME, IS_UPDATABLE
FROM INFORMATION_SCHEMA.VIEWS
WHERE TABLE_SCHEMA = 'company';
```

Experiment B: add a department that has no employees yet, look at it through two versions of the view, then remove it.

```sql
INSERT INTO Department VALUES ('Marketing', 6, '888665555', '2026-11-21');
SELECT * FROM dept_stats ORDER BY Dnumber;

CREATE VIEW dept_stats_v2 AS
SELECT d.Dnumber, d.Dname, m.Fname AS Mgr_fname, COUNT(*) AS NoEmp
FROM Department d
JOIN Employee m      ON m.Ssn = d.Mgr_ssn
LEFT JOIN Employee e ON e.Dno = d.Dnumber
GROUP BY d.Dnumber, d.Dname, m.Fname;
SELECT * FROM dept_stats_v2 ORDER BY Dnumber;

DROP VIEW dept_stats_v2;
DELETE FROM Department WHERE Dnumber = 6;   -- Restore
```

**Questions**

- Q1.14 Which error did Experiment A give, and what is IS_UPDATABLE? One row of dept_stats stands for how many rows of Employee? Why can MySQL not translate your UPDATE?
- Q1.15 What NoEmp does Marketing show in each version? Which one is right, and why does COUNT(*) get it wrong?
- Q1.16 If the view used JOIN instead of LEFT JOIN for the staff, would Marketing appear at all? Explain without running it, then check by editing dept_stats_v2 if you have time.

### Exercise 2: Stored procedure (sp_update_salary)

The procedure takes an employee's Ssn and an amount, and adds the amount to that employee's salary. You test it the simplest way possible: look at the salary, call the procedure, look again.

#### Step 2.1: Look before you change anything

```sql
SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '123456789';
```

**Questions**

- Q2.1 What is John Smith's salary? The tutorial text uses 40000 as an example. After one call with 5000, what should John's salary be on your data?

#### Step 2.2: Create the procedure (tutorial question 1)

Select the whole block, from DROP PROCEDURE to DELIMITER ;, and press Ctrl+Shift+Enter.

```sql
DROP PROCEDURE IF EXISTS sp_update_salary;

DELIMITER $$
CREATE PROCEDURE sp_update_salary(IN p_ssn CHAR(9), IN p_increment DECIMAL(10,2))
BEGIN
  UPDATE Employee
  SET Salary = Salary + p_increment
  WHERE Ssn = p_ssn;
END $$
DELIMITER ;

SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '123456789';
SHOW PROCEDURE STATUS WHERE Db = 'company';
```

**Questions**

- Q2.2 Did John's salary change when you created the procedure? What is the difference between CREATE PROCEDURE and CALL?
- Q2.3 What does DELIMITER $$ tell Workbench, and why does it need telling? (Lecture slide "Anatomy of a procedure, and why DELIMITER".)
- Q2.4 Why is p_ssn declared as CHAR(9), and why does its name start with p_? Keep your answer: Step 2.5 tests the second part.

![What happens inside a CALL](images/Week5/02_ex2_call_flow.png)

Hint for Steps 2.3 and 2.5: what happens inside a CALL

The top row is the procedure you just created; the bottom row is Experiment C. The only difference is one parameter's name. Decide what each Ssn in the bottom row refers to, then check your answer by running the experiment.

#### Step 2.3: Call it and check (tutorial question 2)

```sql
CALL sp_update_salary('123456789', 5000);
SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '123456789';

CALL sp_update_salary('123456789', 5000);
SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '123456789';
```

**Questions**

- Q2.5 What does the Output panel say for each CALL? What does "row(s) affected" count here?
- Q2.6 Record John's salary after each call. Is it safe to run the same CALL twice by accident? What would a bank do about that?

#### Step 2.4: Restore John's salary (do not skip)

```sql
UPDATE Employee SET Salary = 30000 WHERE Ssn = '123456789';
SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '123456789';
```

- Q2.7 Exercise 4 stores department averages. Why must John be back at his original salary before you start it?

#### Step 2.5: Experiments: break it on purpose

Experiment A: no DELIMITER. Run this block as it is.

```sql
CREATE PROCEDURE sp_no_delimiter(IN p_ssn CHAR(9))
BEGIN
  SELECT Fname FROM Employee WHERE Ssn = p_ssn;
END;
```

Experiment B: create it twice. Run the whole Step 2.2 block again, but without its first line (DROP PROCEDURE IF EXISTS ...).

Experiment C: a parameter with the same name as a column. The transaction lets you undo the damage (you will learn transactions properly in Week 6). Run the statements one at a time.

```sql
DROP PROCEDURE IF EXISTS sp_update_salary_bug;
DELIMITER $$
CREATE PROCEDURE sp_update_salary_bug(IN Ssn CHAR(9), IN increment DECIMAL(10,2))
BEGIN
  UPDATE Employee SET Salary = Salary + increment WHERE Ssn = Ssn;
END $$
DELIMITER ;

START TRANSACTION;
CALL sp_update_salary_bug('123456789', 5000);
SELECT Fname, Salary FROM Employee ORDER BY Ssn;
ROLLBACK;
SELECT Fname, Salary FROM Employee ORDER BY Ssn;

DROP PROCEDURE sp_update_salary_bug;
```

Experiment D: wrong inputs.

```sql
CALL sp_update_salary('111111112', 1000);
CALL sp_update_salary('123456789');
```

**Questions**

- Q2.8 Experiments A and B: which error numbers did you get? In A, where did Workbench cut the statement, and why? In B, since MySQL has no CREATE OR REPLACE PROCEDURE, what do you do instead?
- Q2.9 Experiment C: how many rows did the CALL affect, or which error did you get? Inside the procedure, does Ssn mean the column or the parameter, and why does the WHERE clause match what it matches? (If a classmate saw something different, compare your Workbench Safe Updates settings: which is safer?)
- Q2.10 Experiment D: the first CALL names an employee who does not exist. Is that an error? Should it be? What does the second CALL's error message tell you?

#### Step 2.6: Challenge (optional)

Write sp_update_salary_v2 that raises an error when no employee matched. Fill in the blanks, then test it with '111111112' and with '123456789' (restore John afterwards).

```sql
DROP PROCEDURE IF EXISTS sp_update_salary_v2;
DELIMITER $$
CREATE PROCEDURE sp_update_salary_v2(IN p_ssn CHAR(9), IN p_increment DECIMAL(10,2))
BEGIN
  UPDATE Employee SET Salary = Salary + p_increment WHERE Ssn = p_ssn;
  IF __________ = 0 THEN          -- hint: a function that returns the rows the last statement changed
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '__________';
  END IF;
END $$
DELIMITER ;
```

- Q2.11 Which error number does the client see when SIGNAL fires? You will use SIGNAL again in Exercise 5.

### Exercise 3: Function (fn_maxSalary)

A function returns exactly one value, so you can use it inside a SELECT. fn_maxSalary takes a department number and returns the Ssn of that department's highest-paid employee.

#### Step 3.1: First attempt (an error on purpose)

```sql
DROP FUNCTION IF EXISTS fn_maxSalary;

DELIMITER $$
CREATE FUNCTION fn_maxSalary(p_dno INT)
RETURNS CHAR(9)
BEGIN
  DECLARE v_ssn CHAR(9);
  SELECT Ssn INTO v_ssn FROM Employee WHERE Dno = p_dno ORDER BY Salary DESC LIMIT 1;
  RETURN v_ssn;
END $$
DELIMITER ;
```

**Questions**

- Q3.1 What error number do you get? The message names three keywords. Which are they?
- Q3.2 This function runs a SELECT on Employee. Which of the three keywords describes it honestly?
- Q3.3 DETERMINISTIC would also make the error go away. Why would it be a false promise here? (Hint: will fn_maxSalary(5) give the same answer after a pay rise?)

#### Step 3.2: Create the function correctly (tutorial question 1)

```sql
DELIMITER $$
CREATE FUNCTION fn_maxSalary(p_dno INT)
RETURNS CHAR(9)
NOT DETERMINISTIC
READS SQL DATA
BEGIN
  DECLARE v_ssn CHAR(9);
  SELECT Ssn INTO v_ssn
  FROM Employee
  WHERE Dno = p_dno
  ORDER BY Salary DESC
  LIMIT 1;
  RETURN v_ssn;
END $$
DELIMITER ;
```

**Questions**

- Q3.4 Why is the return type CHAR(9)?
- Q3.5 What does SELECT ... INTO v_ssn do differently from a normal SELECT? What would happen if the SELECT inside a function had no INTO?
- Q3.6 What is the job of ORDER BY Salary DESC LIMIT 1? What could go wrong without LIMIT 1?

#### Step 3.3: Test the function on its own

```sql
SELECT fn_maxSalary(5), fn_maxSalary(4), fn_maxSalary(1), fn_maxSalary(99);
```

Experiment: try to run it like a procedure.

```sql
CALL fn_maxSalary(5);
```

**Questions**

- Q3.7 Look up each returned Ssn in your Step S2 grid. Are they the top earners you wrote down for QS.3?
- Q3.8 What does fn_maxSalary(99) return, and why? Which line of the function decides that?
- Q3.9 What error does the experiment give? Why can you not CALL a function?

#### Step 3.4: Use the function in one query (tutorial question 2)

![Function called once per department row](images/Week5/03_ex3_function_per_row.png)

Hint for Step 3.4: how ON e.Ssn = fn_maxSalary(d.Dnumber) works

Read each lane left to right: a department number goes in, one Ssn comes out, and the join turns that Ssn into a name and a salary. Fill in the ? marks from Step 3.3 before you run the query.

```sql
SELECT d.Dnumber, d.Dname, e.Fname, e.Salary
FROM Department d
JOIN Employee e ON e.Ssn = fn_maxSalary(d.Dnumber)
ORDER BY d.Dnumber;
```

Check your answer with a query that does not use the function:

```sql
SELECT d.Dnumber, d.Dname, e.Fname, e.Salary
FROM Department d
JOIN Employee e ON e.Dno = d.Dnumber
WHERE e.Salary = (SELECT MAX(Salary) FROM Employee x WHERE x.Dno = d.Dnumber)
ORDER BY d.Dnumber;
```

**Questions**

- Q3.10 Do the two queries return the same rows?
- Q3.11 For each department row, how many times does fn_maxSalary run? On a table with a million departments, which of the two queries would you expect to be faster, and why? (Link it to Week 3: can the optimizer see inside a function?)
- Q3.12 Remove ORDER BY d.Dnumber from the first query and run it. Does the order change? What does that tell you about relying on row order?

#### Step 3.5: Going further: a tie at the top

Give Ramesh the same salary as his manager, inside a transaction so you can undo it:

```sql
START TRANSACTION;
UPDATE Employee SET Salary = 40000 WHERE Ssn = '666884444';
SELECT Ssn, Fname, Salary FROM Employee WHERE Dno = 5 ORDER BY Salary DESC;
SELECT fn_maxSalary(5);
ROLLBACK;

SELECT ROUTINE_NAME, ROUTINE_TYPE, IS_DETERMINISTIC, SQL_DATA_ACCESS
FROM INFORMATION_SCHEMA.ROUTINES
WHERE ROUTINE_SCHEMA = 'company';
```

**Questions**

- Q3.13 With two people on the top salary, which Ssn did the function return? Is that "the" answer? How would you make the choice predictable (hint: a second column in ORDER BY)?
- Q3.14 Another way to write the function is: find MAX(Salary) first, then SELECT Ssn INTO v_ssn ... WHERE Salary = max_sal. What would that version do when there is a tie? (Hint: how many rows can SELECT ... INTO put into one variable?)
- Q3.15 In the ROUTINES result, compare SQL_DATA_ACCESS for your function and your procedure. Why are they different?

### Exercise 4: Materialized view and UPDATE trigger (dept_avg_salary)

MySQL has no CREATE MATERIALIZED VIEW, so you build one from a real table filled by a query. Then you watch it go out of date, and write a trigger that keeps it correct.

#### Step 4.1: Create the materialized view (tutorial question 1)

Check first that John is back at his original salary (Step 2.4).

```sql
SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '123456789';

DROP TABLE IF EXISTS dept_avg_salary;

CREATE TABLE dept_avg_salary AS
SELECT d.Dnumber, d.Dname, AVG(e.Salary) AS avg_salary
FROM Department d
JOIN Employee e ON e.Dno = d.Dnumber
GROUP BY d.Dnumber, d.Dname;

ALTER TABLE dept_avg_salary ADD PRIMARY KEY (Dnumber);

SELECT * FROM dept_avg_salary ORDER BY Dnumber;
DESCRIBE dept_avg_salary;
SHOW FULL TABLES WHERE Tables_in_company LIKE 'dept%';
```

**Questions**

- Q4.1 How many rows did CREATE TABLE affect, compared with CREATE VIEW in Q1.6? In SHOW FULL TABLES, what is the Table_type of dept_avg_salary and of dept_stats? What is stored now that was not stored then?
- Q4.2 Does the average for department 5 match your hand calculation in QS.4? How many decimal places does avg_salary have, and what type does DESCRIBE show?
- Q4.3 CREATE TABLE ... AS SELECT copies no keys. Why add a primary key on Dnumber? (Think about the trigger you will write: which row will it update?)

#### Step 4.2: Watch it go stale (no trigger yet)

Give John a raise with your procedure from Exercise 2, then compare the stored average with the live one:

```sql
CALL sp_update_salary('123456789', 5000);

SELECT m.Dnumber, m.Dname,
       m.avg_salary  AS stored_avg,
       AVG(e.Salary) AS live_avg,
       m.avg_salary = AVG(e.Salary) AS in_sync
FROM dept_avg_salary m
JOIN Employee e ON e.Dno = m.Dnumber
GROUP BY m.Dnumber, m.Dname, m.avg_salary
ORDER BY m.Dnumber;
```

Keep this comparison query: it is your test for the rest of the exercise.

Restore (do not skip), then run the comparison query again:

```sql
UPDATE Employee SET Salary = 30000 WHERE Ssn = '123456789';
```

**Questions**

- Q4.4 Predict stored_avg and live_avg for Research before running. Which rows show in_sync = 0?
- Q4.5 Why did dept_avg_salary not change when Employee changed? Would dept_stats from Exercise 1 have the same problem? Why or why not?
- Q4.6 Name two ways to bring dept_avg_salary up to date. Which one does the tutorial ask for?

#### Step 4.3: Create the trigger (tutorial question 2)

```sql
DROP TRIGGER IF EXISTS trg_emp_salary_au;

DELIMITER $$
CREATE TRIGGER trg_emp_salary_au
AFTER UPDATE ON Employee
FOR EACH ROW
BEGIN
  IF NOT (NEW.Salary <=> OLD.Salary) THEN
    UPDATE dept_avg_salary
    SET avg_salary = (SELECT AVG(Salary) FROM Employee WHERE Dno = NEW.Dno)
    WHERE Dnumber = NEW.Dno;
  END IF;
END $$
DELIMITER ;

SHOW TRIGGERS LIKE 'employee';
```

**Questions**

- Q4.7 What do OLD.Salary and NEW.Salary hold while this trigger runs for John's raise? Why is recomputing only the department in NEW.Dno enough? (Which sentence in the tutorial question makes that safe?)
- Q4.8 What is the IF for? Give an UPDATE on Employee where it saves work. (<=> is the NULL-safe equals: when would plain = give the wrong answer?)
- Q4.9 Why AFTER and not BEFORE? Write down your guess; Step 4.5 tests it.

![Trigger timing inside an UPDATE](images/Week5/04_ex4_trigger_timing.png)

Hint for Q4.9 and Q4.13: where triggers run inside an UPDATE

Answer the question at the bottom of the picture for each blue box, then use Experiment A in Step 4.5 to check yourself.

#### Step 4.4: Verify the trigger (tutorial question 3)

```sql
CALL sp_update_salary('123456789', 5000);
SELECT * FROM dept_avg_salary ORDER BY Dnumber;

UPDATE Employee SET Salary = Salary + 1000 WHERE Dno = 4;
-- now run the comparison query from Step 4.2 again
```

**Questions**

- Q4.10 Does every row show in_sync = 1 now? You did not call anything to refresh the table. What did?
- Q4.11 The second UPDATE changed how many Employee rows? How many times did the trigger run?
- Q4.12 The Output panel shows "row(s) affected" for the CALL. Does that number include the row the trigger changed in dept_avg_salary?

#### Step 4.5: Experiments: the wrong timing, and a forbidden write

Experiment A: BEFORE instead of AFTER. Drop your trigger, create the same body as BEFORE UPDATE, and run the test twice.

```sql
DROP TRIGGER trg_emp_salary_au;

DELIMITER $$
CREATE TRIGGER trg_emp_salary_bu
BEFORE UPDATE ON Employee
FOR EACH ROW
BEGIN
  IF NOT (NEW.Salary <=> OLD.Salary) THEN
    UPDATE dept_avg_salary
    SET avg_salary = (SELECT AVG(Salary) FROM Employee WHERE Dno = NEW.Dno)
    WHERE Dnumber = NEW.Dno;
  END IF;
END $$
DELIMITER ;

CALL sp_update_salary('123456789', 5000);
-- run the comparison query
CALL sp_update_salary('123456789', 5000);
-- run the comparison query again

DROP TRIGGER trg_emp_salary_bu;
```

Experiment B: a trigger that writes to its own table.

```sql
DELIMITER $$
CREATE TRIGGER trg_emp_bad
AFTER UPDATE ON Employee
FOR EACH ROW
BEGIN
  UPDATE Employee SET Address = 'changed' WHERE Ssn = NEW.Ssn;
END $$
DELIMITER ;

CALL sp_update_salary('123456789', 1000);
SELECT Ssn, Fname, Salary FROM Employee WHERE Ssn = '123456789';

DROP TRIGGER trg_emp_bad;
```

Restore and rebuild (do not skip): put the salaries back, then run Step 4.1 (from DROP TABLE onwards) and Step 4.3 again.

```sql
UPDATE Employee SET Salary = 30000 WHERE Ssn = '123456789';
UPDATE Employee SET Salary = Salary - 1000 WHERE Dno = 4;
```

**Questions**

- Q4.13 In Experiment A, compare stored_avg with live_avg after each call. The stored value matches which earlier moment? Explain using the order: trigger runs, row is written.
- Q4.14 Which error did Experiment B give? Did John's salary change? What does that tell you about what happens to a statement when its trigger fails?

#### Step 4.6: Going further (no code given)

The tutorial says to assume Dno never changes. In real life it does.

- Q4.15 List every kind of change to Employee that can make dept_avg_salary wrong. For each one, which trigger (timing and event) would you need, and which department(s) would it recompute? (Lecture slide "One trigger is not enough".)

- Q4.16 Extend trg_emp_salary_au so it stays correct when an employee moves department. Test it inside START TRANSACTION; ... ROLLBACK; with UPDATE Employee SET Dno = 4 WHERE Ssn = '453453453'; and the comparison query.

### Exercise 5: Trigger enforcing the 40-hour rule (works_on)

This trigger is a gatekeeper: it checks every new project assignment and refuses the ones that would push an employee past 40 hours a week. Testing it properly means showing one insert that is refused and one that is accepted.

#### Step 5.1: Look at the hours before you write anything

```sql
SELECT e.Fname, e.Ssn, SUM(w.Hours) AS total_hours, 40 - SUM(w.Hours) AS hours_left
FROM Employee e
JOIN Works_on w ON w.Essn = e.Ssn
GROUP BY e.Ssn, e.Fname
ORDER BY total_hours, e.Fname;
```

**Questions**

- Q5.1 Which employees have hours left, and how many?
- Q5.2 If you tested your trigger only with employees who are already at 40, what could you not tell apart: a correct trigger, or one that refuses every insert?

#### Step 5.2: Create the trigger (tutorial question 1)

![Trigger decision per inserted row](images/Week5/05_ex5_decision_flow.png)

Hint for Steps 5.2 and 5.3: one decision per inserted row

Match each box to a line of the trigger below before you run it. Then use the test plan in Step 5.3 to fill in the ? marks.

```sql
DROP TRIGGER IF EXISTS trg_workson_hours_bi;

DELIMITER $$
CREATE TRIGGER trg_workson_hours_bi
BEFORE INSERT ON Works_on
FOR EACH ROW
BEGIN
  DECLARE v_total DECIMAL(5,1);

  SELECT IFNULL(SUM(Hours), 0) INTO v_total
  FROM Works_on
  WHERE Essn = NEW.Essn;

  IF v_total + NEW.Hours > 40 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Total weekly hours cannot exceed 40';
  END IF;
END $$
DELIMITER ;

SHOW TRIGGERS LIKE 'works_on';
```

**Questions**

- Q5.3 When the trigger runs, is the new row already in Works_on, and does SUM(Hours) include it? Use your answer to explain why the code adds NEW.Hours, and why OLD is not used anywhere.
- Q5.4 The test is > 40, not >= 40: is an employee allowed to reach exactly 40 hours? What does SIGNAL SQLSTATE '45000' do to the INSERT that fired the trigger?
- Q5.5 Why BEFORE INSERT and not AFTER INSERT? Think about what has already happened to the table when each one runs.

#### Step 5.3: Verify the trigger (tutorial question 2)

Copy this test plan into your notes. Fill in the two middle columns from Step 5.1 before running anything, then run the statements one at a time. After each one, run SELECT COUNT(*) FROM Works_on; and note the count (run it once before the first test too, so you have a starting count).

| # | Statement | Current total | Total if accepted | Your prediction | What happened | COUNT(*) after |
|---|---|---|---|---|---|---|
| 1 | `INSERT INTO Works_on VALUES ('987654321', 10, 6.0);` |  |  |  |  |  |
| 2 | `INSERT INTO Works_on VALUES ('987654321', 10, 5.0);` |  |  |  |  |  |
| 3 | `INSERT INTO Works_on VALUES ('987654321', 1, 0.5);` |  |  |  |  |  |
| 4 | `INSERT INTO Works_on VALUES ('123456789', 3, 1.0);` |  |  |  |  |  |
| 5 | `INSERT INTO Works_on VALUES ('888665555', 1, 25.0);` |  |  |  |  |  |
| 6 | `INSERT INTO Works_on VALUES ('888665555', 1, 24.0);` |  |  |  |  |  |

Clean up when the table is complete (removes the rows your tests added):

```sql
DELETE FROM Works_on
WHERE (Essn = '987654321' AND Pno = 10) OR (Essn = '888665555' AND Pno = 1);
SELECT COUNT(*) FROM Works_on;   -- back to your starting count?
```

**Questions**

- Q5.6 Which tests were refused, and with which error number and message? Which test checks the boundary (exactly 40), and why is that test important?
- Q5.7 After a refused insert, did COUNT(*) go up? What does that prove?
- Q5.8 Each test uses a project the employee is not already on. Why? What other error would you get otherwise?

#### Step 5.4: Experiments

Experiment A: forget IFNULL. Replace the trigger with a version that has no IFNULL, then add a brand-new employee who has no projects yet. Everything runs inside a transaction, so it is undone at the end.

```sql
DROP TRIGGER IF EXISTS trg_workson_hours_bi;
DELIMITER $$
CREATE TRIGGER trg_workson_hours_bi
BEFORE INSERT ON Works_on
FOR EACH ROW
BEGIN
  DECLARE v_total DECIMAL(5,1);
  SELECT SUM(Hours) INTO v_total
  FROM Works_on
  WHERE Essn = NEW.Essn;
  IF v_total + NEW.Hours > 40 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Total weekly hours cannot exceed 40';
  END IF;
END $$
DELIMITER ;

START TRANSACTION;
INSERT INTO Employee (Fname, Minit, Lname, Ssn, Bdate, Address, Sex, Salary, Super_ssn, Dno)
VALUES ('Tri', 'T', 'Dang', '222222222', '1982-07-19', '101 Main Street', 'M', 24000, '333445555', 5);
SELECT SUM(Hours) FROM Works_on WHERE Essn = '222222222';
INSERT INTO Works_on VALUES ('222222222', 1, 50.0);
SELECT * FROM Works_on WHERE Essn = '222222222';
ROLLBACK;
```

Now run the Step 5.2 block again to put the correct trigger back, and repeat the transaction above.

Experiment B: two rows in one statement.

```sql
INSERT INTO Works_on VALUES ('987654321', 10, 3.0), ('987654321', 1, 3.0);
SELECT * FROM Works_on WHERE Essn = '987654321';
```

Experiment C: change hours instead of adding a project.

```sql
START TRANSACTION;
UPDATE Works_on SET Hours = 60 WHERE Essn = '123456789' AND Pno = 1;
SELECT Essn, SUM(Hours) AS total_hours FROM Works_on WHERE Essn = '123456789' GROUP BY Essn;
ROLLBACK;
```

**Questions**

- Q5.9 Experiment A: what does SUM(Hours) return for Tri, and was the 50-hour row accepted without IFNULL? Explain using what NULL + 50 > 40 evaluates to. With the correct trigger back, what happens to the same insert?
- Q5.10 Experiment B: the first row on its own would pass the 40-hour rule. Was it stored? What does that tell you about a statement whose trigger fails on a later row? (Lecture slide "When a trigger fails".)
- Q5.11 Experiment C: did the trigger stop the update? Why not? Which timing and event would close this gap?

#### Step 5.5: Challenge (optional)

Write trg_workson_hours_bu, a BEFORE UPDATE trigger on Works_on that enforces the same rule. Test it with Experiment C (inside a transaction).

- Q5.12 In an UPDATE, the row being changed is already in the table with its old hours. If you sum all of the employee's rows and add NEW.Hours, you count that project twice. How will you leave the old version of the row out of your sum? (Hint: the row's key is (Essn, Pno), and OLD gives you its old values.)

### Wrap-up

#### Reflection questions

Answer these in your notes before the tutor's debrief. Use your results table as evidence.

- In one sentence each, when would you use a view, a materialized view, a stored procedure, a function and a trigger? Use dept_stats and dept_avg_salary to explain the trade-off between "always current" and "fast to read".
- Exercise 4 needed an AFTER trigger and Exercise 5 used a BEFORE trigger. Write a one-line rule for choosing between them.
- Think about your group project. Name one view you would give the web application and one business rule worth enforcing with a trigger. Triggers run without anyone calling them: how would your team make sure developers know yours exists?

#### Error decoder

Keep this open while you work. It says what each error usually means; working out why it happened in your step is still your job.

| Error | Usually means |
|---|---|
| 1064 near '' | DELIMITER missing, or only part of the block was selected |
| 1140 | An aggregate such as COUNT without a matching GROUP BY |
| 1050 | CREATE VIEW for a name that already exists |
| 1304 | CREATE PROCEDURE or FUNCTION for a name that already exists |
| 1359 | CREATE TRIGGER for a name that already exists |
| 1288 | UPDATE through a view that is not updatable |
| 1175 | Safe Updates is on and the WHERE does not use a key column |
| 1318 | CALL with the wrong number of arguments |
| 1418 | A function without DETERMINISTIC, NO SQL or READS SQL DATA |
| 1305 | The routine does not exist (often: CALL used on a function) |
| 1172 | SELECT ... INTO found more than one row |
| 1442 | A trigger tried to change the table that fired it |
| 1362 | SET NEW.column inside an AFTER trigger |
| 1644 | Your own SIGNAL fired: read the message |
| 1062 | Duplicate value for a primary key |

#### Before you leave

Reload COMPANY (Step S1) before Week 6. Today's triggers would still fire next week and would change the results of the transaction and locking experiments.

### Practice: write it yourself

The steps above gave you every line of code. These 10 tasks, two for each kind of object, ask you to write the code yourself on the same COMPANY data. Try each one without looking back; check the steps above only when you are stuck.

Before you start, reload COMPANY (Step S1) so the triggers from Exercises 4 and 5 do not interfere. Reload it again when you finish.

#### P1.1: Project staffing (view)

Create a view project_staffing that shows, for every project, its number, its name, the name of the department that controls it, how many employees work on it, and their total weekly hours. A project with nobody assigned must still appear, with 0 employees and 0 hours.

Check: run SELECT * FROM project_staffing ORDER BY Pnumber;, then write a query on the view that lists only the projects with more than 50 total hours, highest first.

Think: Which join keeps a project with no workers, and what does SUM return for it unless you wrap it?

#### P1.2: A safe write window (view)

Create a view research_staff that shows the Ssn, first name, last name, salary and department number of department 5's employees only. It must be updatable, and it must refuse any change that would move an employee out of department 5.

Check: inside START TRANSACTION; ... ROLLBACK;, give Joyce (453453453) 1000 more through the view and confirm the change in Employee; then try to move her to department 4 through the view.

Think: Which clause stops the move, and what error do you get? Why is this view updatable when dept_stats was not?

#### P2.1: Head count with a full refresh (materialized view)

Build dept_headcount_mv with an explicit CREATE TABLE (Dnumber as primary key, Dname, num_employees, refreshed_at) and fill it with INSERT ... SELECT, setting refreshed_at to NOW(). Then write a procedure sp_refresh_dept_headcount() that rebuilds the table from scratch.

Check: add Tri Dang to department 5 (the INSERT INTO Employee from Step 5.4) and confirm the table still shows the old count. CALL your procedure and confirm the new count and a later refreshed_at. Then delete Tri and refresh again.

Think: Between the TRUNCATE and the INSERT inside your procedure, what does someone reading the table see? How could you avoid that?

#### P2.2: Incremental refresh with a trigger (materialized view)

Build project_hours_mv (Pnumber primary key, Pname, total_hours) from Project and Works_on, with 0 for a project that has no hours. Then write an AFTER INSERT trigger on Works_on that adds the new row's hours to the right project instead of rebuilding the whole table.

Check: insert James (888665555) on project 1 for 4 hours, then compare the stored total for project 1 with a live SUM(Hours) from Works_on. Delete that row and compare again.

Think: Why is the stored total wrong after the DELETE, and which trigger would fix it?

#### P3.1: Department summary with OUT parameters (procedure)

Write a procedure sp_dept_summary that takes a department number (IN) and returns that department's number of employees and average salary, to 2 decimals, through two OUT parameters. It returns no result set of its own.

Check: run CALL sp_dept_summary(5, @n, @avg); then SELECT @n, @avg;. Repeat for department 4 and for department 99, which does not exist.

Think: What do you get for department 99, and why? What happens if you pass a plain number such as 0 in place of @n?

#### P3.2: Move an employee safely (procedure)

Write sp_move_employee(IN p_ssn CHAR(9), IN p_new_dno INT) that moves an employee to another department. Before it updates anything, it must stop with SIGNAL SQLSTATE '45000' and a clear message if the department does not exist, or if the employee does not exist.

Check: move Joyce (453453453) to department 4 and confirm in Employee. Then try department 99, then an Ssn that does not exist such as '111111112'. Finally move Joyce back to department 5.

Think: The foreign key on Employee.Dno already rejects department 99. What does your check add, and what would the UPDATE do for an unknown Ssn without the second check?

#### P4.1: Total weekly hours (function)

Write a function fn_total_hours(p_ssn CHAR(9)) that returns an employee's total weekly hours across all projects as DECIMAL(5,1), and 0 (not NULL) for someone with no Works_on rows. Then use it to list every employee with their total, lowest first.

Check: run it for '888665555' (James) and for '000000000', who does not exist.

Think: Which characteristic does your function need, and what happens without one? What would '000000000' return without IFNULL?

#### P4.2: Salary band (function)

Write a function fn_salary_band(p_salary DECIMAL(5)) that returns 'High' for 40000 or more, 'Medium' for 30000 to 39999, and 'Low' below that. It must not read any table. Then use it to count the employees in each band.

Check: list every employee's salary and band, highest salary first, then run the count with GROUP BY on the band.

Think: Which characteristics fit this function? Why does the order of your WHEN branches matter?

#### P5.1: No pay cuts (trigger)

Write a trigger trg_emp_no_pay_cut that refuses any UPDATE that lowers an employee's salary, with the message 'Salary cannot be reduced'. Raises, and changes to other columns, must still work.

Check: inside START TRANSACTION; ... ROLLBACK;, give John (123456789) a raise of 1000, try to set his salary to 25000, then run UPDATE Employee SET Salary = Salary - 1000 WHERE Dno = 4;. Drop the trigger when you are done, or the last test in P5.2 will fail.

Think: BEFORE or AFTER, and why? The department 4 UPDATE targets 3 rows: how many of them keep the lower salary?

#### P5.2: Salary audit log (trigger)

Create a table salary_audit with audit_id (INT AUTO_INCREMENT primary key), Ssn, old_salary, new_salary, and changed_at (DATETIME, defaulting to the current time). Then write an AFTER UPDATE trigger on Employee that adds one row to it each time an employee's salary actually changes, and nothing when only other columns change.

Check: give department 4 a raise of 1000, change only John's address, and look at salary_audit. Then take the 1000 back from department 4 and count the rows again.

Think: Why test NOT (NEW.Salary <=> OLD.Salary) rather than NEW.Salary <> OLD.Salary? Your trigger writes to a table while an UPDATE on Employee is running: why is there no Error 1442 this time?

#### When you finish

Reload COMPANY (Step S1). The script drops and re-creates the whole database, so every view, table, procedure, function and trigger you made here is removed, along with the changed data.

## Further Reading

- [Company database with keys](https://github.com/TomHuynhSG/ISYS2099-ISYS3434-database-applications/blob/main/dataset/company_innodb_withkey.sql)
