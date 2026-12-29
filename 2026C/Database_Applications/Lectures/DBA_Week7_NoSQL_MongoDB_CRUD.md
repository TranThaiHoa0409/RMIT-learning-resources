# Week 7: Intro to NoSQL

Tom Huynh, School of Science, Engineering & Technology, RMIT University Vietnam. ISYS2099 | ISYS3434 Database Applications.

## Today's Plan

| Part | Topic | Content | Time |
|---|---|---|---|
| 01 | Why NoSQL? | Where tables strain and how NoSQL scales out | 15 min |
| 02 | The NoSQL family | Document, key-value, wide-column, graph | 11 min |
| 03 | MongoDB basics | Documents, BSON, tools, first commands | 14 min |
| 04 | Finding documents | find(), operators, arrays, sort and count | 22 min |
| 05 | Changing data | Insert, update, delete, then lab prep | 20 min |

**Online today:** keep the chat open. Every part has a quick vote: type 1, 2, 3 or 4 in the chat. **Then the tutorial:** query the books collection and change your own documents.

**Assessment:** MongoDB is examined in the Final Test (35%), and you can use it in your Group Project Prototype (25%). Today's commands are the basics for both.

## Part 01: Why NoSQL?

Warm-up, scale up vs scale out, ACID vs BASE, where tables strain, a short history.

### Warm-up: 50,000 likes a second

A post goes viral. Likes arrive from users on every continent. **Would you run every like as an ACID transaction that locks the same row on one MySQL server?**

Vote: type 1, 2, 3 or 4 in the chat. 1 minute. There is no wrong answer yet.

1. Yes: one well-tuned MySQL server can keep up
2. No: every like waits for the same row lock
3. No: one server will hit its limit
4. No: the count doesn't need to be exact right away

**Before you press Enter:** type your number now, then wait until I say "go".

### Why one hot row struggles

| Problem | Explanation |
|---|---|
| One hot row means one queue | Each like needs the row lock you met in Week 6, so the likes wait in line, one after another. |
| One server means one ceiling | The CPU, disk and network of a single machine cap how many writes it can take. |
| Nobody needs the exact number | 12,481 or 12,479 likes? For a few seconds, either answer is fine for the business. |

**Today:** NoSQL spreads data over many machines and relaxes consistency where the business allows it.

### Scale up or scale out?

![Scale up to one bigger machine versus scale out into three shards](images/Week7/06_scale_up_vs_out.png)

| Scale up (vertical) | Scale out (horizontal) |
|---|---|
| Buy a bigger machine | **Sharding:** split the data by a shard key (here, the name): Shard 1 A to H, Shard 2 I to P, Shard 3 Q to Z |
| Simple: one copy of the data | **Replication:** each shard keeps copies (grey) that take over if the primary (navy) fails |
| Hard ceiling, steep price, single point of failure | |

MySQL replicates too. MongoDB builds sharding and automatic failover into the product, but **you still choose the shard key**.

### ACID or BASE?

| | ACID (Week 6) | BASE |
|---|---|---|
| Stands for | Atomic, Consistent, Isolated, Durable | Basically Available, Soft state, Eventually consistent |
| Priority | Correct data first | Stay available first |
| Right after a write | Any new read sees the committed value | Some copies may show the old value briefly |
| Typical use | Payments, enrolments, stock levels | Likes, feeds, sensor readings |

**Eventual consistency**

![A write reaches the primary and the copies catch up a moment later](images/Week7/07_eventual_consistency.png)

**Myth:** "NoSQL means no transactions." In MongoDB a write to one document is atomic, multi-document ACID transactions arrived in **MongoDB 4.0 (2018)**, and reads go to the primary by default.

### One row wants an extra field

**MySQL 8: change the table for everyone**

```sql
ALTER TABLE people
  ADD COLUMN mobile VARCHAR(20);
UPDATE people SET mobile = '0901 234 567'
  WHERE id = 3;
SELECT id, name, mobile FROM people;
```

| id | name | mobile |
|---|---|---|
| 1 | Alice Nguyen | NULL |
| 2 | Bao Tran | NULL |
| 3 | Chi Le | 0901 234 567 |
| 4 | Duc Pham | NULL |
| 5 | Em Vo | NULL |

Four of five rows now show **NULL**: the new column exists for every row, used or not.

**MongoDB: just add it to one document**

```javascript
rmit> db.people.find({}, { address: 0, sports: 0 })
[
  { _id: 1, name: 'Alice Nguyen', age: 23, status: 'A' },
  { _id: 2, name: 'Bao Tran', age: 31, status: 'A' },
  {
    _id: 3,
    name: 'Chi Le',
    age: 24,
    status: 'B',
    mobile: '0901 234 567'
  },
  { _id: 4, name: 'Duc Pham', status: 'B' },
  { _id: 5, name: 'Em Vo', age: 45, status: 'A' }
]
```

No schema change: only Chi has `mobile`, and Duc simply has no `age`.

### One object, many tables

**Relational: split, then JOIN back**

`student`

| sid | name |
|---|---|
| s3901234 | Alice Nguyen |

`enrolment`

| sid | code | grade |
|---|---|---|
| s3901234 | ISYS2099 | HD |
| s3901234 | COSC2081 | DI |

```sql
SELECT s.sid, s.name, e.code, e.grade
FROM student s JOIN enrolment e ON s.sid = e.sid;
```

| sid | name | code | grade |
|---|---|---|---|
| s3901234 | Alice Nguyen | COSC2081 | DI |
| s3901234 | Alice Nguyen | ISYS2099 | HD |

The name is repeated on every joined row.

**Document: store it together**

```javascript
rmit> db.profiles.findOne(
...   { _id: "s3901234" })
{
  _id: 's3901234',
  name: 'Alice Nguyen',
  enrolments: [
    { code: 'ISYS2099', grade: 'HD' },
    { code: 'COSC2081', grade: 'DI' }
  ]
}
```

**Rule of thumb:** data you read together can live together. Week 8 covers when to embed and when to reference.

### From SQL to "Not only SQL"

![Timeline from the relational era through the NoSQL wave to convergence](images/Week7/10_sql_to_nosql_timeline.png)

| Year | Event | Era |
|---|---|---|
| 1970 | Codd's relational model paper | Relational era |
| 1974 | SEQUEL (later SQL) at IBM | Relational era |
| 1995 | MySQL first released | Relational era |
| 2006 | Google Bigtable paper | NoSQL wave |
| 2007 | Amazon Dynamo paper | NoSQL wave |
| 2009 | MongoDB and Redis released; "NoSQL" meetup | NoSQL wave |
| 2015 | MySQL 5.7 adds a JSON column type | Convergence |
| 2018 | MongoDB 4.0: multi-document transactions | Convergence |

Today the two worlds borrow from each other: relational adds JSON, NoSQL adds transactions.

### Checkpoint 1: scale and consistency

**A. Scaling out.** A shop keeps customers A to H on server 1, I to P on server 2 and Q to Z on server 3. What is this called?

1. Scaling up
2. Sharding
3. Replication
4. Partitioning on one server (Week 4)

**B. Transactions.** Which statement about MongoDB is true?

1. A one-document write is atomic; multi-document transactions exist
2. It cannot run transactions at all
3. Readers always see an old value first
4. By default, reads go to a random copy

**Answers: A2 and B1.** A: the data is split across servers by a key, so it is sharding (replication copies the same data). B: one-document writes are atomic, transactions exist (4.0+), and reads go to the primary by default.

## Part 02: The NoSQL Family

Four data shapes, key-value up close, wide-column and graph, your turn: classify, one app, many databases.

### Four families, four data shapes

![Document, key-value, wide-column and graph data shapes](images/Week7/14_four_nosql_families.png)

| Family | Examples | Best for |
|---|---|---|
| Document | MongoDB, Couchbase | Profiles, catalogues, content |
| Key-value | Redis, Amazon DynamoDB | Caches, sessions, counters |
| Wide-column | Apache Cassandra, HBase | Huge write volumes, time series |
| Graph | Neo4j, Amazon Neptune | Social networks, recommendations |

### Key-value: a giant dictionary

| Key | Value |
|---|---|
| session:8812 | "alice" (30 min TTL) |
| likes:post:42 | 2 |

- **Fast:** look up by the exact key, usually in memory.
- **Built for:** sessions, caches, counters, rate limits.
- **Limit:** no "find every value where..." without extra structures.

**Try it: Redis**

```text
127.0.0.1:6379> SET session:8812 alice EX 1800
OK
127.0.0.1:6379> GET session:8812
"alice"
127.0.0.1:6379> TTL session:8812
(integer) 1800
127.0.0.1:6379> INCR likes:post:42
(integer) 1
127.0.0.1:6379> INCR likes:post:42
(integer) 2
127.0.0.1:6379> GET session:9999
(nil)
```

`EX 1800` makes the key disappear after 30 minutes: perfect for a login session or a flash-sale cart.

### Wide-column and graph, up close

![Wide-column rows with their own columns, and a friendship graph](images/Week7/16_wide_column_and_graph.png)

- **Wide-column: each row has its own columns.** Rows are spread over servers by row key. Great for millions of writes per second.
- **Not** a columnar analytics store (like Amazon Redshift), which saves each whole column together.
- **Graph: the relationships are the data.** "Friends of friends" (Alice to Bao to Duc) is a short walk along edges, not a chain of self-joins.

### Your turn: pick the family

| Card | Scenario |
|---|---|
| A | Login sessions and carts for a flash sale. Each one expires after 30 minutes. |
| B | Product catalogue: laptops have RAM and CPU, T-shirts have size and colour. |
| C | "People you may know" suggestions on a social app. |
| D | Temperature from 10,000 sensors, every 5 seconds, kept for years. |

Vote with the family number: 1 Document, 2 Key-value, 3 Wide-column, 4 Graph.

**Clue:** how is the data looked up, and what shape is it? A family can be used more than once. Not every scenario needs NoSQL: you will meet the exception in the quick check.

**Answers: A2, B1, C4 and D3.** Choose by how the data is looked up and what shape it has. The exception, money that must balance, is in the quick check.

**Why:** A is a lookup by session id with automatic expiry (TTL). B: each product has its own fields. C: a friends-of-friends walk. D: a huge write volume, read by sensor and time range.

### One app, many databases

![A food delivery app using MySQL, MongoDB, Redis and Neo4j](images/Week7/19_one_app_many_databases.png)

| Database | Used for | Why |
|---|---|---|
| MySQL | Orders and payments | Needs ACID |
| MongoDB | Restaurant menus | Every dish has different options |
| Redis | Sessions and live carts | Expire after checkout |
| Neo4j | Dish recommendations | "People who ordered this also..." |

**Group project:** which part of your app has varying or nested data? That part is a MongoDB candidate.

## Part 03: MongoDB Basics

Anatomy of a document, SQL words and MongoDB words, BSON and ObjectId, flexible schema, tools and connection strings, live demo.

### Anatomy of a document

![A book document with its _id, date and array fields annotated](images/Week7/21_document_anatomy.png)

```javascript
rmit> db.books.findOne({ _id: 1 },
...   { shortDescription: 0, longDescription: 0, thumbnailUrl: 0 })
{
  _id: 1,
  title: 'Unlocking Android',
  isbn: '1933988673',
  pageCount: 416,
  publishedDate: ISODate('2009-04-01T07:00:00.000Z'),
  status: 'PUBLISH',
  authors: [ 'W. Frank Ableson', 'Charlie Collins', 'Robi Sen' ],
  categories: [ 'Open Source', 'Mobile' ]
}
```

- **_id: the primary key.** Unique and indexed. Any type except an array: here a number; by default an ObjectId.
- **A real Date type.** Stored as BSON Date, not text, so you can compare and sort dates.
- **Arrays.** Many values in one field. No extra table needed.

A document is a set of **field: value** pairs, like one row, but values can be arrays or whole documents.

### SQL words, MongoDB words

| Relational (MySQL) | MongoDB | Watch out |
|---|---|---|
| Database | **Database** | Created the first time you write to it |
| Table | **Collection** | Also created on first insert |
| Row | **Document** | Each document can have different fields |
| Column | **Field** | Values can be arrays or nested documents |
| Primary key | **_id** | Always present, unique, indexed automatically |
| CREATE TABLE (schema) | **Optional validation rules** | Your app must keep the data tidy |
| JOIN | **Embed, or `$lookup`** | Week 8: aggregations and joins |
| Index | **Index** | Week 9: optimising MongoDB |

### BSON: JSON plus real types

```javascript
rmit> db.types.insertOne({ price: Decimal128("9.99"), qty: 3,
...   rate: 0.1 + 0.2,
...   when: new Date("2025-03-14T09:00:00Z") })
{
  acknowledged: true,
  insertedId: ObjectId('6af177bb4be67485cee7e1c2')
}
rmit> db.types.findOne({}, { _id: 0 })
{
  price: Decimal128('9.99'),
  qty: 3,
  rate: 0.30000000000000004,
  when: ISODate('2025-03-14T09:00:00.000Z')
}
```

| Value | Type note |
|---|---|
| `price` | Decimal128: exact, good for money |
| `rate` | double: 0.1 + 0.2 is not exactly 0.3 |
| `when` | Date (UTC) |

**ObjectId: the automatic _id**

| Part of `6af177bb4be67485cee7e1c2` | Meaning |
|---|---|
| `6af177bb` | creation time |
| `4be67485cee7e1c2` | random + counter |

- **Added for you** if you give no _id.
- **Unique,** without asking the server.
- **Starts with** its creation time.

Read the time back:

```javascript
rmit> db.types.findOne()._id.getTimestamp()
ISODate('2026-11-09T07:35:23.000Z')
```

You type JSON. MongoDB stores **BSON** (binary JSON) with extra types: Date, ObjectId, Decimal128, Int32, Binary and more.

### Flexible schema: freedom and duty

![How many of the 431 books have each field](images/Week7/24_field_counts_chart.png)

| Field | Books that have it (of 431) |
|---|---|
| shortDescription | 160 |
| longDescription | 263 |
| publishedDate | 353 |
| thumbnailUrl | 411 |
| isbn | 428 |
| title | 431 |

**Freedom**

- Store each record as it really is
- Add fields without ALTER TABLE

**Duty**

- Queries must expect missing fields
- Nothing stops messy values: "Internet": 41 books, "internet": 1 book, pageCount: 0 in 166 books

Fix: add validation rules (`$jsonSchema`) or validate in your app before you insert.

### Three ways in, one address

| Tool | Description |
|---|---|
| mongosh | Text shell. Used in all our tutorials. |
| Compass | Desktop GUI: browse, import JSON, build queries by clicking. |
| Atlas | MongoDB in the cloud. A free cluster is enough for your project. |

Every tool connects with a connection string:

![Parts of a MongoDB connection string](images/Week7/25_connection_string.png)

```text
mongodb://tom:secret@127.0.0.1:27017/rmit
```

| Part | Meaning |
|---|---|
| `mongodb://` | scheme |
| `tom:secret` | user : password |
| `127.0.0.1` | host |
| `27017` | port |
| `rmit` | database |

- `mongosh` alone means `mongodb://127.0.0.1:27017`
- Atlas gives you a `mongodb+srv://...` string
- Fresh local install: **no user, no password**.

```bash
$ mongosh "mongodb://tom:secret@127.0.0.1:27017/rmit" \
    --quiet --eval 'db.getName()'
rmit
```

### Live demo: Tutorial Exercise 1 in six steps

| Step | Command | What it does |
|---|---|---|
| 1 | `mongosh` | open the shell |
| 2 | `show dbs` | list databases |
| 3 | `use rmit` | switch (no CREATE needed) |
| 4 | `db` | which database am I in? |
| 5 | `db.course.insertOne(...)` | add one document |
| 6 | `db.course.find()` | read it back |

```javascript
test> show dbs
admin   40.00 KiB
config  96.00 KiB
local   40.00 KiB
test> use rmit
switched to db rmit
rmit> db
rmit
rmit> db.course.insertOne(
...   { code: "ISYS2099", name: "Database Applications", year: 3 } )
{
  acknowledged: true,
  insertedId: ObjectId('6ad84010b1f2a6b1a0070887')
}
rmit> db.course.find()
[
  {
    _id: ObjectId('6ad84010b1f2a6b1a0070887'),
    code: 'ISYS2099',
    name: 'Database Applications',
    year: 3
  }
]
```

**Quick vote:** after `use shop`, will `show dbs` list shop? Type 1 for yes or 2 for no.

### Checkpoint 2: documents and types

**A. No _id given**

```javascript
db.course.insertOne(
  { code: "ISYS3434" })
```

1. Error: _id is required
2. MongoDB adds a unique ObjectId as _id
3. It is saved with no _id at all
4. It is saved with _id: null

**B. Prices in a shop.** A product costs 19.99. Which BSON type keeps the exact value for money?

1. double
2. string
3. Decimal128
4. Int32

**Answers: A2 and B3.** A: every document needs an _id, so mongosh generates a unique ObjectId for you. B: Decimal128 keeps 19.99 exactly; a double rounds it, a string cannot be summed, and Int32 drops the cents.

## Part 04: Finding Documents

find(filter, projection), comparison operators, AND and OR, predict then check, patterns, arrays, nested fields, missing values, sort, limit, count.

### Meet our demo data: db.people

| Field | Alice Nguyen | Bao Tran | Chi Le | Duc Pham | Em Vo |
|---|---|---|---|---|---|
| _id | 1 | 2 | 3 | 4 | 5 |
| age | 23 | 31 | 24 | *no age field* | 45 |
| status | 'A' | 'A' | 'B' | 'B' | 'A' |
| sports | AFL, Cricket, Rugby | Football, Swimming | Swimming, Football, Tennis | *no sports field* | [ ] (empty) |
| address.city | HCMC | Hanoi | | HCMC | *no address field* |
| mobile | | | '0901 234 567' | | |

Five documents, loaded with one `insertMany()`. Spot the differences: they will matter.

Full insert statement in the speaker notes, so you can rebuild this collection yourself.

### find() is SELECT ... FROM ... WHERE

![The collection, filter and projection parts of find() mapped to SQL](images/Week7/31_find_anatomy.png)

```javascript
rmit> db.people.find({ status: "A" },
...   { name: 1, _id: 0 })
[ { name: 'Alice Nguyen' }, { name: 'Bao Tran' }, { name: 'Em Vo' } ]
```

```sql
SELECT name FROM people
WHERE status = 'A';
```

| name |
|---|
| Alice Nguyen |
| Bao Tran |
| Em Vo |

Same question, same three people.

### Projection: choose the fields

Include:

```javascript
rmit> db.people.find({}, { name: 1, status: 1 })
[
  { _id: 1, name: 'Alice Nguyen', status: 'A' },
  { _id: 2, name: 'Bao Tran', status: 'A' },
  { _id: 3, name: 'Chi Le', status: 'B' },
  { _id: 4, name: 'Duc Pham', status: 'B' },
  { _id: 5, name: 'Em Vo', status: 'A' }
]
```

`_id` comes back unless you switch it off.

Hide _id:

```javascript
rmit> db.people.find({}, { name: 1, status: 1, _id: 0 })
[
  { name: 'Alice Nguyen', status: 'A' },
  { name: 'Bao Tran', status: 'A' },
  { name: 'Chi Le', status: 'B' },
  { name: 'Duc Pham', status: 'B' },
  { name: 'Em Vo', status: 'A' }
]
```

`_id: 0` is the one exclusion allowed in an inclusion.

Mixing 1 and 0:

```javascript
rmit> db.people.find({}, { name: 1, sports: 0 })
Uncaught
MongoServerError[Location31254]: Cannot do exclusion on field sports in inclusion projection
```

**The rule:** 1 = include, 0 = exclude, do not mix, except `_id: 0`.

Tutorial Q2 asks for title, ISBN and page count. Will `_id` appear in your output?

### Comparison operators

| SQL | MongoDB filter |
|---|---|
| `age = 24` | `{ age: 24 }` |
| `age <> 24` | `{ age: { $ne: 24 } }` |
| `age > 23` | `{ age: { $gt: 23 } }` |
| `age >= 23` | `{ age: { $gte: 23 } }` |
| `age < 30` | `{ age: { $lt: 30 } }` |
| `age <= 30` | `{ age: { $lte: 30 } }` |
| `age IN (23, 45)` | `{ age: { $in: [23, 45] } }` |
| `age NOT IN (23, 45)` | `{ age: { $nin: [23, 45] } }` |

```javascript
rmit> db.people.find({ age: { $gt: 23, $lte: 31 } },
...   { name: 1, age: 1, _id: 0 })
[ { name: 'Bao Tran', age: 31 }, { name: 'Chi Le', age: 24 } ]
```

```sql
SELECT name, age FROM people WHERE age > 23 AND age <= 31;
```

| name | age |
|---|---|
| Bao Tran | 31 |
| Chi Le | 24 |

Two conditions on the **same field** go in **one** object: `{ $gt: 23, $lte: 31 }`

Operators start with `$` and sit inside the field they test.

### AND and OR

**AND:** separate conditions with a comma. Both must be true.

```javascript
rmit> db.people.find({ status: "A", age: { $gte: 30 } },
...   { name: 1, age: 1, _id: 0 })
[ { name: 'Bao Tran', age: 31 }, { name: 'Em Vo', age: 45 } ]
```

```sql
SELECT name, age FROM people
WHERE status = 'A'
  AND age >= 30;
```

**OR:** `$or` takes an array of conditions. At least one must be true.

```javascript
rmit> db.people.find(
...   { $or: [ { status: "B" }, { age: { $gt: 40 } } ] },
...   { name: 1, status: 1, age: 1, _id: 0 })
[
  { name: 'Chi Le', age: 24, status: 'B' },
  { name: 'Duc Pham', status: 'B' },
  { name: 'Em Vo', age: 45, status: 'A' }
]
```

```sql
SELECT name, age, status
FROM people
WHERE status = 'B' OR age > 40;
```

Both tools return the same rows.

### Predict, then check

Ages: Alice 23 | Bao 31 | Chi 24 | Duc (no age field) | Em 45

**1. Two conditions on age**

```javascript
db.people.find({
  age: { $gt: 23 },
  age: { $lt: 30 }
}, { name: 1, age: 1, _id: 0 })
```

Options: (1) Chi, (2) Alice, Chi, (3) Alice, Bao, Chi, (4) An error: age is repeated

**2. Not equal**

```javascript
db.people.find(
  { age: { $ne: 24 } },
  { name: 1, age: 1, _id: 0 })
```

Options: (1) Alice, Bao, Em, (2) Alice, Bao, Duc, Em, (3) Duc only, (4) An error: Duc has no age

**3. Limit first, sort second**

```javascript
db.people.find({},
  { name: 1, age: 1, _id: 0 }
).limit(2).sort({ age: -1 })
```

Options: (1) Alice, Bao, (2) Bao, Alice, (3) Em, Bao, (4) An error: limit before sort

### Check: what really happened

```javascript
rmit> db.people.find({
...   age: { $gt: 23 },
...   age: { $lt: 30 } },
...   { name: 1, age: 1, _id: 0 })
[
  { name: 'Alice Nguyen', age: 23 },
  { name: 'Chi Le', age: 24 }
]
```

**Answer 2.** An object keeps only its last age key, so MongoDB received `{ age: { '$lt': 30 } }`. `$gt: 23` was dropped, so Alice (23) is back. Fix: `{ age: { $gt: 23, $lt: 30 } }` returns only Chi.

```javascript
rmit> db.people.find(
...   { age: { $ne: 24 } },
...   { name: 1, age: 1, _id: 0 })
[
  { name: 'Alice Nguyen', age: 23 },
  { name: 'Bao Tran', age: 31 },
  { name: 'Duc Pham' },
  { name: 'Em Vo', age: 45 }
]
```

**Answer 2.** `$ne` also matches a **missing** field. MySQL `age <> 24` skips NULL: 3 rows.

```javascript
rmit> db.people.find({},
...     { name: 1, age: 1, _id: 0 }
...   ).limit(2).sort({ age: -1 })
[
  { name: 'Em Vo', age: 45 },
  { name: 'Bao Tran', age: 31 }
]
```

**Answer 3.** The server sorts first, then limits, in whatever order you chain them.

When a count looks wrong, check for a **repeated key**, **missing fields**, and remember **sort runs before limit**.

### Pattern matching: LIKE becomes a regex

| SQL LIKE | MongoDB | Meaning |
|---|---|---|
| `'%Python%'` | `/Python/` | contains |
| `'Java%'` | `/^Java/` | starts with |
| `'%Java'` | `/Java$/` | ends with |
| (any case) | `/python/i` | ignore case |

**Case matters in MongoDB**

| Query on 431 books | Matches |
|---|---|
| MongoDB `{ title: /python/ }` | 0 |
| MongoDB `{ title: /python/i }` | 7 |
| MySQL `LIKE '%python%'` | 7 |

```javascript
rmit> db.books.find({ title: /Python/ },
...   { title: 1, _id: 0 })
[
  { title: 'Hello! Python' },
  { title: 'The Quick Python Book, Second Edition' },
  { title: 'Python and Tkinter Programming' },
  { title: 'The Quick Python Book' },
  { title: 'wxPython in Action' },
  { title: 'Geoprocessing with Python' },
  { title: 'IronPython in Action' }
]
```

"Contains" really means contains: **wxPython** and **IronPython** match too.

### Arrays: one value or the whole list?

| Filter (projection: `{ name: 1, _id: 0 }`) | Alice: AFL, Cricket, Rugby | Bao: Football, Swimming | Chi: Swimming, Football, Tennis | Duc: (no field) | Em: [ ] empty |
|---|---|---|---|---|---|
| `{ sports: "Football" }` | | ✓ | ✓ | | |
| `{ sports: ["Football", "Swimming"] }` | | ✓ | | | |
| `{ sports: ["Swimming", "Football"] }` | | | | | |
| `{ sports: { $all: ["Swimming", "Football"] } }` | | ✓ | ✓ | | |
| `{ sports: { $size: 0 } }` | | | | | ✓ |

**One value** matches if **any** element equals it. **An array** must match **exactly**, order included. `$all` ignores order.

Tutorial Q9: `authors` is an array. Which row above is the pattern for "every book one author co-wrote"?

### Nested fields and missing fields

**Reach inside with dot notation**

```javascript
rmit> db.people.find({ "address.city": "HCMC" },
...   { name: 1, _id: 0 })
[ { name: 'Alice Nguyen' }, { name: 'Duc Pham' } ]
rmit> db.people.find({ address: { city: "HCMC" } },
...   { name: 1, _id: 0 })
// no output: nothing matched
```

Quote the dotted name. A whole sub-document must match **exactly**, so the second query finds nobody.

```sql
SELECT name FROM people_json
WHERE address->>'$.city' = 'HCMC';
```

MySQL 8 can do it too, on a JSON column: same two people.

**Missing is not the same as empty**

| Filter | Matches |
|---|---|
| `{ mobile: { $exists: true } }` | Chi Le |
| `{ age: { $exists: false } }` | Duc Pham |
| `{ age: null }` | Duc Pham |
| `{ sports: { $size: 0 } }` | Em Vo |

- `{ age: null }` matches a missing field **and** a real null.
- Use `$exists` when you mean "has this field".

In the books data, 3 books have no `isbn` and 78 have no `publishedDate`.

### Sort, skip, limit and count

![The server runs find, sort, skip and limit in this order](images/Week7/40_sort_skip_limit_order.png)

The server always runs them in this order, whatever order you type them.

```javascript
rmit> db.people.find({}, { name: 1, age: 1, _id: 0 }
...   ).sort({ age: -1 }).limit(2)
[ { name: 'Em Vo', age: 45 }, { name: 'Bao Tran', age: 31 } ]
rmit> db.people.countDocuments({ status: "A" })
3
```

```sql
SELECT name, age FROM people
ORDER BY age DESC LIMIT 2;
```

**Fixes to old habits**

| Old | Use instead |
|---|---|
| `find.sort(...)` | `find().sort(...)` |
| `find().count()` | `countDocuments()` |
| `db.people.count()` | `countDocuments()` |

- `sort({ age: 1 })` puts Duc (no age) **first**, just as MySQL puts NULL first.
- mongosh shows 20 documents, then **Type "it" for more**.

### Your turn: pick the query

`db.books` fields: `title`, `status`, `pageCount`, and `authors`, which is an **array**. No join needed for card 3.

**1. Early-access books**

```sql
SELECT title FROM books
WHERE status = 'MEAP';
```

`db.books.find( ? )`

1. `{ title: 1 }, { status: "MEAP" }`
2. `{ status: MEAP }, { title: 1 }`
3. `{ status: "MEAP" }, { title: 1 }`
4. `{ status: "MEAP", title: 1 }`

**2. Three longest books**

```sql
SELECT * FROM books
ORDER BY pageCount DESC
LIMIT 3;
```

`db.books.find()?`

1. `.sort({ pageCount: 1 }).limit(3)`
2. `.sort({ pageCount: -1 }).limit(3)`
3. `.limit(3)`
4. `.sort({ pageCount: -1 })`

**3. One author's books**

```sql
SELECT COUNT(*) FROM book_author
WHERE author = 'Craig Walls';
```

`db.books.countDocuments( ? )`

1. `{ authors: ["Craig Walls"] }`
2. `{ author: "Craig Walls" }`
3. `{ authors: /craig walls/ }`
4. `{ authors: "Craig Walls" }`

**Answers: 3, 2 and 4.** 1: filter first, then projection (add `_id: 0` to match the SQL exactly). 2: sort by -1, then limit. 3: one value matches any element of the authors array, so no join: 4 books.

## Part 05: Changing Data, then the Lab

insertOne and insertMany, updateOne and updateMany, update operators, delete safely, quick check, tutorial setup and map.

### insertOne: nested data in one go

**MySQL: one person, three tables**

```sql
INSERT INTO people (name, age, status)
  VALUES ('Phuong Ho', 22, 'A');
SET @id = LAST_INSERT_ID();
INSERT INTO address (person_id, no, street, city)
  VALUES (@id, 7, 'Nguyen Van Linh', 'HCMC');
INSERT INTO person_sport (person_id, sport)
  VALUES (@id, 'Badminton');
```

| Table | Columns |
|---|---|
| people | id, name, age, status |
| address | person_id, no, street, city |
| person_sport | person_id, sport |

**3 INSERTs to save one person, and 2 JOINs to read it back.** (A MySQL 8 JSON column could hold the address, but as one value.)

**MongoDB: send the object as it is**

```javascript
rmit> db.people.insertOne({
...   name: "Phuong Ho", age: 22, status: "A",
...   sports: ["Badminton"],
...   address: { no: 7, street: "Nguyen Van Linh",
...              city: "HCMC" } })
{
  acknowledged: true,
  insertedId: ObjectId('6ad840166e6c9643097f92e8')
}
```

No `_id` given, so MongoDB generated an **ObjectId** and returned it as `insertedId`.

Arrays and nested documents go straight in: no extra tables, no JOIN to read them back.

### insertMany: one duplicate _id stops the rest

people already holds _id 1 to 5. Alice is **_id: 1**.

```javascript
rmit> db.people.insertMany([
...   { _id: 6, name: "Gia Bui" },
...   { _id: 1, name: "Hai Do" },
...   { _id: 7, name: "Kim Ly" }
... ])
```

Output (excerpt):

```text
Uncaught:
MongoBulkWriteError: E11000 duplicate key error
collection: rmit.people index: _id_ dup key: { _id: 1 }
Result: BulkWriteResult {
  insertedCount: 1, ...
```

**What happens to each document?**

| Document | Default (ordered) | `{ ordered: false }` |
|---|---|---|
| Gia, _id 6 | Inserted | Inserted |
| Hai, _id 1 | Error: _id 1 exists | Error: _id 1 exists |
| Kim, _id 7 | Not inserted | Inserted |
| Result | 1 inserted | 2 inserted |

To keep going after an error, add a second argument:

```javascript
db.people.insertMany([ ... ], { ordered: false })
```

**Rule 1:** every _id is unique, so a repeat fails with error E11000. **Rule 2:** insertMany stops at the first failure; documents already inserted stay.

### updateOne and updateMany

![The filter and update parts of updateOne](images/Week7/46_update_one_anatomy.png)

```javascript
rmit> db.people.updateOne({ _id: 1 },
...   { $set: { age: 24, status: "B" } })
{
  acknowledged: true,
  insertedId: null,
  matchedCount: 1,
  modifiedCount: 1,
  upsertedCount: 0
}
```

Run when both are already "C":

```javascript
rmit> db.people.updateMany({ status: "C" },
...   { $set: { status: "C" } })
{
  acknowledged: true,
  insertedId: null,
  matchedCount: 2,
  modifiedCount: 0,
  upsertedCount: 0
}
```

- **matchedCount:** found by the filter
- **modifiedCount:** actually changed

Matched 2, modified 0: both documents already had that value.

`updateOne` changes the **first** match only. SQL `UPDATE ... WHERE` changes **every** match, like `updateMany`.

### Update operators (1): change fields

| # | Operator | `updateOne({ _id: 1 }, ...)` | Alice's document after |
|---|---|---|---|
| | start | | age: 23, status: 'A', street: 'Happy St' |
| 1 | `$set` | `{ $set: { age: 24, status: "B" } }` | age: 24, status: 'B' |
| 2 | `$inc` | `{ $inc: { age: 1 } }` | age: 25 |
| 3 | `$set` | `{ $set: { "address.street": "101 Main St" } }` | address.street: '101 Main St' |
| 4 | `$unset` | `{ $unset: { status: "" } }` | status field removed |

After 1 to 4:

```javascript
rmit> db.people.findOne({ _id: 1 })
{ _id: 1, name: 'Alice Nguyen', age: 25,
  sports: [ 'AFL', 'Cricket', 'Rugby' ],
  address: { no: 28,
    street: '101 Main St', city: 'HCMC' } }
```

**Dot path or whole object?**

- `{ $set: { "address.street": "101 Main St" } }` changes one field, keeps no and city.
- `{ $set: { address: { city: "Hue" } } }` replaces the whole address: **{ city: 'Hue' }**

`$unset` removes the field completely. `{ $set: { status: null } }` keeps the field and stores null.

### Update operators (2): change arrays

![Alice's sports array after each of the seven array operators](images/Week7/48_array_update_operators.png)

| Operator | `updateOne({ _id: 1 }, ...)` | Alice's sports array after the step | Note |
|---|---|---|---|
| start | | AFL, Cricket, Rugby | |
| `$set` | `{ $set: { "sports.1": "Football" } }` | AFL, **Football**, Rugby | position 1 = 2nd |
| `$push` | `{ $push: { sports: "Tennis" } }` | AFL, Football, Rugby, **Tennis** | adds to the end |
| `$push` | `{ $push: { sports: { $each: ["Golf", "Chess"] } } }` | AFL, Football, Rugby, Tennis, **Golf**, **Chess** | `$each` |
| `$pop` | `{ $pop: { sports: 1 } }` | AFL, Football, Rugby, Tennis, Golf, ~~Chess~~ | 1 = last |
| `$pop` | `{ $pop: { sports: -1 } }` | ~~AFL~~, Football, Rugby, Tennis, Golf | -1 = first |
| `$pull` | `{ $pull: { sports: "Rugby" } }` | Football, ~~Rugby~~, Tennis, Golf | by value |
| `$addToSet` | `{ $addToSet: { sports: "Tennis" } }` | Football, Tennis, Golf | already there: modifiedCount 0 |

All seven ran in this order on Alice. Array positions start at **0**.

### Predict: two update traps

**A.** Bao's sports: `[ 'Football', 'Swimming' ]`

```javascript
db.people.updateOne({ _id: 2 },
  { $push: { sports: ["Golf", "Tennis"] } })
```

1. `[ 'Football', 'Swimming', 'Golf', 'Tennis' ]`
2. `[ 'Football', 'Swimming', [ 'Golf', 'Tennis' ] ]`
3. An error
4. `[ 'Golf', 'Tennis' ]`

**B.** Bao's document: `{ _id: 2, name: 'Bao Tran', age: 31, ... }`

```javascript
db.people.updateOne({ _id: 2 },
  { age: 32 })
```

1. Bao is now 32, other fields unchanged
2. The whole document becomes { _id: 2, age: 32 }
3. An error
4. A new document { age: 32 } is added

### Check: the traps and the fixes

After A:

```javascript
rmit> db.people.findOne({ _id: 2 },
...   { sports: 1, _id: 0 })
{ sports: [ 'Football', 'Swimming', [ 'Golf', 'Tennis' ] ] }
```

**A: answer 2.** A nested array: `["Golf", "Tennis"]` became **one** element.

```javascript
rmit> db.people.updateOne({ _id: 2 },
...   { age: 32 })
Uncaught
MongoInvalidArgumentError: Update document requires atomic operators
```

**B: answer 3.** An error. No operator, no update: Bao is still 31.

**The fixes (after pulling the nested array out again)**

```javascript
rmit> db.people.updateOne({ _id: 2 },
...   { $push: { sports: { $each: ["Golf", "Tennis"] } } })
rmit> db.people.updateOne({ _id: 2 }, { $set: { age: 32 } })
rmit> db.people.findOne({ _id: 2 },
...   { name: 1, age: 1, sports: 1, _id: 0 })
{
  name: 'Bao Tran',
  age: 32,
  sports: [ 'Football', 'Swimming', 'Golf', 'Tennis' ]
}
```

- Several values: wrap them in `$each`.
- Always name an operator, such as `$set`.
- Replacing a whole document is a different method: `replaceOne()`.

### Delete safely: look before you delete

| Step | Command | Check |
|---|---|---|
| 1 | `find(filter)` | see what matches |
| 2 | `countDocuments(filter)` | is the number right? |
| 3 | `deleteMany(filter)` | same filter, copy-paste |
| 4 | read `deletedCount` | does it agree? |

```javascript
rmit> db.people.find({ status: "C" }, { name: 1 })
[ { _id: 3, name: 'Chi Le' }, { _id: 4, name: 'Duc Pham' } ]
rmit> db.people.countDocuments({ status: "C" })
2
rmit> db.people.deleteMany({ status: "C" })
{ acknowledged: true, deletedCount: 2 }
rmit> db.people.deleteOne({ _id: 12345 })
{ acknowledged: true, deletedCount: 0 }
```

**Empty filter = everything**

```javascript
rmit> db.people.deleteMany({})
{ acknowledged: true, deletedCount: 4 }
```

Like `DELETE FROM people;` with no WHERE. There is no undo.

A filter that matches nothing is **not an error**: `deletedCount: 0`. Always read the reply.

### Your turn: pick the update

Today's **db.people**: Alice 1, Bao 2, Chi 3, Duc 4, Em 5. Each card has one **?** to fill in.

**1. Em's birthday**

```sql
UPDATE people SET age = age + 1
WHERE _id = 5;
```

```javascript
db.people.updateOne(
  { _id: 5 }, ? )
```

1. `{ $inc: { age: 1 } }`
2. `{ age: age + 1 }`
3. `{ $set: { age: 1 } }`
4. `{ $push: { age: 1 } }`

**2. Add Yoga, no duplicates**

```javascript
// Chi: add 'Yoga' to sports,
// but only if it is missing
db.people.updateOne({ _id: 3 },
  { ?: { sports: "Yoga" } })
```

1. `$push`
2. `$addToSet`
3. `$set`
4. `$inc`

**3. Mark the VIPs**

```sql
UPDATE people SET vip = TRUE
WHERE status = 'A';
```

```javascript
db.people.?({ status: "A" },
  { $set: { vip: true } })
```

1. `updateOne`
2. `replaceOne`
3. `insertMany`
4. `updateMany`

**Answers: 1, 2 and 4.** 1: `$inc` adds to the current value. 2: `$addToSet` skips a value that is already there; `$push` would add it again. 3: SQL UPDATE changes every match, so updateMany (matchedCount 3).

### CRUD cheat sheet: SQL to MongoDB

| | MySQL 8 | MongoDB (mongosh) |
|---|---|---|
| Create | `INSERT INTO people (id, name, age) VALUES (8, 'Bao', 31);` | `db.people.insertOne({ _id: 8, name: "Bao", age: 31 })` |
| Read | `SELECT name FROM people WHERE age > 30;` | `db.people.find({ age: { $gt: 30 } }, { name: 1, _id: 0 })` |
| Update | `UPDATE people SET status = 'B' WHERE name = 'Bao';` | `db.people.updateMany({ name: "Bao" }, { $set: { status: "B" } })` |
| Delete | `DELETE FROM people WHERE name = 'Bao';` | `db.people.deleteMany({ name: "Bao" })` |
| Count | `SELECT COUNT(*) FROM people WHERE status = 'A';` | `db.people.countDocuments({ status: "A" })` |
| Sort, limit | `SELECT name, age FROM people ORDER BY age DESC LIMIT 2;` | `db.people.find({}, { name: 1, age: 1, _id: 0 }).sort({ age: -1 }).limit(2)` |

Every statement on this slide was run on MySQL 8 and MongoDB 8.

### Quick check: vote 1, 2, 3 or 4

**Q1.** Which filter returns books with 100 to 200 pages, inclusive?

Option 1:

```javascript
{ pageCount: { $gte: 100 },
  pageCount: { $lte: 200 } }
```

Option 2:

```javascript
{ pageCount:
    { $gte: 100, $lte: 200 } }
```

Option 3:

```javascript
{ $or: [
  { pageCount: { $gte: 100 } },
  { pageCount: { $lte: 200 } } ] }
```

Option 4:

```javascript
{ pageCount: { $in: [100, 200] } }
```

**Q2.** Tuition payments and refunds must balance to the last dong. Best fit?

1. Document store
2. Key-value store
3. Wide-column store
4. Relational database (ACID)

**Q3.** updateMany(...) replies matchedCount: 2, modifiedCount: 0. Why?

1. The update failed with an error
2. The filter matched no documents
3. 2 documents matched but already had those values
4. 2 documents were deleted

**Answers: 2, 4 and 3.** Q1: both operators in one object (option 1 keeps only the last key, option 3 matches every book). Q2: money must balance, so keep it in an ACID database. Q3: 2 matched, but nothing needed to change.

### Tutorial setup: four steps

1. **Install** MongoDB Community Server (tick Compass if the installer offers it) and the MongoDB Shell, mongosh.
2. **Connect.** Open a terminal and type `mongosh`. Look for: `Connecting to: mongodb://127.0.0.1:27017/...`
3. **Import books.json.** Compass: ADD DATA, Import JSON into rmit.books. Or use the Database Tools:

```bash
mongoimport --db rmit --collection books --file books.json
```

4. **Check.** In mongosh: `use rmit`, then `db.books.find().limit(2)`. You should see two book documents with title, isbn, pageCount, ...

### Tutorial map: what to look for

| Task | You will use | What to look for | Your prediction |
|---|---|---|---|
| Ex1: first commands | use, insertOne, find | An _id you never typed | |
| Q1 all books | find() | How many are shown at once? | |
| Q2 title, ISBN, pages | projection | Does _id appear? | |
| Q3 "Test Driven" | equality filter | Exact text, exact case | |
| Q4, Q5 page ranges | `$gt`, `$lt` | One object per field | |
| Q6 > 1000 OR (0, 200) | `$or` | Many books have 0 pages | |
| Q7 contains "Android" | regex | Does case matter? | |
| Q8 starts / ends "Java" | ^ and `$` | Is JavaScript "Java"? | |
| Q9 by "Robi Sen" | array field | authors is an array | |
| Q10 count "Java" | countDocuments() | "Java" vs "java" | |
| Ex3 insert, update, delete | updateOne/Many, deleteOne/Many | matched, modified, deleted counts | |

### Error decoder

| You see | It means | Fix |
|---|---|---|
| `ReferenceError: people is not defined` | You forgot db. | `db.people.find()` |
| `TypeError: db.people.find.sort is not a function` | Missing () after find | `db.people.find().sort(...)` |
| `SyntaxError: Unexpected token, expected ","` | Text value without quotes | `{ title: "Test Driven" }` |
| `Cannot do exclusion on field sports in inclusion projection` | Mixed 1 and 0 | `Only 1s (plus _id: 0)` |
| `E11000 duplicate key error ... dup key: { _id: 6 }` | _id already used | `New _id, or leave it out` |
| `Update document requires atomic operators` | No `$set` (or other operator) | `{ $set: { age: 32 } }` |
| `Prompt shows ... and waits` | Unclosed bracket or quote | `Close it, or Ctrl+C` |
| `No output at all` | Nothing matched | `Check db, names, case` |

## Key Takeaways

| Takeaway | Detail |
|---|---|
| NoSQL is a trade | Scale out and flexible shapes, in exchange for weaker joins and, sometimes, eventual consistency. |
| Four families | Document, key-value, wide-column, graph. Match the data shape and access pattern; one app can use several. |
| MongoDB stores BSON documents | _id is the key. The schema is flexible, so your queries must expect missing and messy fields. |
| Filter, then change | find(filter, projection) with `$` operators; update only through operators; look before you delete. |

**Next week: Week 8, Aggregations and Joins.** Every book has an array of authors. Should author details live inside each book, or in their own collection joined with `$lookup`?

**Before next week:** import students.json, products.json and components.json.
