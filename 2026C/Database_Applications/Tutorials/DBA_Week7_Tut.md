# Week 7 Tutorials

Before starting these tutorials, complete W7 - Installing MongoDB Server, Shell & Compass.

## Preparation

To practise the activities of this session, install:

MongoDB Community Server

MongoDB Shell

Note: when you install the MongoDB server, it has a built-in GUI client MongoDB Compass. Compass is easier to work with than MongoDB Shell. However, you should use MongoDB Shell in the tutorials.

## Exercise 1: Getting Started

Enter the following command to connect to your local MongoDB server from the Shell:

```bash
mongosh
```

![Connecting to the local server with mongosh](images/Week7/01_mongosh_connect.png)

Enter either command to display existing databases (the semicolon is optional):

```javascript
show dbs

show databases
```

![Output of show dbs](images/Week7/02_show_dbs.png)

There is no "create" statement. Switch to a new database using:

```javascript
use <database name>
```

To show the current database that you are working on, enter:

```javascript
db
```

![Switching to rmit and checking with db](images/Week7/03_use_and_db.png)

- Let's insert a new document. Documents are stored in collections. Documents are similar to records and collections are similar to tables in relational databases. Assume you want to maintain a list of courses. Let's insert one into the course collection

![insertOne on the course collection](images/Week7/04_insert_one.png)

Verify that the course document has been inserted by using the find() method on the course collection

![find() on the course collection](images/Week7/05_find_course.png)

As you can see, MongoDB automatically adds a field "_id" to your newly inserted document. The values in this field are always unique

Now, you should import this books collection into your database. We will use it to practice data querying statements. You can use MongoDB Compass to import it. In the left navigation, select your database, choose "Create Collection", and enter the collection name

![Create Collection dialog in Compass](images/Week7/06_create_collection.png)

Then, select your newly created collection on the left navigation, and choose Import Data from the top Collection menu item. Now, you need to browse to the JSON file, set the File Type as JSON, and click on the "Import" button to finish

![Importing books.json in Compass](images/Week7/07_import_json.png)

Run this statement in the Shell to display two book documents:

```javascript
db.books.find().limit(2)
```

![Output of db.books.find().limit(2)](images/Week7/08_books_limit_2.png)

## Exercise 2: Querying data

Write MongoDB statements to:

1. Get all book documents.
2. Get each book's title, ISBN, and number of pages.
3. Get all books whose title is "Test Driven".
4. Get all books with more than 500 pages.
5. Get all books with more than 500 but fewer than 600 pages.
6. Get all books with more than 1000 pages OR fewer than 200 pages but more than 0.
7. Get all books whose title contains "Android".
8. Write two statements: one for titles starting with "Java" and one for titles ending with "Java".
9. Get all books written by "Robi Sen".
10. Count the books in the "Java" category.

## Exercise 3: Modifying data

- Insert several new book documents into the "books" collection. Choose their fields; the documents may have different fields.
- Update one or more book documents.
- Delete one or more book documents.

The following documents can be helpful to you

- insertOne() reference
- insertMany() reference
- updateOne() reference
- updateMany() reference
- deleteOne() reference
- deleteMany() reference
- MongoDB Shell methods

## Student Guide

### How to use this guide

This guide walks you through every Week 7 tutorial exercise, one step at a time. It gives you the script to run, but not the output: your own screen gives you that. After each step, answer its questions before you move on.

For every step:

- Try first. For Exercise 2, write your own query before you look at the script.
- Predict. Guess what the output will look like, or how many documents will come back. Write your guess down.
- Run. Type or paste the script into mongosh and press Enter. When a script has several lines, run them one at a time so you can read each result.
- Compare. Was your prediction right? If not, why not?
- Answer. Answer the step's questions in your own words, and discuss them with a classmate or in the class chat.

A few rules that save time:

- Codes such as Q1.4 number this guide's questions for you to answer. "Question 4" means question 4 of the official Exercise 2.
- rmit> is the mongosh prompt you see on screen. Never type it as part of a command.
- MongoDB is case-sensitive: books and Books are different collections, and "Java" and "java" are different values.
- Press the up arrow to bring back your last command, so you can fix a typo without retyping everything.
- Keep a notes file with your predictions and answers. It is good revision for later weeks.

![Route through the tutorial](images/Week7/09_tutorial_roadmap.png)

Hint 1: Your route through the tutorial. Each of Exercise 2's ten questions practises one of six ideas.

### Before you start

You need three things working: the MongoDB server, the mongosh shell, and Compass. If any of them is missing, follow "W7 - Installing MongoDB Server, Shell & Compass" first.

![How mongosh and Compass reach the server](images/Week7/10_tools_and_data.png)

Hint 2: How mongosh and Compass reach your data on the server.

#### Setup checklist

- In a terminal (Command Prompt on Windows, Terminal on Mac), run mongosh --version.
- Run mongosh and check that it connects. Type exit to leave.
- Open Compass and connect to mongodb://localhost:27017.
- QS.1 In mongodb://127.0.0.1:27017, what does 127.0.0.1 mean, and what is 27017?
- QS.2 Hint 2 shows mongosh and Compass as clients of the server. If the server is not running, can either of them still show your data? Why or why not?
- QS.3 Hint 2 shows three levels: database, collection and document. Which MySQL idea matches each level?

### Exercise 1: Getting started

In Exercise 1 you connect to MongoDB, create a database and store your first document. Then you import the books collection that Exercise 2 uses.

#### Step 1.1: Open the shell

Run (in your terminal, not inside mongosh):

```bash
mongosh
```

- Q1.1 Find the line that starts with Connecting to: which host and port does it show? Then find the two Using lines: which versions of MongoDB and mongosh are you running?
- Q1.2 Look at the prompt at the bottom. Which database are you in before you have chosen one?
- Q1.3 If you see a warning about access control, what do you think it means? Would that be acceptable on a company's production server?

#### Step 1.2: List the databases

Run:

```javascript
show dbs
```

- Q1.4 Which databases are listed, and did you create any of them?
- Q1.5 admin, config and local are created by MongoDB itself. Why would it be a bad idea to change or delete them?
- Q1.6 Is your list the same as the screenshot in the tutorial? If not, why might it differ?

#### Step 1.3: Switch to a database called rmit

Run:

```javascript
use rmit
```

- Q1.7 What changed in your prompt? MySQL needs CREATE DATABASE before you can use a database: did you need anything like that here?
- Q1.8 Predict, and write it down: if you ran show dbs right now, would rmit appear in the list? You will check your prediction in Q1.16.

#### Step 1.4: Check where you are

Run:

```javascript
db
```

- Q1.9 What does db print? A query that "returns nothing" is often run in the wrong database: why is it a good habit to check db first?

#### Step 1.5: Insert your first document

Run:

```javascript
db.course.insertOne( { code: "ISYS2099", name: "Database Applications", year: 3 } )
```

- Q1.10 The collection course did not exist before this command. What happened to it, and what does acknowledged: true tell you?
- Q1.11 You never typed an id, so where did insertedId come from? Compare yours with a classmate's: are they the same? Why or why not?
- Q1.12 In MySQL, which statements would you need to get the same result? List them.

#### Step 1.6: Read the document back

Run:

```javascript
db.course.find()
```

- Q1.13 Which field appears in the result that you did not type yourself?
- Q1.14 Is year stored as a number or as text? How can you tell from the output?
- Q1.15 Write the SQL query that does the same thing as db.course.find().

#### Step 1.7: List the databases again

Run:

```javascript
show dbs
```

Try this: run the insert from step 1.5 a second time, then read the collection again.

```javascript
db.course.insertOne( { code: "ISYS2099", name: "Database Applications", year: 3 } )
db.course.find()
```

- Q1.16 Does rmit appear now? Was your prediction in Q1.8 right? Explain in one sentence when MongoDB actually creates a database.
- Q1.17 After the Try this, how many documents are in course? Did you get an error, and which field is different between the two documents?
- Q1.18 How could you stop two documents from having the same course code? (Hint: this is a Week 9 topic.)

#### Step 1.8: Download books.json

Open books.json on GitHub.

Click Raw, then save that page as books.json.

- Q1.19 Why must you save the Raw page and not the normal GitHub page?

#### Step 1.9: Import it with Compass

- In Compass, expand your local connection and refresh it so that rmit is listed.
- Create a collection named books inside the rmit database.
- Open books, go to the Documents tab, and choose ADD DATA → Import JSON or CSV file.
- Select books.json, check that the file type is JSON, and click Import.

If you prefer the command line and have the MongoDB Database Tools installed, this command does the same job in your terminal:

```bash
mongoimport --db rmit --collection books --file books.json
```

#### Step 1.10: Check the import in mongosh

Run:

```javascript
show collections
db.books.countDocuments()
db.books.find().limit(2)
```

Checkpoint: countDocuments() must return 431. If it does not, see Stuck? Quick checks at the end of this guide before you go on.

![Fields of one book document](images/Week7/11_book_fields.png)

Hint 3: The fields of one book document, with a hint question for each. Replace each ? as you work.

- Q1.20 Which collections does rmit hold now? In the first two books, which fields hold more than one value, and what do we call that kind of field?
- Q1.21 How is publishedDate displayed: as plain text or as a special type? And who chose these small _id numbers, when step 1.5 gave you an ObjectId?
- Q1.22 Do both books have exactly the same fields? Why could that matter when you write queries?

### Exercise 2: Querying data

Make sure your prompt shows rmit> before you start. For each question, write your own query first, then run the script and compare.

#### Step 2.1: Read a find() query

Every Exercise 2 answer is one find() or countDocuments() call. Learn its parts once, and every question becomes "which part do I need to change?"

![Parts of a find() call](images/Week7/12_find_anatomy.png)

Hint 4: The parts of a find() call. Each ? is an SQL clause for you to fill in.

Use this table as your cheat sheet while you write queries:

| You want (SQL) | Write (MongoDB) |
|---|---|
| = | `{ field: value }` |
| &gt;, &gt;= | `$gt, $gte` |
| &lt;, &lt;= | `$lt, $lte` |
| &lt;&gt; | `$ne` |
| IN (a, b) | `$in: [a, b]` |
| OR | `$or: [{…}, {…}]` |
| LIKE | `/text/` |
| COUNT(*) | `countDocuments(filter)` |

- Q2.1 Fill in each ? in Hint 4 with the SQL clause that part of the example replaces. Then read the whole example aloud as one SQL query.
- Q2.2 A find() call can take two objects inside its brackets. What does each one decide? What would happen if you swapped them by mistake, and would MongoDB warn you?
- Q2.3 Inside one filter object, a comma separates two conditions. Does the comma mean AND or OR?

#### Step 2.2 (question 1): Get all book documents

Hint: an empty filter {} means "no condition". You can also leave the brackets empty.

Script:

```javascript
db.books.find()
```

Try this:

```javascript
db.books.find({}, { title: 1 })
it
```

- Q2.4 How many documents does mongosh show at once? What message appears at the end of the output, and what do you type to see the next batch?
- Q2.5 Paging through all the books would take a long time. Which command gives you the total number of books instead? (Hint: you used it in step 1.10.)
- Q2.6 Why is the Try this output easier to read? Are the books listed in _id order, is that order guaranteed, and how could you make sure they come back sorted by _id?

#### Step 2.3 (question 2): Get each book's title, ISBN and number of pages

Hint: the second object in find() lists the fields you want, each with 1.

Script:

```javascript
db.books.find({}, { title: 1, isbn: 1, pageCount: 1 })
```

Try this:

```javascript
db.books.find({}, { title: 1, isbn: 1, pageCount: 1, _id: 0 })
db.books.find({}, { title: 1, isbn: 0 })
```

- Q2.7 You asked for three fields. Which fourth field appears anyway, and what did _id: 0 change? Which of the two queries matches the SQL exactly?
- Q2.8 The last Try this line mixes 1 and 0. What happens? Write the rule in your own words.
- Q2.9 Find a book whose pageCount is 0: what might 0 mean for a real book? A few books have no isbn field at all: what do you think the projection shows for them?

#### Step 2.4 (question 3): Get all books whose title is "Test Driven"

Hint: equality is { field: value }. Text values need quotes.

Script:

```javascript
db.books.find({ title: "Test Driven" })
```

Try this: predict first, then run.

```javascript
db.books.find({ title: "test driven" })
db.books.countDocuments({ title: "Test Driven" })
```

- Q2.10 How many books come back, and who is the author? Compare this book's fields with book _id: 1: is any field missing here?
- Q2.11 What happened with the lower-case title, and did you get an error? In MySQL, WHERE title = 'test driven' usually does find the book: what is different about MongoDB?
- Q2.12 Write the SQL version of question 3. Why does countDocuments() take exactly the same filter as find()?

#### Step 2.5 (question 4): Get all books with more than 500 pages

Questions 4 to 6 use comparison operators. Before you start, study Hint 5: it shows where each operator starts and stops.

![Comparison operators on a number line](images/Week7/13_comparison_number_line.png)

Hint 5: Comparison operators on a number line. Decide whether each ? is an open or a filled circle.

Hint: an operator goes inside the field it tests: { field: { `$operator`: value } }.

Script:

```javascript
db.books.find({ pageCount: { $gt: 500 } })
db.books.countDocuments({ pageCount: { $gt: 500 } })
```

Try this:

```javascript
db.books.countDocuments({ pageCount: { $gte: 500 } })
db.books.find({ pageCount: 500 }, { title: 1, pageCount: 1 })
```

- Q2.13 How many books have more than 500 pages? Is a book with exactly 500 pages included? Use Hint 5 to explain, and fill in the ? on the `$gt` row.
- Q2.14 How many more books did `$gte` find, and does the second Try this line explain the difference? Fill in the ? on the `$gte` row of Hint 5.
- Q2.15 Which operator would you use for "at most 500 pages"?

#### Step 2.6 (question 5): Get all books with more than 500 but fewer than 600 pages

Hint: two conditions on the same field go inside one object.

Script:

```javascript
db.books.find({ pageCount: { $gt: 500, $lt: 600 } })
db.books.countDocuments({ pageCount: { $gt: 500, $lt: 600 } })
```

Try this: predict the count before you run each line.

```javascript
db.books.countDocuments({ pageCount: { $gt: 500 }, pageCount: { $lt: 600 } })
db.books.countDocuments({ $and: [ { pageCount: { $gt: 500 } }, { pageCount: { $lt: 600 } } ] })
```

- Q2.16 How many books are in this range? Find a book that appears in question 4 but not here, and explain why it is missing. (Hint: look for 600 pages.)
- Q2.17 The first Try this line writes pageCount twice. Did it give the same count as your answer to Q2.16, and did MongoDB show an error? A JavaScript object cannot hold the same key twice: which condition survived, and which was lost?
- Q2.18 Why does the `$and` version work where the repeated-key version fails?

#### Step 2.7 (question 6): Get all books with more than 1000 pages OR fewer than 200 pages but more than 0

Hint: `$or` takes an array of conditions: { `$or`: [ { … }, { … } ] }.

Script:

```javascript
db.books.find({ $or: [ { pageCount: { $gt: 1000 } }, { pageCount: { $gt: 0, $lt: 200 } } ] })
```

Try this:

```javascript
db.books.countDocuments({ $or: [ { pageCount: { $gt: 1000 } }, { pageCount: { $lt: 200 } } ] })
db.books.countDocuments({ pageCount: 0 })
```

- Q2.19 How many books match, and how many are long versus short? Why does `$or` need square brackets? Write the SQL WHERE clause for question 6 and show where its round brackets go.
- Q2.20 Without "more than 0", how much does the count grow, and where do the extra books come from? Follow the dashed line in Hint 5.
- Q2.21 What do you think pageCount: 0 really means for those books? Nothing in MongoDB stopped the data from storing it: what does that tell you about flexible schemas and data quality?

#### Step 2.8 (question 7): Get all books whose title contains "Android"

SQL's LIKE becomes a regular expression (regex) in MongoDB, written between two slashes. Hint 6 shows how the symbols ^ and $ decide where the text may appear.

![Regex anchors and the i flag](images/Week7/14_regex_anchors.png)

Hint 6: Regex anchors and the i flag. Fill in the ? marks as you work through questions 7 and 8.

Hint: a regex with no ^ or $ matches the text anywhere.

Script:

```javascript
db.books.find({ title: /Android/ }, { title: 1 })
```

Try this: predict first, then run.

```javascript
db.books.countDocuments({ title: /android/ })
db.books.countDocuments({ title: /android/i })
db.books.find({ title: "%Android%" })
```

- Q2.22 How many titles contain "Android", and where in the title does the word appear in each one? Write the SQL LIKE version of this query.
- Q2.23 Do any two books have exactly the same title? Compare their _id values: what does this tell you about which fields MongoDB keeps unique?
- Q2.24 Why do the first two Try this counts differ, and what does the i after the closing slash do? Fill in that ? in Hint 6. What is the third Try this query actually searching for?

#### Step 2.9 (question 8): Titles starting with "Java", and titles ending with "Java"

Hint: ^ means "at the start" and $ means "at the end". This question needs two queries.

Script:

```javascript
db.books.find({ title: /^Java/ }, { title: 1, _id: 0 })
db.books.find({ title: /Java$/ }, { title: 1, _id: 0 })
```

Try this:

```javascript
db.books.countDocuments({ title: /^Java\b/ })
```

- Q2.25 How many titles start with "Java", and how many end with it?
- Q2.26 Read the "starts with" list carefully. Is every one of them really a book about Java? Which titles surprised you, and why does /^Java/ match them? Answer the ? in the last row of Hint 6.
- Q2.27 In the Try this, \b means "word boundary". How did the count change, and which titles dropped out? Which answer would you give for question 8, and how would you explain your choice to a client?

#### Step 2.10 (question 9): Get all books written by "Robi Sen"

authors is an array: one field holding several values. Searching it needs no JOIN, but you must know which question your filter asks. Study Hint 7 first.

![Two filters on the same array](images/Week7/15_array_matching.png)

Hint 7: Two filters ask different questions about the same array. Predict each ? before you run the scripts.

Hint: search an array field the same way as a normal field.

Script:

```javascript
db.books.find({ authors: "Robi Sen" }, { title: 1, authors: 1, _id: 0 })
```

Try this: predict first, then run.

```javascript
db.books.find({ authors: ["Robi Sen"] }, { title: 1 })
db.books.countDocuments({ author: "Robi Sen" })
db.books.countDocuments({ authors: { $all: ["W. Frank Ableson", "Robi Sen"] } })
```

- Q2.28 How many books did Robi Sen write or co-write, and is he always the first author? In MySQL, which extra table and JOIN would you need, and why does MongoDB not need them here?
- Q2.29 Why does putting Robi Sen inside [ ] change the result? Use Hint 7 to explain, and fill in both of its ? marks.
- Q2.30 The second Try this line has a typo in the field name. Did MongoDB warn you, and why is that dangerous? What does `$all` check?

#### Step 2.11 (question 10): Count the books in the "Java" category

Hint: countDocuments(filter) takes a filter and returns a number.

Script:

```javascript
db.books.countDocuments({ categories: "Java" })
```

Try this:

```javascript
db.books.countDocuments({ categories: "java" })
db.books.find({ categories: "java" }, { title: 1, categories: 1 })
db.books.countDocuments({ categories: /^java$/i })
```

- Q2.31 How many books are in the Java category? Why is countDocuments() a better choice here than find(), and which rule from step 2.10 also applies to categories?
- Q2.32 Did the Try this find books filed under a lower-case "java"? What does that say about the data, and which count would you report to a manager?
- Q2.33 In the last Try this line, why are ^ and $ both needed? What could go wrong with /java/i alone?

#### Step 2.12: Extension for fast finishers

Script:

```javascript
db.books.find({}, { title: 1, pageCount: 1, _id: 0 }).sort({ pageCount: -1 }).limit(3)
db.books.find({}, { title: 1, pageCount: 1, _id: 0 }).limit(3).sort({ pageCount: -1 })
db.books.distinct("status")
db.books.countDocuments({ status: "MEAP" })
```

- Q2.34 What does -1 mean in sort(), and what would 1 do?
- Q2.35 The first two lines chain sort() and limit() in a different order. Do they give the same result? What does that tell you about the order in which the server applies them?
- Q2.36 What does distinct() return? Which SQL keyword does the same job?

### Exercise 3: Modifying data

In Exercise 3 you add, change and remove your own books. The scripts below are examples: change the titles, authors and other values to books you invent. Keep the _id values above 1000 so they cannot clash with the existing books, and if you change an _id, use your new value in the later steps too.

#### Step 3.1: Insert one book and let MongoDB choose the _id

Script:

```javascript
db.books.insertOne({ title: "MongoDB for Beginners", isbn: "9990000001", pageCount: 250, publishedDate: new Date("2026-11-01"), status: "MEAP", authors: ["An Nguyen"], categories: ["NoSQL", "Databases"] })
db.books.find({ title: "MongoDB for Beginners" })
```

- Q3.1 You did not give an _id. What kind of value did MongoDB create?
- Q3.2 How is publishedDate shown? Why is new Date("2026-11-01") better than the plain text "2026-11-01"?
- Q3.3 Which SQL statement does insertOne() replace?

#### Step 3.2: Insert several books, each with different fields

Script:

```javascript
db.books.insertMany([
  { _id: 1001, title: "Saigon Street Food Data", pageCount: 180, status: "PUBLISH", authors: ["Linh Tran"], categories: ["Data Science"], price: Decimal128("19.99") },
  { _id: 1002, title: "Learning mongosh in 7 Days", status: "MEAP", authors: ["Minh Le", "Hoa Pham"], categories: ["NoSQL"], tags: ["beginner", "shell"] },
  { _id: 1003, title: "Graph Thinking", pageCount: 320, status: "PUBLISH", edition: { number: 2, year: 2025 } }
])
db.books.find({ _id: { $in: [1001, 1002, 1003] } })
db.books.countDocuments()
```

- Q3.4 The three books have different fields: a price, a tags array and an embedded edition document. Did MongoDB complain? What would MySQL need before it accepted these rows?
- Q3.5 In the reply, what do the keys '0', '1' and '2' of insertedIds refer to? How many books are in the collection now, and how can you work it out without running the count?
- Q3.6 Why use Decimal128 for a price instead of a normal number?

#### Step 3.3: Run an insert that repeats an existing _id

The middle book below reuses _id: 1001, which you inserted in step 3.2. Fill in Hint 8 before you run anything.

![Which books each insertMany inserts](images/Week7/16_insert_many_predict.png)

Hint 8: Predict which books each insertMany inserts. Replace every ? with yes or no.

Script:

```javascript
db.books.insertMany([ { _id: 1004, title: "Brand New Book" }, { _id: 1001, title: "Duplicate!" }, { _id: 1005, title: "Never tried" } ])
db.books.find({ _id: { $in: [1001, 1004, 1005] } }, { title: 1 })
```

Try this: run the same batch unordered. First remove 1004 so you start from the same state.

```javascript
db.books.deleteOne({ _id: 1004 })
db.books.insertMany([ { _id: 1004, title: "Brand New Book" }, { _id: 1001, title: "Duplicate!" }, { _id: 1005, title: "Never tried" } ], { ordered: false })
```

Clean up before you move on:

```javascript
db.books.deleteMany({ _id: { $in: [1004, 1005] } })
```

- Q3.7 What does the error code E11000 mean? According to insertedCount and insertedIds, which books did the first script insert, and does that match your Hint 8 prediction?
- Q3.8 Is book 1001 now called "Saigon Street Food Data" or "Duplicate!"? Was book 1004 removed again because the command failed, and what does that tell you about rollbacks?
- Q3.9 How many books did the unordered run insert, and which ones? When would you want { ordered: false }, and when would you want the default?

#### Step 3.4: Change several fields with `$set`

Every update has two parts: a filter that picks the documents, and an update document that says what to change, using an operator such as `$set`. After every update, read the reply with the help of Hint 9.

![Reading an update reply](images/Week7/17_update_reply.png)

Hint 9: Two numbers in every update reply tell you what happened. Work out what each ? box means.

Script:

```javascript
db.books.updateOne({ _id: 1002 }, { $set: { pageCount: 210, status: "PUBLISH" } })
```

- Q3.10 What do matchedCount and modifiedCount count? Follow Hint 9 with this reply: which box do you end in?
- Q3.11 Book 1002 had no pageCount before. What did `$set` do with it?

#### Step 3.5: Add to a number with `$inc`

Script:

```javascript
db.books.updateOne({ _id: 1001 }, { $inc: { pageCount: 20 } })
db.books.findOne({ _id: 1001 }, { title: 1, pageCount: 1 })
```

- Q3.12 What is the new pageCount, and how did MongoDB work it out?
- Q3.13 Why is `$inc` safer than reading the value, adding 20 in your app, and writing it back? (Think of the Week 6 lost-update problem.)

#### Step 3.6: Add to an array with `$push` and `$addToSet`

Script:

```javascript
db.books.updateOne({ _id: 1002 }, { $push: { authors: "Quang Vo" } })
db.books.updateOne({ _id: 1002 }, { $addToSet: { categories: "NoSQL" } })
db.books.findOne({ _id: 1002 }, { authors: 1, categories: 1 })
```

- Q3.14 Where in the array did `$push` put the new author?
- Q3.15 Look at modifiedCount for the `$addToSet` line. Why is it what it is, and is that an error? Which box of Hint 9 is this?
- Q3.16 When would you choose `$addToSet` instead of `$push`?

#### Step 3.7: Change and remove an embedded field

Script:

```javascript
db.books.updateOne({ _id: 1003 }, { $set: { "edition.year": 2026 } })
db.books.findOne({ _id: 1003 })
db.books.updateOne({ _id: 1003 }, { $unset: { edition: "" } })
db.books.findOne({ _id: 1003 })
```

- Q3.17 Why does "edition.year" need quotes? After the first update, is edition.number still there?
- Q3.18 Predict what { `$set`: { edition: { year: 2026 } } } would do to number. Why?
- Q3.19 What did `$unset` remove?

#### Step 3.8: Update many books, then run it again

Script:

```javascript
db.books.updateMany({ _id: { $gte: 1001, $lte: 1003 } }, { $set: { addedInTutorial: true } })
db.books.updateMany({ _id: { $gte: 1001, $lte: 1003 } }, { $set: { addedInTutorial: true } })
```

- Q3.20 Compare the two replies. Why is modifiedCount different the second time?
- Q3.21 SQL UPDATE ... WHERE changes every matching row. Is its MongoDB equivalent updateOne() or updateMany()?
- Q3.22 The addedInTutorial field marks your own books. How could it help you later?

#### Step 3.9: Three update traps

Run each trap, then answer the questions below.

Trap 1:

```javascript
db.books.updateOne({ _id: 1002 }, { pageCount: 999 })
```

Trap 2:

```javascript
db.books.updateOne({ title: "learning mongosh in 7 days" }, { $set: { pageCount: 999 } })
```

Trap 3:

```javascript
db.books.updateOne({ _id: 1002 }, { $push: { authors: ["X", "Y"] } })
db.books.findOne({ _id: 1002 }, { authors: 1 })
```

Fix trap 3, then check the array again:

```javascript
db.books.updateOne({ _id: 1002 }, { $pull: { authors: ["X", "Y"] } })
db.books.updateOne({ _id: 1002 }, { $push: { authors: { $each: ["X", "Y"] } } })
db.books.findOne({ _id: 1002 }, { authors: 1 })
db.books.updateOne({ _id: 1002 }, { $pull: { authors: { $in: ["X", "Y"] } } })
```

- Q3.23 Trap 1: why did it fail, and did anything change?
- Q3.24 Trap 2: there is no error. Read the reply: did anything change, and why not? Which box of Hint 9 is this?
- Q3.25 Trap 3: what did the authors array look like after the trap, and is that what you wanted? After the fix, what did `$each` change about `$push`, and what did the last line remove?

#### Step 3.10: Delete one book

A delete uses the same filter as find(), and there is no undo. Follow these four steps every time:

- find(filter): look at exactly what matches.
- countDocuments(filter): is that the number you expected?
- deleteOne(filter) or deleteMany(filter): paste the same filter, unchanged.
- Read deletedCount: does it agree with your count?

Script:

```javascript
db.books.find({ _id: 1003 }, { title: 1 })
db.books.countDocuments({ _id: 1003 })
db.books.deleteOne({ _id: 1003 })
db.books.deleteOne({ _id: 1003 })
```

- Q3.26 Do the find, the count and the first delete agree?
- Q3.27 The last line deletes the same book again. What does the reply say, and is it an error? Why must you always read deletedCount rather than assume the delete worked?

#### Step 3.11: Delete many books, then check the total

Script:

```javascript
db.books.find({ addedInTutorial: true }, { title: 1 })
db.books.countDocuments({ addedInTutorial: true })
db.books.deleteMany({ addedInTutorial: true })
db.books.deleteOne({ title: "MongoDB for Beginners" })
db.books.countDocuments()
```

Checkpoint: the final count should be back to 431. If it is not, some of your own books are still there, or some original books were deleted: see Stuck? Quick checks.

- Q3.28 How did the addedInTutorial marker from step 3.8 make this delete safe? What is the difference between deleteOne() and deleteMany() when the filter matches several books?
- Q3.29 What would db.books.deleteMany({}) do, and which SQL statement is just as dangerous?
- Q3.30 How is db.books.drop() different from deleteMany({})?

### Check your understanding

Answer these without running anything. If you are unsure, go back to the questions named in brackets.

- QR.1 Name two things MongoDB created for you automatically in Exercise 1 that MySQL would make you create yourself. Then give one advantage and one risk of letting books in one collection have different fields, using a data-quality problem you found in books.json as your risk. (See Q1.7, Q1.10, Q2.21, Q2.32 and Q3.4.)
- QR.2 A classmate's query "returns nothing and gives no error". List three things you would ask them to check. Then explain why each pair looks alike but behaves differently: { pageCount: { `$gt`: 500, `$lt`: 600 } } versus writing pageCount twice, and { authors: "Robi Sen" } versus { authors: ["Robi Sen"] }. (See Q1.9, Q2.11, Q2.17 and Q2.29.)
- QR.3 After an update, matchedCount is 1 and modifiedCount is 0: what happened? Then describe the four-step habit you should follow before every delete. (See Q3.15, Q3.20 and Q3.27.)

Before Week 8: import students.json, products.json and components.json from W8 - Tutorials into matching collections in rmit, the same way you imported books.json.

## Further Reading

- [W7 - Installing MongoDB Server, Shell & Compass (Canvas)](https://rmit.instructure.com/courses/181491/pages/w7-installing-mongodb-server-shell-and-compass)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community)
- [MongoDB Shell](https://www.mongodb.com/try/download/shell)
- [books.json (dataset on GitHub)](https://github.com/TomHuynhSG/ISYS2099-ISYS3434-database-applications/blob/main/dataset/books.json)
- [insertOne() reference](https://www.mongodb.com/docs/v6.0/reference/method/db.collection.insertOne/)
- [insertMany() reference](https://www.mongodb.com/docs/v6.0/reference/method/db.collection.insertMany/)
- [updateOne() reference](https://www.mongodb.com/docs/v6.0/reference/method/db.collection.updateOne/)
- [updateMany() reference](https://www.mongodb.com/docs/v6.0/reference/method/db.collection.updateMany/)
- [deleteOne() reference](https://www.mongodb.com/docs/v6.0/reference/method/db.collection.deleteOne/)
- [deleteMany() reference](https://www.mongodb.com/docs/v6.0/reference/method/db.collection.deleteMany/)
- [MongoDB Shell methods](https://www.mongodb.com/docs/v6.0/reference/method/)
