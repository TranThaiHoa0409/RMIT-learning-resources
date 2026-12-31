# Week 9: Optimizing MongoDB

Tom Huynh, School of Science, Engineering & Technology, RMIT University Vietnam. ISYS2099 | ISYS3434 Database Applications.

## Today's Plan

| Part | Topic | Content |
|---|---|---|
| 01 | Why queries get slow | COLLSCAN vs IXSCAN, and reading explain() |
| 02 | Index types | Multikey, text, unique and the rest of the family |
| 03 | Compound indexes | The planner race, field order, ESR |
| 04 | Covered, sorted, joined | No FETCH, no SORT, faster pages and joins |
| 05 | Cost and scale | Write cost, sharding, lab plan |

**Then the lab:** four exercises on books. Measure with explain(), add one index, measure again.

**Assessment link:** the Final Test covers non-relational implementation. For your Group Project Prototype, index each frequent query and keep its explain() numbers as evidence.

## Warm-up Vote

Week 3 throwback. With an index on `category`, why was `LIKE 'C%'` fast but `LIKE '%i%'` **slow**?

1. 'C%' returns fewer rows, so MySQL simply had less to send back
2. '%i%' cannot use any index, so MySQL ignored it
3. The index is **sorted**: MySQL jumps to the 'C' block; an 'i' could be anywhere
4. MySQL cached the 'C%' result after the first run

## Part 01: Why Queries Get Slow

The teaser, inside an index, reading explain(), quiz, chat vote.

### Last week's teaser: how can MongoDB read less?

```javascript
db.books.find({
  title: /^Java/ })
```

It returns a handful of books, yet MongoDB opens **every book** in the collection to find them. **How could an index make it read only what it needs?** Like the Week 2 phone book: sorted, so you can **jump**.

![Collection scan opens every document, an index scan jumps to the Java block](images/Week9/05_without_vs_with_index.png)

| Plan | What happens |
|---|---|
| Without an index (COLLSCAN) | Open every document, test it, keep the few that match. |
| With an index on title (IXSCAN) | Jump to "Java", read that block, stop. Open only those documents. |

### Inside an index: sorted keys that point to documents

![The title_1 index in sorted order, with the Spring slice pointing to documents](images/Week9/06_title_index_sorted_keys.png)

**What explain() shows**

```javascript
rmit> db.books.find({ title: /^Spring/ }).
...   explain().queryPlanner.winningPlan.
...   inputStage.indexBounds
{ title: [ '["Spring", "Sprinh")',
    '[/^Spring/, /^Spring/]' ] }
```

- Start at "Spring", stop **before "Sprinh"**: one short slice.
- Upper case sorts first, so "Spring R**o**o" comes before "Spring **i**n".
- Stored as a **B-tree**. Every collection starts with an index on **_id**.

Every insert, update and delete must also update **every index** on the collection. Part 5 shows the cost.

### explain(): three numbers tell the story

With `{ title: 1 }`:

```javascript
rmit> let e = db.books.
...   find({ title: /^Spring/ }).
...   explain("executionStats")
rmit> e.executionStats.nReturned
9
rmit> e.executionStats.totalKeysExamined
10
rmit> e.executionStats.totalDocsExamined
9
```

| Field | Meaning |
|---|---|
| `nReturned` | documents in the result |
| `totalKeysExamined` | index entries read |
| `totalDocsExamined` | documents read |

Ask for `"executionStats"`: plain explain() shows only the plan.

Same query, before and after the index:

![Documents read, keys read and results returned, without and with the title index](images/Week9/07_docs_keys_returned_chart.png)

| | No index (COLLSCAN) | `{ title: 1 }` (IXSCAN) |
|---|---|---|
| docs read | 431 | 9 |
| keys read | 0 | 10 |
| returned | 9 | 9 |

**Goal: keys ≈ docs ≈ returned**

### Quiz: which plan would you ship?

One query, four explain("executionStats") results. Which one shows a **well-indexed** query?

| Vote | Plan | keys | docs | returned |
|---|---|---|---|---|
| 1 | COLLSCAN | 0 | 431 | 9 |
| 2 | FETCH > IXSCAN | 431 | 9 | 9 |
| 3 | FETCH > IXSCAN | 10 | 9 | 9 |
| 4 | FETCH > IXSCAN | 431 | 431 | 9 |

### Chat vote: which filters read every key?

431 books, index on `{ title: 1 }`. Jump to the matches, or read **every key**? Type the number of every filter that reads all 431 keys, like this: 1 3. Time: 60 seconds.

| # | Filter | Kind |
|---|---|---|
| 1 | `{ title: /^Spring/ }` | starts with, same case |
| 2 | `{ title: /^spring/i }` | starts with, any case |
| 3 | `{ title: /Action$/ }` | ends with |
| 4 | `{ title: /Spring/ }` | contains |
| 5 | `{ title: "Spring in Action" }` | exact match |

**Hint:** in a sorted list, where would each pattern **start**? Can MongoDB jump there?

### Answer: IXSCAN does not mean fast

| # | title filter | Bounds | Keys | Docs | Returned |
|---|---|---|---|---|---|
| 1 | `/^Spring/` | `["Spring", "Sprinh")` | 10 | 9 | 9 |
| 2 | `/^spring/i` | `["", {})`: all | 431 | 9 | 9 |
| 3 | `/Action$/` | all keys | 431 | 155 | 155 |
| 4 | `/Spring/` | all keys | 431 | 9 | 9 |
| 5 | `"Spring in Action"` | one key | 1 | 1 | 1 |

**Week 2 said the same (MySQL, Week 2 Exercise 4):** `LIKE 'C%'` is a range: jump to C. `LIKE '%i%'` reads every index entry.

Only an **exact value** or a **case-sensitive prefix** gives tight bounds. All five plans still say IXSCAN: read the numbers, not the stage name.

Need fast case-insensitive search? Index a **lower-case copy** of the field, or use a **text index** (Part 2).

## Part 02: Index Types

The family, multikey, text search, unique, managing, quiz.

### Index types: three you will use every day

| Everyday | Example | Notes |
|---|---|---|
| Single field | `{ title: 1 }` | One field: equality, range and sort. 1 or -1 both work. |
| Compound | `{ status: 1, pageCount: 1 }` | Several fields in one sorted list. Order matters (Part 3). |
| Multikey | `{ categories: 1 }` | Automatic when the field is an array: one key per element. |

| Special purpose | Example | Use |
|---|---|---|
| Text | `{ title: "text" }` | Word search with $text |
| Unique | `{ email: 1 }, { unique: true }` | Rejects duplicate values |
| Hashed | `{ isbn: "hashed" }` | Equality only; spreads shard keys |
| 2dsphere | `{ location: "2dsphere" }` | Near me, inside an area |
| TTL | `{ createdAt: 1 }, { expireAfterSeconds: 1800 }` | Deletes old documents |

### Multikey: one index key per array element

![One document with two categories gets two keys in categories_1](images/Week9/13_multikey_index_entries.png)

```javascript
rmit> db.books.createIndex({ categories: 1 })
categories_1
rmit> db.books.find({ categories: "Java" }).
...   explain().queryPlanner.winningPlan.
...   inputStage.isMultiKey
true
```

`{ categories: "Java" }`: **96** keys, **96** docs, **96** returned.

**Limit:** a compound index can hold at most **one array field** per document. `createIndex({ categories: 1, authors: 1 })` fails: **cannot index parallel arrays**.

### Text index: search by words, not by position

![A title split into words, stop words dropped, reduced to stems](images/Week9/14_text_index_tokens.png)

```javascript
rmit> db.books.createIndex({ title: "text" })
title_text
rmit> db.books.find(
...   { $text: { $search: "mongodb" } },
...   { title: 1, _id: 0 })
[
  { title: 'MongoDB in Action' },
  { title: 'MongoDB in Action, Second Edition' }
]
```

- **Case-insensitive:** "MONGODB" finds the same 2 books.
- **Stemmed:** "testing" also finds "Test Driven".
- **One text index per collection.** List several fields inside it.

### Text search surprise: several words mean OR

Index `{ title: "text" }` on 431 books. Each row is `db.books.countDocuments({ $text: { $search: ... } })`.

| $search | Means | Books |
|---|---|---|
| `"spring"` | the word spring | 9 |
| `"spring action"` | spring OR action | 182 |
| `"\"spring\" \"action\""` | both words | 8 |
| `"\"Spring in Action\""` | the exact phrase | 4 |
| `"spring -action"` | spring, NOT action | 1 |

A user who types **spring action** usually means AND. MongoDB reads it as **OR**, and "action" is in 181 titles. Quote each word that must appear, or quote the whole phrase.

### Unique index: the database says no

`members` already has `lan@rmit.edu.vn`:

```javascript
rmit> db.members.createIndex({ email: 1 },
...   { unique: true })
email_1
rmit> db.members.insertOne({ _id: 3,
...   name: "Lan Tran", email: "lan@rmit.edu.vn" })
Uncaught MongoServerError: E11000 duplicate key
error collection: rmit.members index: email_1
dup key: { email: "lan@rmit.edu.vn" }
```

**On real data: books.isbn**

```javascript
rmit> db.books.createIndex({ isbn: 1 }, { unique: true })
Uncaught MongoServerError[DuplicateKey]: ... { isbn: null }
```

3 books have no isbn (indexed as null), and 4 ISBNs appear on two books each.

**What it gives you**

- Duplicates rejected by the **database**, even when two requests arrive at once.
- **_id** already has a unique index.
- Clean **existing duplicates** first. A partial index can skip missing fields.
- **Group project:** unique username or email is a one-line integrity rule.

### Managing indexes: list, name, drop

```javascript
rmit> db.books.getIndexes()
[
  { v: 2, key: { _id: 1 }, name: '_id_' },
  { v: 2, key: { title: 1 }, name: 'title_1' },
  {
    v: 2,
    key: { status: 1, pageCount: -1 },
    name: 'status_1_pageCount_-1'
  }
]
```

| Task | Command |
|---|---|
| List | `db.books.getIndexes()` |
| Drop one | `db.books.dropIndex("title_1")` |
| Drop all but _id | `db.books.dropIndexes()` |
| Force one (testing) | `find(...).hint({ title: 1 })` |

Default name: each field and direction, joined by `_`. `_id_` can never be dropped: **cannot drop _id index**.

**Lab tip:** run dropIndexes() between exercises so every comparison starts clean.

### Quiz: which index type?

Login sessions must **disappear 30 minutes** after they are created, with no clean-up code. Which index do you create?

1. A unique index on `sessionId`
2. A TTL index: `createIndex({ createdAt: 1 }, { expireAfterSeconds: 1800 })`
3. A hashed index on `createdAt`
4. A text index on `userAgent`

## Part 03: Compound Indexes

One index or two, the planner race, hint() and cache, field order, prefix rule, ESR vote.

### One compound index beats two single ones

```javascript
rmit> db.books.find({ status: "MEAP", pageCount: { $gte: 300 } })
```

4 books (68 MEAP books, 251 with ≥ 300 pages).

![No index, two single-field indexes and one compound index compared](images/Week9/20_compound_vs_single_index.png)

| Indexes | Plan | Documents read | Keys read |
|---|---|---|---|
| No index (only _id) | COLLSCAN | 431 | 0 |
| `{ status: 1 }` and `{ pageCount: 1 }` | IXSCAN(status_1), pageCount_1 rejected | 68 | 68 |
| `{ status: 1, pageCount: 1 }` | IXSCAN(status_1_pageCount_1) | 4 | 4 |

MongoDB picked **one** of the two indexes; it did not combine them. A compound index answers **both** conditions in one walk.

### How MongoDB chooses: the planner holds a race

![Trial run of three candidate indexes, the compound index wins](images/Week9/21_planner_race.png)

1. **Candidates:** one plan per index that can help the filter.
2. **Race:** plans take turns, one unit of work each. The race stops when one plan finishes or returns 101 results.
3. **Winner:** most results per unit of work, with a bonus for finishing. Losers go to **rejectedPlans**.

```javascript
rmit> db.books.find({ status: "MEAP",
...   pageCount: { $gte: 300 } }).explain().
...   queryPlanner.rejectedPlans.
...   map(p => p.inputStage.indexName)
[ 'status_1', 'pageCount_1' ]
```

MySQL **estimates** costs from statistics. MongoDB **measures**: it runs the candidates.

### hint() forces a plan; the cache remembers the winner

Force each index with **hint()**. Same query each time: MEAP books with ≥ 300 pages.

| .hint(...) | Keys | Docs |
|---|---|---|
| `{ status: 1 }` | 68 | 68 |
| `{ pageCount: 1 }` | 251 | 251 |
| `"status_1_pageCount_1"` | 4 | 4 |

**hint() is for experiments.** In app code it freezes the plan, and the query fails if that index is dropped.

The winner is **cached** per query shape: race → cache the winner → same shape: reuse.

```javascript
rmit> db.books.getPlanCache().list().length
1
rmit> db.books.createIndex({ title: 1 })
title_1
rmit> db.books.getPlanCache().list().length
0
```

Creating or dropping **any** index clears the cache, so the race runs again next time.

### Field order: equality first, then range

![Matches sit together with status first and are scattered with pageCount first](images/Week9/23_field_order_equality_first.png)

| Index | Keys read | Docs, returned | How it walks |
|---|---|---|---|
| `{ status: 1, pageCount: 1 }` | 4 | 4, 4 | Bounds: status ["MEAP", "MEAP"], then pageCount [300, inf]. One short walk. |
| `{ pageCount: 1, status: 1 }` | 99 | 4, 4 | Hops through all 95 page counts ≥ 300, checking for MEAP in each. |

Same fields, same query, same 4 books. Put the **equality** field first so its matches sit **next to each other**.

### The prefix rule: one index serves several queries

One index: `createIndex({ status: 1, pageCount: 1 })`

| Helps? | Query | Plan | Keys | Docs |
|---|---|---|---|---|
| Yes | `find({ status: "MEAP" })` | FETCH > IXSCAN | 68 | 68 |
| Yes | `find({ status: "MEAP", pageCount: { $gte: 300 } })` | FETCH > IXSCAN | 4 | 4 |
| Yes | `find({ status: "MEAP" }).sort({ pageCount: -1 })` | FETCH > IXSCAN | 68 | 68 |
| No | `find({ pageCount: { $gte: 300 } })` | COLLSCAN | 0 | 431 |
| No | `find().sort({ pageCount: 1 })` | SORT > COLLSCAN | 0 | 431 |

**Prefixes count:** { status } and { status, pageCount } use it. { pageCount } alone does not. Same leftmost rule as MySQL in Week 2.

**Tidy up:** with this index, a separate { status: 1 } index is redundant. Drop it and save the write cost.

### Quiz: can this index help?

Index `{ status: 1, pageCount: 1, publishedDate: 1 }`. Which query can **NOT** use it to narrow the search?

1. `find({ status: "MEAP" })`
2. `find({ status: "MEAP", pageCount: { $gte: 300 } })`
3. `find({ status: "MEAP", publishedDate: { $exists: true } })`
4. `find({ pageCount: 0, publishedDate: { $exists: true } })`

### Chat vote: design the index for a sorted page

This page lists published books with ≥ 500 pages, A to Z, first 10 only. Which index serves it with **no in-memory SORT** and the **least reading**? 96 books match; the page shows the first 10, A to Z.

```javascript
db.books.find({ status: "PUBLISH", pageCount: { $gte: 500 } }).
  sort({ title: 1 }).limit(10)
```

1. `{ status: 1, pageCount: 1, title: 1 }`: both filter fields, then the sort field
2. `{ status: 1, title: 1, pageCount: 1 }`: sort field before the range field
3. `{ title: 1, status: 1, pageCount: 1 }`: sort field first
4. `{ pageCount: 1, status: 1, title: 1 }`: range field first

### Answer: the ESR guideline (Equality, Sort, Range)

![ESR order: equality, then sort, then range](images/Week9/27_esr_guideline.png)

| # | Index | With .limit(10) | Keys | Docs | No limit | Keys | Docs |
|---|---|---|---|---|---|---|---|
| 1 | { status, pageCount, title } | FETCH > SORT > IXSCAN | 96 | 10 | FETCH > SORT > IXSCAN | 96 | 96 |
| **2** | **{ status, title, pageCount }** | LIMIT > FETCH > IXSCAN | **24** | 10 | FETCH > IXSCAN | 363 | 96 |
| 3 | { title, status, pageCount } | LIMIT > FETCH > IXSCAN | 27 | 27 | FETCH > IXSCAN | 431 | 431 |
| 4 | { pageCount, status, title } | FETCH > SORT > IXSCAN | 97 | 10 | FETCH > SORT > IXSCAN | 97 | 96 |

- **2 is ESR order:** PUBLISH entries are already in title order, so no SORT, and the limit stops it after 24 keys.
- **1 and 4 always sort in memory** (though they read fewer keys with no limit). **3 skips the SORT but checks every title:** 431 keys with no limit.
- **ESR is a guideline, not a law:** it removes the blocking SORT. Confirm with explain() on your real query.

## Part 04: Covered, Sorted, Joined

Covered queries, quiz, sort without SORT, design vote, pagination, pipelines, $lookup.

### Covered query: answered from the index alone

```javascript
rmit> db.books.createIndex({ pageCount: 1, title: 1 })
pageCount_1_title_1
rmit> db.books.find({ pageCount: { $gt: 1000 } },
...   { title: 1, pageCount: 1, _id: 0 })
[
  { pageCount: 1088, title: 'Java Foundation Classes' },
  // ... 2 more books
]
```

**Why no document is read:** one entry in `{ pageCount: 1, title: 1 }` is `1088 | "Java Foundation Classes"`, and the result comes straight from the key.

| Projection | Plan | Docs |
|---|---|---|
| `{ title: 1, pageCount: 1, _id: 0 }` | PROJECTION_COVERED | 0 |
| `{ title: 1, pageCount: 1 }` | PROJECTION_SIMPLE > FETCH | 3 |
| `{ title: 1, status: 1, _id: 0 }` | PROJECTION_SIMPLE > FETCH | 3 |
| (whole document) | FETCH | 3 |

**Covered checklist**

- Filter on indexed fields
- Return only indexed fields
- Exclude _id with **_id: 0**

### Quiz: which query is covered?

Index `{ pageCount: 1, title: 1 }`. Which query reads **0 documents**?

1. `find({ pageCount: { $gt: 1000 } }, { title: 1 })`
2. `find({ pageCount: { $gt: 1000 } }, { title: 1, _id: 0 })`
3. `find({ pageCount: { $gt: 1000 } }, { title: 1, status: 1, _id: 0 })`
4. `find({ pageCount: { $gt: 1000 } })`

### Sort with the index, not in memory

```javascript
rmit> db.books.find({ status: "MEAP" },
...   { title: 1, _id: 0 }).
...   sort({ pageCount: -1 }).limit(3)
[
  { title: 'Groovy in Action, Second Edition' },
  { title: 'F# in Action' },
  { title: 'Distributed Agile in Action' }
]
```

| Two ways to sort | How it works |
|---|---|
| **SORT stage** (blocking) | Read **every** match, sort them in memory, only then return the first result. |
| **Index order** | Walk the index in order and stream results. **limit()** can stop early. |

`find({ status: "MEAP" }).sort({ pageCount: -1 })`: 68 results each time.

| Index | Plan | Docs |
|---|---|---|
| (none) | SORT > COLLSCAN | 431 |
| `{ status: 1 }` | SORT > FETCH > IXSCAN | 68 |
| `{ status: 1, pageCount: -1 }` | FETCH > IXSCAN | 68 |

Same index, **.sort({ pageCount: 1 })**: still no SORT; the scan runs backward.

### Chat vote: pick the index for each query

Three quick votes, 90 seconds. Type your three answers in one message, in order, like this: 4 1 2.

**Q1.** Now: COLLSCAN, 431 docs read for 12 results. **Hint: authors is an array.**

```javascript
db.books.find({ authors: "Vikram Goyal" })
```

1. `{ "authors.0": 1 }`
2. `{ authors: "text" }`
3. `{ authors: 1 }`
4. none: arrays cannot be indexed

**Q2.** Now: SORT > PROJECTION_SIMPLE > COLLSCAN, 431 docs read for 9 results. **Hint: aim for no SORT and 0 docs read.**

```javascript
db.books.find({ title: /^Spring/ },
  { title: 1, pageCount: 1, _id: 0 }).sort({ title: 1 })
```

1. `{ title: 1 }`
2. `{ title: 1, pageCount: 1 }`
3. `{ pageCount: 1, title: 1 }`
4. `{ title: "text" }`

**Q3.** Now: COLLSCAN, 431 docs read for 32 results. **Hint: one array field is allowed.**

```javascript
db.books.find({ categories: "Java",
  pageCount: { $gt: 500 } })
```

1. `{ pageCount: 1, categories: 1 }`
2. `{ categories: 1 }`
3. `{ categories: 1, authors: 1 }`
4. `{ categories: 1, pageCount: 1 }`

### Pagination: skip() reads what it throws away

**Page 31 with skip()**

```javascript
db.books.find({}, { title: 1 }).
  sort({ _id: 1 }).skip(300).limit(10)
```

**310** index keys read to return 10 books. It still walks past the first 300 entries.

**Page 31 with a range**

```javascript
db.books.find({ _id: { $gt: 607 } },
  { title: 1 }).sort({ _id: 1 }).limit(10)
```

**10** index keys read to return 10 books. 607 = the last _id the user saw on page 30.

```javascript
rmit> db.books.find({ _id: { $gt: 607 } }, { title: 1 }).
...   sort({ _id: 1 }).limit(3)
[ { _id: 611, title: 'Linked Data' },
  { _id: 620, title: 'Mule in Action, Second Edition' },
  { _id: 624, title: 'Single Page Web Applications' } ]
```

- Both return the **same 10 books** (tested).
- The app remembers the **last _id** and asks for the next 10 after it.
- Works with any **indexed, unique** sort key.

### Pipelines: filter early, on fields as stored

| Pipeline (index on status) | Plan | Docs read |
|---|---|---|
| $match status, then $group | IXSCAN | 68 |
| $project, then $match status | IXSCAN (moved) | 68 |
| $unwind categories, then $match status | IXSCAN (moved) | 68 |
| $set status to lower case, then $match | COLLSCAN | 431 |
| $group, then $match on the average | COLLSCAN | 431 |

**The optimizer reorders:** you write `$project` then `$match`, it runs `$match` then `$project`. Only when the $match does not use a field an earlier stage **changed or computed**.

```javascript
rmit> db.books.aggregate([
...   { $set: { status: { $toLower: "$status" } } },
...   { $match: { status: "meap" } }, { $count: "n" } ])
[ { n: 68 } ]
// right answer, but all 431 documents read
```

Same as Week 3's **sargable** queries: do not transform the field before you filter on it.

### $lookup: index the field you look up

Week 8 tutorial join:

```javascript
rmit> db.products.explain().aggregate([ { $lookup: {
...      from: "components", localField: "_id",
...      foreignField: "for", as: "components" } } ]).
...   queryPlanner.winningPlan.queryPlan.strategy
HashJoin
rmit> db.components.createIndex({ for: 1 })
for_1
// same explain again
IndexedLoopJoin    // indexName: for_1
```

| | Strategy | What happens |
|---|---|---|
| No index on for | HashJoin | Reads all of components, builds a hash table, then probes it for each product. |
| With `{ for: 1 }` | IndexedLoopJoin | Each product jumps straight to its components through for_1. |

![Three steps of an indexed $lookup](images/Week9/35_lookup_index_steps.png)

Index the **foreignField** in the **from** collection. for is an array, so `{ for: 1 }` is a **multikey** index. On 5 components the difference is tiny; on 5 million it is everything.

## Part 05: Cost, Scale and the Lab

Write cost, sharding, shard key, quiz, partitioning vs sharding, lab plan.

### Indexes are not free: every write updates them

![Insert times with and without six extra indexes, and space used by data and indexes](images/Week9/37_write_cost_and_space.png)

| Insert 20,000 small documents (ms) | Run 1 | Run 2 | Run 3 |
|---|---|---|---|
| only _id | 191 | 153 | 143 |
| + 6 indexes | 447 | 443 | 433 |

**2.3 to 3 times slower with 6 extra indexes.**

| Space: books, 431 documents | Size |
|---|---|
| Data | 505 KiB |
| Indexes: _id only | 20 KiB |
| Indexes: + 4 more | 136 KiB |

**Is it used?**

```javascript
rmit> db.books.aggregate([
...   { $indexStats: {} },
...   { $project: { _id: 0, name: 1,
...     ops: "$accesses.ops" } } ])
[ { name: '_id_', ops: Long('4') },
  { name: 'title_1', ops: Long('1') } ]
```

Index what you query often. Drop what nobody uses.

### Sharding: one collection, many servers

![An app talks to mongos, which routes to two shards using the config servers](images/Week9/38_sharding_architecture.png)

| Component | Role |
|---|---|
| Shard | Holds part of the data. Every shard is a replica set. |
| mongos | Your app connects here. It sends each query to the shard(s) that need it. |
| Config servers | Store the shard key ranges (chunks) and where each one lives. |
| Scale out | Add shards to add storage and write capacity: horizontal scaling. |

2-shard test cluster:

```javascript
rmit> sh.shardCollection("rmit.books", { _id: "hashed" })
{ collectionsharded: 'rmit.books', ok: 1 }
```

### The shard key decides who answers

![A query with the shard key goes to one shard, without it to all shards](images/Week9/39_shard_key_targeting.png)

| Query | Result |
|---|---|
| Targeted: `find({ _id: 25 })` has the key | SINGLE_SHARD: mongos knows which shard owns hash(25) |
| Broadcast: `find({ title: /^Spring/ })` has no shard key | SHARD_MERGE: shA 223 docs read, shB 208 docs read |

**A good shard key**

- Appears in your **most common** queries
- Has **many distinct values**, spread evenly
- Is **not always increasing** (like a date) with ranged sharding

**Hashed** keys spread data evenly but scatter ranges: `find({ _id: { $gt: 600 } })` asks both shards.

**Changed your mind?** reshardCollection (5.0+) works, but copies the whole collection.

### MySQL partitioning vs MongoDB sharding

![MySQL partitions on one server versus MongoDB shards on many servers](images/Week9/40_partitioning_vs_sharding.png)

A 2025 date filter reads only **p2025**: partition pruning. A query with the shard key asks **one server**: targeting.

| | MySQL partitioning | MongoDB sharding |
|---|---|---|
| Splits | one table into partitions | one collection into chunks |
| Runs on | **one** server | **many** servers (shards) |
| Key types | RANGE, LIST, HASH, KEY | ranged or hashed shard key |
| Routing | optimizer prunes partitions | mongos targets shards |
| Copies for failover | none: add replication separately | built in: each shard is a replica set |

### Quiz: which query asks only one shard?

A shop shards orders on `{ customerId: "hashed" }` across 4 shards. Which query is sent to **one** shard?

1. `find({ customerId: 42 })`
2. `find({ orderDate: { $gte: lastMonday } })`
3. `find({ customerId: { $gte: 40, $lte: 50 } })`
4. `find({ total: { $gt: 100 } })`

### Lab setup: books, explain(), a clean slate

**1. Check the data**

```javascript
rmit> db.books.countDocuments()
431
rmit> db.books.getIndexes()
[ { v: 2, key: { _id: 1 }, name: '_id_' } ]
```

**2. Not 431? Re-import (Week 7)**

```bash
$ mongoimport --db rmit --collection books \
    --drop --file books.json
431 document(s) imported successfully.
```

**3. Measure, index, measure again**

```javascript
let e = <query>.explain("executionStats")
// read the stages, nReturned,
// totalKeysExamined, totalDocsExamined
// createIndex(), then explain again
```

**4. Clean slate between exercises**

```javascript
rmit> db.books.dropIndexes()
{ nIndexesWas: 2,
  msg: 'non-_id indexes dropped for collection',
  ok: 1 }
```

Changed books in Week 7 Exercise 3? Re-import with --drop. Today you only add and drop indexes.

### Lab map: vote, predict, then check

| Exercise | Try this index | What to look for |
|---|---|---|
| Ex1 "Java" prefix | `none, then { title: 1 }` | stage; docs before vs after |
| Ex2 "Java", ≥ 500 pages | `{ title: 1 }, { pageCount: 1 }` | which index wins? rejectedPlans |
| Ex2 same query | `{ title: 1, pageCount: 1 }` | docs read vs the row above |
| Ex2 extra | `{ pageCount: 1, title: 1 }` | keys read: does order matter? |
| Ex3 PUBLISH titles | `{ status: 1 }` | FETCH and docs read |
| Ex3 covered version | `{ status: 1, title: 1 }` | PROJECTION_COVERED, 0 docs? |
| Ex4 PUBLISH by date | `{ status: 1 }` | is there still a SORT stage? |
| Ex4 your best index | `your choice` | SORT gone? which books first? |

**Vote on Ex2 now:** separate indexes on title and on pageCount both exist. Which one does MongoDB use? The lab gives you the answer.

1. `title_1`
2. `pageCount_1`
3. both, combined
4. neither: COLLSCAN

### Error and explain() decoder

| You see | It means | Fix |
|---|---|---|
| `cannot drop _id index` | dropIndex("_id_") | drop your own indexes, or dropIndexes() |
| `hint provided does not correspond to an existing index` | the hinted index is missing | check getIndexes(); create it first |
| `E11000 duplicate key error ... dup key: { isbn: null }` | unique index over duplicates or missing fields | clean the data, or use a partial index |
| `IndexOptionsConflict` | a second text index | one text index per collection |
| `CannotIndexParallelArrays` | compound index on two arrays | at most one array field |
| IXSCAN, but keys ≈ every document | /i, "ends with", "contains", or range first | case-sensitive prefix; equality first |
| A SORT stage is still there | index does not match the sort | equality fields, then the sort field |
| Covered, yet docs read > 0 | _id or another field is projected | add _id: 0; project indexed fields only |

The last three rows raise no error at all: the query works, it is just slow. Only explain() shows it.

## Quick Check: Vote 1, 2 or 3

**Q1. Index `{ status: 1, pageCount: 1 }`. Which query can NOT use it?**

1. `find({ status: "MEAP" })`
2. `find({ pageCount: { $gte: 300 } })`
3. `find({ status: "MEAP" }).sort({ pageCount: -1 })`

**Q2. explain() shows IXSCAN, nReturned 6, totalKeysExamined 431. What happened?**

1. The index narrowed the search well
2. MongoDB ignored the index
3. Every key in the index was checked

**Q3. You add 6 more indexes to a write-heavy collection. What happens?**

1. Writes slow down and storage grows
2. Reads and writes both get faster
3. Nothing until a query uses them

## Key Takeaways

| Takeaway | Detail |
|---|---|
| **Judge by the numbers** | explain("executionStats"): aim for keys ≈ docs ≈ returned. IXSCAN alone proves nothing. |
| **One compound index, in ESR order** | Equality, then Sort, then Range. A prefix of it serves shorter queries. |
| **Covered and already sorted** | Project only indexed fields with _id: 0, and match the sort so no SORT stage appears. |
| **Every index has a price** | Writes slow down and storage grows. Shard on a key your queries use. |

**Next class, Week 11: Database Security.** A login page builds this query from what you type:

```sql
SELECT * FROM users
WHERE username = '...'
AND password = '...'
```

What could you type to get in without the password?

**Install Node.js before Week 11.** Week 10 holiday task: compare one DBMS with MySQL with your team.
