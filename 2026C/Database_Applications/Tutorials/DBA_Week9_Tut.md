# Week 9 Tutorials

Use the books collection for these activities

After each exercise, you may drop the existing indexes before continue with the next exercise

## Exercise 1

1. Write a MongoDB query to get all books whose titles start with "Java".
2. What index can improve the performance of this query?
3. Use explain() to compare the execution plans with and without the index.

## Exercise 2

1. Write a MongoDB query to get all books whose titles start with "Java" and have at least 500 pages.
2. What index can improve the performance of this query?
3. Compare two scenarios: separate indexes on the two fields, and one compound index on both fields.
4. Use explain() to compare the execution plans.

## Exercise 3

1. Write a MongoDB query to get the titles of books that are PUBLISH.
2. What index can improve the performance of this query?
3. How can you make it a covered query?
4. Use explain() to compare the covered and non-covered execution plans.

## Exercise 4

1. Write a MongoDB query to get all PUBLISH books, ordered by publishedDate.
2. What index can improve the performance of this query?
3. Use explain() to compare the execution plans before and after creating the index.

## Student Guide

### How to use this guide

This guide walks you through the four Week 9 tutorial exercises one step at a time. It gives you every command to run but not its output: run each command, read the result yourself and answer the questions in your notes.

How each step works:

- **Run:** type each line into mongosh, one at a time. `rmit>` is the prompt; do not type it.
- **Questions:** numbered QS.1, QS.2, ... for Step 0, Q1.1, Q1.2, ... for Exercise 1, and so on. Answer them in your notes before you move on.
- **Predict:** a question marked Predict is answered before you run the step, so you can check your guess against the result.
- **Diagrams:** each diagram is drawn from the real data and shows the result you should get. Run the step first, then use the diagram to check and understand your numbers; the line under it says which questions it helps with.
- **Reading explain():** in Step 0 and Exercises 1 and 2 you read each field of the explain() output yourself. From Exercise 3 on, a one-line helper called plan() prints the stages and the three numbers for you.

What each exercise covers, and where it is in the Week 9 lecture:

| Exercise | Query | What you will learn | Lecture slides |
|---|---|---|---|
| 1 | Titles that start with “Java” | Collection scan versus index scan; when a regex can use an index | 5–10 |
| 2 | “Java” titles with at least 500 pages | Two single-field indexes versus one compound index; why field order matters | 20–24 |
| 3 | Titles of PUBLISH books | Covered queries: answering from the index alone | 29–30 |
| 4 | PUBLISH books ordered by publishedDate | Sorting with an index instead of in memory; the ESR rule | 26–27, 31 |

Every exercise follows the same five-step loop. Record your numbers in the results table near the end of this guide as you go; you can reuse that table as performance evidence in your group project.

**Hint: the five-step loop you repeat in every exercise. Change only one thing between the two measurements.**

![Measure, create, measure, compare, clean up](images/Week9/01_lab_loop.png)

**Golden rule:** run `db.books.dropIndexes()` at the end of every exercise. An index left over from an earlier exercise can win the next comparison and make your numbers meaningless.

### Step 0. Before you start

Your numbers only mean something if your books collection is the original one, with no extra indexes.

#### 0.1 Connect and switch to the course database

Run the first line in a terminal and the second inside mongosh:

```bash
mongosh
```

```javascript
use rmit
```

The prompt changes to `rmit>`. If you imported the books into a different database in Week 7, use that one instead.

#### 0.2 Check the data and the indexes

Run:

```javascript
db.books.countDocuments()
db.books.getIndexes()
```

The original books.json holds 431 books, and a freshly imported collection has only one index, `_id_`. If your count or your indexes are different, do step 0.3; otherwise go to step 0.4.

#### 0.3 Reset your collection if needed

A different count usually means you inserted or deleted books in Week 7. Re-import the original file. Run this in a terminal (not inside mongosh), from the folder that holds books.json:

```bash
mongoimport --db rmit --collection books --drop --file books.json
```

`--drop` replaces the whole collection. No Database Tools installed? Drop the collection in Compass and import books.json again, as in Week 7.

Extra indexes? Remove every index except `_id_`:

```javascript
db.books.dropIndexes()
```

#### 0.4 Look at the fields you will use today

Run:

```javascript
db.books.findOne({ _id: 1 }, { title: 1, pageCount: 1, status: 1, publishedDate: 1 })
db.books.distinct("status")
db.books.countDocuments({ status: "PUBLISH" })
```

**Hint for QS.2: the four fields this lab uses, and what each exercise does with them.**

![The four book fields used in the four exercises](images/Week9/02_book_fields.png)

QS.1: How many different status values are there, and what share of the 431 books is PUBLISH? You will use this answer in Exercises 3 and 4.

QS.2: publishedDate is shown as ISODate(...). What type of value is it, and why does that type matter when you sort by it?

#### 0.5 Learn to read explain()

Every comparison today uses `explain("executionStats")` and three numbers from it.

| You type | What MongoDB does |
|---|---|
| `.explain()` | Chooses a plan but does not run it. Shows the plan, but no counts |
| `.explain("executionStats")` | Runs the chosen plan and counts the work. Use this one today |
| `.explain("allPlansExecution")` | Also shows the short trial run of the plans that lost |

The full output is over 100 lines. Store it in a variable and read only the fields you need. Practise on this query, which is not part of any exercise:

```javascript
let e = db.books.find({ status: "MEAP" }).explain("executionStats")
e.queryPlanner.winningPlan // the plan MongoDB chose: stages, index, bounds
e.queryPlanner.rejectedPlans // the plans that lost
e.executionStats.nReturned // documents in the result
e.executionStats.totalKeysExamined // index entries read
e.executionStats.totalDocsExamined // documents read
```

Each exercise uses the same pattern with its own query. Ignore executionTimeMillis: on a collection this small, timings are too tiny and noisy to compare, while the counts are exact.

Where each number sits. This is a trimmed map of the output for a plan that uses an index; … marks the values you will read yourself:

```javascript
{
  queryPlanner: {
    winningPlan: {                // the plan MongoDB chose
      stage: 'FETCH',             // outer stage: opens each document
      inputStage: {
        stage: 'IXSCAN',          // inner stage, runs first: walks the index
        indexName: '…',
        direction: 'forward',
        indexBounds: { … }        // the slice of the index that is read
      }
    },
    rejectedPlans: [ … ]          // plans that lost the race
  },
  executionStats: {
    nReturned: …,                 // documents in the result
    executionTimeMillis: …,       // too small to compare on 431 books
    totalKeysExamined: …,         // index entries read
    totalDocsExamined: …,         // documents read
    executionStages: { … }        // the same tree again, with counters per stage
  },
  …
}
```

Read a plan from the inside out: the innermost inputStage runs first and passes its results up to its parent. Stage names you will meet:

| Stage | What it does | Week 2 MySQL EXPLAIN equivalent |
|---|---|---|
| COLLSCAN | Opens every document in the collection and tests it | type: ALL (full table scan) |
| IXSCAN | Walks a range of an index (the indexBounds) | type: range or ref |
| FETCH | Opens the full document an index entry points to, and checks any condition the index could not | The lookup from an index entry to the table row |
| PROJECTION_SIMPLE | Keeps only the fields you asked for, from opened documents | none |
| PROJECTION_COVERED | Builds the result from the index alone, opening no document | Extra: Using index (covering index) |
| SORT | Collects every match, then sorts them in memory before returning any | Extra: Using filesort |
| LIMIT | Stops after n results | LIMIT |

**Hint for QS.3 and QS.4:** IXSCAN reads index keys and passes FETCH a pointer for each key that matches; FETCH loads that document. The numbers come from Exercise 1 with the title index.

![Keys counted at IXSCAN, documents counted at FETCH](images/Week9/03_plan_stages.png)

QS.3: If totalKeysExamined is 0, which stage must the plan have used? Check with the practice query above.

QS.4: In an ideal plan, how should nReturned, totalKeysExamined and totalDocsExamined compare with each other? What does a big gap between two of them tell you?

QS.5: A plan returns 10 documents, but totalKeysExamined and totalDocsExamined are both 5,000. What is going on, and what would you change?

### Exercise 1. Titles that start with “Java”

Goal: see how an index on title changes the work MongoDB does for a “starts with” search.

#### 1.1 Write the query (tutorial question 1)

Run:

```javascript
db.books.find({ title: /^Java/ }, { title: 1, _id: 0 })
db.books.countDocuments({ title: /^Java/ })
```

The second argument, `{ title: 1, _id: 0 }`, only keeps the output short: it shows the title and hides _id.

Q1.1: What does ^ mean in /^Java/? What would the query match without it?

Q1.2: Look at the titles returned. Are they all books about the Java language? Is the query still correct for the question as it is written?

#### 1.2 Measure before the index

Q1.3 (Predict): How many documents do you expect MongoDB to open to find the matches?

Run:

```javascript
db.books.getIndexes()
let e = db.books.find({ title: /^Java/ }).explain("executionStats")
e.queryPlanner.winningPlan.stage
e.executionStats.nReturned
e.executionStats.totalKeysExamined
e.executionStats.totalDocsExamined
```

Record the stage and the three numbers in the results table.

Q1.4: Why does MongoDB have to open that many documents to answer this query?

Q1.5: If the collection grew to one million books but the answer stayed the same size, what would happen to totalDocsExamined?

#### 1.3 Create the index (tutorial question 2)

Run:

```javascript
db.books.createIndex({ title: 1 })
db.books.getIndexes()
```

**Hint for Q1.6, Q1.8 and Q1.9:** follow the three numbered steps down the sorted index, and count what is read and what is fetched.

![title_1 seeks to Java, walks the slice and stops at key 15](images/Week9/04_title_slice.png)

Q1.6: An index keeps the titles in sorted order. Why does a sorted list help a “starts with” search, but not a “contains” search?

#### 1.4 Measure after the index (tutorial question 3)

Q1.7 (Predict): Which stage names do you expect now, and roughly how many index keys will be read?

Run:

```javascript
let e = db.books.find({ title: /^Java/ }).explain("executionStats")
e.queryPlanner.winningPlan
e.executionStats.nReturned
e.executionStats.totalKeysExamined
e.executionStats.totalDocsExamined
```

Find indexBounds inside the winning plan, and record the new numbers in the results table.

Q1.8: Explain the indexBounds in your own words. What is the upper end of the range, and why that string?

Q1.9: Compare all three numbers with step 1.2: which changed the most, and why does that matter on a large collection? If totalKeysExamined and nReturned differ, why might MongoDB read a key that does not match before it can stop?

#### 1.5 Look at the result order

Run the query from step 1.1 again:

```javascript
db.books.find({ title: /^Java/ }, { title: 1, _id: 0 })
```

Q1.10: Compare the order of the titles with step 1.1. What changed, and why? Can an application rely on this order without .sort()?

#### 1.6 Try this: not every regular expression can use the index well

Keep the index and run three other regular expressions:

```javascript
db.books.find({ title: /^java/i }).explain("executionStats").executionStats.totalKeysExamined
db.books.find({ title: /Java/ }).explain("executionStats").executionStats.totalKeysExamined
db.books.find({ title: /Java$/ }).explain("executionStats").executionStats.totalKeysExamined
```

To see the stages of any of these plans, replace `.executionStats.totalKeysExamined` with `.queryPlanner.winningPlan`.

Q1.11: Compare each totalKeysExamined with the one for /^Java/ in step 1.4 and with the number of books in the collection. What makes /^Java/ different from the other three?

Q1.12: Is “the plan uses an index” enough to call a query efficient? Explain using these results.

**Tip:** to see the “before” plan again without dropping the index, force a collection scan with `hint({ $natural: 1 })`. It reads every document in storage order, as if the index did not exist:

```javascript
db.books.find({ title: /^Java/ }).hint({ $natural: 1 }).explain("executionStats").executionStats.totalDocsExamined
```

#### 1.7 Clean up

```javascript
db.books.dropIndexes()
```

### Exercise 2. “Java” titles with at least 500 pages

Goal: compare two separate single-field indexes with one compound index for a query with two conditions.

#### 2.1 Write the query (tutorial question 1)

Run:

```javascript
db.books.find({ title: /^Java/, pageCount: { $gte: 500 } }, { title: 1, pageCount: 1, _id: 0 })
```

Q2.1: “At least 500” could be written with $gt or $gte. Which one matches the wording exactly, and when would the other one give a different answer?

Q2.2: The two conditions are separated by a comma. Does a book have to meet one of them or both?

#### 2.2 Measure with no extra index

Run:

```javascript
db.books.getIndexes()
let e = db.books.find({ title: /^Java/, pageCount: { $gte: 500 } }).explain("executionStats")
e.queryPlanner.winningPlan.stage
[e.executionStats.nReturned, e.executionStats.totalKeysExamined, e.executionStats.totalDocsExamined]
```

The last line prints the three numbers in one array, in the order returned, keys, docs. Record them in the results table.

#### 2.3 Scenario A: two separate indexes (tutorial question 3)

Q2.3 (Predict): With one index on title and another on pageCount, will MongoDB use the title index, the pageCount index, or both together? After running, check rejectedPlans: was your prediction right?

Run:

```javascript
db.books.createIndex({ title: 1 })
db.books.createIndex({ pageCount: 1 })
let e = db.books.find({ title: /^Java/, pageCount: { $gte: 500 } }).explain("executionStats")
e.queryPlanner.winningPlan
[e.executionStats.nReturned, e.executionStats.totalKeysExamined, e.executionStats.totalDocsExamined]
e.queryPlanner.rejectedPlans.map(p => p.inputStage.indexName)
```

The last line lists the index used by each plan that lost.

Q2.4: Which condition does the winning index check, and where in the winning plan is the other condition checked? Why there?

Q2.5: Compare totalDocsExamined with nReturned. If they differ, what happened to the extra documents?

#### 2.4 Optional: why did that index win?

MongoDB runs each candidate plan for a short trial and keeps the one that makes the most progress. This line shows the trial:

```javascript
db.books.find({ title: /^Java/, pageCount: { $gte: 500 } }).explain("allPlansExecution").executionStats.allPlansExecution.map(p => ({ index: p.executionStages.inputStage.indexName, works: p.executionStages.works, advanced: p.executionStages.advanced, isEOF: p.executionStages.isEOF }))
```

advanced is how many results a plan produced during the trial, and isEOF: 1 means it finished. Then force MongoDB to use the pageCount index with hint(), which is for experiments only:

```javascript
let h = db.books.find({ title: /^Java/, pageCount: { $gte: 500 } }).hint({ pageCount: 1 }).explain("executionStats")
[h.executionStats.nReturned, h.executionStats.totalKeysExamined, h.executionStats.totalDocsExamined]
```

Q2.6: Using the trial results and the forced plan’s numbers, explain why the planner rejected the index it did not choose.

#### 2.5 Scenario B: one compound index (tutorial questions 2 and 3)

Q2.7 (Predict): With a single index on { title: 1, pageCount: 1 }, which of the three numbers do you expect to change compared with Scenario A?

Run:

```javascript
db.books.dropIndexes()
db.books.createIndex({ title: 1, pageCount: 1 })
let e = db.books.find({ title: /^Java/, pageCount: { $gte: 500 } }).explain("executionStats")
e.queryPlanner.winningPlan.inputStage.indexBounds
[e.executionStats.nReturned, e.executionStats.totalKeysExamined, e.executionStats.totalDocsExamined]
```

**Hint for Q2.4, Q2.5, Q2.8 and Q2.9:** for each index entry, see whether design A and design B open the book and whether they keep it, then check the totals at the bottom.

![Which books design A and design B fetch and keep](images/Week9/05_entry_by_entry.png)

Q2.8: Compare the numbers with Scenario A (tutorial question 4): which changed and which stayed the same? How does an entry that holds both the title and the page count let MongoDB skip opening some documents?

Q2.9: The title condition is a range: every title from “Java” to the end of the “Java” titles. Did the pageCount part of the index reduce totalKeysExamined, totalDocsExamined, or both? Explain why.

#### 2.6 One compound index, shorter queries

Keep only the compound index and run:

```javascript
db.books.find({ title: /^Java/ }).explain("executionStats").queryPlanner.winningPlan
db.books.find({ pageCount: { $gte: 500 } }).explain("executionStats").queryPlanner.winningPlan
```

Q2.10: Which of these two queries can use the compound index, and why? Hint: the leftmost-prefix rule for MySQL composite indexes in Week 2.

#### 2.7 Extra: does field order matter?

Run:

```javascript
db.books.dropIndexes()
db.books.createIndex({ pageCount: 1, title: 1 })
let e = db.books.find({ title: /^Java/, pageCount: { $gte: 500 } }).explain("executionStats")
[e.executionStats.nReturned, e.executionStats.totalKeysExamined, e.executionStats.totalDocsExamined]
```

**Hint for Q2.11:** each bar is one index’s 431 entries in sorted order, drawn to scale. Compare where the matches sit in each bar, and how much of each bar MongoDB has to visit.

![Where the matches sit with title first and with pageCount first](images/Week9/06_field_order.png)

Q2.11: Same two fields, opposite order. Which order reads fewer keys, and why? Use the number of books that start with “Java” and the number with 500 or more pages in your answer.

#### 2.8 Clean up

```javascript
db.books.dropIndexes()
```

### Exercise 3. Titles of PUBLISH books, as a covered query

Goal: make MongoDB answer a query from the index alone.

#### New tool: the plan() helper

In Step 0 and Exercises 1 and 2 you found each field of the explain() output yourself. Now that you know where they are, this helper saves time: it prints the winning plan’s stages and the three numbers on one short line.

Run this once. It lasts until you close mongosh; paste it again after reconnecting.

```javascript
function plan(e) { let s = e.queryPlanner.winningPlan, a = []; while (s) { a.push(s.stage + (s.indexName ? "(" + s.indexName + ")" : "")); s = s.inputStage } const x = e.executionStats; return { plan: a.join(" > "), nReturned: x.nReturned, keys: x.totalKeysExamined, docs: x.totalDocsExamined } }
```

How it works: it starts at queryPlanner.winningPlan and follows each inputStage down to the innermost stage. It writes the stage names from the outside in, joined by >, adding the index name in brackets where there is one. It then copies nReturned, totalKeysExamined (as keys) and totalDocsExamined (as docs) from executionStats.

Use it by wrapping any `explain("executionStats")` call. Check it on the practice query from step 0.5; you should get the same stage and numbers as in your answer to QS.3:

```javascript
plan(db.books.find({ status: "MEAP" }).explain("executionStats"))
```

The plan value is already in the form the results table asks for, so you can copy it straight across. mongosh prints a long result over several lines; the values are the same.

#### 3.1 Write the query (tutorial question 1)

Run:

```javascript
db.books.find({ status: "PUBLISH" }, { title: 1, _id: 0 })
```

mongosh shows the first 20 results; type `it` for the next 20.

Q3.1: Why does this projection say _id: 0? What would MongoDB return if you left it out?

#### 3.2 Measure with no extra index

Run:

```javascript
db.books.getIndexes()
plan(db.books.find({ status: "PUBLISH" }, { title: 1, _id: 0 }).explain("executionStats"))
```

Q3.2: Look back at your answer to QS.1. When most books match the filter, how much work can any index save on finding them?

#### 3.3 Index the filter field (tutorial question 2)

Run:

```javascript
db.books.createIndex({ status: 1 })
plan(db.books.find({ status: "PUBLISH" }, { title: 1, _id: 0 }).explain("executionStats"))
```

Q3.3: Which stages do you see, from the inside out?

Q3.4: Is there a FETCH stage? If so, what does MongoDB still need from each document?

#### 3.4 Make it covered (tutorial question 3)

A query is covered when everything it filters on and everything it returns is stored in one index.

Q3.5 (Predict): Which index would store everything this query needs?

Run:

```javascript
db.books.dropIndexes()
db.books.createIndex({ status: 1, title: 1 })
plan(db.books.find({ status: "PUBLISH" }, { title: 1, _id: 0 }).explain("executionStats"))
```

**Hint for Q3.3, Q3.4 and Q3.6:** the same query with three different indexes. Look at the middle column: which plans have to open documents, and why?

![Only status_1_title_1 answers without opening a document](images/Week9/07_covered_query.png)

Q3.6: Which stages do you see now, and what is totalDocsExamined? What does that tell you about where the titles came from?

Q3.7: Write the checklist for a covered query in your own words.

#### 3.5 Compare covered and non-covered plans (tutorial question 4)

Keep `{ status: 1, title: 1 }` and change only the projection. Each line prints the plan and its three numbers; for each one, note whether a FETCH stage appears and what docs is.

```javascript
plan(db.books.find({ status: "PUBLISH" }, { title: 1, _id: 0 }).explain("executionStats"))
plan(db.books.find({ status: "PUBLISH" }, { title: 1 }).explain("executionStats"))
plan(db.books.find({ status: "PUBLISH" }, { title: 1, pageCount: 1, _id: 0 }).explain("executionStats"))
plan(db.books.find({ status: "PUBLISH" }).explain("executionStats"))
plan(db.books.find({ status: "PUBLISH" }, { _id: 1 }).explain("executionStats"))
```

Then run the covered query itself again:

```javascript
db.books.find({ status: "PUBLISH" }, { title: 1, _id: 0 })
```

Q3.8: Which of the five is covered? For each of the others, what stops it from being covered? Which index would make the { _id: 1 } query covered?

Q3.9: What do you notice about the order of the titles in the last result, and why?

Q3.10: In your group project, which page or report shows only two or three fields and could become a covered query?

**Tip:** another way to compare the two plans is to keep both indexes. The planner picks the covered plan on its own; hint() then forces the one that opens documents:

```javascript
db.books.createIndex({ status: 1 })
plan(db.books.find({ status: "PUBLISH" }, { title: 1, _id: 0 }).explain("executionStats"))
plan(db.books.find({ status: "PUBLISH" }, { title: 1, _id: 0 }).hint({ status: 1 }).explain("executionStats"))
```

#### 3.6 Clean up

```javascript
db.books.dropIndexes()
```

### Exercise 4. PUBLISH books ordered by publishedDate

Goal: see the cost of an in-memory sort, and find an index that returns the books already in order.

#### 4.1 Write the query (tutorial question 1)

The full query is `db.books.find({ status: "PUBLISH" }).sort({ publishedDate: 1 })`. To make the result easier to read, this version shows only two fields and the first 12 books. Run:

```javascript
db.books.find({ status: "PUBLISH" }, { title: 1, publishedDate: 1, _id: 0 }).sort({ publishedDate: 1 }).limit(12)
```

Q4.1: Does 1 give the oldest or the newest books first? How would you get the other order?

Q4.2: Look at the first books in the list. What is unusual about them, and why do they come first? Use your answer to QS.2. How would you change the filter to leave them out?

#### 4.2 Measure with no extra index

Run:

```javascript
db.books.getIndexes()
plan(db.books.find({ status: "PUBLISH" }).sort({ publishedDate: 1 }).explain("executionStats"))
db.books.find({ status: "PUBLISH" }).sort({ publishedDate: 1 }).explain().queryPlanner.winningPlan.memLimit
```

Read the plan from the inside out. If it starts with SORT, the last line prints that stage’s memLimit: the most memory, in bytes, a sort may use.

Q4.3: SORT is called a blocking stage. Why can a sort not return its first book until it has read every matching book?

#### 4.3 Index the filter field only

Q4.4 (Predict): With an index on status, will the plan still need a SORT stage?

Run:

```javascript
db.books.createIndex({ status: 1 })
plan(db.books.find({ status: "PUBLISH" }).sort({ publishedDate: 1 }).explain("executionStats"))
db.books.find({ status: "PUBLISH" }).sort({ publishedDate: 1 }).explain("executionStats").executionStats.executionStages
```

In executionStages, look for totalDataSizeSorted and usedDisk.

Q4.5: Was your prediction right? Explain it using the order in which this index hands over the PUBLISH books.

#### 4.4 Index the filter and the sort field (tutorial questions 2 and 3)

Q4.6 (Predict): What must an index hold, and in which field order, so that the PUBLISH books come out already sorted by date?

Run:

```javascript
db.books.dropIndexes()
db.books.createIndex({ status: 1, publishedDate: 1 })
plan(db.books.find({ status: "PUBLISH" }).sort({ publishedDate: 1 }).explain("executionStats"))
```

**Hint for Q4.5, Q4.7 and Q4.9:** the same query with two different indexes. Compare the order in which the books arrive from each index, and what MongoDB has to do before it can return the first one.

![With publishedDate in the index, the SORT stage disappears](images/Week9/08_sort_vs_index.png)

Q4.7: Compare the plan and the three numbers with step 4.3. Which stage, if any, is gone? Did the numbers shrink, and if not, what did the new index improve?

Q4.8: The lecture’s ESR rule orders index fields as Equality, Sort, Range. Which letters does this index use, and for which fields?

#### 4.5 Try this: where index order really pays

Keep the same index and run:

```javascript
plan(db.books.find({ status: "PUBLISH" }).sort({ publishedDate: 1 }).limit(5).explain("executionStats"))
db.books.find({ status: "PUBLISH" }).sort({ publishedDate: -1 }).explain("executionStats").queryPlanner.winningPlan
```

Q4.9: With limit(5), how many keys and documents were read? Could a plan with a SORT stage stop that early? Use your answer to Q4.3.

Q4.10: Does a newest-first sort need a second index? Look for direction in the last plan.

#### 4.6 Extra: swap the field order

Run:

```javascript
db.books.dropIndexes()
db.books.createIndex({ publishedDate: 1, status: 1 })
plan(db.books.find({ status: "PUBLISH" }).sort({ publishedDate: 1 }).explain("executionStats"))
```

Q4.11: Does this order need a SORT stage? Compare its keys and documents with step 4.4: which index is better for this query, and why?

#### 4.7 Clean up

```javascript
db.books.dropIndexes()
db.books.getIndexes()
```

Only the `_id_` index should be left.

### Record your results

Fill in one row each time you run explain("executionStats"). Write the winning plan as its stages from the outermost to the innermost, separated by >; from Exercise 3 on, copy the plan value that plan() prints. A finished table like this is the before-and-after evidence your group project needs for each frequent query.

| Exercise | Step | Indexes present (besides _id_) | Winning plan | nReturned | totalKeysExamined | totalDocsExamined |
|---|---|---|---|---|---|---|
| 1 | 1.2 | none | | | | |
| 1 | 1.4 | `{ title: 1 }` | | | | |
| 2 | 2.2 | none | | | | |
| 2 | 2.3 | `{ title: 1 }` and `{ pageCount: 1 }` | | | | |
| 2 | 2.4 | same, with `hint({ pageCount: 1 })` | | | | |
| 2 | 2.5 | `{ title: 1, pageCount: 1 }` | | | | |
| 2 | 2.7 | `{ pageCount: 1, title: 1 }` | | | | |
| 3 | 3.2 | none | | | | |
| 3 | 3.3 | `{ status: 1 }` | | | | |
| 3 | 3.4 | `{ status: 1, title: 1 }` | | | | |
| 4 | 4.2 | none | | | | |
| 4 | 4.3 | `{ status: 1 }` | | | | |
| 4 | 4.4 | `{ status: 1, publishedDate: 1 }` | | | | |
| 4 | 4.6 | `{ publishedDate: 1, status: 1 }` | | | | |

### Wrap-up questions

QW.1: For each exercise, write one sentence: what was wasteful in the plan before, and what did the index change?

QW.2: Which saves more work: reading fewer index keys, or opening fewer documents? Use your answers to Q2.5 and Q2.8.

QW.3: Every extra index slows down inserts, updates and deletes. How would you decide which indexes your group project really needs?

### Stuck? Quick checks

Most problems in this lab come from a leftover index or from reading the wrong part of explain(). Run `db.books.getIndexes()` first, every time.

| If you see | Check this |
|---|---|
| Your numbers differ from a classmate’s | `db.books.countDocuments()` should match the original file (step 0.2), and `db.books.getIndexes()` should show only the indexes the step asks for |
| No executionStats section in the output | You used `.explain()`; use `.explain("executionStats")` |
| The prompt is not `rmit>` | Run `use rmit` (or the database you imported into) |
| A query returns nothing and shows no error | Check field names and capitals: pageCount, publishedDate, "PUBLISH" |
| `MongoServerError[BadValue]: hint provided does not correspond to an existing index` | The index you hinted does not exist yet; create it first |
| `MongoServerError[InvalidOptions]: cannot drop _id index` | You tried to drop `_id_`; it can never be dropped. Use `db.books.dropIndexes()` |
| mongoimport is not recognised | Run it in a terminal, not inside mongosh, or import with Compass |
| A long output is hard to read | Store it with `let e = ...` and print one field at a time, as in step 0.5; from Exercise 3, wrap it in `plan()` instead |

## Further Reading

- [books.json (dataset on GitHub)](https://github.com/TomHuynhSG/ISYS2099-ISYS3434-database-applications/blob/main/dataset/books.json)
