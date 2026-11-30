# Database Partitioning

ISYS2099 | ISYS3434 · Database Applications · Week 4

## Today's plan

| # | Part | Content | Time |
|---|---|---|---|
| 01 | Why partition? | The big-table problem, what partitioning is, sharding | ≈ 11 min |
| 02 | Vertical vs horizontal | Two ways to split a table, and when each helps | ≈ 12 min |
| 03 | RANGE and LIST | Choosing a method; ranges and lists of values | ≈ 16 min |
| 04 | HASH, KEY and rules | Even spreads, subpartitions, rules, management | ≈ 24 min |
| 05 | Performance | Pruning, EXPLAIN, partitions with indexes | ≈ 20 min |

Along the way: 4 solo activities and 4 checkpoints. Then the tutorial: partition sales by year (RANGE), students by campus (LIST) and transactions by customer (HASH or KEY).

## Part 01: Why Partition?

Topics: the big-table problem, what partitioning is, partitioning vs sharding.

### Six years of sales, seven months of questions

This week's tutorial table: 100,000 sales from 2020 to 2025.

![Sales months by year, months the query needs vs partitions read if split by year](images/Week4/04_sales_months_pruning.png)

```sql
SELECT SUM(amount) FROM sales
WHERE sale_date BETWEEN '2024-12-01' AND '2025-07-03';
```

| | Rows read |
|---|---|
| Not partitioned | 100,000 rows read to find 9,737 matches |
| Partitioned by year | 33,201 rows read: only p2024 and p2025 |

Same query, same data, measured with EXPLAIN ANALYZE. The longer the history, the bigger the saving.

### Partitioning: one table, many pieces

![sales table routed by YEAR(sale_date) into partitions p2020 to p2025](images/Week4/05_one_table_many_partitions.png)

**Partitioning**: dividing one very large table into smaller pieces that the DBMS stores and manages separately.

- Every partition has the same columns
- Each row lives in exactly one partition
- A partitioning function picks which one
- Queries still use one table name

The goal: touch less data, so big-table queries run faster and maintenance gets easier.

### Why partition? Four payoffs

| Payoff | Description | Example |
|---|---|---|
| Faster queries | MySQL reads only the partitions that can match the WHERE clause (pruning). | `WHERE sale_date >= '2025-01-01' -- p2025 only` |
| Instant clean-up | Remove a whole year in one statement instead of deleting millions of rows. | `ALTER TABLE sales DROP PARTITION p2020;` |
| Maintenance one piece at a time | Rebuild, analyze, check, load or empty a partition, not the whole table. | `ALTER TABLE sales REBUILD PARTITION p2025;` |
| Bigger tables | Each partition is its own file, so one table can grow beyond one file or one disk. | `sales#p#p2020.ibd ... sales#p#p2025.ibd` |

One idea behind all four: MySQL can work on one partition without touching the others.

### Your SQL does not change

Normal query: MySQL picks the partitions.

```sql
SELECT weather_station, AVG(rainfall)
FROM weather_data
WHERE state = 'VIC' AND year = 2019
GROUP BY weather_station;
```

No mention of partitions. If weather_data is partitioned by year, MySQL reads only the 2019 partition by itself.

Explicit selection: you name the partition.

```sql
SELECT weather_station, AVG(rainfall)
FROM weather_data PARTITION (p2019)
WHERE state = 'VIC'
GROUP BY weather_station;
```

Rarely needed. Works in SELECT, INSERT, UPDATE and DELETE; rows in other partitions are simply not seen.

- **Rows route themselves**: an INSERT lands in the right partition
- **No app changes**: partition an existing table with ALTER TABLE
- **Check with EXPLAIN**: the partitions column shows what is read

### Split it yourself, or let MySQL do it?

DIY: one table per year (sales_2023, sales_2024, sales_2025)

```sql
SELECT ... FROM sales_2024
UNION ALL
SELECT ... FROM sales_2025;
```

- The app must know which table to use
- Cross-year questions need UNION ALL
- New table and code changes every year

Built-in partitioning (one table `sales` with partitions p2023, p2024, p2025)

```sql
SELECT ... FROM sales
WHERE sale_date >= '2024-06-01';
```

- One table name for every query
- MySQL picks the partitions to read
- Next year = one ALTER TABLE statement

Both keep one piece per year. The difference is who does the routing: your code, or MySQL.

### Partitioning vs sharding

![Partitioning on one MySQL server vs sharding across three servers behind an app / router](images/Week4/09_partitioning_vs_sharding.png)

| | Partitioning | Sharding |
|---|---|---|
| Data lives on | one database server | many servers, each holding a shard |
| Who routes queries | MySQL, automatically | your application or a routing layer |
| Grows by | adding partitions on that server | adding servers |
| Choose it when | a table is huge but one server copes | data or traffic outgrows one server |

### Checkpoint 1: which query should she write?

Checkpoint 1 of 4. `sales` is partitioned BY RANGE (YEAR(sale_date)) into six yearly partitions (p2020, p2021, p2022, p2023, p2024, p2025). A developer needs every sale from March 2025.

Which query should she write?

1. ``SELECT * FROM `sales#p#p2025` WHERE MONTH(sale_date) = 3;``
2. `SELECT * FROM sales WHERE sale_date >= '2025-03-01' AND sale_date < '2025-04-01';`
3. `SELECT * FROM sales_2025 WHERE MONTH(sale_date) = 3;`
4. `SELECT * FROM sales PARTITION (p2024) WHERE sale_date >= '2025-03-01' AND sale_date < '2025-04-01';`

Vote: decide alone for 20 seconds, then post 1 to 4 in the chat.

## Part 02: Vertical vs Horizontal

Topics: two ways to cut a table, vertical, horizontal, good use cases.

### Two ways to cut a table

![Original table, vertical split of columns, and horizontal split of rows](images/Week4/12_two_ways_to_cut_a_table.png)

- **Vertical** = fewer columns per table. A schema design you build yourself.
- **Horizontal** = fewer rows per partition. This is what MySQL's PARTITION BY does.

### Vertical partitioning: split off heavy columns

![PropertySales split into PropertySalesData and PropertySalesContracts with a 1 : 1 relationship](images/Week4/13_vertical_partition_before_after.png)

Helps most when all three are true:

1. Queries scan the whole table
2. Rows are long (BLOBs, long text)
3. Queries need only a few columns

Also for security: keep sensitive columns (password hashes, salaries) in their own table with tighter privileges.

### Vertical partitioning in MySQL is a design job

MySQL's PARTITION BY only splits rows. To split columns, you create the two tables yourself, then glue them back together:

**A. A view that joins them**

```sql
CREATE VIEW PropertySalesAll AS
SELECT d.*, c.SaleContract
FROM PropertySalesData d
JOIN PropertySalesContracts c
 USING (SaleID);
```

- ✔ Always up to date, no extra storage
- ✘ The join runs every time you read it

**B. A combined table kept in sync**

```sql
CREATE TRIGGER sync_all
AFTER INSERT ON PropertySalesContracts
FOR EACH ROW
 INSERT INTO PropertySalesAll
 SELECT ... ;
```

- ✔ Fast reads: no join needed
- ✘ Extra storage, slower writes, sync logic

Views and triggers are next week's topic. Today, just know vertical splits are built, not declared.

### Horizontal partitioning: same columns, fewer rows

![sales table split by year into partitions p2023, p2024 and p2025](images/Week4/15_horizontal_partition_by_year.png)

- Each partition is a sub-table with every column, holding a subset of the rows.
- A rule on the partition key (here the year of sale_date) decides where each row goes.
- This is what MySQL's PARTITION BY does. The rest of today is horizontal.

Full scan becomes a partition scan: a query for 2024 reads one partition, not the whole table.

Local indexes: each partition has its own, smaller index trees.

### Where horizontal partitioning shines

| Use case | Notes | Typical filter |
|---|---|---|
| 1. Data warehouses | Partition on time; report on time ranges; drop old periods cleanly | `WHERE sale_date >= '2025-01-01'` |
| 2. Time series | Sensor and weather readings, logs; most queries want recent data; older data summarised or archived | `WHERE reading_date = '2025-07-02'` |
| 3. Naturally grouped data | By region, campus or category; most queries stay in one group; groups are known in advance | `WHERE campus = 'SGS'` |

Common thread: most queries filter on the same column. That column becomes your partition key.

### Solo activity: which tool fits each table?

SOLO ACTIVITY

Task: on your own, choose the best tool for each of the four tables. Time: 4 minutes. Post in the chat: one choice per table, plus a one-line reason, at 3 minutes.

Tools: Index | Split columns | Partition rows | Shard

| # | Table | Description | Tool | Why |
|---|---|---|---|---|
| 1 | students | 200,000 rows. Almost every query finds one student: `WHERE student_id = ?` | | |
| 2 | member_profiles | Each row carries about 2 KB of bio and settings text. 95% of queries read only name, email and tier. | | |
| 3 | sensor_readings | 1 billion rows over 5 years. Reports ask for last month; the oldest year is deleted every year. | | |
| 4 | ride_trips | A ride app's write traffic is now too high for one MySQL server, even with good indexes. | | |

## Part 03: RANGE and LIST

Topics: four methods, choosing one, RANGE, LIST, COLUMNS variants.

### Four ways MySQL can split the rows

![RANGE, LIST, HASH and KEY partitioning methods side by side](images/Week4/19_four_partition_methods.png)

| Method | Clause | Good for | Used in |
|---|---|---|---|
| RANGE | `VALUES LESS THAN` | dates, prices, ids in order | Tutorial Ex 1 |
| LIST | `VALUES IN` | regions, store ids, categories | Tutorial Ex 2 |
| HASH | `PARTITIONS n` (`MOD(id, 4)`) | even spread of integer values | Tutorial Ex 3 |
| KEY | `PARTITIONS n` (MySQL's own hash) | even spread, any type but TEXT/BLOB | Tutorial Ex 3 |

COLUMNS variants: RANGE COLUMNS and LIST COLUMNS compare column values directly: dates, strings, even several columns.

### Which method? A quick decision guide

![Decision flowchart: ranges, known list of values, integer key, otherwise KEY](images/Week4/20_method_decision_flowchart.png)

First ask: which column do most WHERE clauses filter on? That column is usually your partition key. Tutorial: sale_date, campus, customer_id.

### RANGE: each partition holds values below a limit

```sql
CREATE TABLE employees (
  id       INT NOT NULL,
  fname    VARCHAR(30),
  hired    DATE NOT NULL,
  store_id INT
)
PARTITION BY RANGE (store_id) (
  PARTITION p0 VALUES LESS THAN (6),
  PARTITION p1 VALUES LESS THAN (11),
  PARTITION p2 VALUES LESS THAN (16),
  PARTITION p3 VALUES LESS THAN (21)
);
```

![store_id 1 to 25 split into p0 to p3 with no partition above 21](images/Week4/21_range_store_id_partitions.png)

| store_id | goes to | why |
|---|---|---|
| 5 | p0 | 5 < 6 |
| 6 | p1 | not < 6, but < 11 (limits exclude) |
| 20 | p3 | 20 < 21 |
| NULL | p0 | NULL counts as lower than any value |
| 21 | ERROR | no partition with a limit above 21 |

Rule: a partition holds values ≥ the previous limit and < its own, so MySQL picks the first partition whose limit is greater than the value. Limits must be strictly increasing.

### No partition for 21? Add a catch-all

```text
mysql> INSERT INTO employees
    -> VALUES (5, 'Lan', '2025-03-01', 21);
ERROR 1526 (HY000): Table has no
partition for value 21
```

Every new store above 20 would break INSERTs. Same for LIST: a value that is not listed is rejected.

Fix 1: when you create the table

```sql
PARTITION p3 VALUES LESS THAN MAXVALUE
```

Fix 2: on the existing table

```sql
ALTER TABLE employees ADD PARTITION
 (PARTITION pmax VALUES LESS THAN MAXVALUE);
```

- **MAXVALUE** is above every possible value. Only the last partition may use it.
- **Trade-off**: once pmax exists you cannot ADD a higher partition; you REORGANIZE pmax instead (Part 4).
- **NULL** is treated as lower than any value, so in RANGE it lands in the first partition.

### RANGE on dates: partition by an expression

```sql
CREATE TABLE orders (
  order_id   INT NOT NULL,
  order_date DATE NOT NULL
)
PARTITION BY RANGE (YEAR(order_date)) (
  PARTITION p2022 VALUES LESS THAN (2023),
  PARTITION p2023 VALUES LESS THAN (2024),
  PARTITION p2024 VALUES LESS THAN (2025),
  PARTITION pmax  VALUES LESS THAN MAXVALUE
);
```

![YEAR(order_date) decides the partition: p2022, p2023, p2024, pmax](images/Week4/23_range_year_partitions.png)

| order_date | YEAR() | partition |
|---|---|---|
| '2023-12-31' | 2023 | p2023 |
| '2024-01-01' | 2024 | p2024 |
| '2031-05-09' | 2031 | pmax |

- **The expression must return an integer**: YEAR(), TO_DAYS() and TO_SECONDS() are the usual choices
- **Monthly partitions?** RANGE (TO_DAYS(order_date)) with limits like TO_DAYS('2024-02-01')
- **RANGE (order_date) on its own fails**: error 1697: limits must be INT. Use RANGE COLUMNS (next slide)

### RANGE COLUMNS: no function needed

One date column, no function:

```sql
PARTITION BY RANGE COLUMNS (order_date) (
  PARTITION p2023 VALUES LESS THAN ('2024-01-01'),
  PARTITION p2024 VALUES LESS THAN ('2025-01-01'),
  PARTITION pmax  VALUES LESS THAN (MAXVALUE));
```

Several columns:

```sql
CREATE TABLE rc (a1 INT, a2 CHAR(3), a3 INT)
PARTITION BY RANGE COLUMNS (a1, a2) (
  PARTITION p0 VALUES LESS THAN (5, 'ZZZ'),
  PARTITION p1 VALUES LESS THAN (20, MAXVALUE),
  PARTITION p2 VALUES LESS THAN (MAXVALUE, MAXVALUE));
```

Which partition? Compare left to right:

| (a1, a2) | goes to | because |
|---|---|---|
| (4, 'ABC') | p0 | 4 < 5 |
| (5, 'AAA') | p0 | 5 = 5, then 'AAA' < 'ZZZ' |
| (5, 'ZZZ') | p1 | equal to (5,'ZZZ'): not less |
| (20, 'ABC') | p1 | 20 = 20, any a2 < MAXVALUE |
| (25, 'A') | p2 | 25 > 20 |

Like sorting names: compare a1 first; only a tie looks at a2.

Columns only, no expressions. Types: integers, DATE, DATETIME, CHAR and VARCHAR. Pruning works directly on conditions such as `order_date >= '2024-06-01'`.

### Checkpoint 2: where do these rows go?

Checkpoint 2 of 4.

```sql
CREATE TABLE orders (order_id INT NOT NULL,
  order_date DATE NOT NULL)
PARTITION BY RANGE (YEAR(order_date)) (
  PARTITION p2022 VALUES LESS THAN (2023),
  PARTITION p2023 VALUES LESS THAN (2024),
  PARTITION p2024 VALUES LESS THAN (2025));
```

Two INSERTs, one after the other: order_date '2019-06-15' then '2025-01-01'

Note: there is no MAXVALUE partition.

1. p2022, then ERROR 1526
2. ERROR 1526 for both rows
3. p2022, then p2024
4. ERROR 1526, then p2024

Vote: decide alone for 20 seconds, then post 1 to 4 in the chat.

### LIST: each partition owns a set of values

```sql
CREATE TABLE employees (
  id       INT NOT NULL,
  fname    VARCHAR(30),
  store_id INT
)
PARTITION BY LIST (store_id) (
  PARTITION pNorth   VALUES IN (3,5,6,9,17),
  PARTITION pEast    VALUES IN (1,2,10,11,19,20),
  PARTITION pWest    VALUES IN (4,12,13,14,18),
  PARTITION pCentral VALUES IN (7,8,15,16)
);
```

| Partition | store_id values |
|---|---|
| pNorth | 3, 5, 6, 9, 17 |
| pEast | 1, 2, 10, 11, 19, 20 |
| pWest | 4, 12, 13, 14, 18 |
| pCentral | 7, 8, 15, 16 |

| store_id | result |
|---|---|
| 9 | pNorth |
| 21 | ERROR 1526: not in any list |
| NULL | ERROR, unless some list includes NULL |

- Plain LIST matches integers only; for strings use LIST COLUMNS.
- MySQL has no DEFAULT partition: every value you insert must be listed.

Use LIST when the groups are known and stable: regions, campuses, product lines.

### LIST COLUMNS: lists of strings or dates

```sql
CREATE TABLE marks (score INT, grade CHAR(2))
PARTITION BY LIST COLUMNS (grade) (
  PARTITION pHappy VALUES IN ('HD', 'DI'),
  PARTITION pOK    VALUES IN ('CR', 'PA'),
  PARTITION pSad   VALUES IN ('NN')
);
```

| Partition | grade values |
|---|---|
| pHappy | HD, DI |
| pOK | CR, PA |
| pSad | NN |

```sql
INSERT INTO marks VALUES (0, 'XX');
-- ERROR 1526: Table has no partition for value from column_list
```

Tutorial Ex 2 preview: RMIT student records split by campus: City, Brunswick, Bundoora, SGS, HN. Five campuses, five partitions.

Think about before you code:

- Which column type suits campus?
- Do 'sgs' and 'SGS' land in the same partition?
- What happens when a sixth campus opens?

## Part 04: HASH, KEY and Rules

Topics: HASH, KEY, subpartitions, the unique-key rule, managing partitions.

### HASH: let MySQL spread the rows

Use HASH when:

- there is no natural range or list
- you want partitions of similar size
- ranges would be badly unbalanced

```sql
CREATE TABLE employees (
  id       INT NOT NULL,
  store_id INT
)
PARTITION BY HASH (store_id) PARTITIONS 4;
```

partition number = `MOD(store_id, 4)`

![store_id values 101 to 1000 routed by MOD(store_id, 4) into partitions p0 to p3](images/Week4/29_hash_mod_partitions.png)

Same remainder, same partition. 101, 102, 103 and 104 land in four different partitions, so consecutive ids spread evenly.

### HASH expressions: integer and deterministic

| PARTITION BY ... | OK? | What happens |
|---|---|---|
| `HASH(store_id)` | ✔ | integer column: simple and even |
| `HASH(YEAR(hired))` | ✔ | allowed, but each year's rows share a partition |
| `HASH(fname)` | ✘ | error 1659: not an integer. Use KEY(fname) |
| `HASH(RAND())` | ✘ | rejected: random, so a row could never be found again |
| `HASH(5)` | ✘ | error 1486: a constant puts every row in one partition |

**LINEAR HASH**: a powers-of-two algorithm. Adding, dropping or merging partitions is much faster on huge tables, but rows spread less evenly.

![ids 1 to 12 into 6 partitions: HASH spreads evenly, LINEAR HASH spreads unevenly](images/Week4/30_hash_vs_linear_hash.png)

MySQL manual tip: the best hashing expression uses a single column whose value rises or falls consistently with the column, so MySQL can still prune short ranges. Partitioned by HASH(store_id), the query `WHERE store_id BETWEEN 101 AND 102` reads only p1 and p2.

### KEY: like HASH, but MySQL picks the function

Empty KEY() = use the primary key:

```sql
CREATE TABLE k1 (
  id   INT NOT NULL PRIMARY KEY,
  name VARCHAR(20)
) PARTITION BY KEY() PARTITIONS 2;
```

Any type except TEXT/BLOB, even strings:

```sql
PARTITION BY KEY (fname) PARTITIONS 4;
```

| | HASH | KEY |
|---|---|---|
| Hash function | MOD of your integer expression | MySQL's internal hash |
| Columns | one integer expression | one or more columns, most types |
| Empty ( ) | not allowed | primary key, or a NOT NULL unique key |
| Pick it when | the key is already an integer | strings or multi-column keys |

Tutorial Ex 3 preview: transactions by customer. Four partitions on customer_id (a positive integer), as even as possible. HASH or KEY? Both work: pick one, insert a few rows, then check where each row went.

### Subpartitioning: partitions inside partitions

```sql
CREATE TABLE ts (id INT, purchased DATE)
PARTITION BY RANGE (YEAR(purchased))
SUBPARTITION BY HASH (TO_DAYS(purchased))
SUBPARTITIONS 2 (
  PARTITION p0 VALUES LESS THAN (1990),
  PARTITION p1 VALUES LESS THAN (2000),
  PARTITION p2 VALUES LESS THAN MAXVALUE
);
```

Typical use: two dimensions, such as year first, then an even spread inside each year.

![Subpartition grid: p0, p1, p2 by subpartition 0 and 1 using HASH(TO_DAYS(purchased))](images/Week4/32_subpartition_grid.png)

- Only RANGE or LIST tables can be subpartitioned
- Subpartitions use HASH or KEY
- 3 partitions × 2 = 6 physical pieces (files)

### Solo puzzle: will these tables work?

MySQL rule: every column used in the partitioning expression must be part of every unique key, including the primary key.

**Q1. Is this statement valid?**

```sql
CREATE TABLE T (
  id   INT NOT NULL PRIMARY KEY,
  name VARCHAR(50) NOT NULL
)
PARTITION BY KEY (name);
```

On your own, 90 seconds. Produce in the chat: VALID or ERROR, plus a one-line reason.

**Q2. How would you partition this table by DeptNo?**

```sql
CREATE TABLE Employee (
  SSN    INT NOT NULL PRIMARY KEY,
  Name   VARCHAR(50) NOT NULL,
  DeptNo INT NOT NULL
);
```

On your own, 90 seconds. Produce in the chat: the corrected CREATE TABLE with its PARTITION BY clause.

### Why the rule exists, and how to fix it

**Q1 Error**

```text
ERROR 1503: A PRIMARY KEY must include
all columns in the table's partitioning
function
```

Fix: add name to the key

```sql
PRIMARY KEY (id, name)
```

Or partition by id instead: then the existing key already contains the partition column.

**Why?** Each partition checks uniqueness only inside itself (indexes are local).

| Partition | Row |
|---|---|
| p0 | id 7, 'An' |
| p1 | id 7, 'Binh' |

If name picks the partition, two rows with id 7 can hide in different partitions. Nobody would see the duplicate.

**Q2 Add DeptNo to the key**

```sql
CREATE TABLE Employee (
  SSN    INT NOT NULL,
  Name   VARCHAR(50),
  DeptNo INT NOT NULL,
  PRIMARY KEY (SSN, DeptNo)
) PARTITION BY HASH (DeptNo)
  PARTITIONS 4;
```

Trade-off: the database now only guarantees (SSN, DeptNo) is unique. The same SSN could appear in two departments.

### Other limits to know before you partition

| Limit | Detail |
|---|---|
| No foreign keys | a partitioned InnoDB table cannot have one or be referenced by one (error 1506) |
| No FULLTEXT indexes | the Week 2 full-text search cannot be used on a partitioned table |
| Integer expressions | RANGE, LIST and HASH need an integer; otherwise use COLUMNS or KEY |
| At most 8,192 partitions | per table, subpartitions included |
| One storage engine | all partitions of a table use the same engine (InnoDB) |

Planning your group project? Partition only a big table that really needs it. Its foreign keys go away, so your application has to keep that data consistent.

### Solo activity: design the partitioning

SOLO ACTIVITY

Task: choose the method, the partition key and the new PRIMARY KEY for each table. Mind the unique-key rule. Time: 5 minutes. Post in the chat: method, key and new PRIMARY KEY for all three, plus the full PARTITION BY clause for one table.

**A**

```sql
gate_log (log_id INT PRIMARY KEY, card_id INT, entry_time DATETIME)
```

5 years of campus gate entries. Reports ask for one month at a time. Every year the oldest year is deleted.

**B**

```sql
stock (stock_id INT PRIMARY KEY, warehouse_id INT, product_id INT, qty INT)
```

9 warehouses. North: 1, 2, 5. Central: 3, 7, 8. South: 4, 6, 9. Each regional manager queries only their own region.

**C**

```sql
sessions (session_id BIGINT PRIMARY KEY, user_id INT, started DATETIME)
```

Hundreds of millions of rows. Almost every query is `WHERE user_id = ?`. No natural groups; you want 8 equal pieces.

### Check how the rows are spread

```sql
SELECT PARTITION_NAME, TABLE_ROWS
FROM INFORMATION_SCHEMA.PARTITIONS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'sales';
```

![Tutorial sales table partitioned by year: rows per partition](images/Week4/37_rows_per_partition_chart.png)

Balanced: about 16,700 rows each (random dates spread evenly).

- **Why check?** spot a hot or empty partition (skew) and confirm rows went where you expected
- **TABLE_ROWS is an estimate**: run ANALYZE TABLE sales first, or count exactly with FROM sales PARTITION (p2024)
- **Numbering**: PARTITIONS n names them p0 to p(n-1); ordinal positions start at 1

### Managing partitions with ALTER TABLE

| Task | ALTER TABLE t1 ... | Notes |
|---|---|---|
| Add a partition | `ADD PARTITION (PARTITION p3 VALUES LESS THAN (2002))` | RANGE: only above the top limit |
| Remove old data | `DROP PARTITION p0, p1` | RANGE/LIST only; rows deleted too |
| Empty one partition | `TRUNCATE PARTITION p0` | keeps the partition definition |
| Split or merge | `REORGANIZE PARTITION pmax INTO (...)` | the way to grow past MAXVALUE |
| Change HASH count | `ADD PARTITION PARTITIONS 2` / `COALESCE PARTITION 2` | rows are redistributed |
| Repartition | `PARTITION BY HASH(id) PARTITIONS 4` | rebuilds the whole table |
| Maintenance | `REBUILD \| ANALYZE \| CHECK \| REPAIR PARTITION p0` | InnoDB: OPTIMIZE rebuilds every partition |
| Undo it all | `REMOVE PARTITIONING` | data kept, one plain table again |

Highlighted rows are the two you will use most: a rolling window (next slide).

### A rolling window: add next year, drop the oldest

![Rolling window: split p2026 off pmax (1), then drop the oldest p2020 (2)](images/Week4/39_rolling_window.png)

```sql
-- 1. before the new year: split it off empty pmax
ALTER TABLE sales REORGANIZE PARTITION pmax INTO (
  PARTITION p2026 VALUES LESS THAN (2027),
  PARTITION pmax  VALUES LESS THAN MAXVALUE);
-- 2. archive if needed, then drop the oldest year
ALTER TABLE sales DROP PARTITION p2020;
```

Why DROP beats DELETE:

```sql
DELETE FROM sales
WHERE sale_date < '2021-01-01'
```

visits and logs every one of those rows; slow on millions

```sql
DROP PARTITION p2020
```

removes one file: near-instant, whatever the size

Common in practice: logs, orders and sensor data often keep a fixed window (say, the last six years) this way.

### Checkpoint 3: what happens after a DROP?

Checkpoint 3 of 4. `sales` RANGE (YEAR(sale_date)) with partitions p2020, p2021, p2022, p2023, p2024, p2025, pmax (p2020 dropped).

```sql
ALTER TABLE sales DROP PARTITION p2020;
```

Next, someone inserts a sale dated '2020-07-07'. What happens?

1. ERROR 1526: no partition for 2020
2. The row is stored in p2021
3. MySQL re-creates p2020 for the row
4. The row is stored in pmax

Vote: decide alone for 20 seconds, then post 1 to 4 in the chat.

## Part 05: Partitioning for Performance

Topics: pruning, EXPLAIN, pruning-friendly SQL, partition-wise joins, with indexes.

### Partition pruning: skip what cannot match

```sql
SELECT SUM(amount) FROM sales_monthly WHERE sale_date BETWEEN '2025-03-01' AND '2025-03-31';
```

![sales_monthly with one partition per month of 2025: only Mar is scanned](images/Week4/42_partition_pruning_months.png)

1. **Read the WHERE clause**: sale_date in March 2025
2. **Compare with the limits**: of every partition
3. **Mark what can match**: only the March partition
4. **Scan only those**: 11 of 12 skipped

Pruning happens before a single row is read: the optimizer only needs the WHERE clause and the partition definitions.

### Checkpoint 4: which partitions are scanned?

Checkpoint 4 of 4.

```sql
CREATE TABLE t1 (
  fname       VARCHAR(50) NOT NULL,
  lname       VARCHAR(50) NOT NULL,
  region_code TINYINT UNSIGNED NOT NULL,
  dob         DATE NOT NULL
)
PARTITION BY RANGE (region_code) (
  PARTITION p0 VALUES LESS THAN (64),
  PARTITION p1 VALUES LESS THAN (128),
  PARTITION p2 VALUES LESS THAN (192),
  PARTITION p3 VALUES LESS THAN MAXVALUE
);
```

```sql
SELECT fname, lname, region_code, dob
FROM t1
WHERE region_code > 125
  AND region_code < 130;
```

![region_code 0 to 255 split into p0 to p3 with the range 126 to 129 marked near the 128 limit](images/Week4/43_range_region_code_pruning.png)

Hint: the range is small, but where does it sit compared with the limits?

1. p1 only
2. p1 and p2
3. p0, p1, p2 and p3
4. p2 only

Vote: decide alone, then post 1 to 4 in the chat. Source: MySQL 8.4 Reference Manual, Partition Pruning.

### See pruning in EXPLAIN: the partitions column

```sql
EXPLAIN SELECT SUM(amount) FROM sales WHERE sale_date BETWEEN '2024-12-01' AND '2025-07-03';
```

Before: plain table

| table | partitions | type | key | rows | filtered | Extra |
|---|---|---|---|---|---|---|
| sales | NULL | ALL | NULL | 100035 | 11.11 | Using where |

After: RANGE by YEAR(sale_date), 6 partitions

| table | partitions | type | key | rows | filtered | Extra |
|---|---|---|---|---|---|---|
| sales | p2024,p2025 | ALL | NULL | 32549 | 11.11 | Using where |

![Rows read with EXPLAIN ANALYZE: plain 100,000, partitioned 33,201, matching 9,737](images/Week4/44_rows_read_bars.png)

- **partitions**: lists the partitions that will be read. NULL = the table is not partitioned
- **type is still ALL**: it is a full scan, but of two partitions instead of six

### Write WHERE clauses that pruning can use

sales partitioned BY RANGE (YEAR(sale_date)), 6 partitions

| WHERE ... | partitions read | Pruned? |
|---|---|---|
| `sale_date BETWEEN '2024-12-01' AND '2025-07-03'` | p2024, p2025 | ✔ |
| `sale_date >= '2024-01-01' AND sale_date < '2025-01-01'` | p2024 | ✔ |
| `sale_date IN ('2021-05-05', '2023-05-05')` | p2021, p2023 | ✔ |
| `YEAR(sale_date) = 2024` | all 6 | ✘ |
| `MONTH(sale_date) = 3` | all 6 | ✘ |
| `amount > 9000` | all 6 | ✘ |

Surprise! `YEAR(sale_date) = 2024` is not pruned, even though the table is partitioned BY YEAR(sale_date). Same lesson as Week 3: keep the bare column on one side of the comparison. Then check EXPLAIN.

Tested on MySQL 8.0 with the tutorial data. Conditions on other columns (amount) cannot prune: they say nothing about the year.

### Solo activity: make it prunable

SOLO ACTIVITY

Task: each WHERE clause reads all six partitions. Rewrite it so MySQL can prune. Time: 4 minutes. Post in the chat: for each clause, your rewrite, and what EXPLAIN will print in the partitions column.

sales BY RANGE (YEAR(sale_date)): p2020, p2021, p2022, p2023, p2024, p2025

| # | WHERE | Rewrite | partitions = |
|---|---|---|---|
| 1 | `WHERE YEAR(sale_date) = 2023` | | |
| 2 | `WHERE DATE_FORMAT(sale_date, '%Y-%m') = '2025-03'` | | |
| 3 | `WHERE YEAR(sale_date) IN (2020, 2021)` | | |

Bonus if you finish early: `WHERE sale_date + INTERVAL 30 DAY >= '2025-01-01'`

### Partition-wise joins: an idea from other DBMSs

Both tables partitioned the same way on the join column.

![orders and order_items partitions p0 to p3 joined pairwise](images/Week4/47_partition_wise_join.png)

- Oracle and PostgreSQL (when enabled) can do this automatically.
- MySQL 8 does not: EXPLAIN shows one ordinary join across all partitions.

In MySQL you can restrict a join by hand:

```sql
SELECT o.order_id, i.product_id
FROM orders PARTITION (p0) AS o
JOIN order_items PARTITION (p0) AS i
  ON o.order_id = i.order_id;
```

Explicit partition selection works in SELECT, INSERT, UPDATE and DELETE. Use it for testing and maintenance more than for everyday queries.

### Partitioning vs indexing

| | Index | Partitioning |
|---|---|---|
| What it does | finds rows by value, fast | limits how much of the table is touched |
| Best for | narrow, selective lookups | big scans and bulk deletes on one column |
| Small tables (under ~1M rows) | usually all you need | rarely worth it |
| Costs | storage, slower writes | key rules, no foreign keys, planning |
| Work together? | yes: each partition gets its own copy | yes: prune first, then use the index |

- Start with indexes. Add partitioning when a huge table is mostly queried or purged by one column.
- Not free: a query that cannot be pruned visits every partition and every partition's index. It can be slower than no partitioning.

### Best of both: prune first, then use the index

```sql
CREATE TABLE sales (
  sale_id     INT NOT NULL,
  customer_id INT,
  sale_date   DATE NOT NULL,
  amount      DECIMAL(10,2),
  PRIMARY KEY (sale_id, sale_date)
)
PARTITION BY RANGE (YEAR(sale_date)) (
  PARTITION p2022 VALUES LESS THAN (2023),
  PARTITION p2023 VALUES LESS THAN (2024),
  PARTITION p2024 VALUES LESS THAN (2025),
  PARTITION pmax  VALUES LESS THAN MAXVALUE);

ALTER TABLE sales ADD INDEX idx_customer (customer_id);
```

```sql
SELECT * FROM sales
WHERE sale_date BETWEEN '2023-01-01' AND '2023-06-30'
  AND customer_id = 10234;
```

![Pruning keeps only p2023; idx_customer is used inside p2023](images/Week4/49_prune_then_index.png)

1. **Pruning**: the date range keeps only p2023
2. **Index lookup**: idx_customer inside p2023 finds the rows

EXPLAIN on MySQL 8.0, 100,000 rows:

| partitions | type | key | rows | WHERE |
|---|---|---|---|---|
| p2023 | ref | idx_customer | 2 | date + id |
| all 4 | ref | idx_customer | 5 | id only |

### Tutorial this week: three tables, three methods

| Exercise | Table | Method | Details |
|---|---|---|---|
| Ex 1 | sales | RANGE or RANGE COLUMNS | 100,000 rows, 2020 to 2025; six partitions, one per year; two queries: 1 Dec 2024 to 3 Jul 2025 |
| Ex 2 | students | LIST or LIST COLUMNS | id, full_name, start_date, campus; five partitions, one per campus; query: one campus + a start_date range |
| Ex 3 | transactions | HASH or KEY | four partitions on customer_id; as even as possible; insert rows, then check the spread |

Loading 100,000 rows? Wrap the CALL in one transaction, as in Week 2: one commit instead of 100,000. Week 2 test: about 1.6 s instead of about 41 s.

```sql
START TRANSACTION;
CALL insert_random_sales();
COMMIT;
```

### Tutorial map: what to look for

| Exercise | Steps | Watch | Your prediction |
|---|---|---|---|
| 1 Sale date | Run both queries with EXPLAIN; partition by year; run them again | partitions and rows, before vs after | |
| 2 Campus | Create, insert all five campuses, query SGS or HN in a date range; partition by campus; run again | partitions for one campus | |
| 3 Customer id | Create transactions with four partitions; insert several rows | TABLE_ROWS per partition, or `SELECT ... PARTITION (p0)` | |

Tip: `ALTER TABLE sales PARTITION BY ...` partitions the existing table and keeps its rows, so you do not need to reload the data.

### Workflow, and an error decoder

Workflow:

1. **Write the queries**: from the exercise
2. **EXPLAIN**: note partitions, rows
3. **Partition**: `ALTER TABLE ... PARTITION BY`
4. **EXPLAIN again**: what changed?
5. **Check the spread**: INFORMATION_SCHEMA

| Error | Usually means | Fix |
|---|---|---|
| 1503 | a primary or unique key is missing a partition column | add the column to the key |
| 1526 | a value has no partition | add MAXVALUE, or list the value |
| 1697 | RANGE or LIST limits must be integers | use RANGE / LIST COLUMNS |
| 1659 | HASH needs an integer expression | use KEY (column) |
| 1506 | foreign keys and partitioning do not mix | drop the FK, or do not partition |

### Quick check: vote 1, 2 or 3 in the chat

**Q1.** sales is partitioned BY RANGE (YEAR(sale_date)). Which WHERE clause can be pruned?

1. `YEAR(sale_date) = 2024`
2. `sale_date >= '2024-01-01'`
3. `MONTH(sale_date) = 1`

**Q2.** You need four partitions of similar size on customer_id. Which method?

1. RANGE
2. LIST
3. HASH

**Q3.** A table has PRIMARY KEY (id) only. Which one is allowed?

1. `PARTITION BY HASH (id)`
2. `PARTITION BY KEY (name)`
3. `PARTITION BY RANGE (YEAR(created))`

### Key takeaways

- **One big table, many pieces**: queries still see one table; MySQL splits rows (horizontal)
- **Choose the method from your WHERE clauses**: RANGE for ranges, LIST for known values, HASH or KEY to spread
- **Respect the rules**: partition columns in every unique key; no foreign keys
- **The payoff is pruning**: compare the bare column; check partitions in EXPLAIN

Next week: Views, Procedures, Functions, Triggers. Teaser: could a view glue our vertical split back together, so the app never notices?

Midterm Test (25%) coming up: in class · individual · relational topics.
