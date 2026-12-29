# Week 8 Tutorials

## Preparation

Import the following JSON files into your MongoDB database: students.json, products.json, and components.json

## Exercise 1: Working with embedded documents

1. Find the students who score more than 99 on any type of work.
2. Find the students who score more than 99 on "homework".
3. Find the students who score more than 90 on all types of work.
4. Add the field "grade": "excellent" to the first element of the "scores" array with a score of at least 80. Do this for one student only.
5. Add { score: 100, type: "overall" } to the end of the "scores" array for the student whose _id = 0.
6. Remove the last element of the "scores" array for the student whose _id = 0.

Note: to remove a field, use the unset operator.

## Exercise 2: Using the aggregation pipeline

Use the "products" and "components" collections for the first two tasks, and use the "students" collection for the last task

1. Display all products and their related components.
2. Use one pipeline with the "products" and "components" collections:
   - Calculate the total price of all components belonging to each product.
   - Sort the products by total price in descending order.
   - Return only the product id, name, and total price.

Note: after using $lookup to link "products" and "components", you can use $unwind to deconstruct the array result to output a document for each element of the array.

3. Use one pipeline with the "students" collection:
   - Add a "total_score" field containing the sum of all scores for each student.
   - Keep only documents whose "total_score" is >= 200.
   - Sort by "total_score" in descending order.
   - Keep only the _id, name, and "total_score" fields.
   - Return a maximum of 5 documents.

## Student Guide

### How to use this guide

This guide walks you through every Week 8 tutorial exercise, one step at a time. It gives you the script to run, but not the output: your own screen gives you that. After each step, answer its questions before you move on.

For every step:

1. **Try first.** Write your own query before you look at the script.
2. **Predict.** Guess how many documents will come back, or what will change. Write your guess down.
3. **Run.** Paste the script into mongosh and press Enter. When a script has several lines, run them one at a time.
4. **Compare.** Was your prediction right? If not, why not?
5. **Answer.** Answer the step's questions in your own words, and discuss them with a classmate.

A few rules that save time:

- Codes such as Q1.4 number this guide's questions. "Question 4" means question 4 of the official exercise.
- `rmit>` is the mongosh prompt. Never type it as part of a command.
- MongoDB is case-sensitive: `students` and `Students` are different collections, and `"homework"` and `"Homework"` are different values.
- Field names with a dot, such as `"scores.score"`, always need quotes.
- Press the up arrow to bring back your last command, so you can fix a typo without retyping it.
- Hints 1 to 9 are diagrams with ? marks. Copy them into your notes and replace each ? as you work.
- Exercise 1 questions 4 to 6 change your data. If something goes wrong, the reset block in "Stuck? Quick checks" at the end puts it back.

### Before you start: set up and meet the data

You need the MongoDB server, mongosh and Compass from Week 7, and three new collections in your rmit database. Hint 1 shows the route you will take through the nine questions.

**Hint 1 · the nine questions and the idea each one practises**

Each row builds on the one before: first you read inside an array, then you change it, then you combine collections with a pipeline.

![Route through the nine tutorial questions](images/Week8/01_tutorial_route.png)

Import the files (skip this if you did it after Week 7):

1. Download students.json, products.json and components.json from the links under Preparation at the top of this page. On GitHub, click Raw before saving, so you save JSON and not a web page.
2. In Compass, select rmit, choose Create Collection and name it students.
3. Open students, choose ADD DATA → Import JSON or CSV file, select students.json, check the type is JSON, and click Import.
4. Repeat steps 2 and 3 for products and components.

#### Step S.1: Open the shell and check where you are

In your terminal, start the shell:

```bash
mongosh
```

Then, inside mongosh, switch to your database and list its collections:

```javascript
use rmit
show collections
```

QS.1 What does your prompt show after use rmit? Why is it worth checking the prompt before you run any query?

#### Step S.2: Check the import

```javascript
db.students.countDocuments()
db.products.countDocuments()
db.components.countDocuments()
```

Checkpoint: the counts must be 200, 2 and 5. If they are not, see "Stuck? Quick checks" before you go on.

QS.2 A classmate gets 400 for students. What probably happened, and how could they fix it?

#### Step S.3: Look at one student

```javascript
db.students.findOne()
db.students.countDocuments({ scores: { $size: 3 } })
```

**Hint 2 · fill in the left panel in Step S.3 and the right panel in Step S.4**

![Shapes of the students, components and products collections](images/Week8/02_collection_shapes.png)

QS.3 What kind of value is scores: a number, a single sub-document, or an array of sub-documents? Fill in the left panel of Hint 2.

QS.4 Inside each score, which key comes first, score or type? You will need this in question 5.

QS.5 What does the second count tell you about every student?

#### Step S.4: Look at the products and components

```javascript
db.products.find()
db.components.find({}, { name: 1, price: 1, for: 1 })
```

QS.6 Which field in components points at products? It comes in three different shapes across the five components: what are they? Fill in the right panel of Hint 2.

QS.7 Some for values name phones that are not in products. Did MongoDB stop anyone storing them? What would a MySQL foreign key have done?

QS.8 Use the four-question decision guide from lecture slide 7. Why are the scores embedded, but the components referenced?

### Exercise 1: working with embedded documents

Questions 1 to 3 ask three different questions about the same scores array: does any score pass, does one score pass two tests, and does every score pass? Each needs a different filter. Questions 4 to 6 then change elements inside the array.

#### Step 1.1 (question 1): Students who score more than 99 on any type of work

Hint: `"scores.score"` means "go into scores, then into each element's score". With one condition, a dotted path checks every element for you.

Script:

```javascript
db.students.find({ "scores.score": { $gt: 99 } }, { name: 1 })
db.students.countDocuments({ "scores.score": { $gt: 99 } })
```

Try this: the positional projection `"scores.$"` shows only the score that matched.

```javascript
db.students.find({ "scores.score": { $gt: 99 } }, { name: 1, "scores.$": 1 })
```

Q1.1 How many students match? Why does _id appear when you only asked for name?

Q1.2 In the Try this output, which type of work passed for each student? Count how many of them are homework, and write the number down: Step 1.2 uses it.

Q1.3 Why must "scores.score" be in quotes when name needs none?

#### Step 1.2 (question 2): Students who score more than 99 on homework

This question has two conditions on a score: its type is homework, and its value is above 99. Try writing your own query first, then run both scripts below and compare them.

Script A, the version most people write first: two dotted conditions.

```javascript
db.students.find({ "scores.type": "homework", "scores.score": { $gt: 99 } }, { name: 1 })
```

Script B, with `$elemMatch`:

```javascript
db.students.find({ scores: { $elemMatch: { type: "homework", score: { $gt: 99 } } } }, { name: 1 })
```

Hint: inside `$elemMatch`, field names are relative to one element. Write type and score, not scores.type.

Try this: show the element that matched in Script B.

```javascript
db.students.find({ scores: { $elemMatch: { type: "homework", score: { $gt: 99 } } } }, { name: 1, "scores.$": 1 })
```

**Hint 3 · one made-up student, two tests, three elements**

![Whether both tests land on the same score element](images/Week8/03_same_element_tests.png)

Fill in Hint 3 before you answer Q1.5. Then find a real student from Script A who behaves like Student X.

Q1.4 Compare Script A's list with your list from Step 1.1. What do you notice? (Hint: does every student have a homework score?)

Q1.5 Pick a student who appears in Script A but not in Script B. Using Hint 3, explain which of their elements passed each test.

Q1.6 Write the rule in your own words: when is dot notation enough, and when do you need $elemMatch? Does your Script B count match the number you wrote down for Q1.2?

#### Step 1.3 (question 3): Students who score more than 90 on all types of work

MongoDB has no "for all" operator, so you flip the question: "every score is above 90" means the same as "no score is 90 or below". Study Hint 4 before you run anything.

**Hint 4 · three made-up students, three questions about their scores**

![Any score versus every score for three students](images/Week8/04_any_vs_every.png)

Predict first: in the lecture you voted on how many of the 200 students pass (0, 1, 10 or 73). Write down your vote.

Script A, the version that checks "any":

```javascript
db.students.countDocuments({ "scores.score": { $gt: 90 } })
```

Script B, "no score is 90 or below":

```javascript
db.students.find({ scores: { $not: { $elemMatch: { score: { $lte: 90 } } } } }, { name: 1 })
```

Then run Script B again without the projection, to see all the scores of the student or students it returns:

```javascript
db.students.find({ scores: { $not: { $elemMatch: { score: { $lte: 90 } } } } })
```

Try this: two other ways to write the same question. Predict whether they agree with Script B, then run them.

```javascript
db.students.find({ "scores.score": { $not: { $lte: 90 } } }, { name: 1 })
db.students.find({ $expr: { $gt: [ { $min: "$scores.score" }, 90 ] } }, { name: 1 })
```

Q1.7 Why is Script A's count so much bigger than Script B's? Which question does Script A really answer?

Q1.8 Read Script B from the inside out. What does the $elemMatch part find, and what does $not then keep? Fill in Hint 4.

Q1.9 Do the two Try this versions agree with Script B? The $min version is close to which SQL idea?

#### Step 1.4 (question 4): Add "grade": "excellent" to the first score of at least 80, for one student

The positional operator `$` stands for "the element my filter matched". This step uses student _id 4; the question allows any one student.

Step 1.4a: look before you change. Copy student 4's three scores into Hint 5, and predict which element should get the grade.

```javascript
db.students.findOne({ _id: 4 })
```

**Hint 5 · how $ turns into a real index for student 4**

![Which element the positional operator points at](images/Week8/05_positional_operator.png)

Step 1.4b: predict, then run. This update has no condition on scores in its filter. What do you think will happen?

```javascript
db.students.updateOne({ _id: 4 }, { $set: { "scores.$.grade": "excellent" } })
```

Step 1.4c: the update with an array condition in the filter.

```javascript
db.students.updateOne({ _id: 4, "scores.score": { $gte: 80 } }, { $set: { "scores.$.grade": "excellent" } })
```

Step 1.4d: check the result.

```javascript
db.students.findOne({ _id: 4 })
```

Try this: run Step 1.4c a second time and read matchedCount and modifiedCount in the reply.

Optional: remove the grade again. The tutorial's note says to remove a field with `$unset`. Here it removes one field inside one element:

```javascript
db.students.updateOne({ _id: 4, "scores.grade": "excellent" }, { $unset: { "scores.$.grade": "" } })
```

Q1.10 What happened in Step 1.4b, and did anything change? What does $ need from the filter?

Q1.11 After Step 1.4c, which element got the grade, and which number did $ stand for? Fill in Hint 5.

Q1.12 When you ran Step 1.4c a second time, what were matchedCount and modifiedCount? Why is that not an error, and why does the question ask for updateOne rather than updateMany?

#### Step 1.5 (question 5): Add { score: 100, type: "overall" } to the end of student 0's scores

Run this step once only: every run adds another copy. Fill in the middle row of Hint 6 from your output.

**Hint 6 · student 0's scores array before Step 1.5, after Step 1.5 and after Step 1.6**

![What $push adds and what $pop removes](images/Week8/06_push_and_pop.png)

```javascript
db.students.updateOne({ _id: 0 }, { $push: { scores: { score: 100, type: "overall" } } })
db.students.findOne({ _id: 0 })
```

Q1.13 Where in the array did $push put the new score, and how many scores does student 0 have now?

Q1.14 The script writes score before type, as the data does (QS.4). Why does key order matter if someone later uses $addToSet to avoid duplicates? (Lecture slide 21.)

#### Step 1.6 (question 6): Remove the last element of student 0's scores

Run this step once only too, and check the array afterwards. Fill in the last row of Hint 6.

```javascript
db.students.updateOne({ _id: 0 }, { $pop: { scores: 1 } })
db.students.findOne({ _id: 0 })
```

Q1.15 Which element did $pop: 1 remove? Which one would $pop: -1 have removed?

Q1.16 What would happen if you ran Step 1.6 twice? $pop removes by position: which operator removes the "overall" score by its value instead, wherever it sits?

Before Exercise 2: if student 0 does not have exactly three scores now (exam, quiz, homework), run the reset block in "Stuck? Quick checks".

### Exercise 2: using the aggregation pipeline

Every answer in Exercise 2 is an `aggregate([ ... ])` call: an ordered list of stages, where each stage's output is the next stage's input. Build each pipeline one stage at a time, and run it after every new stage.

#### Step 2.1 (question 1): Display all products and their related components

`$lookup` joins another collection. It has four parts:

| Part | Value here | Meaning |
|---|---|---|
| `from` | `"components"` | the other collection |
| `localField` | `"_id"` | the field in the documents flowing through (products) |
| `foreignField` | `"for"` | the field in the other collection |
| `as` | `"components"` | the name of the new array field |

Before you run it, use the for values from Step S.4 to draw the join in Hint 7.

**Hint 7 · copy it and draw the join lines yourself before you run the lookup**

![Products and components to be joined](images/Week8/07_lookup_join.png)

Script:

```javascript
db.products.aggregate([
  { $lookup: { from: "components", localField: "_id", foreignField: "for", as: "components" } }
])
```

The output is long. This version keeps only names and prices, so it is easier to read:

```javascript
db.products.aggregate([
  { $lookup: { from: "components", localField: "_id", foreignField: "for", as: "components" } },
  { $project: { name: 1, "components.name": 1, "components.price": 1 } }
])
```

Try this: join from the other side, starting from the components.

```javascript
db.components.aggregate([
  { $lookup: { from: "products", localField: "for", foreignField: "_id", as: "products" } },
  { $project: { name: 1, "products.name": 1 } }
])
```

Q2.1 How many components does each phone get? Do they match the lines you drew in Hint 7?

Q2.2 Two components store for as a string, not an array. Did $lookup still match them? In the Try this, what happened to AC3 Case Green, and what kind of SQL join does that make $lookup?

Q2.3 Change from: "components" to from: "component" and run it again. Did you get an error? What would you check first when every joined array comes back empty?

#### Step 2.2 (question 2): Total price of each product's components, sorted, three fields only

You will build this pipeline in three steps: join, unwind, then group. Before each step, predict how many documents will come out, and write it in Hint 8.

**Hint 8 · predict the count after each stage of question 2**

![Document count after each stage of question 2](images/Week8/08_q2_stage_counts.png)

Step 2.2a: add `$unwind` and look at what flows out. The `$project` here only makes the output easier to read; it is not part of the answer.

```javascript
db.products.aggregate([
  { $lookup: { from: "components", localField: "_id", foreignField: "for", as: "components" } },
  { $unwind: "$components" },
  { $project: { name: 1, "components.name": 1, "components.price": 1 } }
])
```

Step 2.2b: count instead of looking. `$count` turns the stream into one document with the number of documents that reached it.

```javascript
db.products.aggregate([
  { $lookup: { from: "components", localField: "_id", foreignField: "for", as: "components" } },
  { $unwind: "$components" },
  { $count: "n" }
])
```

Step 2.2c: the full answer. Group back to one document per phone, sort, and keep three fields.

```javascript
db.products.aggregate([
  { $lookup: { from: "components", localField: "_id", foreignField: "for", as: "components" } },
  { $unwind: "$components" },
  { $group: { _id: "$_id", name: { $first: "$name" }, total_price: { $sum: "$components.price" } } },
  { $sort: { total_price: -1 } },
  { $project: { _id: 1, name: 1, total_price: 1 } }
])
```

Try this: predict, then run each change to Step 2.2c on its own.

1. Delete `name: { $first: "$name" },` from the `$group` stage.
2. Put the name back, then delete the whole `$unwind` stage.
3. A different full answer, with no `$unwind` at all:

```javascript
db.products.aggregate([
  { $lookup: { from: "components", localField: "_id", foreignField: "for", as: "components" } },
  { $project: { name: 1, total_price: { $sum: "$components.price" } } },
  { $sort: { total_price: -1 } }
])
```

Q2.4 How many documents came out of $unwind, and why exactly that number? What is components now: an array, or one sub-document?

Q2.5 What is each phone's total? Check one by hand with the prices in Hint 7.

Q2.6 In the Try this, what happened to name in change 1, and to the totals in change 2? Neither raised an error: explain each. Why does change 3 still work without $unwind?

#### Step 2.3 (question 3): Rank students by total score, in one pipeline

Each of the question's five sub-tasks is one stage, and the stages must run in that order. Predict the document count after each stage in Hint 9 before you run it.

**Hint 9 · predict the count after each stage of question 3**

![Document count after each stage of question 3](images/Week8/09_q3_stage_counts.png)

| Sub-task | Stage |
|---|---|
| 1. Add a total_score field, the sum of all scores | `$addFields` |
| 2. Keep totals of at least 200 | `$match` |
| 3. Sort by total, highest first | `$sort` |
| 4. Keep only _id, name and total_score | `$project` |
| 5. Return at most 5 documents | `$limit` |

Step 2.3a: add the total, and look at one document. The `$limit: 1` is only for checking.

```javascript
db.students.aggregate([
  { $addFields: { total_score: { $sum: "$scores.score" } } },
  { $limit: 1 }
])
```

Step 2.3b: filter, then count before you go further.

```javascript
db.students.aggregate([
  { $addFields: { total_score: { $sum: "$scores.score" } } },
  { $match: { total_score: { $gte: 200 } } },
  { $count: "n" }
])
```

Step 2.3c: the full answer. Replace `$count` with the last three stages.

```javascript
db.students.aggregate([
  { $addFields: { total_score: { $sum: "$scores.score" } } },
  { $match: { total_score: { $gte: 200 } } },
  { $sort: { total_score: -1 } },
  { $project: { _id: 1, name: 1, total_score: 1 } },
  { $limit: 5 }
])
```

Try this:

1. Move `{ $limit: 5 }` so it comes straight after `$match`, before `$sort`. Predict, then run.
2. In Step 2.3c, change the `$project` to `{ $project: { _id: 1, name: 1, total_score: { $round: [ "$total_score", 2 ] } } }` for neater numbers.

Q2.7 In Step 2.3a, how did $sum get one number out of three scores? Is that the same job $sum did in $group in Step 2.2?

Q2.8 Read the names in your top five carefully. If two names were the same, how could you tell whether they are one student or two, and why does the question ask for _id as well as name?

Q2.9 With $limit before $sort, did you get the same five students? Why does stage order matter in a pipeline? Which sub-task would break if $project came straight after $addFields, and kept only _id and name?

### Check your understanding

Answer these without running anything. If you are unsure, go back to the questions named in brackets.

QR.1 A classmate wants everyone who failed the exam and writes `{ "scores.type": "exam", "scores.score": { $lt: 50 } }`. Explain why this returns too many students, write the correct filter, and say how you would ask for students who scored below 50 on every type of work. (See Q1.4 to Q1.8.)

QR.2 Explain what `$` means in `"scores.$.grade"`, and why `updateOne({ _id: 4 }, ...)` alone fails with it. Then compare `$push`, `$pop` and `$pull`: which adds, which removes by position, and which removes by condition? (See Q1.10 to Q1.16.)

QR.3 `$lookup` keeps a document that has no matches, but `$unwind` then drops it. Use that to explain what would happen in question 2 to a phone that no component fits, and give one way to keep it with a total of 0. Finally, name two ways a pipeline can return a wrong or empty result with no error. (See Q2.2, Q2.4, Q2.6 and Q2.9.)

### Stuck? Quick checks

- **A query returns nothing and gives no error.** Check that the prompt says `rmit>`, that collection and field names are spelt exactly (case matters), and that text values such as "homework" are spelt exactly.
- **The import counts are wrong.** 0 means the wrong database or a misspelt collection. Double the expected count means the file was imported twice: run `db.students.drop()` (or the matching collection) and import once more. If Compass cannot read the file, you saved the GitHub page instead of the Raw JSON.
- **A total is 0, or a field is missing after $group.** Check every field name inside a stage starts with `$`, such as `"$components.price"`, and that `$group` carries the fields you need with an accumulator such as `$first`.
- **Every joined array is empty.** Check from, localField and foreignField for spelling, and that the values have the same type on both sides.

Error messages you may meet:

| You see | It usually means |
|---|---|
| `ReferenceError: components is not defined` | A value in a stage has no quotes: write `from: "components"` |
| `a group specification must include an _id` | `$group` has no `_id` |
| `Unrecognized pipeline stage name` | A stage name is misspelt, such as `$mach` |
| `path option to $unwind stage should be prefixed with a '$'` | Write `$unwind: "$components"`, with the `$` inside the quotes |
| `The positional operator did not find the match needed from the query.` | `"scores.$"` was used, but the filter has no condition on scores |

**Reset block.** Questions 4 to 6 change students 4 and 0. These four statements put both back, and also repair a grade added to many students, an "overall" score pushed twice, or `$pop` run twice. They are safe to run at any time.

```javascript
db.students.updateMany({ "scores.grade": { $exists: true } }, { $unset: { "scores.$[].grade": "" } })
db.students.updateMany({}, { $pull: { scores: { type: "overall" } } })
db.students.updateOne({ _id: 0 }, { $set: { scores: [ { score: 1.463179736705023, type: "exam" }, { score: 11.78273309957772, type: "quiz" }, { score: 35.8740349954354, type: "homework" } ] } })
db.students.updateOne({ _id: 4 }, { $set: { scores: [ { score: 78.68385091304332, type: "exam" }, { score: 90.2963101368042, type: "quiz" }, { score: 34.41620148042529, type: "homework" } ] } })
```

For a full restart, drop the students collection and import students.json again.

If a problem remains, bring a screenshot of the error to your tutor or post it in the course Q&A discussion.

### Before Week 9

Keep your books collection from Week 7: the Week 9 tutorial uses it again, to show how an index makes queries like `db.books.find({ title: /^Java/ })` faster.

## Further Reading

- [students.json (dataset on GitHub)](https://github.com/TomHuynhSG/ISYS2099-ISYS3434-database-applications/blob/main/dataset/students.json)
- [products.json (dataset on GitHub)](https://github.com/TomHuynhSG/ISYS2099-ISYS3434-database-applications/blob/main/dataset/products.json)
- [components.json (dataset on GitHub)](https://github.com/TomHuynhSG/ISYS2099-ISYS3434-database-applications/blob/main/dataset/components.json)
- [$unset operator](https://www.mongodb.com/docs/manual/reference/operator/update/unset/)
- [$unwind stage](https://www.mongodb.com/docs/manual/reference/operator/aggregation/unwind/)
