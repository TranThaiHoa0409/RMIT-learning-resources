# Week 8: Aggregations & Joins

Tom Huynh, School of Science, Engineering & Technology, RMIT University Vietnam. ISYS2099 | ISYS3434 Database Applications.

## Today's Plan

| Part | Topic | Content | Prepares |
|---|---|---|---|
| 01 | Embed or reference? | Modelling relationships between documents | Project design |
| 02 | Query inside arrays | Dot notation, `$elemMatch`, any or all | Ex1 Q1 to Q3 |
| 03 | Update inside arrays | `$`, `$[]`, arrayFilters, `$push`, `$pull` | Ex1 Q4 to Q6 |
| 04 | The aggregation pipeline | `$match`, `$group`, `$sort`, `$project` | Ex2 Q3 |
| 05 | Joins, then the lab | `$lookup`, `$unwind`, tutorial prep | Ex2 Q1 and Q2 |

**Then the tutorial:** query and update the students' embedded scores, then join products with components and rank students with a pipeline. Tags show which exercise each part prepares.

**Assessment:** the Final Test (35%) covers relational and non-relational design. For your Group Project Prototype (25%), decide now where your data embeds and where it references.

**Join in from home:** every part has quick votes. When you see numbered options, type 1, 2, 3 or 4 in the chat.

## Part 01: Embed or Reference?

Last week's teaser, two ways to model, relationship patterns, a decision guide, your turn, poll.

### Last week's teaser, answered

**Authors inside every book?** Every book has an array of authors. Should author details (bio, photo) live inside each book, or in their own collection joined with `$lookup`?

```javascript
rmit> db.books.countDocuments({ authors: "Vikram Goyal" })
12
```

One author, 12 books. Now picture his bio and photo embedded in each one:

![One author's bio and photo copied into 12 books](images/Week8/04_authors_12_copies.png)

12 copies. One bio change means 12 updates, and missing one leaves the books disagreeing: an **update anomaly**.

**Answer:** keep authors in their own collection and store their ids in each book. Join with `$lookup` when you need the details.

Copying a **small, stable** field (just the name) is fine. Copying data that **changes** is the trap.

### Two ways to model a relationship

**Embed: one document holds the children**

```javascript
rmit> db.learners.findOne({ _id: 4 })
{
  _id: 4,
  name: 'Dung',
  scores: [ { type: 'exam', score: 40 }, { type: 'quiz', score: 55 } ]
}
```

- One read returns everything
- Writes to one document are atomic
- Children cannot be shared; the document grows

**Reference: store the other side's _id**

```javascript
rmit> db.titles.findOne({ _id: 3 })
{
  _id: 3,
  title: 'Specification by Example',
  year: 2011,
  author_ids: [ 'a3' ]
}
```

```javascript
rmit> db.authors.findOne({ _id: "a3" })
{ _id: 'a3', name: 'Gojko Adzic', country: 'UK' }
```

- Each fact stored once
- Needs a join (`$lookup`) to read both

Both are "correct". The choice depends on **how the app reads and writes** the data.

### Relationship patterns and the usual choice

| Relationship | Example | Usually |
|---|---|---|
| **One-to-one** | A student and their profile photo details | Embed |
| **One-to-few** | A student's 3 scores; a user's 2 addresses | Embed |
| **One-to-many (bounded)** | A blog post and its few dozen comments | Embed, or reference if large |
| **One-to-many (unbounded)** | Every login of a user, kept forever | Reference |
| **Many-to-many** | Books and authors; students and courses | Reference (ids in an array) |

**Hard limit:** one document can hold at most **16 MB of BSON**.

```javascript
rmit> db.hello().maxBsonObjectSize
16777216
```

16,777,216 bytes = 16 MB. An unbounded array will hit it.

### A decision guide: embed or reference?

![Four-question decision guide for embedding or referencing](images/Week8/07_embed_reference_decision.png)

| Question | Reference if | Otherwise |
|---|---|---|
| 1. Do you usually read the child together with the parent? | No | Next question |
| 2. Is the child shared by several parents? | Yes | Next question |
| 3. Can the list grow without limit? | Yes | Next question |
| 4. Is the child often updated on its own? | Yes | Embed |

**Reference:** own collection, store the _id. Join with `$lookup`. **Embed:** keep it inside the parent document.

Copying one small, stable field (like a name) is still fine.

### Your turn: embed or reference?

| Card | Scenario |
|---|---|
| 1 | A student's three scores: exam, quiz and homework. |
| 2 | Students and courses: thousands per course, many courses per student. |
| 3 | A phone charger that fits three different phone models. |
| 4 | A customer's two or three delivery addresses. |
| 5 | Every login of every user, kept for audit forever. |
| 6 | A product review with up to five photo captions. |

**Task (on your own):** run each card through the four questions. Which cards should you **reference**? Time: 90 seconds.

1. Cards 2 and 5
2. Cards 1, 2 and 5
3. Cards 2, 3 and 5
4. Cards 2, 3, 5 and 6

### Check: embed or reference?

| Card | Choice | Reason |
|---|---|---|
| 1 | EMBED | Read with the student, owned, always three. |
| 2 | REFERENCE | Many-to-many: both sides shared, thousands per course. |
| 3 | REFERENCE | Shared: one charger fits several phones. The tutorial's components. |
| 4 | EMBED | One-to-few, owned, read with the customer. |
| 5 | REFERENCE | Unbounded: the list never stops growing (16 MB limit). |
| 6 | EMBED | Bounded at five and owned by the review. |

**Answer: 3.** Reference cards 2, 3 and 5. Card 3 is the usual slip: "fits three phones" means **shared**, so reference it.

### Poll 1: where do the play events go?

A music app records every song each user plays, and keeps the history forever. Where should the play events live?

Ask: read together with the parent? Shared by several parents? Can the list grow without limit? Often updated on its own?

1. In an embedded array inside each **user** document
2. In an embedded array inside each **song** document
3. In one shared **history** document for the whole app
4. In their **own collection**: each event stores the user's `_id`

## Part 02: Query Inside Arrays

Meet db.learners, dot notation into arrays, predict the cross-element trap, `$elemMatch`, any or all, poll.

### Meet our demo data: db.learners

![The four learners and their scores arrays](images/Week8/12_learners_demo_data.png)

| Learner | exam | quiz | homework |
|---|---|---|---|
| An (_id: 1) | 95 | 60 | 88 |
| Binh (_id: 2) | 72 | 97 | 91 |
| Cuong (_id: 3) | 93 | 94 | 99 |
| Dung (_id: 4) | 40 | 55 | no homework |

Each score is a sub-document `{ type, score }` inside an array. Green means above 90. Same shape as the tutorial's students collection (200 students), small enough to predict in your head.

### Dot notation reaches into arrays

```javascript
rmit> db.learners.find({ "scores.score": { $gt: 90 } },
...   { name: 1, _id: 0 })
[ { name: 'An' }, { name: 'Binh' }, { name: 'Cuong' } ]
```

`"scores.score"` checks **every** element. One score above 90 is enough.

| Filter | Means | Matches |
|---|---|---|
| `{ "scores.score": { $gt: 90 } }` | any score > 90 | An, Binh, Cuong |
| `{ "scores.0.score": { $gt: 90 } }` | first score > 90 | An, Cuong |
| `{ "scores.type": "homework" }` | has a homework | An, Binh, Cuong |
| `{ scores: { $size: 2 } }` | exactly 2 scores | Dung |

**Index positions start at 0:** `"scores.0"` is the first element, `"scores.1"` the second. Always put dotted names in quotes.

Tutorial Ex1 Q1 ("more than 99 on any type of work") is exactly the first row.

### Predict: who scored above 90 in the exam?

**A: Two dotted conditions**

```javascript
db.learners.find({
  "scores.type": "exam",
  "scores.score": { $gt: 90 }
}, { name: 1, _id: 0 })
```

**B: One $elemMatch**

```javascript
db.learners.find({
  scores: { $elemMatch: {
    type: "exam",
    score: { $gt: 90 } } }
}, { name: 1, _id: 0 })
```

Exam scores: An 95, Binh 72, Cuong 93, Dung 40. Binh: quiz 97, homework 91.

**Task (on your own):** which learners does filter A return, and which does filter B return? Time: 1 minute.

| Vote | A | B |
|---|---|---|
| 1 | An, Cuong | An, Cuong |
| 2 | An, Binh, Cuong | An, Cuong |
| 3 | An, Cuong | An, Binh, Cuong |
| 4 | An, Binh, Cuong | An, Binh, Cuong |

### Check: conditions can match different elements

**A**

```javascript
rmit> db.learners.find({ "scores.type": "exam",
...   "scores.score": { $gt: 90 } },
...   { name: 1, _id: 0 })
[ { name: 'An' }, { name: 'Binh' }, { name: 'Cuong' } ]
```

**B**

```javascript
rmit> db.learners.find({ scores: { $elemMatch: {
...   type: "exam", score: { $gt: 90 } } } },
...   { name: 1, _id: 0 })
[ { name: 'An' }, { name: 'Cuong' } ]
```

**Why Binh slipped into A**

| Binh's element | Ticks |
|---|---|
| exam 72 | type = "exam" |
| quiz 97 | score > 90 |
| homework 91 | score > 90 |

Each condition found **some** element. Not the **same** one.

**$elemMatch: one element, all conditions**

```sql
SELECT DISTINCT l.name FROM learner l
  JOIN score s ON s.learner_id = l.id
WHERE s.type = 'exam' AND s.score > 90;
```

In SQL each score is its own row, so both conditions always apply to the same row: An and Cuong. `$elemMatch` gives MongoDB that same behaviour.

**Rule:** two or more conditions on the same array element? Use `$elemMatch`.

### Any or all?

| Question | Filter | Matches |
|---|---|---|
| Any score > 90 | `{ "scores.score": { $gt: 90 } }` | An, Binh, Cuong |
| All scores > 90 | `{ scores: { $not: { $elemMatch: { score: { $lte: 90 } } } } }` | Cuong |
| All scores > 90 (also works) | `{ "scores.score": { $not: { $lte: 90 } } }` | Cuong |

**Think "nobody fails":** "All above 90" = "no element is 90 or below". MongoDB has no `$forAll`, so we negate `$elemMatch`.

**Watch the empty case:** a document with `scores: []`, or no scores at all, also matches: nothing in it fails. Add `{ "scores.0": { $exists: true } }` if that matters.

Tutorial Ex1 Q3 ("more than 90 on **all** types of work") needs the second row, not the first.

### Poll 2: who does this filter return?

Run this filter on db.learners. Who comes back?

```javascript
db.learners.find({
  "scores.type": "homework",
  "scores.score": { $lt: 70 } })
```

exam / quiz / homework: An 95 / 60 / 88, Binh 72 / 97 / 91, Cuong 93 / 94 / 99, Dung 40 / 55 (no homework)

1. An
2. Nobody: no homework score is below 70
3. Dung
4. An and Dung

## Part 03: Update Inside Arrays

`$` (the first match), `$[]` and `$[s]`, `$push` and `$addToSet`, `$pull`, `$pop`, `$unset`, your turn, poll.

### $ updates the first element the filter matched

```javascript
rmit> db.learners.updateOne(
...   { _id: 2, "scores.score": { $gte: 90 } },
...   { $set: { "scores.$.grade": "excellent" } })
```

1. The filter picks Binh (_id 2): at least one score is >= 90.
2. MongoDB remembers the **first** element that passed: index 1, the quiz (97).
3. So `"scores.$.grade"` becomes `"scores.1.grade"`. Only that element changes.

![Binh's scores array after the update, only the first match changed](images/Week8/19_positional_first_match.png)

`$` updates **one** element per document, even when several pass the test.

`$` needs the array condition **in the filter**. Without it: "The positional operator did not find the match needed from the query."

### $[] and $[s]: every element, or only some

**$[]: every element**

```javascript
rmit> db.learners.updateOne({ _id: 4 },
...   { $inc: { "scores.$[].score": 5 } })
```

No filter on the array is needed: `$[]` means all of them.

| Dung (_id 4) | After |
|---|---|
| exam | 40 -> 45 |
| quiz | 55 -> 60 |

**$[s]: every element that passes a test**

```javascript
rmit> db.learners.updateOne({ _id: 1 },
...   { $set: { "scores.$[s].grade": "excellent" } },
...   { arrayFilters: [ { "s.score": { $gte: 88 } } ] })
```

`s` is a name you choose. arrayFilters says which elements `s` may be.

| An (_id 1) | After |
|---|---|
| exam | 95 grade: excellent |
| quiz | 60 (60 < 88, skipped) |
| homework | 88 grade: excellent |

One element: `$`. Every element: `$[]`. Only some: `$[name]` with `arrayFilters`.

### Adding to arrays of documents

**1. $push**

```javascript
rmit> db.learners.updateOne({ _id: 4 },
...   { $push: { scores: { type: "homework", score: 70 } } })
// modifiedCount: 1
```

**2. $addToSet, same order**

```javascript
rmit> db.learners.updateOne({ _id: 4 },
...   { $addToSet: { scores: { type: "homework", score: 70 } } })
// modifiedCount: 0
```

**3. $addToSet, keys swapped**

```javascript
rmit> db.learners.updateOne({ _id: 4 },
...   { $addToSet: { scores: { score: 70, type: "homework" } } })
// modifiedCount: 1
```

**Result**

```javascript
rmit> db.learners.findOne({ _id: 4 }, { scores: 1, _id: 0 })
{
  scores: [
    { type: 'exam', score: 45 },
    { type: 'quiz', score: 60 },
    { type: 'homework', score: 70 },
    { score: 70, type: 'homework' }
  ]
}
```

**A duplicate got in:** `$addToSet` compares whole sub-documents, **including the order of their keys**. `{ score, type }` is not equal to `{ type, score }`.

**Habit:** always write sub-documents with the same key order. Tutorial Q5 asks you to `$push { score: 100, type: "overall" }`.

### Removing from arrays and sub-documents

| Goal | Update document | Real result |
|---|---|---|
| **Remove every element that matches** | `{ $pull: { scores: { type: "homework" } } }` | both homework entries gone |
| **Remove the last element** | `{ $pop: { scores: 1 } }` | `[ { exam, 45 } ]` left |
| **Remove the first element** | `{ $pop: { scores: -1 } }` | (first instead of last) |
| **Remove a field inside one element** | `{ $unset: { "scores.$.grade": "" } }` | Binh's grade field removed |
| **Remove matching elements in every document** | `updateMany({}, { $pull: { scores: { score: { $lt: 60 } } } })` | matched 4, modified 1 |

After `$pull`:

```javascript
rmit> db.learners.findOne({ _id: 4 }, { scores: 1, _id: 0 })
{
  scores: [ { type: 'exam', score: 45 }, { type: 'quiz', score: 60 } ]
}
```

`$pull` matches by **condition**, so key order does not matter here. Tutorial Q6 uses `$pop`.

### Your turn: pick the right updates

1. Give **Cuong** (_id 3) a field grade: "excellent" on his **homework** score only.
2. Add **2 bonus points** to **every one** of An's (_id 1) scores.
3. In **all** learners, remove every **quiz** score below **60**.

Original data: An 95 / 60 / 88 · Binh 72 / 97 / 91 · Cuong 93 / 94 / 99 · Dung 40 / 55 (no homework)

**Task (on your own):** for each task: updateOne or updateMany, and which operator? Vote for the column that gets all three right. Time: 90 seconds.

| Task | Vote 1 | Vote 2 | Vote 3 | Vote 4 |
|---|---|---|---|---|
| 1 Cuong: homework only | `updateOne, $` | `updateOne, $` | `updateOne, $[]` | `updateOne, $` |
| 2 An: every score | `updateOne, $[]` | `updateOne, $[]` | `updateOne, $` | `updateOne, $` |
| 3 All: quiz below 60 | `updateOne, $pull` | `updateMany, $pull` | `updateMany, $pull` | `updateMany, $pull` |

### Check: the three updates

**1. Cuong: grade on his homework only** (matched 1, modified 1)

```javascript
db.learners.updateOne(
  { _id: 3, "scores.type": "homework" },
  { $set: { "scores.$.grade": "excellent" } })
```

**2. An: +2 on every score** (matched 1, modified 1)

```javascript
db.learners.updateOne({ _id: 1 },
  { $inc: { "scores.$[].score": 2 } })
```

**3. All learners: remove quiz scores below 60** (matched 4, modified 1)

```javascript
db.learners.updateMany({},
  { $pull: { scores: { type: "quiz",
      score: { $lt: 60 } } } })
```

**Answer: 2.** With `updateOne`, task 3 checks only the first learner (An): matched 1, modified 0, and Dung keeps his 55.

Inside `$pull`, type and score are tested on the **same element**: no `$elemMatch` needed.

### Poll 3: what does this update do?

Binh's scores are 72, 97 and 91. What happens when you run this?

```javascript
db.learners.updateOne(
  { _id: 2 },
  { $set: { "scores.$.grade": "A" } })
```

1. The first score (72) gets `grade: "A"`
2. Every score gets `grade: "A"`
3. An **error**: the positional operator did not find the match
4. **Nothing** happens: matchedCount 1, modifiedCount 0

## Part 04: The Aggregation Pipeline

Pipeline = assembly line, meet db.orders, `$match` then `$group`, accumulators, `$addFields` and `$project`, sum an array, `$sort`, `$skip`, `$limit`, predict stage order, poll.

### A pipeline is an assembly line

![8 orders pass through $match, $group and $sort into 3 results](images/Week8/27_pipeline_assembly_line.png)

Each stage's output is the next stage's input. Order matters.

| Stage | SQL idea |
|---|---|
| `$match` | WHERE (or HAVING after `$group`) |
| `$group` | GROUP BY + SUM, AVG, COUNT |
| `$sort` | ORDER BY |
| `$skip`, `$limit` | OFFSET, LIMIT |
| `$project` | SELECT column list |
| `$addFields` | computed column |
| `$lookup` | LEFT OUTER JOIN |
| `$unwind` | no direct equivalent |

```javascript
db.orders.aggregate([ { stage 1 }, { stage 2 }, { stage 3 } ])
```

### Meet our demo data: db.orders

| _id | name | size | price | quantity |
|---|---|---|---|---|
| 0 | Pepperoni | small | 19 | 10 |
| 1 | Pepperoni | medium | 20 | 20 |
| 2 | Pepperoni | large | 21 | 30 |
| 3 | Cheese | small | 12 | 15 |
| 4 | Cheese | medium | 13 | 50 |
| 5 | Cheese | large | 14 | 10 |
| 6 | Vegan | small | 17 | 10 |
| 7 | Vegan | medium | 18 | 10 |

8 pizza orders. Total quantity: 155. Total revenue: 2,540. Same data loaded into MySQL 8 for side-by-side checks. Based on the pizza example in the original slides and the MongoDB manual; dates removed to keep it small.

### Build it stage by stage

After stage 1:

```javascript
rmit> db.orders.aggregate([ { $match: { size: "medium" } } ])
[
  { _id: 1, name: 'Pepperoni', size: 'medium', price: 20, quantity: 20 },
  { _id: 4, name: 'Cheese', size: 'medium', price: 13, quantity: 50 },
  { _id: 7, name: 'Vegan', size: 'medium', price: 18, quantity: 10 }
]
```

All 3 stages:

```javascript
rmit> db.orders.aggregate([ { $match: { size: "medium" } },
...   { $group: { _id: "$name", totalQuantity: { $sum: "$quantity" } } },
...   { $sort: { totalQuantity: -1 } } ])
[
  { _id: 'Cheese', totalQuantity: 50 },
  { _id: 'Pepperoni', totalQuantity: 20 },
  { _id: 'Vegan', totalQuantity: 10 }
]
```

```sql
SELECT name, SUM(quantity)
  AS totalQuantity
FROM orders WHERE size = 'medium'
GROUP BY name
ORDER BY totalQuantity DESC;
```

| name | totalQuantity |
|---|---|
| Cheese | 50 |
| Pepperoni | 20 |
| Vegan | 10 |

`"$name"` with a `$` means "the value of the field name". Without the `$` it is just text.

**Habit:** add one stage at a time and run it. Look at the output before adding the next.

### $group: the key and the accumulators

![The parts of a $group stage: group key, count and sum](images/Week8/30_group_anatomy.png)

```javascript
{ $group: { _id: "$size", orders: { $sum: 1 }, totalQty: { $sum: "$quantity" } } }
```

```javascript
rmit> db.orders.aggregate([ { $group: { _id: "$size",
...   orders: { $sum: 1 }, totalQty: { $sum: "$quantity" },
...   avgPrice: { $avg: "$price" }, maxPrice: { $max: "$price" } } },
...   { $sort: { _id: 1 } } ])
[
  { _id: 'large', orders: 2, totalQty: 40, avgPrice: 17.5, maxPrice: 21 },
  { _id: 'medium', orders: 3, totalQty: 80, avgPrice: 17, maxPrice: 20 },
  { _id: 'small', orders: 3, totalQty: 35, avgPrice: 16, maxPrice: 19 }
]
```

`_id: null` = one group:

```javascript
rmit> db.orders.aggregate([ { $group: { _id: null,
...   totalQty: { $sum: "$quantity" },
...   revenue: { $sum: { $multiply: [ "$price", "$quantity" ] } } } } ])
[ { _id: null, totalQty: 155, revenue: 2540 } ]
```

| Accumulator | SQL |
|---|---|
| `{ $sum: 1 }` | COUNT(*) |
| `{ $sum: "$f" }` | SUM(f) |
| `{ $avg: "$f" }` | AVG(f) |
| `{ $min / $max: "$f" }` | MIN(f) / MAX(f) |
| `{ $first: "$f" }` | first value in the group |

MySQL 8 gives the same numbers: large 2 / 40 / 17.5 / 21, medium 3 / 80 / 17 / 20, small 3 / 35 / 16 / 19.

### Computed fields: $addFields and $project

![One order before and after $addFields and $project](images/Week8/31_addfields_project.png)

```javascript
rmit> db.orders.aggregate([
...   { $addFields: { revenue:
...       { $multiply: [ "$price", "$quantity" ] } } },
...   { $sort: { revenue: -1 } }, { $limit: 3 },
...   { $project: { _id: 0, name: 1, size: 1, revenue: 1 } } ])
[
  { name: 'Cheese', size: 'medium', revenue: 650 },
  { name: 'Pepperoni', size: 'large', revenue: 630 },
  { name: 'Pepperoni', size: 'medium', revenue: 400 }
]
```

| Stage | What it does |
|---|---|
| `$addFields` | Keeps every field and adds new ones, like a computed column. |
| `$project` | Chooses the output fields, and can compute them too. Same 1 / 0 rules as find(). |

`$multiply` takes an array of values: `[ "$price", "$quantity" ]`. Each field name needs its `$`.

### Poll 4: what does this $project keep?

The first stage is `$project`, not `$addFields`. What does each output document contain?

```javascript
db.orders.aggregate([
  { $project: { revenue:
      { $multiply: [ "$price",
                     "$quantity" ] } } }
])
```

1. Every field, plus `revenue`
2. Only `revenue`
3. `_id` and `revenue`
4. An error: `$project` cannot compute new fields

### Inside one document: $sum of an array

![An's three scores collected into an array and summed to 243](images/Week8/33_sum_of_array.png)

```javascript
rmit> db.learners.aggregate([
...   { $addFields: { total: { $sum: "$scores.score" } } },
...   { $project: { _id: 0, name: 1, total: 1 } } ])
[
  { name: 'An', total: 243 },
  { name: 'Binh', total: 260 },
  { name: 'Cuong', total: 286 },
  { name: 'Dung', total: 95 }
]
```

**Same $sum, two jobs**

- In `$group`: adds across many documents.
- In `$addFields` or `$project`: adds the elements of one document's array.

`$avg`, `$min` and `$max` work on arrays the same way.

Tutorial Ex2 Q3 starts with exactly this stage: add a `total_score` field, then filter, sort, project and limit.

### $sort, $skip and $limit

2nd and 3rd most expensive:

```javascript
rmit> db.orders.aggregate([ { $sort: { price: -1 } },
...   { $skip: 1 }, { $limit: 2 },
...   { $project: { _id: 0, name: 1, size: 1, price: 1 } } ])
[
  { name: 'Pepperoni', size: 'medium', price: 20 },
  { name: 'Pepperoni', size: 'small', price: 19 }
]
```

| Order | name | size | price |
|---|---|---|---|
| 1 | Pepperoni | large | 21 (skipped) |
| 2 | Pepperoni | medium | 20 |
| 3 | Pepperoni | small | 19 |
| 4 | Vegan | medium | 18 |

**Good to know**

- `1` = ascending, `-1` = descending; add a second field to break ties.
- `$sort` then `$limit`: MongoDB keeps only the top n while sorting, so it stays cheap.
- `$skip` + `$limit` = pages: page 3 of 10 is `$skip: 20`, `$limit: 10`.

Unlike `find()`, a pipeline runs these stages in **the order you write them**. Next: why that matters.

### Predict: does stage order matter?

**1. Top 2 most expensive?**

```javascript
db.orders.aggregate([
  { $limit: 2 },
  { $sort: { price: -1 } },
  { $project: { _id: 0,
    name: 1, size: 1,
    price: 1 } } ])
```

1. Prices 21 and 20
2. Prices 20 and 19
3. All 8 orders, dearest first
4. An error

**2. $match after $group**

```javascript
db.orders.aggregate([
  { $group: {
    _id: "$name",
    totalQuantity:
      { $sum: "$quantity" } } },
  { $match: {
    size: "medium" } } ])
```

1. Cheese 50, Pepperoni 20, Vegan 10
2. Cheese 75, Pepperoni 60, Vegan 20
3. An error
4. Nothing at all

**3. Forgot the $**

```javascript
db.orders.aggregate([
  { $group: {
    _id: "name",
    total: {
      $sum: "quantity" } } }
])
```

1. An error
2. Cheese 75, Pepperoni 60, Vegan 20
3. `_id: 'name', total: 0`
4. `_id: 'name', total: 155`

**Task (on your own):** predict what each pipeline returns on the 8 orders. Time: 2 minutes. Vote with three numbers in the chat, one per pipeline, e.g. 4 1 2.

### Check: stages run in the order you write them

**1**

```javascript
rmit> db.orders.aggregate([ { $limit: 2 }, { $sort: { price: -1 } },
...   { $project: { _id: 0, name: 1, size: 1, price: 1 } } ])
[
  { name: 'Pepperoni', size: 'medium', price: 20 },
  { name: 'Pepperoni', size: 'small', price: 19 }
]
```

Limited **before** sorting: the first two orders, not the dearest. Sort first to get 21 and 20.

**2**

```javascript
rmit> db.orders.aggregate([ { $group: { _id: "$name", totalQuantity:
...   { $sum: "$quantity" } } }, { $match: { size: "medium" } } ])
// no output: nothing came out of the pipeline
```

After `$group` there is no size field left to match. Match first.

**3**

```javascript
rmit> db.orders.aggregate([ { $group: { _id: "name",
...   total: { $sum: "quantity" } } } ])
[ { _id: 'name', total: 0 } ]
```

No `$`: `"name"` is plain text (one group), and summing text gives **0**. No error.

**Rule of thumb:** `$match` early, `$group`, then `$sort` / `$limit` / `$project`.

### Poll 5: what does this $group return?

db.orders holds the 8 pizza orders. What comes out?

```javascript
db.orders.aggregate([
  { $group: { _id: null,
      n: { $sum: 1 } } } ])
```

1. 8 documents, each with `n: 1`
2. `[ { _id: null, n: 8 } ]`
3. `[ { _id: null, n: 155 } ]`
4. An error: `_id` cannot be null

## Part 05: Joins, Then the Lab

Meet authors and titles, `$lookup`, a left outer join, `$unwind`, count per author, what does this pipeline do, habits and errors, tutorial setup and map.

### Meet our demo data: authors and titles

**db.authors**

| _id | name | country |
|---|---|---|
| "a1" | W. Frank Ableson | USA |
| "a2" | Robi Sen | USA |
| "a3" | Gojko Adzic | UK |
| "a4" | Ngoc Tran | Vietnam |

**db.titles**

| _id | title | year | author_ids |
|---|---|---|---|
| 1 | Unlocking Android | 2009 | ["a1", "a2"] |
| 2 | Android in Action | 2011 | ["a1", "a2"] |
| 3 | Specification by Example | 2011 | ["a3"] |

`author_ids` is an array of references: a many-to-many relationship, like a junction table. Ngoc Tran has no books yet. Watch what happens to her in each join.

Same shape as the tutorial: each component stores a `for` array of product ids.

### $lookup: join another collection

![The four parts of $lookup: from, localField, foreignField and as](images/Week8/40_lookup_anatomy.png)

| Part | Meaning |
|---|---|
| `from: "authors"` | the other collection |
| `localField: "author_ids"` | field here |
| `foreignField: "_id"` | field there |
| `as: "authors"` | new array field |

```javascript
rmit> db.titles.aggregate([ { $lookup: {
...     from: "authors", localField: "author_ids",
...     foreignField: "_id", as: "authors" } },
...   { $project: { _id: 0, title: 1, "authors.name": 1 } } ])
[
  {
    title: 'Unlocking Android',
    authors: [ { name: 'W. Frank Ableson' }, { name: 'Robi Sen' } ]
  },
  {
    title: 'Android in Action',
    authors: [ { name: 'W. Frank Ableson' }, { name: 'Robi Sen' } ]
  },
  {
    title: 'Specification by Example',
    authors: [ { name: 'Gojko Adzic' } ]
  }
]
```

**What you get**

- Every input document, plus an **array** of the matches.
- If localField is an array, each element is matched.
- The order inside the array is **not guaranteed**.
- Quote every value: `from: "authors"`, not `from: authors`.

### $lookup is a LEFT OUTER join

```javascript
rmit> db.authors.aggregate([ { $lookup: {
...     from: "titles", localField: "_id",
...     foreignField: "author_ids", as: "books" } },
...   { $project: { _id: 0, name: 1, "books.title": 1 } } ])
[
  {
    name: 'W. Frank Ableson',
    books: [ { title: 'Unlocking Android' }, { title: 'Android in Action' } ]
  },
  {
    name: 'Robi Sen',
    books: [ { title: 'Unlocking Android' }, { title: 'Android in Action' } ]
  },
  {
    name: 'Gojko Adzic',
    books: [ { title: 'Specification by Example' } ]
  },
  { name: 'Ngoc Tran', books: [] }
]
```

```sql
SELECT a.name, COUNT(ta.title_id)
  AS books FROM author a
LEFT JOIN title_author ta
  ON ta.author_id = a.id
GROUP BY a.id, a.name
ORDER BY books DESC, a.name;
```

| name | books |
|---|---|
| Robi Sen | 2 |
| W. Frank Ableson | 2 |
| Gojko Adzic | 1 |
| Ngoc Tran | 0 |

Ngoc Tran is kept, with `books: []`.

Here foreignField is an **array**: a title matches when its `author_ids` **contains** the author. Tutorial Ex2 uses the same idea with `for`.

### $unwind: one document per array element

![One author with two books becomes two documents](images/Week8/42_unwind.png)

```javascript
rmit> db.authors.aggregate([ { $lookup: { from: "titles",
...     localField: "_id", foreignField: "author_ids", as: "books" } },
...   { $unwind: "$books" },
...   { $project: { _id: 0, name: 1, book: "$books.title" } } ])
[
  { name: 'W. Frank Ableson', book: 'Unlocking Android' },
  { name: 'W. Frank Ableson', book: 'Android in Action' },
  { name: 'Robi Sen', book: 'Unlocking Android' },
  { name: 'Robi Sen', book: 'Android in Action' },
  { name: 'Gojko Adzic', book: 'Specification by Example' }
]
```

**Ngoc vanished:** an empty array unwinds to **nothing**, so `$unwind` turns the left join into an inner join.

To keep her:

```javascript
{ $unwind: { path: "$books",
preserveNullAndEmptyArrays: true } }
```

With `preserveNullAndEmptyArrays: true` the output has 6 documents, and Ngoc appears with no book field.

### Join, unwind, group: books per author

**A: unwind + group**

```javascript
rmit> db.authors.aggregate([ { $lookup: { from: "titles",
...     localField: "_id", foreignField: "author_ids",
...     as: "books" } }, { $unwind: "$books" },
...   { $group: { _id: "$name", books: { $sum: 1 },
...       latest: { $max: "$books.year" } } },
...   { $sort: { books: -1, _id: 1 } } ])
[
  { _id: 'Robi Sen', books: 2, latest: 2011 },
  { _id: 'W. Frank Ableson', books: 2, latest: 2011 },
  { _id: 'Gojko Adzic', books: 1, latest: 2011 }
]
```

**B: count the array**

```javascript
rmit> db.authors.aggregate([ { $lookup: { from: "titles",
...     localField: "_id", foreignField: "author_ids",
...     as: "books" } },
...   { $project: { _id: 0, name: 1, books: { $size: "$books" } } } ])
[
  { name: 'W. Frank Ableson', books: 2 },
  { name: 'Robi Sen', books: 2 },
  { name: 'Gojko Adzic', books: 1 },
  { name: 'Ngoc Tran', books: 0 }
]
```

**Two ways to count**

- A unwinds, then groups. Flexible (`$sum`, `$max`, ...) but drops authors with no books.
- B measures the array with `$size`. Keeps Ngoc with 0.
- Same pattern as Ex2 Q2: join, unwind, `$sum` a field of the joined documents, sort.

### What does this pipeline do?

**db.users**

| _id | name |
|---|---|
| 1 | Lan |
| 2 | Minh |
| 3 | Hoa |

**db.logins**

| user_id | day |
|---|---|
| 1 | Mon |
| 1 | Tue |
| 1 | Wed |
| 2 | Mon |

```javascript
db.users.aggregate([
  { $lookup: { from: "logins",
      localField: "_id",
      foreignField: "user_id",
      as: "login_data" } },
  { $unwind: "$login_data" },
  { $group: { _id: "$_id",
      name: { $first: "$name" },
      loginCount: { $sum: 1 } } }
])
```

**Task (on your own):** read the pipeline stage by stage. What does it compute, and what comes out? Time: 90 seconds.

1. Lan 3, Minh 1, Hoa 0
2. Lan 3, Minh 1, Hoa 1
3. Lan 1, Minh 1, Hoa 1
4. Lan 3, Minh 1

### Check: Hoa disappeared

```javascript
rmit> // the pipeline from the previous slide
[
  { _id: 2, name: 'Minh', loginCount: 1 },
  { _id: 1, name: 'Lan', loginCount: 3 }
]
```

**Fix: count the array**

```javascript
rmit> db.users.aggregate([ { $lookup: {
...     from: "logins", localField: "_id",
...     foreignField: "user_id", as: "login_data" } },
...   { $project: { name: 1,
...     loginCount: { $size: "$login_data" } } } ])
[
  { _id: 1, name: 'Lan', loginCount: 3 },
  { _id: 2, name: 'Minh', loginCount: 1 },
  { _id: 3, name: 'Hoa', loginCount: 0 }
]
```

**Why:** Hoa's `login_data` is `[]`. `$unwind` emits nothing for an empty array, so `$group` never sees her.

**Other fix:** `preserveNullAndEmptyArrays: true`, but then `$sum: 1` would count her as 1 login, not 0.

Whenever you `$unwind` after a `$lookup`, ask: **who has no matches, and do I need them?**

### Pipeline habits that save marks

| Habit | Why |
|---|---|
| **$match early** | Less data for every later stage. Put it before `$group` unless you mean HAVING. |
| **Field values need a $** | `"$quantity"` is the field; `"quantity"` is just text and sums to 0. |
| **Sort after you group** | `$group` output order is not guaranteed. `$sort` then `$limit` is cheap. |
| **Unwind with care** | Empty arrays vanish. Use `$size` or `preserveNullAndEmptyArrays` when you need zeros. |
| **One stage at a time** | Run, read the output, then add the next stage. |

`$group` must have an `_id`. Use `_id: null` for one total over everything.

### Error decoder

| You see | It means | Fix |
|---|---|---|
| `ReferenceError: titles is not defined` | Unquoted value in a stage | `from: "titles"` |
| `a group specification must include an _id` | `$group` without `_id` | `_id: "$field"` or `null` |
| `Unrecognized pipeline stage name: '$mach'` | Typo in a stage name | `$match` |
| `path option to $unwind stage should be prefixed with a '$'` | Missing `$` in `$unwind` | `{ $unwind: "$books" }` |
| `The positional operator did not find the match needed from the query.` | `"arr.$"` without the array in the filter | Add `"scores.score"` to the filter |
| Every joined array is `[]` | Wrong from, localField or foreignField | Check names and types |
| `_id: 'name', total: 0` | Forgot `$` before field names | `"$name"`, `"$quantity"` |
| Empty result after `$group` | `$match` on a field `$group` removed | Move `$match` before `$group` |

### Cheat sheet: SQL to aggregation

| SQL | MongoDB aggregation stage |
|---|---|
| `WHERE size = 'medium'` | `{ $match: { size: "medium" } }` |
| `GROUP BY name, SUM(quantity)` | `{ $group: { _id: "$name", total: { $sum: "$quantity" } } }` |
| `COUNT(*)` | `{ $sum: 1 }` or `{ $count: "mediumOrders" }` |
| `HAVING total >= 20` | `{ $match: { total: { $gte: 20 } } }` (after `$group`) |
| `ORDER BY total DESC LIMIT 5` | `{ $sort: { total: -1 } }, { $limit: 5 }` |
| `SELECT name, price * quantity AS revenue` | `{ $project: { name: 1, revenue: { $multiply: [ "$price", "$quantity" ] } } }` |
| `LEFT JOIN ... ON` | `{ $lookup: { from, localField, foreignField, as } }` |
| INNER JOIN (rows per match) | `$lookup`, then `{ $unwind: "$field" }` |

Every stage on this slide was run on db.orders or db.authors.

### Tutorial setup: three files, three checks

| File | Used for | Compass steps |
|---|---|---|
| 1. `students.json` | embedded scores: Exercise 1, Ex2 Q3 | rmit, Create Collection `students`, ADD DATA, Import JSON |
| 2. `products.json` | phones: Ex2 Q1 and Q2 | rmit, Create Collection `products`, ADD DATA, Import JSON |
| 3. `components.json` | parts with a "for" array: Ex2 | rmit, Create Collection `components`, ADD DATA, Import JSON |

```javascript
rmit> db.students.countDocuments()   // expect 200
rmit> db.products.countDocuments()   // expect 2
rmit> db.components.countDocuments()   // expect 5
```

Same steps as the Week 7 guide. Prefer a terminal? `mongoimport` also works, but it needs the separate MongoDB Database Tools. **Keep books:** Week 9 uses it again.

### Tutorial map: what to look for

| Task | You will use | What to look for | Your prediction |
|---|---|---|---|
| Ex1 Q1 > 99 on any work | `"scores.score"` | Any one element is enough | |
| Ex1 Q2 > 99 on homework | `$elemMatch` | Dotted version gives too many | |
| Ex1 Q3 > 90 on all work | `$not + $elemMatch` | "Any" gives far too many | |
| Ex1 Q4 grade on first >= 80 | `"scores.$.grade"` | Array condition in the filter | |
| Ex1 Q5 add overall 100 | `$push` | Same key order: score, type | |
| Ex1 Q6 remove last element | `$pop: 1` | Check the array afterwards | |
| Ex2 Q1 products + components | `$lookup` | "for" can be an array or text | |
| Ex2 Q2 total price per product | `$unwind, $group, $sort` | `$first` to keep the name | |
| Ex2 Q3 top students by total | `$addFields, $match, ...` | Stage order; same names twice? | |

**Task (on your own):** predict Ex1 Q3: how many of the 200 students scored more than 90 on all three types of work? Time: 1 minute. Vote 1: 0, 2: 1, 3: 10, 4: 73. Check it in the tutorial.

## Quick Check: Vote 1, 2, 3 or 4

**Q1. Which filter finds learners with an exam score above 90?**

1. `{ "scores.type": "exam", "scores.score": { $gt: 90 } }`
2. `{ "scores.score": { $gt: 90 } }`
3. `{ scores: { $elemMatch: { type: "exam", score: { $gt: 90 } } } }`
4. `{ "scores.exam": { $gt: 90 } }`

**Q2. After $lookup then $unwind, what happens to an author with no books?**

1. Kept, with `books: []`
2. Kept, with no books field
3. An error is raised
4. Removed from the output

**Q3. Which stage order returns the 2 most expensive orders?**

1. `$sort`, then `$limit: 2`
2. `$limit: 2`, then `$sort`
3. `$sort`, then `$skip: 2`
4. Either order works

## Key Takeaways

| Takeaway | Detail |
|---|---|
| **Embed or reference by usage** | Embed what is read together, owned and bounded. Reference what is shared, unbounded or updated alone. |
| **Same element? Use $elemMatch** | Dotted conditions may match different elements. "All" means `$not` plus `$elemMatch`. |
| **A pipeline is an ordered list** | `$match`, `$group`, `$sort`, `$project` run in the order you write. Field values need a `$`. |
| **$lookup is a left join** | `$unwind` turns it into an inner join: empty arrays vanish. |

**Next week, Week 9: Optimizing MongoDB.** How could an index let MongoDB read only the 14 Java books, instead of all 431?

```javascript
db.books.find({ title: /^Java/ })
```

Keep rmit.books: Week 9 uses it.
