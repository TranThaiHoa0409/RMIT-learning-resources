# Week 4 Tutorials

## Preparation

Create this table to store sale records

```sql
CREATE TABLE sales (
  sale_id INT,
  sale_date DATE,
  amount DECIMAL(10,2)
);
```

Create and run this stored procedure to insert sample data

```sql
DELIMITER $$

CREATE PROCEDURE insert_random_sales()
BEGIN
  DECLARE i INT DEFAULT 0;

  WHILE i < 100000 DO
    INSERT INTO sales (sale_id, sale_date, amount)
    VALUES (
      i + 1,
      DATE_ADD('2020-01-01', INTERVAL FLOOR(RAND() * 365 * 6) DAY),
      ROUND(RAND() * 10000, 2)
    );

    SET i = i + 1;
  END WHILE;
END$$

DELIMITER ;
```

## Exercise 1: Partition based on sale date

The sale dates are from 2020 to 2025. Write two SQL statements to answer the following questions

- Get the total sale amount from 2024-12-01 to 2025-07-03
- Get the first 100 sale records occur from 2024-12-01 to 2025-07-03

Observe the execution plans of the two queries.

Use RANGE or RANGE COLUMNS partitioning to divide the table into six partitions, with each partition storing records from one year. Execute the two queries again and observe the updated execution plans.

## Exercise 2: Partition based on campus

A table is needed to store RMIT student records. Each student record contains the following fields: id (int), full_name (varchar), start_date (datetime), and campus (char). There are five campuses: City, Brunswick, Bundoora, SGS, and HN.

Create a table to store RMIT student records.

Insert some sample records covering all campuses.

The following data is commonly needed:

Display students in a given campus (e.g., SGS or HN) whose start_date falls within a given range (e.g., from 2023-01-01 to 2025-07-02).

Write a SQL query to answer the question above.

Observe the execution plan of the query.

Use LIST or LIST COLUMNS partitioning to divide the table into five partitions, with each partition storing records for one campus.

Execute the query again and observe the updated execution plan.

## Exercise 3: Partition based on id

A table is required to store transactions in an e-commerce application.

```sql
CREATE TABLE transactions (
  transaction_id INT,
  customer_id INT,
  transaction_date DATE,
  amount DECIMAL(10,2)
);
```

Due to the high number of records, it has been decided to divide the table into four partitions based on the customer ID. The customer ID is a positive integer. The main objective is to distribute the records as evenly as possible among the four partitions.

Write the SQL statement to create the transactions table with four partitions that meet the above requirements.

Insert several records and review the results.

## Student Guide (If you need step by step guiding): click to expand

Work through these steps after reading the tutorial questions above. Each step gives you the SQL to run and questions to answer from what you see on your own screen. No outputs are shown here: finding and explaining them is the exercise.

### Before you start

Today you split three tables into partitions with three different methods, then use EXPLAIN to check whether MySQL reads less of each table afterwards.

By the end you should be able to:

- explain partition pruning and prove it with the partitions column of EXPLAIN;
- choose RANGE, LIST or HASH from the way a table is queried;
- write WHERE clauses that MySQL can prune.

You need: MySQL Server 8 and Workbench from Week 1, and this week's lecture slides open.

One setting to check first: in Workbench, open Edit, Preferences, SQL Editor (on macOS, MySQL Workbench, Preferences, SQL Editor). Set DBMS connection read timeout to 600, click OK, then choose Query, Reconnect to Server. You did this in Weeks 1 and 2.

### How to work through each step

- Predict. Before running anything, write down what you expect. Wrong guesses are fine; they are where you learn the most.
- Run. Follow the steps in order. To run one statement, click inside it and press Ctrl+Enter (Cmd+Enter on macOS). To run a whole block, select nothing and press Ctrl+Shift+Enter.
- Explain. Answer the numbered questions (Q1.1, Q1.2, and so on) in your own notes. Your tutor will go through them at the end of the class.

Four habits that save time:

- Before each exercise, check which database you are in: SELECT DATABASE();.
- Type EXPLAIN in front of a query and press Ctrl+Enter. You get a grid that includes the partitions column. (Workbench's Explain button shows a diagram instead; you do not want that today.)
- EXPLAIN ANALYZE prints one long cell. Right-click it and choose Open Value in Viewer, then read from the most indented line upwards.
- The data is random, so your numbers will differ a little from a classmate's. Compare the shape of the plan, not the exact numbers.

### Your results table

Copy this table into your notes and fill it in as you go. "Before" means before partitioning; "after" means after.

| Query | partitions (before) | partitions (after) | type (before / after) | rows estimate, EXPLAIN (before / after) | rows read, EXPLAIN ANALYZE (before / after) |
|---|---|---|---|---|---|
| Ex 1, Q1: total amount |  |  |  |  |  |
| Ex 1, Q2: first 100 records |  |  |  |  |  |
| Ex 2: one campus + date range |  |  |  |  |  |
| Ex 3: customer_id = 5 | (created partitioned) |  | (created partitioned) |  |  |

### The big picture and your measuring toolkit

Each exercise partitions one table on the column its queries filter on, using the method the tutorial names. You judge every exercise the same way: compare EXPLAIN before and after.

![tutorial map](images/Week4/01_tutorial_map.png)

Tutorial map: three tables, three methods, one question each

Read each lane top to bottom: the table, what its queries need, the method the tutorial asks for, and the partitions that method creates.

### Which method? A decision guide

Start with one question: which column do most of the table's WHERE clauses filter on? That column is usually the partition key. Then walk down the guide.

![decision guide for choosing RANGE, LIST, HASH or KEY](images/Week4/02_method_decision_guide.png)

Decision guide: choosing a partitioning method

### The same five steps in every exercise

1. Write the query the exercise asks for.
2. Run EXPLAIN and EXPLAIN ANALYZE; record partitions, type and the rows read.
3. Partition the table with ALTER TABLE ... PARTITION BY ....
4. Run EXPLAIN and EXPLAIN ANALYZE again. What changed?
5. Check how the rows are spread across the partitions.

### Reading EXPLAIN for partitioning

| You see | In column | It means |
|---|---|---|
| NULL | partitions | The table is not partitioned |
| a list, e.g. pA,pB | partitions | Only these partitions will be read; the others are skipped (pruned) |
| ALL | type | Every row in the listed partitions is read (a full scan) |
| a number | rows | MySQL's estimate of rows to read, not a measurement |
| a percentage | filtered | MySQL's estimate of how many of those rows pass the WHERE |
| Using filesort | Extra | MySQL sorts the result itself |

EXPLAIN ANALYZE runs the query. The rows= inside (actual ... rows=...) on the most indented line is how many rows MySQL really read. The line above it, usually Filter, shows how many passed the WHERE.

### Two ways to look inside a partitioned table

One row per partition, with an estimated row count (replace your_table):

```sql
ANALYZE TABLE your_table;   -- refresh the estimates first

SELECT PARTITION_NAME, PARTITION_DESCRIPTION, TABLE_ROWS
FROM INFORMATION_SCHEMA.PARTITIONS
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'your_table'
ORDER BY PARTITION_ORDINAL_POSITION;
```

Only the rows stored in one partition (exact):

```sql
SELECT COUNT(*) FROM your_table PARTITION (pA);
```

### How partition pruning works

![partition pruning in four steps](images/Week4/03_partition_pruning_steps.png)

How the optimizer prunes, on a table with one partition per month

Q0.1 In your own words, what is partition pruning? Looking at the four steps, when does MySQL decide which partitions to skip: before or while it reads rows?

### Preparation: build the sales table (about 10 minutes)

You create a sales table and fill it with 100,000 random sales from 2020 to 2025. Exercise 1 uses this table.

#### Step P1. Create and select a database

```sql
CREATE DATABASE IF NOT EXISTS week4;
USE week4;
SELECT DATABASE();
```

#### Step P2. Create the sales table

```sql
CREATE TABLE sales (
    sale_id   INT,
    sale_date DATE,
    amount    DECIMAL(10,2)
);
```

Q P.1 Does this table have a primary key or any index? Predict: before partitioning, how will MySQL find the sales for a given date range?

Q P.2 The lecture says every column in the partitioning expression must be part of every unique key (the diagram in Step 3.2 shows why). Why might it make Exercise 1 easier that sales has no primary key?

#### Step P3. Create the procedure that generates data

Copy the whole block and run it with nothing selected (Ctrl+Shift+Enter). You will study stored procedures in Week 5.

```sql
DELIMITER $$
CREATE PROCEDURE insert_random_sales()
BEGIN
    DECLARE i INT DEFAULT 0;
    WHILE i < 100000 DO
        INSERT INTO sales (sale_id, sale_date, amount)
        VALUES (
            i + 1,
            DATE_ADD('2020-01-01', INTERVAL FLOOR(RAND() * 365 * 6) DAY),
            ROUND(RAND() * 10000, 2)
        );
        SET i = i + 1;
    END WHILE;
END$$
DELIMITER ;
```

Creating the procedure stores the code only. No rows are inserted yet.

Q P.3 FLOOR(RAND() * 365 * 6) gives a whole number from 0 to 2,189. What are the earliest and latest dates this can produce? (Hint: 2020 and 2024 are leap years.)

#### Step P4. Load the data in one transaction

Run these three lines together, once only. Every extra CALL adds another 100,000 rows.

```sql
START TRANSACTION;
CALL insert_random_sales();
COMMIT;
```

Q P.4 You used this trick in Week 2. Why is one transaction around the CALL so much faster than a plain CALL?

#### Step P5. Check your table

```sql
SELECT COUNT(*) AS total_rows,
       MIN(sale_date) AS first_date,
       MAX(sale_date) AS last_date
FROM sales;

SELECT YEAR(sale_date) AS yr, COUNT(*) AS n
FROM sales
GROUP BY yr
ORDER BY yr;

SHOW INDEXES FROM sales;
```

total_rows must be 100,000 before you continue. If it is 200,000, you ran CALL twice: run TRUNCATE TABLE sales;, then repeat Step P4 once.

Q P.5 Roughly what fraction of all rows falls in each year? Keep the per-year counts: you will compare them with the partitions in Exercise 1.

Q P.6 Predict: if the table were split into one piece per year, about what fraction of it would a query that only needs 2024 and 2025 have to read?

### Exercise 1: Partition based on sale date (RANGE)

You run two queries on the plain sales table, split the table into six yearly partitions, then run the same queries again and compare the plans.

Q1.0 Predict (write it down now): after the table is split into one partition per year, which partitions will a query for 1 Dec 2024 to 3 Jul 2025 read? About how many of the 100,000 rows?

#### Step 1.1. Write the two queries

Try writing them yourself first, then compare with these:

```sql
-- Q1: total sale amount from 2024-12-01 to 2025-07-03
SELECT SUM(amount) AS total_amount
FROM sales
WHERE sale_date BETWEEN '2024-12-01' AND '2025-07-03';

-- Q2: the first 100 sale records in that period
SELECT *
FROM sales
WHERE sale_date BETWEEN '2024-12-01' AND '2025-07-03'
ORDER BY sale_date
LIMIT 100;

-- How many rows match?
SELECT COUNT(*) AS matching_rows
FROM sales
WHERE sale_date BETWEEN '2024-12-01' AND '2025-07-03';
```

Q1.1 Why does Q2 need ORDER BY sale_date? What could you get with LIMIT 100 alone?

Q1.2 BETWEEN includes both end values. sale_date is a DATE, so is every sale on 3 July 2025 included? Keep this question in mind for Exercise 2, where the column is a DATETIME.

Q1.3 How many rows match? What percentage of the table is that? Write down Q1's total too.

#### Step 1.2. Look at the plans before partitioning

```sql
EXPLAIN SELECT SUM(amount) FROM sales
WHERE sale_date BETWEEN '2024-12-01' AND '2025-07-03';

EXPLAIN SELECT * FROM sales
WHERE sale_date BETWEEN '2024-12-01' AND '2025-07-03'
ORDER BY sale_date LIMIT 100;
```

Record the before columns of your results table.

Q1.4 What does the partitions column show, and what does that value mean?

Q1.5 What are type and key? In plain words, how is MySQL reading the table?

Q1.6 Which word appears in Q2's Extra but not in Q1's? Why does Q2 need that extra work?

#### Step 1.3. Measure what really happened

```sql
EXPLAIN ANALYZE SELECT SUM(amount) FROM sales
WHERE sale_date BETWEEN '2024-12-01' AND '2025-07-03';

EXPLAIN ANALYZE SELECT * FROM sales
WHERE sale_date BETWEEN '2024-12-01' AND '2025-07-03'
ORDER BY sale_date LIMIT 100;
```

Q1.7 For Q1, find the rows read (most indented line) and the rows that passed the filter (the Filter line). About how many rows did MySQL read for every row it kept?

#### Step 1.4. Partition the table by year

1.4a. Try the obvious version first. It is meant to fail; read the error.

```sql
ALTER TABLE sales
PARTITION BY RANGE (sale_date) (
    PARTITION p2020 VALUES LESS THAN ('2021-01-01'),
    PARTITION p2021 VALUES LESS THAN ('2022-01-01')
);
```

Q1.8 What error number do you get, and what does the message say? Why can plain RANGE not use these limits?

1.4b. The working version. Plain RANGE needs an integer, so YEAR() turns each date into one:

```sql
ALTER TABLE sales
PARTITION BY RANGE (YEAR(sale_date)) (
    PARTITION p2020 VALUES LESS THAN (2021),
    PARTITION p2021 VALUES LESS THAN (2022),
    PARTITION p2022 VALUES LESS THAN (2023),
    PARTITION p2023 VALUES LESS THAN (2024),
    PARTITION p2024 VALUES LESS THAN (2025),
    PARTITION p2025 VALUES LESS THAN (2026)
);
```

The tutorial also accepts RANGE COLUMNS, which compares the dates directly. Use one of the two, not both:

```sql
ALTER TABLE sales
PARTITION BY RANGE COLUMNS (sale_date) (
    PARTITION p2020 VALUES LESS THAN ('2021-01-01'),
    PARTITION p2021 VALUES LESS THAN ('2022-01-01'),
    PARTITION p2022 VALUES LESS THAN ('2023-01-01'),
    PARTITION p2023 VALUES LESS THAN ('2024-01-01'),
    PARTITION p2024 VALUES LESS THAN ('2025-01-01'),
    PARTITION p2025 VALUES LESS THAN ('2026-01-01')
);
```

![six yearly RANGE partitions](images/Week4/04_yearly_range_partitions.png)

Hint for Q1.9 and Q1.10: the six yearly partitions and their limits

Hint: sketch this line in your notes, mark your query's two dates, and shade the partitions they touch. That is your prediction for Step 1.6.

Q1.9 Why is the limit for p2020 written as LESS THAN (2021) and not LESS THAN (2020)? What would happen to a 2020 sale with the second version?

Q1.10 Use the diagram: which partition holds a sale on 2024-12-31? On 2025-01-01? Mark where your query's start and end dates fall.

Q1.11 Look at the message in Workbench's Output panel for the ALTER TABLE. How do you know your 100,000 rows were kept?

#### Step 1.5. Check where the rows went

```sql
ANALYZE TABLE sales;

SELECT PARTITION_NAME, PARTITION_DESCRIPTION, TABLE_ROWS
FROM INFORMATION_SCHEMA.PARTITIONS
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'sales'
ORDER BY PARTITION_ORDINAL_POSITION;

-- exact counts, one partition at a time
SELECT 'p2020' AS part, COUNT(*) AS exact_rows FROM sales PARTITION (p2020)
UNION ALL SELECT 'p2021', COUNT(*) FROM sales PARTITION (p2021)
UNION ALL SELECT 'p2022', COUNT(*) FROM sales PARTITION (p2022)
UNION ALL SELECT 'p2023', COUNT(*) FROM sales PARTITION (p2023)
UNION ALL SELECT 'p2024', COUNT(*) FROM sales PARTITION (p2024)
UNION ALL SELECT 'p2025', COUNT(*) FROM sales PARTITION (p2025);
```

Q1.12 Compare the exact counts with your per-year counts from Step P5. What does the comparison prove?

Q1.13 Compare TABLE_ROWS with the exact counts. Are they the same? Why can they differ?

#### Step 1.6. Run the queries and plans again

Run Q1 and Q2 from Step 1.1, then the two EXPLAIN statements from Step 1.2. Record the after columns.

Q1.14 Did Q1's total change? Should it?

Q1.15 What does partitions show now? Was your Q1.0 prediction right?

Q1.16 Did type change? What does that tell you about how MySQL reads the partitions it keeps?

#### Step 1.7. Measure again

Run the two EXPLAIN ANALYZE statements from Step 1.3.

Q1.17 How many rows did MySQL read this time? Show that this number equals the sum of two partition counts from Step 1.5.

Q1.18 MySQL still reads far more rows than match. Why does pruning not get it down to the matching rows? What could cut it further?

Q1.19 Is Using filesort still in Q2's plan? Why does partitioning not remove it?

#### Going further (optional, if you finish early)

#### Step 1.8. Which WHERE clauses can be pruned? Predict the partitions value for each line before you run it.

```sql
EXPLAIN SELECT SUM(amount) FROM sales WHERE YEAR(sale_date) = 2024;
EXPLAIN SELECT SUM(amount) FROM sales
WHERE sale_date >= '2024-01-01' AND sale_date < '2025-01-01';
EXPLAIN SELECT COUNT(*) FROM sales
WHERE sale_date >= '2025-03-01' AND sale_date < '2025-04-01';
EXPLAIN SELECT SUM(amount) FROM sales WHERE amount > 9000;
```

Q1.20 Which result surprised you? The table is partitioned by YEAR(sale_date): why is WHERE YEAR(sale_date) = 2024 not pruned? Which Week 3 idea is this?

Q1.21 Rewrite each condition so MySQL can prune it, and check with EXPLAIN: YEAR(sale_date) = 2023; DATE_FORMAT(sale_date, '%Y-%m') = '2025-03'; YEAR(sale_date) IN (2020, 2021).

#### Step 1.9. Prune first, then use an index.

```sql
ALTER TABLE sales ADD INDEX idx_sale_date (sale_date);
ANALYZE TABLE sales;

EXPLAIN SELECT SUM(amount) FROM sales
WHERE sale_date BETWEEN '2024-12-01' AND '2025-07-03';

EXPLAIN SELECT * FROM sales
WHERE sale_date BETWEEN '2024-12-01' AND '2025-07-03'
ORDER BY sale_date LIMIT 100;

EXPLAIN ANALYZE SELECT * FROM sales
WHERE sale_date BETWEEN '2024-12-01' AND '2025-07-03'
ORDER BY sale_date LIMIT 100;

-- clean up when you are done
ALTER TABLE sales DROP INDEX idx_sale_date;
```

![prune first, then use an index](images/Week4/05_prune_then_index.png)

Hint for Q1.22: partitioning and indexing work together

Q1.22 Which of the two queries uses idx_sale_date, and which still scans? Did the partitions column change? Why might the optimizer prefer a scan for Q1 but the index for Q2? (Think about how many rows each query needs, and Week 2.)

#### Step 1.10. The edges of RANGE. Run one statement at a time and predict each result first.

```sql
-- 1. A sale in 2026
INSERT INTO sales VALUES (100001, '2026-01-01', 50.00);

-- 2. Add a catch-all partition, then try again
ALTER TABLE sales ADD PARTITION (PARTITION pmax VALUES LESS THAN MAXVALUE);
INSERT INTO sales VALUES (100001, '2026-01-01', 50.00);
SELECT * FROM sales PARTITION (pmax);

-- 3. Drop the catch-all again
ALTER TABLE sales DROP PARTITION pmax;
SELECT COUNT(*) FROM sales;

-- 4. Ask the wrong partition
SELECT COUNT(*) FROM sales PARTITION (p2024)
WHERE sale_date >= '2025-03-01' AND sale_date < '2025-04-01';
```

![rolling window of yearly partitions](images/Week4/06_rolling_window.png)

Why ADD, REORGANIZE and DROP PARTITION matter in practice

Q1.23 Why did the first INSERT fail? Which error number?

Q1.24 After DROP PARTITION pmax, what happened to the 2026 row? Why is dropping a partition much faster than DELETE for removing a whole year?

Q1.25 What did statement 4 return, and did MySQL warn you? Why is naming partitions in everyday queries risky?

Q1.26 Without running it: which partition would a sale with a NULL date go to?

### Exercise 2: Partition based on campus (LIST)

You create a table of RMIT students, query one campus in a date range, then split the table into one partition per campus and compare the plans.

Q2.0 Predict (write it down now): after partitioning by campus, which partitions will a query for SGS students read? What do you think happens if someone inserts a campus that is not one of the five?

#### Step 2.1. Create the students table

```sql
CREATE TABLE students (
    id         INT,
    full_name  VARCHAR(100),
    start_date DATETIME,
    campus     CHAR(10)
);
```

Q2.1 Why CHAR(10) for campus? What would happen if you declared it CHAR(3) and inserted 'Brunswick'?

Q2.2 Look at the decision guide in The big picture section. Campus has five fixed text values. Which method fits, and why does it need the COLUMNS variant?

#### Step 2.2. Insert sample records for all five campuses

```sql
INSERT INTO students (id, full_name, start_date, campus) VALUES
 (1,  'Nguyen Van An',   '2022-10-03 09:00:00', 'SGS'),
 (2,  'Tran Thi Binh',   '2023-02-20 08:30:00', 'SGS'),
 (3,  'Le Hoang Cuong',  '2024-06-10 09:00:00', 'SGS'),
 (4,  'Pham Minh Duc',   '2025-07-02 14:00:00', 'SGS'),
 (5,  'Vo Thanh Em',     '2025-10-13 09:00:00', 'SGS'),
 (6,  'Hoang Thu Ha',    '2023-03-06 09:00:00', 'HN'),
 (7,  'Do Quang Huy',    '2024-10-14 09:00:00', 'HN'),
 (8,  'Bui Lan Huong',   '2021-10-11 09:00:00', 'HN'),
 (9,  'Olivia Smith',    '2023-02-27 09:00:00', 'City'),
 (10, 'Jack Wilson',     '2024-07-15 09:00:00', 'City'),
 (11, 'Mia Brown',       '2022-02-28 09:00:00', 'City'),
 (12, 'Noah Taylor',     '2023-07-10 09:00:00', 'Brunswick'),
 (13, 'Chloe Martin',    '2025-02-24 09:00:00', 'Brunswick'),
 (14, 'Liam Nguyen',     '2024-02-26 09:00:00', 'Bundoora'),
 (15, 'Ava Kelly',       '2025-07-14 09:00:00', 'Bundoora');

SELECT campus, COUNT(*) AS n FROM students GROUP BY campus ORDER BY campus;
```

Q2.3 Look closely at student 4's start_date. Why might this row have been chosen? You will find out in Step 2.3.

#### Step 2.3. Write the query

The task: students in a given campus whose start_date falls from 2023-01-01 to 2025-07-02. Try writing it yourself first. Then run both versions below and compare:

```sql
-- Version A
SELECT * FROM students
WHERE campus = 'SGS'
  AND start_date BETWEEN '2023-01-01' AND '2025-07-02';

-- Version B
SELECT * FROM students
WHERE campus = 'SGS'
  AND start_date >= '2023-01-01'
```

AND start_date <  '2025-07-03';

![date literal on a DATETIME column](images/Week4/07_datetime_midnight.png)

Hint for Q2.4 and Q2.5: what a date literal means on a DATETIME column

Q2.4 Do the two versions return the same students? Which student is different?

Q2.5 start_date is a DATETIME. What time does MySQL assume for the value '2025-07-02'? Which version correctly answers "from 2023-01-01 to 2025-07-02"? Go back to Q1.2: why was BETWEEN safe in Exercise 1?

Q2.6 The task says "e.g., SGS or HN". Change your correct version so it returns students from both campuses.

#### Step 2.4. Look at the plan before partitioning

Use your correct version from Step 2.3.

```sql
EXPLAIN SELECT * FROM students
WHERE campus = 'SGS' AND start_date >= '2023-01-01' AND start_date < '2025-07-03';

EXPLAIN ANALYZE SELECT * FROM students
WHERE campus = 'SGS' AND start_date >= '2023-01-01' AND start_date < '2025-07-03';
```

Record the before columns of your results table.

Q2.7 How many rows does MySQL read, and how many does it return?

#### Step 2.5. Partition by campus

2.5a. Try plain LIST first. It is meant to fail.

```sql
ALTER TABLE students
PARTITION BY LIST (campus) (
    PARTITION pCity      VALUES IN ('City'),
    PARTITION pBrunswick VALUES IN ('Brunswick'),
    PARTITION pBundoora  VALUES IN ('Bundoora'),
    PARTITION pSGS       VALUES IN ('SGS'),
    PARTITION pHN        VALUES IN ('HN')
);
```

Q2.8 What error do you get? Which word does the message point to, and why?

2.5b. The working version:

```sql
ALTER TABLE students
PARTITION BY LIST COLUMNS (campus) (
    PARTITION pCity      VALUES IN ('City'),
    PARTITION pBrunswick VALUES IN ('Brunswick'),
    PARTITION pBundoora  VALUES IN ('Bundoora'),
    PARTITION pSGS       VALUES IN ('SGS'),
    PARTITION pHN        VALUES IN ('HN')
);
```

LIST vs LIST COLUMNS. Both route each row by its value in a list, and both can skip partitions for = and IN. They differ in what they accept:

|  | LIST | LIST COLUMNS |
|---|---|---|
| Partition by | One integer column, or an expression that returns an integer | One or more plain columns, with no functions |
| Values in VALUES IN | Integers only | Integers, text (CHAR, VARCHAR), DATE, DATETIME |
| Several columns at once | No | Yes, e.g. LIST COLUMNS (campus, program) |
| Example | LIST (campus_id), LIST (MONTH(start_date)) | LIST COLUMNS (campus) |

Q2.8b Using the table, explain why Step 2.5a failed and 2.5b worked. Exercise 1 has the same pair, RANGE and RANGE COLUMNS: which row of the table explains why RANGE (YEAR(sale_date)) works but RANGE COLUMNS (YEAR(sale_date)) would not?

![LIST COLUMNS routing by campus](images/Week4/08_list_columns_routing.png)

Hint for Q2.9 and Q2.10: LIST COLUMNS routes each row by its campus value

Hint: use this picture to predict partitions for a query on campus = 'SGS' before you run Step 2.7.

Q2.9 Why may a value appear in only one partition's list?

Q2.10 RANGE has MAXVALUE as a catch-all. Does LIST have anything similar? Write down your prediction; you can test it in Step 2.8.

#### Step 2.6. Check the spread

```sql
ANALYZE TABLE students;

SELECT PARTITION_NAME, PARTITION_DESCRIPTION, TABLE_ROWS
FROM INFORMATION_SCHEMA.PARTITIONS
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'students'
ORDER BY PARTITION_ORDINAL_POSITION;

SELECT * FROM students PARTITION (pSGS);
```

Q2.11 Does each partition hold the campus you expected, with the number of rows you inserted in Step 2.2?

#### Step 2.7. Run the plans again

```sql
EXPLAIN SELECT * FROM students
WHERE campus = 'SGS' AND start_date >= '2023-01-01' AND start_date < '2025-07-03';

EXPLAIN SELECT * FROM students
WHERE campus IN ('SGS', 'HN') AND start_date >= '2023-01-01' AND start_date < '2025-07-03';

EXPLAIN SELECT * FROM students
WHERE start_date >= '2023-01-01' AND start_date < '2025-07-03';
```

Record the after columns for the first query.

Q2.12 Write down partitions and rows for each of the three queries. Was your Q2.0 prediction right?

Q2.13 In the first query, which condition lets MySQL skip partitions: the campus or the date range? Why does the third query not prune at all?

Q2.14 With only 15 rows the saving looks tiny. What would it be with 50,000 students per campus? And if most real queries searched by start date across all campuses, would campus still be a good partition key?

#### Going further (optional, if you finish early)

#### Step 2.8. What LIST accepts and refuses. Run one statement at a time and predict each result first.

```sql
-- 1. A campus that is not in any list
INSERT INTO students VALUES (16, 'Ngo Bao Chau', '2025-02-17 09:00:00', 'Danang');

-- 2. A lower-case campus code
INSERT INTO students VALUES (17, 'Ly Thanh Tam', '2024-02-19 09:00:00', 'sgs');
SELECT * FROM students PARTITION (pSGS);

-- 3. A missing campus
INSERT INTO students VALUES (18, 'No Campus', '2024-02-19 09:00:00', NULL);

-- 4. A new campus opens
ALTER TABLE students ADD PARTITION (PARTITION pDanang VALUES IN ('Danang'));
INSERT INTO students VALUES (16, 'Ngo Bao Chau', '2025-02-17 09:00:00', 'Danang');
SELECT * FROM students PARTITION (pDanang);

-- 5. Remove that partition, then try the insert again
ALTER TABLE students DROP PARTITION pDanang;
INSERT INTO students VALUES (16, 'Ngo Bao Chau', '2025-02-17 09:00:00', 'Danang');
```

Q2.15 Which inserts failed, and with which error number? Was your Q2.10 prediction right?

Q2.16 Where did the lower-case 'sgs' row go? Why? (Hint: what does the ci in MySQL's default collation utf8mb4_0900_ai_ci stand for?)

Q2.17 What happened to student 16 when you dropped pDanang, and why did the last insert fail? Compare with what happens after dropping a RANGE partition in Step 1.10.

The 'sgs' row stays in the table. That is fine: the main steps are done.

### Exercise 3: Partition based on id (HASH or KEY)

You create the transactions table already split into four partitions on customer_id, insert some rows, and check whether they are spread evenly.

Q3.0 Predict (write it down now): with HASH (customer_id) and four partitions, which partition gets customer 5? Customer 1000?

#### Step 3.1. Choose the method

No SQL yet. Use the decision guide in The big picture section.

Q3.1 Do the queries on this table filter on ranges of customer ids? Is there a small, fixed list of values? What is the stated goal? Which method follows?

Q3.2 Suppose you used RANGE on customer_id instead (1 to 1,000, 1,001 to 2,000, and so on). Why would the partitions become uneven as new customers sign up?

#### Step 3.2. Create the partitioned table

```sql
CREATE TABLE transactions (
    transaction_id   INT,
    customer_id      INT,
    transaction_date DATE,
    amount           DECIMAL(10,2)
)
PARTITION BY HASH (customer_id)
PARTITIONS 4;

SHOW CREATE TABLE transactions;
```

Q3.3 You did not name the partitions. What names did MySQL give them? (Check with the INFORMATION_SCHEMA query from the toolkit.)

Q3.4 (try it) What if the table had a primary key on transaction_id? Run this on a separate test table:

```sql
CREATE TABLE tx_pk_test (
    transaction_id INT PRIMARY KEY,
    customer_id    INT
)
PARTITION BY HASH (customer_id) PARTITIONS 4;
```

What error do you get? Explain it with the diagram below, and write a version that works.

![unique key rule for partitioned tables](images/Week4/09_unique_key_rule.png)

Hint for Q P.2 and Q3.4: the unique-key rule for partitioned tables

#### Step 3.3. Insert several records

```sql
INSERT INTO transactions (transaction_id, customer_id, transaction_date, amount) VALUES
 (1,  1,    '2025-01-05', 120.00),
 (2,  2,    '2025-01-06',  75.50),
 (3,  3,    '2025-01-07', 310.00),
 (4,  4,    '2025-01-08',  42.00),
 (5,  5,    '2025-01-09',  99.90),
 (6,  6,    '2025-01-10',  18.25),
 (7,  7,    '2025-01-11', 250.00),
 (8,  8,    '2025-01-12',  64.30),
 (9,  1,    '2025-02-01',  15.00),
 (10, 5,    '2025-02-02', 480.00),
 (11, 102,  '2025-02-03',  33.00),
 (12, 1000, '2025-02-04',  89.99);
```

#### Step 3.4. Predict where each row went

![HASH partitioning with MOD](images/Week4/10_hash_mod.png)

Hint for Q3.5: how HASH turns a value into a partition number

Q3.5 Before running anything, work out by hand which partition each customer_id should go to. Copy this table into your notes and fill in the first row:

|  | p0 | p1 | p2 | p3 |
|---|---|---|---|---|
| Predicted customer_ids (12 rows) |  |  |  |  |
| Actual customer_ids (Step 3.5) |  |  |  |  |
| HASH, 100,000 rows (Step 3.6) |  |  |  |  |
| KEY, 100,000 rows (Step 3.8, optional) |  |  |  |  |

Then check your arithmetic:

```sql
SELECT transaction_id, customer_id, MOD(customer_id, 4) AS remainder
FROM transactions
ORDER BY transaction_id;
```

#### Step 3.5. Review where the rows really went

SELECT 'p0' AS part, transaction_id, customer_id FROM transactions PARTITION (p0)

```sql
UNION ALL SELECT 'p1', transaction_id, customer_id FROM transactions PARTITION (p1)
UNION ALL SELECT 'p2', transaction_id, customer_id FROM transactions PARTITION (p2)
UNION ALL SELECT 'p3', transaction_id, customer_id FROM transactions PARTITION (p3);

ANALYZE TABLE transactions;
SELECT PARTITION_NAME, PARTITION_METHOD, PARTITION_EXPRESSION, TABLE_ROWS
FROM INFORMATION_SCHEMA.PARTITIONS
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'transactions'
ORDER BY PARTITION_ORDINAL_POSITION;
```

Fill in the Actual row of your table.

Q3.6 Did every row land where you predicted? What is the rule MySQL used?

Q3.7 Are the 12 rows spread exactly evenly (3 per partition)? If not, look at which customers appear twice. Does HASH spread transactions evenly, or customers?

#### Step 3.6. Check the spread at a realistic size

Twelve rows is too few to judge "as evenly as possible". This copies the table's structure and fills it with 100,000 transactions for random customers 1 to 5,000, reusing your sales rows.

```sql
CREATE TABLE tx_hash_big LIKE transactions;

INSERT INTO tx_hash_big
SELECT sale_id, FLOOR(1 + RAND() * 5000), sale_date, amount
FROM sales;

SELECT (SELECT COUNT(*) FROM tx_hash_big PARTITION (p0)) AS p0,
       (SELECT COUNT(*) FROM tx_hash_big PARTITION (p1)) AS p1,
       (SELECT COUNT(*) FROM tx_hash_big PARTITION (p2)) AS p2,
       (SELECT COUNT(*) FROM tx_hash_big PARTITION (p3)) AS p3;
```

Q3.8 Fill in the HASH row of your table. How far apart are the largest and smallest partitions? Does CREATE TABLE ... LIKE copy the partitioning too? How can you tell?

#### Step 3.7. Which queries can HASH prune?

Predict the partitions value for each line, then run them:

```sql
EXPLAIN SELECT * FROM transactions WHERE customer_id = 5;
EXPLAIN SELECT * FROM transactions WHERE customer_id IN (1, 2);
EXPLAIN SELECT * FROM transactions WHERE customer_id BETWEEN 1 AND 2;
EXPLAIN SELECT * FROM transactions WHERE customer_id BETWEEN 1 AND 10;
EXPLAIN SELECT * FROM transactions WHERE transaction_date >= '2025-02-01';
```

Record the first query in the Ex 3 row of your results table.

Q3.9 Which conditions were pruned? Why can MySQL prune BETWEEN 1 AND 2 but not BETWEEN 1 AND 10?

Q3.10 Why can a condition on transaction_date never prune this table? What does HASH give you, and what does it not?

#### Going further (optional, if you finish early)

#### Step 3.8. KEY instead of HASH. The tutorial accepts either. Build the KEY version and compare.

```sql
CREATE TABLE transactions_key (
    transaction_id   INT,
    customer_id      INT,
    transaction_date DATE,
    amount           DECIMAL(10,2)
)
PARTITION BY KEY (customer_id) PARTITIONS 4;

INSERT INTO transactions_key SELECT * FROM transactions;

SELECT 'p0' AS part, transaction_id, customer_id FROM transactions_key PARTITION (p0)
UNION ALL SELECT 'p1', transaction_id, customer_id FROM transactions_key PARTITION (p1)
UNION ALL SELECT 'p2', transaction_id, customer_id FROM transactions_key PARTITION (p2)
UNION ALL SELECT 'p3', transaction_id, customer_id FROM transactions_key PARTITION (p3);

CREATE TABLE tx_key_big LIKE transactions_key;
INSERT INTO tx_key_big SELECT * FROM tx_hash_big;

SELECT (SELECT COUNT(*) FROM tx_key_big PARTITION (p0)) AS p0,
       (SELECT COUNT(*) FROM tx_key_big PARTITION (p1)) AS p1,
       (SELECT COUNT(*) FROM tx_key_big PARTITION (p2)) AS p2,
       (SELECT COUNT(*) FROM tx_key_big PARTITION (p3)) AS p3;
```

HASH vs KEY. Both spread rows across a fixed number of partitions. They differ in who chooses the hash and what it accepts:

|  | HASH | KEY |
|---|---|---|
| Hash function | MOD of your integer expression: you can predict it by hand | MySQL's internal hash: you cannot work it out by hand |
| What you partition by | One expression that returns an integer | One or more columns of almost any type (not TEXT or BLOB) |
| Empty brackets () | Not allowed | Allowed: uses the primary key |
| Pick it when | The key is already an integer | The key is a string, or several columns |

Q3.11 Does KEY put customers 1 to 8 where MOD would?

Q3.12 Fill in the KEY row of your table. tx_key_big holds exactly the same rows as tx_hash_big. Which method spreads them more evenly in your test? Which would you choose for "as evenly as possible", and why is it worth checking the spread instead of assuming it?

#### Step 3.9. Can you drop a HASH partition?

```sql
ALTER TABLE transactions DROP PARTITION p0;
```

Q3.13 What error do you get? Why would dropping a HASH partition be a poor way to delete old transactions anyway?

Clean up the extra tables when you are done:

```sql
DROP TABLE IF EXISTS tx_pk_test, tx_hash_big, tx_key_big, transactions_key;
```

### Wrap-up: reflection questions

Answer these in your notes before the tutor's debrief. Use your results table as evidence.

- 
- In one sentence each, what did each exercise teach you about choosing a partitioning method?
- Which EXPLAIN values prove that pruning happened? Which value stayed the same even when pruning worked, and why?
- A common summary is: "Partitioning does not make reading faster; it makes reading less." Explain it using your own Exercise 1 numbers.
- Write a one-line rule for WHERE clauses that MySQL can prune. Give one example that breaks the rule and its rewrite.
- Why did Exercise 2 need LIST COLUMNS but Exercise 1 could use plain RANGE with YEAR()?
- Think about your group project. Name one table that might be worth partitioning and one that is not. What would you give up by partitioning it?
- When would you add an index instead of partitioning? When would you use both?
