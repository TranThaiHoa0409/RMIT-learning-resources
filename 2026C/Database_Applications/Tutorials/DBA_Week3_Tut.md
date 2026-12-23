# Week 3 Tutorials

## Objective

The objective of this tutorial is to explore the query optimization techniques used in different kinds of SQL statements

- AND and OR logical operators
- Order of JOIN
- Nested queries (subqueries)
- Sargable queries

We will use 2 versions of the same 'company' database to experiment.

- Company database with keys
- Company database without keys

## Exercise 1: Compare AND and OR

Use the company and company_no_key databases to analyze the following queries:

- Get all female employees who are in department #5
- Get all female employees and employees in department #5

Use the EXPLAIN (or EXPLAIN ANALYZE) statement to see execution plans. Analyze the similarities and differences between those execution plans in the company and company_no_key databases.

How do you improve the performance of those queries?

Change the order of conditions and observe the new result

```sql
SELECT *
FROM Employee
WHERE <condition 1> AND <condition 2>;

SELECT *
FROM Employee
WHERE <condition 2> AND <condition 1>;
```

## Exercise 2: Order of JOIN

When you join 3 tables: a, b, c (assume there are common columns between a and b, there are common columns between b and c), there are 2 possible join orders: (a JOIN b) JOIN c, and (b JOIN c) JOIN a. The join orders can affect the performance of your queries. For example, a, b, c onto COMPANY: a = DEPARTMENT, b = EMPLOYEE, c = DEPENDENT. DEPARTMENT meets EMPLOYEE on Dnumber = Dno; EMPLOYEE meets DEPENDENT on Ssn = Essn.

- Write a query to display all employee names, department names, and dependent names for every employee who has at least one dependent
- Write the above query in 2 different join orders
- Use the EXPLAIN (or EXPLAIN ANALYZE) statement to see execution plans. Analyze the similarities and differences between those plans in the company and company_no_key databases.

## Exercise 3: Nested-queries/Sub-queries

Nested queries are those whose results are used by other queries. Usually, nested queries have this form

```sql
SELECT <column list>
FROM <a table>
WHERE <some columns> IN (
  SELECT <another column list>
  FROM <another table>
  WHERE <other condition>
)
```

- Write a query to display the department number and department name of all departments having some employees who have dependents
- Using nested queries and the above result, write an SQL statement that displays employee names, and department names for all departments satisfying the above condition
- Analyze the execution plan of the nested query
- Answer the same question but using JOIN. Compare the execution plans between the nested query and join statements

## Exercise 4: Sargable Queries

Create an index on the Bdate field of the Employee table.

Write a query using the YEAR() function to retrieve all employees within a specific age range. Verify whether the index is used in the execution plan.

Then, rewrite the query so that the index on Bdate can be utilized effectively.

## Student Guide

Work through these steps after reading the tutorial questions above. Each step gives you the SQL to run and questions to answer from what you see on your own screen. No outputs are shown here: finding and explaining them is the exercise.

### How to use this guide

- Run one statement at a time: put the cursor on it and press Ctrl + Enter (Cmd + Return on macOS).
- Before every run, check which database you are in with SELECT DATABASE();. Most "my result looks different" problems come from running in the wrong database.
- EXPLAIN ANALYZE prints one long cell. Right-click it and choose Open Value in Viewer.
- With only 8 employees every query finishes in microseconds, so do not compare times. Compare type, key, rows and Extra.
- In an EXPLAIN ANALYZE tree, start reading at the most indented line. rows on each line is per loop, so the real total is rows × loops.

For every EXPLAIN, record one row per table in the plan. Copy this table into your notes:

| Step | Database | table | type | possible_keys | key | rows | filtered | Extra |
|---|---|---|---|---|---|---|---|---|
|   |   |   |   |   |   |   |   |   |
|   |   |   |   |   |   |   |   |   |
|   |   |   |   |   |   |   |   |   |

![access types and EXPLAIN ANALYZE tree](images/Week3/01_access_types_explain_tree.png)

Reading a plan: access types from best to worst, and how to read an EXPLAIN ANALYZE tree

Use the left side to judge each table's access, and the right side to work out the order MySQL runs the steps in and how many rows each one really produced.

### Setup: load both databases

#### Step S1: Run the two scripts

- Download company_innodb_withkey.sql and company_innodb_nokey.sql (on GitHub, click Raw, then save each file).
- Open company_innodb_withkey.sql in Workbench. Make sure no text is selected, then run the whole script (Ctrl + Shift + Enter, or the lightning icon).
- Do the same with company_innodb_nokey.sql.
- Refresh SCHEMAS in the Navigator. You should now see company and company_no_key.
- Each script starts with DROP DATABASE IF EXISTS, so it replaces any earlier database with the same name, including a company database you made in Week 1. You can rerun a script at any time to get a clean copy.

**Questions**

- Open the two scripts side by side. Which statements appear only in the with-keys script?

#### Step S2: Check the rows

```sql
USE company;
SELECT 'EMPLOYEE' AS tbl, COUNT(*) AS n FROM EMPLOYEE
UNION ALL SELECT 'DEPARTMENT', COUNT(*) FROM DEPARTMENT
UNION ALL SELECT 'DEPENDENT',  COUNT(*) FROM DEPENDENT
UNION ALL SELECT 'PROJECT',    COUNT(*) FROM PROJECT
UNION ALL SELECT 'WORKS_ON',   COUNT(*) FROM WORKS_ON
UNION ALL SELECT 'DEPT_LOCATIONS', COUNT(*) FROM DEPT_LOCATIONS;
```

Run the same query again after USE company_no_key;.

**Questions**

- Do the two databases hold the same rows? If so, what is the only thing that can make the same query run differently in them?

#### Step S3: Look at the indexes

```sql
USE company;
SHOW INDEXES FROM EMPLOYEE;
SHOW INDEXES FROM DEPARTMENT;
SHOW INDEXES FROM DEPENDENT;

USE company_no_key;
SHOW INDEXES FROM EMPLOYEE;
SHOW INDEXES FROM DEPARTMENT;
SHOW INDEXES FROM DEPENDENT;
```

![COMPANY schema](images/Week3/02_company_schema.png)

The COMPANY schema: six tables with their primary keys, UNIQUE constraints and foreign keys

Hint for the questions below: compare this picture with your SHOW INDEXES output. Which keys became indexes, and what would InnoDB need in order to check a foreign key quickly?

**Questions**

- List the indexes on EMPLOYEE in each database, and the columns they cover.
- Nobody wrote CREATE INDEX in the with-keys script. Where did these indexes come from?

### Exercise 1: AND vs OR

#### Step 1.1: Write and run the two queries

The tasks: (a) female employees who work in department 5; (b) female employees, and employees who work in department 5.

```sql
USE company;

-- (a)
SELECT * FROM EMPLOYEE WHERE Sex = 'F' AND Dno = 5;

-- (b)
SELECT * FROM EMPLOYEE WHERE Sex = 'F' OR Dno = 5;
```

![AND vs OR circles](images/Week3/03_and_vs_or_venn.png)

Hint: AND keeps only the rows in both circles; OR keeps the rows in either circle

Keep this picture in mind for step 1.2: an index helps a condition only if MySQL can use it to find every row that condition keeps.

**Questions**

- How many rows does each query return?
- Task (b) says "and", yet the query uses OR. Why is OR the right operator?

#### Step 1.2: EXPLAIN both queries in both databases

```sql
USE company;
EXPLAIN SELECT * FROM EMPLOYEE WHERE Sex = 'F' AND Dno = 5;
EXPLAIN SELECT * FROM EMPLOYEE WHERE Sex = 'F' OR Dno = 5;

USE company_no_key;
EXPLAIN SELECT * FROM EMPLOYEE WHERE Sex = 'F' AND Dno = 5;
EXPLAIN SELECT * FROM EMPLOYEE WHERE Sex = 'F' OR Dno = 5;
```

Record all four plans in your results table.

**Questions**

- For the AND query, which database uses an index? Which index, and which access type?
- For the OR query in company, compare possible_keys with key. What does the difference tell you?

#### Step 1.3: See what actually happened with EXPLAIN ANALYZE

```sql
USE company;
EXPLAIN ANALYZE SELECT * FROM EMPLOYEE WHERE Sex = 'F' AND Dno = 5;

USE company_no_key;
EXPLAIN ANALYZE SELECT * FROM EMPLOYEE WHERE Sex = 'F' AND Dno = 5;
```

**Questions**

- How many rows does each database read, and how many does it return?

#### Step 1.4: Swap the order of the conditions

```sql
USE company;
EXPLAIN SELECT * FROM EMPLOYEE WHERE Dno = 5 AND Sex = 'F';
EXPLAIN SELECT * FROM EMPLOYEE WHERE Dno = 5 OR Sex = 'F';

USE company_no_key;
EXPLAIN SELECT * FROM EMPLOYEE WHERE Dno = 5 AND Sex = 'F';
EXPLAIN SELECT * FROM EMPLOYEE WHERE Dno = 5 OR Sex = 'F';
```

**Questions**

- Did any plan change compared with step 1.2? What does that tell you about the order of conditions in a WHERE clause?

#### Step 1.5: Improve the queries with indexes

Do this step in company_no_key, which starts with no indexes. Record both plans after each change.

```sql
USE company_no_key;

-- A: an index on Dno
CREATE INDEX idx_dno ON EMPLOYEE (Dno);
EXPLAIN SELECT * FROM EMPLOYEE WHERE Sex = 'F' AND Dno = 5;
EXPLAIN SELECT * FROM EMPLOYEE WHERE Sex = 'F' OR Dno = 5;

-- B: add an index on Sex
CREATE INDEX idx_sex ON EMPLOYEE (Sex);
EXPLAIN SELECT * FROM EMPLOYEE WHERE Sex = 'F' AND Dno = 5;
EXPLAIN SELECT * FROM EMPLOYEE WHERE Sex = 'F' OR Dno = 5;
EXPLAIN ANALYZE SELECT * FROM EMPLOYEE WHERE Sex = 'F' OR Dno = 5;

-- C: replace both with one composite index
DROP INDEX idx_dno ON EMPLOYEE;
DROP INDEX idx_sex ON EMPLOYEE;
CREATE INDEX idx_dno_sex ON EMPLOYEE (Dno, Sex);
EXPLAIN SELECT * FROM EMPLOYEE WHERE Sex = 'F' AND Dno = 5;
EXPLAIN SELECT * FROM EMPLOYEE WHERE Sex = 'F' OR Dno = 5;

-- Clean up before Exercise 2
DROP INDEX idx_dno_sex ON EMPLOYEE;
```

**Questions**

- After each change (A, B and C), record type and key for both queries. Which query improved at each stage?
- After B, how does MySQL use the two indexes to answer the OR query?
- Which index would you recommend for the AND query, and which for the OR query?

### Exercise 2: Order of JOIN

#### Step 2.1: Write the query in two join orders

Map the tutorial's a, b and c onto COMPANY: a = DEPARTMENT, b = EMPLOYEE, c = DEPENDENT. DEPARTMENT meets EMPLOYEE on Dnumber = Dno; EMPLOYEE meets DEPENDENT on Ssn = Essn.

![two written join orders as join trees](images/Week3/04_join_order_trees.png)

The two written join orders as join trees: (a join b) join c, and (b join c) join a

Step 2.2 asks whether MySQL actually follows either of these trees.

```sql
USE company;

-- Order 1: (a join b) join c
SELECT E.Fname, E.Lname, D.Dname, P.Dependent_name
FROM DEPARTMENT D
JOIN EMPLOYEE  E ON E.Dno  = D.Dnumber
JOIN DEPENDENT P ON P.Essn = E.Ssn;

-- Order 2: (b join c) join a
SELECT E.Fname, E.Lname, D.Dname, P.Dependent_name
FROM DEPENDENT P
JOIN EMPLOYEE   E ON P.Essn = E.Ssn
JOIN DEPARTMENT D ON E.Dno  = D.Dnumber;
```

**Questions**

- Do both orders return the same rows?
- Neither query has a WHERE clause. What removes the employees who have no dependents?

#### Step 2.2: EXPLAIN both orders in both databases

```sql
USE company;

EXPLAIN
SELECT E.Fname, E.Lname, D.Dname, P.Dependent_name
FROM DEPARTMENT D
JOIN EMPLOYEE  E ON E.Dno  = D.Dnumber
JOIN DEPENDENT P ON P.Essn = E.Ssn;

EXPLAIN
SELECT E.Fname, E.Lname, D.Dname, P.Dependent_name
FROM DEPENDENT P
JOIN EMPLOYEE   E ON P.Essn = E.Ssn
JOIN DEPARTMENT D ON E.Dno  = D.Dnumber;

-- then run both EXPLAINs again after:
USE company_no_key;
```

**Questions**

- Within each database, do both written orders give the same table order in EXPLAIN? What does that tell you?
- Which table does each database start from, and how does it reach the other two tables?

#### Step 2.3: Read the EXPLAIN ANALYZE trees

```sql
USE company;
EXPLAIN ANALYZE
SELECT E.Fname, E.Lname, D.Dname, P.Dependent_name
FROM DEPARTMENT D
JOIN EMPLOYEE  E ON E.Dno  = D.Dnumber
JOIN DEPENDENT P ON P.Essn = E.Ssn;

-- then run it again after:
USE company_no_key;
```

**Questions**

- In company, what does rows × loops give on each lookup line?
- In company_no_key, how are the tables joined, and which table is read first?

### Exercise 3: Nested queries vs JOIN

#### Step 3.1: Build the nested query from the inside out

Run each SELECT on its own, from the innermost outwards.

```sql
USE company;

-- innermost
SELECT Essn FROM DEPENDENT;

-- middle
SELECT Dno FROM EMPLOYEE WHERE Ssn IN (SELECT Essn FROM DEPENDENT);

-- full query: departments that have employees with dependents
SELECT Dnumber, Dname
FROM DEPARTMENT
WHERE Dnumber IN (SELECT Dno
                  FROM EMPLOYEE
                  WHERE Ssn IN (SELECT Essn FROM DEPENDENT));
```

**Questions**

- What does each inner SELECT return on its own?
- Which departments qualify? If one is missing, why?

#### Step 3.2: Show employee and department names for those departments

```sql
SELECT E.Fname, E.Lname, D.Dname
FROM EMPLOYEE E
JOIN DEPARTMENT D ON E.Dno = D.Dnumber
WHERE D.Dnumber IN (SELECT Dno
                    FROM EMPLOYEE
                    WHERE Ssn IN (SELECT Essn FROM DEPENDENT));
```

**Questions**

- Does every employee in the result have a dependent? Explain why the query returns the employees it does.

#### Step 3.3: Analyse the nested query's plan

SHOW WARNINGS right after an EXPLAIN shows the query as the optimizer rewrote it. Open its Message cell in the viewer to read it.

```sql
USE company;
EXPLAIN
SELECT Dnumber, Dname
FROM DEPARTMENT
WHERE Dnumber IN (SELECT Dno FROM EMPLOYEE
                  WHERE Ssn IN (SELECT Essn FROM DEPENDENT));
SHOW WARNINGS;

-- then run both statements again after:
USE company_no_key;
```

**Questions**

- Does any row show select_type DEPENDENT SUBQUERY? According to SHOW WARNINGS, what did the optimizer rewrite the query into?
- Which strategy does each database use to run the rewritten query?

#### Step 3.4: Answer the same questions with JOIN

Run both JOIN queries as written, then add DISTINCT after SELECT in each and run them again.

```sql
USE company;

-- 3.1 as a join
SELECT D.Dnumber, D.Dname
FROM DEPARTMENT D
JOIN EMPLOYEE  E ON E.Dno  = D.Dnumber
JOIN DEPENDENT P ON P.Essn = E.Ssn;

-- 3.2 as a join (E2 = an employee of the same department who has a dependent)
SELECT E.Fname, E.Lname, D.Dname
FROM EMPLOYEE E
JOIN DEPARTMENT D  ON E.Dno  = D.Dnumber
JOIN EMPLOYEE  E2 ON E2.Dno = D.Dnumber
JOIN DEPENDENT P  ON P.Essn = E2.Ssn;
```

Then look at the plans of the DISTINCT versions:

```sql
EXPLAIN
SELECT DISTINCT D.Dnumber, D.Dname
FROM DEPARTMENT D
JOIN EMPLOYEE  E ON E.Dno  = D.Dnumber
JOIN DEPENDENT P ON P.Essn = E.Ssn;

EXPLAIN ANALYZE
SELECT DISTINCT E.Fname, E.Lname, D.Dname
FROM EMPLOYEE E
JOIN DEPARTMENT D  ON E.Dno  = D.Dnumber
JOIN EMPLOYEE  E2 ON E2.Dno = D.Dnumber
JOIN DEPENDENT P  ON P.Essn = E2.Ssn;

-- then run both again after:
USE company_no_key;
```

![JOIN returns one row per match, IN returns each department once](images/Week3/05_join_vs_in_duplicates.png)

Hint: a JOIN returns one row per match, while IN returns each department once if a match exists

Use this picture to explain the row counts you see without DISTINCT, then check how each plan removes or avoids the repeats.

**Questions**

- How many rows does each JOIN return without DISTINCT, and why?
- What extra work does the DISTINCT plan show in EXPLAIN?
- Which version does less work here: nested IN or JOIN + DISTINCT?

### Exercise 4: Sargable queries

#### Step 4.1: Create an index on Bdate

```sql
USE company;
CREATE INDEX idx_bdate ON EMPLOYEE (Bdate);
SHOW INDEXES FROM EMPLOYEE;

USE company_no_key;
CREATE INDEX idx_bdate ON EMPLOYEE (Bdate);
SHOW INDEXES FROM EMPLOYEE;
```

**Questions**

- Predict: will a query that filters on YEAR(Bdate) use idx_bdate? Write your prediction down before step 4.2.

#### Step 4.2: Query an age range with YEAR()

```sql
USE company;

-- (a) employees born in the 1960s
SELECT Fname, Lname, Bdate FROM EMPLOYEE
WHERE YEAR(Bdate) BETWEEN 1960 AND 1969;

EXPLAIN SELECT Fname, Lname, Bdate FROM EMPLOYEE
WHERE YEAR(Bdate) BETWEEN 1960 AND 1969;

EXPLAIN ANALYZE SELECT Fname, Lname, Bdate FROM EMPLOYEE
WHERE YEAR(Bdate) BETWEEN 1960 AND 1969;

-- (b) employees aged 57 to 66 this year, counting by year only
SELECT Fname, Lname, Bdate FROM EMPLOYEE
WHERE YEAR(CURDATE()) - YEAR(Bdate) BETWEEN 57 AND 66;

EXPLAIN SELECT Fname, Lname, Bdate FROM EMPLOYEE
WHERE YEAR(CURDATE()) - YEAR(Bdate) BETWEEN 57 AND 66;
```

Run the EXPLAINs in company_no_key as well.

**Questions**

- Was your prediction right? Check possible_keys and key, and explain why.
- From EXPLAIN ANALYZE: how many rows did MySQL read, and how many did it return?

#### Step 4.3: Rewrite the conditions so the index can be used

Keep Bdate bare on one side of each comparison and move the calculation to the other side.

![date range on the Bdate index vs YEAR(Bdate)](images/Week3/06_bdate_index_range.png)

Hint: an index on Bdate is a sorted list, so a date range is one stretch of it; YEAR(Bdate) has no stretch to seek to

Compare the two pictures with what you saw in step 4.2, then check the plans below.

```sql
-- (a) born in the 1960s
SELECT Fname, Lname, Bdate FROM EMPLOYEE
WHERE Bdate >= '1960-01-01' AND Bdate < '1970-01-01';

EXPLAIN SELECT Fname, Lname, Bdate FROM EMPLOYEE
WHERE Bdate >= '1960-01-01' AND Bdate < '1970-01-01';

EXPLAIN ANALYZE SELECT Fname, Lname, Bdate FROM EMPLOYEE
WHERE Bdate >= '1960-01-01' AND Bdate < '1970-01-01';

-- (b) the same age band as 4.2(b), with the boundaries computed from today's year
SELECT Fname, Lname, Bdate FROM EMPLOYEE
WHERE Bdate >= MAKEDATE(YEAR(CURDATE()) - 66, 1)
  AND Bdate <  MAKEDATE(YEAR(CURDATE()) - 56, 1);

EXPLAIN SELECT Fname, Lname, Bdate FROM EMPLOYEE
WHERE Bdate >= MAKEDATE(YEAR(CURDATE()) - 66, 1)
  AND Bdate <  MAKEDATE(YEAR(CURDATE()) - 56, 1);
```

**Questions**

- Compare type, key and rows with step 4.2. What changed, and why?
- Query (b) still uses functions. Does that stop the index being used? Explain why or why not.

### Wrap-up: reflection questions

- In one sentence each, what did each exercise teach you about how MySQL chooses a plan?
- Which EXPLAIN values tell you an index is being used well, and which warn you it is not?

## Further Reading

- [Company database with keys](https://github.com/TomHuynhSG/ISYS2099-ISYS3434-database-applications/blob/main/dataset/company_innodb_withkey.sql)
- [Company database without keys](https://github.com/TomHuynhSG/ISYS2099-ISYS3434-database-applications/blob/main/dataset/company_innodb_nokey.sql)
- [SELECT optimisation](https://dev.mysql.com/doc/refman/8.4/en/select-optimization.html)
- [WHERE optimisation](https://dev.mysql.com/doc/refman/8.4/en/where-optimization.html)
- [Range optimisation](https://dev.mysql.com/doc/refman/8.4/en/range-optimization.html)
- [Nested join optimisation](https://dev.mysql.com/doc/refman/8.4/en/nested-join-optimization.html)
- [Outer join optimisation](https://dev.mysql.com/doc/refman/8.4/en/outer-join-optimization.html)
- [Optimising subqueries](https://dev.mysql.com/doc/refman/8.4/en/optimizing-subqueries.html)
- [Subquery optimisation](https://dev.mysql.com/doc/refman/8.4/en/subquery-optimization.html)
- [IS NULL optimisation](https://dev.mysql.com/doc/refman/8.4/en/is-null-optimization.html)
- [ORDER BY optimisation](https://dev.mysql.com/doc/refman/8.4/en/order-by-optimization.html)
- [GROUP BY optimisation](https://dev.mysql.com/doc/refman/8.4/en/group-by-optimization.html)
- [DISTINCT optimisation](https://dev.mysql.com/doc/refman/8.4/en/distinct-optimization.html)
- [LIMIT optimisation](https://dev.mysql.com/doc/refman/8.4/en/limit-optimization.html)
- [Function optimisation](https://dev.mysql.com/doc/refman/8.4/en/function-optimization.html)
- [Avoiding table scans](https://dev.mysql.com/doc/refman/8.4/en/table-scan-avoidance.html)
