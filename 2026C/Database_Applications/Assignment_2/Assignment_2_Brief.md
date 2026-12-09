# Group Project Prototype

Due 6 Jan 2027 by 17:00 Points 25 Submitting a file upload File types zip Available after 9 Dec at 8:30

- Course code and name: ISYS2099/ISYS3434 - Database Applications
- Assessment name: Group Project
- Length: ~ 4 weeks
- Type: Group of 5
- Feedback mode: Not available because this is the second last assessment
- Late work: A penalty of 10% (of the marks awarded) per day will apply; if more than 4 days late, a penalty of 100% will apply; weekend days (Saturday and Sunday) are counted when counting total late days

## Learning Objectives Assessed

- CLO 1: Apply advanced data analysis and modeling concepts, physical design, integrity, security and transaction management.
- CLO 2: Create triggers, stored procedures and functions to enhance the usability of a database;
- CLO 3: Apply techniques for efficient storing, accessing, securing, and recovering of data;
- CLO 4: Build an efficient database application with an emphasis on storage management, indexing and query optimization;
- CLO 5: Use MongoDB to store and retrieve non-relational data;
- CLO 6: Develop a simple web-based interface for a database.

### Ready for Life and Work

Prepare students to work in software development projects that use database technologies.

## Assessment Details

> **⚠️ AI CONDITION: This assessment uses Condition 3 - Bounded Process AI.**

> AI may be used only for the approved process purposes listed in the "AI Condition for this Assessment" section below. You must submit the Condition 3 Declaration with your work, even if you did not use AI. A submission without it is treated as INCOMPLETE: its submission date becomes the date on which both the assessment work and the declaration have been received, and standard late penalties apply from the original due date. See [AI Condition](Assignment_2_AI_Condition.md).

## 1. Problem details

![Group Project Prototype - Food Delivery Marketplace](images/banner.png)

### Background

Your team is tasked with developing the database system and web application for a Food Delivery Marketplace that connects customers with real restaurants, street-food stalls, cafés, and shops in your campus city: Ho Chi Minh City for Saigon South campus teams, or Hanoi for Hanoi campus teams. Customers search for dishes, place orders, confirm deliveries, and review the restaurants they have ordered from. Platform staff manage restaurant menus and stock, protect the platform's data with backups, and use reports and analytics to understand sales and how customers browse the platform.

The project includes a relational component (for structured data and transactional needs such as orders and stock), a NoSQL component (for storing and analyzing large volumes of flexible, semi-structured browsing activity data), and an advanced requirement that your team chooses from two options (see section 5).

### Localized, Real Data

Your marketplace must feel local. The restaurants and their food must be real and located in your campus city.

- Restaurants: include at least 20 real restaurants, street-food stalls, cafés, or shops in your campus city, spread across at least 5 different wards, with their real names and addresses. Since 1 July 2025, Vietnam's local government has had two levels (province/city and ward/commune), and districts are no longer administrative units. Record each address with its current ward. You may also store the former district name, which many people still use.
- Dishes: each restaurant's dishes must be real items from its own menu, with realistic prices in Vietnamese đồng (VND).
- Language: to keep things simple, you may write restaurant names, addresses, dishes, and your whole website in English, or in Vietnamese without diacritics (for example, "Pho bo tai", "Bun dau mam tom"). Optional challenge: use Vietnamese with full diacritics (for example, "Phở bò tái", "Bún đậu mắm tôm"). Store it correctly (for example, with the utf8mb4 character set in MySQL), display it with fonts that support Vietnamese, and let search find dishes with or without diacritics (for example, "pho" also finds "phở").
- Sources: collect this information yourselves from public sources, such as a restaurant's own website, its menu, or its public listings, and only where the source's terms of use allow it. Record the source and the date you collected it for each restaurant (for example, in a data-sources file in your repository), and summarize your sources in your report. Menus and prices change, so data that was correct on the date you collected it is acceptable.
- Fictional data: customers, staff accounts, orders, reviews, stock levels, and browsing sessions are fictional, and may be produced by a data-generator script your team wrote. Do not include real people's personal information, and do not copy real customers' reviews from other websites.

### Project Deliverables

Your team will implement a web application using MySQL and MongoDB, plus Neo4j if your team chooses Option A of the advanced requirements. You must submit:

- source code for the whole application, including a website that meets the design requirements in section 4, developed in your assigned GitHub repository (see section 6);
- a project report (see section 7);
- a presentation and demo video (see section 8);
- if your team chooses Option B of the advanced requirements, a live website whose URL is shown in your README.md and your project report (see section 5);
- a completed Condition 3 Bounded Process AI Declaration (see the "AI Condition for this Assessment" section).

How to package and submit these is explained in the Submission Instruction section.

## 2. Functional requirements

Your web application and database must support the following features.

### Log In and Log Out

Customers and staff can log in and log out. Each user has a role (customer or staff) that determines which features they can use (see Role-based interface in section 4).

Passwords of all accounts, including those in your sample data, must be stored securely using a strong one-way hashing algorithm (for example, bcrypt or Argon2), never as plain text.

Assumptions: Restaurant owners do not log in to your website; staff manage restaurant menus and stock on their behalf. Delivery and payment are simulated: you do not need to build features for delivery drivers, maps, or payment processing.

### Food Search

Users (customers or staff) can search for dishes using various filters such as dish name, restaurant name, category, or ward. Results should include key information: dish name, restaurant, ward, category(ies), price, the restaurant's rating, and the number of available portions.

### Place an Order

Customers can order one or more dishes, with a quantity for each, from one restaurant at a time (for example, by adding dishes to a cart and checking out). An order can be placed only if every dish in it is available in the requested quantity. The system must record the order and its items with timestamps, the delivery address, the price of each dish at the time of ordering, and the order total, and update the dishes' availability. Each order has a promised delivery time of 45 minutes after it is placed.

### Cancel an Order

Customers can cancel their own order while it has not yet been delivered. The system must update the order's status and make the cancelled portions available again.

### Confirm Delivery

Customers confirm when they receive an order. The system must update the order record with the delivery time and indicate whether the delivery was late (delivered after the promised delivery time).

### Review a Restaurant

Customers can leave one review for each of their delivered orders, consisting of a rating (1-5) for the restaurant and a short comment.

### Admin Features (for staff)

Staff members can

- Add new dishes to a restaurant's menu
- Update inventory (the number of available portions) and prices
- Retire dishes (remove them from the menu while keeping past orders intact)

All these actions must be logged in the system.

### Report (for staff)

Staff can generate reports:

- Best-selling dishes (by number of portions ordered, excluding cancelled orders) within a specific time range
- Top active customers by number of orders (excluding cancelled orders)
- Dishes with low availability (5 or fewer available portions)

### Backup and Restore (for staff)

Staff can:

- Download a backup of all data in databases as a file.
- Restore all data by uploading a backup file.
- Restore demo data, which resets all data to the sample data in your repository so the website can be tested from a known starting point. The demo accounts in your README.md must work afterwards.

Ask for confirmation before restoring, because it replaces all current data.

### Browsing Analytics (use NoSQL for this)

Capture and analyze how customers browse the marketplace through session logs stored in MongoDB. Each browsing session should include the customer ID, start/end time, device (for example, iOS app, Android app, or web), search keywords, the restaurants viewed with the time spent on each, the dishes viewed, the items added to the cart, and the order ID if the session ended with an order.

Reports to generate:

- Average session time per customer
- Top 10 most viewed dishes
- Top 10 restaurants by total viewing time

Assumption: You do not need to track real browsing activity in your website. Populate the browsing_sessions collection with sample data (written by you or produced by a script you wrote), using customer, restaurant, dish, and order IDs that exist in your MySQL database. A session that ended with an order must refer to an order placed by the same customer at a matching time. The browsing analytics reports are staff features and must be viewable in your web application.

## 3. Technical requirements

Use MySQL and MongoDB for data management, plus Neo4j if your team chooses Option A in section 5. Your project must implement the following components.

### Database Design

- users (customers, staff)
- restaurants (real restaurants in your campus city, with their addresses and wards)
- dishes (real menu items, with prices in VND and available portions)
- categories (many-to-many with dishes, for example Noodle soup, Banh mi, Vegetarian, Drinks)
- orders and order_items (an order from one restaurant, containing one or more dishes with their quantities)
- reviews (ratings and comments for restaurants, one per delivered order)
- staff_logs (logs of admin activities)
- browsing_sessions (stored in MongoDB)

Document your design with the diagrams described in section 7, Project report requirements.

### Optimization

Apply indexes and/or partitioning to improve performance for the following operations:

- Food Search
- Staff reports (best-selling dishes, top active customers, dishes with low availability)

You must provide evidence (e.g., query plans, execution time) to demonstrate performance improvements. Your sample data (for example, orders and order items) must be large enough for the difference to be measurable.

### Functions

Develop functions to perform the following tasks:

- Check if a dish is available in a requested quantity
- Check if an order was delivered on time (on or before its promised delivery time)
- Calculate the number of orders placed in a given time range

### Stored Procedures

Create stored procedures to handle:

- Place an Order
- Cancel an Order
- Confirm Delivery
- Review a Restaurant
- Add a Dish
- Update Inventory
- Retire a Dish

### Triggers

Implement triggers to automate:

- When an order is placed or cancelled, the number of available portions of each dish in it should be updated automatically
- When a restaurant gets a new review, the restaurant's rating should be updated automatically

### Transaction and Concurrency Management

Use transaction and concurrency management in the following processes:

- Place an Order (for example, two or more customers order the last portions of a dish at the same time, or one dish in a multi-dish order becomes unavailable while the order is being placed: an order must be placed completely or not at all)
- Logging of Admin Features

### Aggregation Pipeline

Develop aggregation pipelines for browsing analytics to generate the required insights

### Backup and Restore

Implement the Backup and Restore features in section 2 using database tools (for example, mysqldump and mongodump/mongorestore) or your own export and import code. After a restore, the data must match the backup and all features must keep working.

### Web Application

Develop a web application that supports all functional requirements. Its visual design and user experience must meet the requirements in section 4, Website aesthetic and UI/UX requirements.

## 4. Website aesthetic and UI/UX requirements

Your website is assessed on its visual design and user experience, not only on whether its features work.

### Visual Design

- Identity: original platform name and logo (no copying existing delivery platforms); consistent color palette and spacing; max two font families (with Vietnamese support if you use Vietnamese text).
- Consistency: reusable components; same colors, fonts, buttons, forms, tables, icons, and messages on every page.
- Themes: custom light and dark themes; theme switcher; choice persists between visits; both polished.

### Layout and Navigation

- Responsive: 375 px, 768 px, 1366 px, 1920 px; no horizontal scrolling, overlapping, or cut-off content.
- Navigation: persistent menu; current page; login status.
- Role-based: staff features (dish management, reports, analytics, backup and restore) hidden and blocked for customers.

### User Experience

- Search: table or cards; sorting; pagination; combined filters; availability; "no results" message.
- Ordering: cart; total before confirming; order history with status and late deliveries.
- Localization: English or Vietnamese interface; correct diacritics if you take the Vietnamese-text challenge; prices in VND (e.g., 55,000 VND or 55.000 ₫).
- Feedback: success or error message for every action; loading indicators for reports, backups, and restores.
- Error prevention: inline browser validation plus server validation (e.g., rating 1-5); disable impossible actions (e.g., ordering a sold-out dish); confirm irreversible actions (retire, cancel, restore).
- Friendly errors: no raw database errors or stack traces (e.g., "Sorry, the last portion was just ordered").

### Data Visualization

- Interactive charts plus tables of exact values for staff reports and browsing analytics.
- Date picker for time-based reports.

### Third-Party Resources

- Allowed: CSS frameworks, UI component libraries, chart libraries, website and dashboard templates.
- Rights: only templates, fonts, icons, and images you may use; acknowledge all sources in your report's References.

### Evidence

- Report: see Website Aesthetic and UI/UX Design in section 7.
- Video: responsive layout and both themes.

## 5. Advanced requirements (choose one option)

Choose one option and state your choice in your README.md and report. If you attempt both, state which one should be marked.

### Option A: Neo4j

Add Neo4j and use it for two features of your choice. You decide the features, as long as they:

- make sense for customers or staff of a food delivery marketplace and can be used from your website;
- benefit from a graph (relationships between data), rather than repeating what one simple SQL query could do;
- are implemented efficiently (for example, with Neo4j constraints or indexes).

Ideas, if you need them: "customers who ordered this also ordered…" recommendations, restaurant suggestions based on similar customers, or dishes that avoid a customer's allergens.

### Option B: Live Website

Do your own research and host your website online, for free if possible, so instructors can use it from a link. Any domain or URL is fine.

- Show the URL in your README.md and report.
- Keep your final version online, with your demo data and demo accounts, until final results are released.
- Keep your code and credentials private: no public repositories or other public copies of your code (see section 6).

Tip: check that your hosted MySQL supports functions, stored procedures, triggers, and partitions, because some free "MySQL-compatible" services do not.

## 6. Source code and GitHub repository

Your source code is the code for the whole application. It includes web application code, SQL scripts, MongoDB scripts, backup and restore code, Neo4j (Cypher) scripts if you choose Option A, deployment configuration if you choose Option B, and other code you used to develop the project.

- Ensure that your code is meaningful, usable, and well structured.
- Organize your source code and resource files nicely and logically.
- Include sample data, including your real restaurant and dish data and its sources. You must NOT include the dependencies.
- GitHub rejects files larger than 100 MB. If your sample data files are that large, either push them with Git LFS, or include a data-generator script your team wrote and explain how to run it in your README.md.
- Never commit database passwords, credentials, or other secrets (for example, commit an example configuration file instead). The demo account passwords in your README.md are the exception.
- Include a README.md as described in the README Requirement below.
- The source code you submit must be a copy of the last commit on your assigned GitHub repository.

### Assigned GitHub Repository

For this assignment, each team will be provided with an individual private GitHub repository in the following GitHub organization: rmit-vietnam-computing-technologies

The teaching team will create the repository and add each member of your team as a collaborator. You do not need to create the repository yourself.

Your repository name will follow this format: <semester>-<course>-<assignment>-<campus>-<your-group-name>

For example: 2026c-ISYS2099-a2-sg-your-group-name

### Accepting Your Repository Invitation

After your repository has been created:

- GitHub will send a collaborator invitation to the email address associated with your GitHub account.
- Open the invitation email and accept the invitation.
- You must accept the invitation within seven days. GitHub invitations expire after this period.
- After accepting the invitation, confirm that you can access the private repository in the rmit-vietnam-computing-technologies organization. The link for the organization is https://github.com/rmit-vietnam-computing-technologies/.
- You should see your private repository in our organization.
- Clone the assigned repository to your computer and use it for all development work for this assignment.

Check your spam or junk-mail folder if you cannot find the invitation. If the invitation has expired, your GitHub username is incorrect, or you cannot access the repository, contact the teaching team as soon as possible.

### Repository Requirements

- All project code must be committed and pushed to the private GitHub repository assigned to you by the teaching team.
- Do not create or use a personal public repository for this assignment.
- Do not upload, duplicate, mirror, or share your project code in another repository or elsewhere on the internet. This also applies when you deploy your website (see Option B in section 5).
- Work stored outside the assigned private repository will not be accepted for marking.
- The source code in your Canvas ZIP file must be identical to the source code in the final commit of the assigned repository.
- Include the complete URL of the assigned repository in Github.txt.

### Development-History Requirements

Your GitHub history is part of the assessment evidence. Markers will examine:

- the number of branches;
- the purpose of each branch;
- branch names;
- the number of commits;
- commit dates and timestamps;
- whether commits are reasonably distributed across the development period;
- whether the development appears incremental or was rushed into a short period immediately before submission;
- the clarity and meaning of commit messages;
- whether branches were merged logically;
- whether the repository shows an understandable progression from initial setup to the final application.

Commit and branch counts will be considered in relation to the scope and quality of the work. A large number of empty, trivial, duplicated, or artificially divided commits will not receive additional credit.

Use branches appropriately for separate features, fixes, refactoring work, or development stages.

Students are not expected to create a separate branch for every small change. Branches should have a clear purpose and should represent meaningful units of work.

As a guide, a project of this scope would be expected to show roughly one branch per feature or development stage, and regular commits from every team member across the whole development period, rather than a small number of large uploads.

### README Requirement

The repository must contain a comprehensive README.md that includes:

- the project name;
- a concise project description;
- the advanced requirement option your team chose and, for Option B, the live website URL near the top;
- a short summary of the implemented features, and where the database components are located in the repository (SQL scripts for tables, functions, stored procedures, triggers, indexes and partitions; MongoDB scripts and aggregation pipelines; backup and restore code; and Neo4j Cypher scripts if you chose Option A);
- setup instructions, including how to create the MySQL database and MongoDB collections (and the Neo4j database if you chose Option A), load the sample data (or run your data-generator script), install the dependencies, and configure the database connection settings;
- how to download a backup, restore a backup, and restore the demo data;
- instructions for running and using the web application, including demo accounts (username and password) for a customer and a staff member that the marker can log in with;
- the required software and versions (for example, MySQL, MongoDB, Neo4j if used, and the runtime or framework of your web application);
- where your real restaurant and dish data came from (or a link to your data-sources file);
- any known issues or limitations;
- any additional information required by the marker.

## 7. Project report requirements

The project report explains how your team designed and implemented a database for storing, querying, and managing data effectively and efficiently. Submit it as a PDF file named Document.pdf.

### Format

- Length: the main body of the report, including the References section, must be within 25 pages. Screenshots may be placed in an appendix and referenced from the main body. The whole report, including the appendix, must be within 45 pages. The cover page and the Table of Contents page are not counted in either limit.
- Readability: the text and images must be readable at 100% zoom level.
- Cover page: state the advanced requirement option your team chose and, for Option B, the live website URL.

### Report Content

Your report must address all components in section 3, Technical requirements, the website design in section 4, and your chosen option in section 5, Advanced requirements. For each component, justify your decisions and provide evidence (query plans, test results, or screenshots). Cover at least:

- Database Design: diagrams (see Database Diagrams below); normalization (3NF) and any denormalization; integrity constraints; your language choice and, if you used Vietnamese text, how you stored it (character set and collation); why MongoDB for browsing sessions; MySQL–MongoDB consistency; sample data size; how and from where you collected the real restaurant and dish data.
- Optimization: before/after query plans (EXPLAIN) and execution times; justification of indexes and partitions; trade-offs; if you used Vietnamese text, how search works with and without diacritics.
- Functions: purpose, parameters, and return values; edge cases; test cases.
- Stored Procedures: purpose and main steps; input validation and error handling; test cases (success and failure).
- Triggers: table, timing, and event; why a trigger; before/after evidence.
- Transaction and Concurrency Management: transaction boundaries and rollback; isolation level and locking; concurrent ordering test (the last portions of a dish, and multi-dish orders); atomic admin logging.
- Aggregation Pipeline: stages and their order; session time calculation; sample output.
- Backup and Restore: how backup and restore work (the tools or code used and the backup file format); test evidence (for example, back up, change some data, restore, and check the data).
- Advanced Requirement: for Option A, the two features, why a graph suits them, the graph data model (see Database Diagrams below), key Cypher queries, and evidence of efficiency; for Option B, the live website URL, where the website and databases are hosted and why you chose those platforms, deployment steps, and any limitations.
- Web Application: architecture and technologies; feature-to-database mapping; security (login, password storage, injection prevention).
- Website Aesthetic and UI/UX Design: visual identity; responsive layout and themes; key UX decisions; localization (language choice and VND formatting); screenshots (may be placed in the appendix).

### Database Diagrams

In the Database Design part of your report, include:

- an Entity-Relationship (ER) diagram of your MySQL database, using a standard notation (for example, Crow's Foot or Chen), showing all entities, attributes, primary and foreign keys, relationships, and cardinalities (for example, the many-to-many relationships between dishes and categories, and between orders and dishes through order items);
- a relational schema of the tables derived from your ER diagram, showing each table's columns, data types, primary keys, and foreign keys;
- a MongoDB data model diagram of your browsing_sessions collection (and any other collections you use), showing the document fields and their data types, any embedded documents or arrays (such as restaurant views and cart events), and how documents refer to MySQL data (such as customer, restaurant, dish, and order IDs);
- if your team chose Option A, a graph data model diagram of your Neo4j database, showing node labels, relationship types, and their properties.

Your diagrams must match your final implementation. If a diagram is too large to read at 100% zoom in the main body, also place a full-size version in the appendix and refer to it from the Database Design section.

### Project Responsibilities

Your report must also include a table of each member's actual responsibilities and workload (%) in relation to the project subtasks, based on your task breakdown. Percentages must total 100%. Identify which member served as Project Manager and which as Technical Lead. This table must be discussed and agreed by the whole team and finalised by the Project Manager.

### References

Your report must include a References section that acknowledges every source you used, including frameworks, libraries, fonts, icon sets, images, sources of real restaurant and dish data, hosting platforms and online services (Option B), and AI-generated assets (see sections 1 and 4 and the AI Condition section). The References section counts toward the 25-page limit of the main body.

## 8. Presentation and demo video requirements

- The whole length of the video is within 20 minutes.
- All team members must appear and present in the video. Start the video with each member introducing themselves by name.
- Your team can structure the video to have two parts as follows:
  - The project detail presentation: all team members take turns to present the project, following the structure of your project report. Your team can either present with PowerPoint slides or with the project report.
  - Demo presentation: the demo must show all the features you have implemented, including backup, restore, and restore demo data, and your chosen advanced requirement option. For Option A, demonstrate both Neo4j features. For Option B, run the demo on the live website with its URL visible in the browser's address bar. Any features that are not demonstrated will be considered incomplete.
- Platform: Upload your video to YouTube.
- Visibility: The video must be set to Unlisted. This ensures it is not public but accessible to anyone with the link.
- Link: Put the link to the video in Youtube.txt (see the Submission Instruction section).
- Submission: Do not upload the video file directly to Canvas. The platform is not optimized for video playback, which slows down the marking process.

## 9. Teamwork

Students are asked to work in groups for this assignment and are encouraged to seek help from the teaching staff.

Each team must nominate a Project Manager and a Technical Lead, and record both roles in the Project Responsibilities table of the project report (see section 7).

The Project Manager is responsible for planning and controlling tasks, chairing meetings, building good team spirit, and submitting the assignment on behalf of the team. The Technical Lead is responsible for evaluating and making major technical decisions, and acts as gatekeeper of the team's GitHub repository, determining what is accepted into the default branch.

The Technical Lead may also coach other members on specific technical tasks such as database design, coding, debugging, and testing. Holding a role does not reduce a member's expected development contribution. Contribution is assessed overall: initiative (helping manage the project, contributing strong ideas), amount of work, quality of work, and support given to other members.

## Submission Instruction

Submit the same ZIP file for both A2 - Group Project Prototype and A3 - Group Project Presentation.

- This is a group submission. One member (the Project Manager) submits on behalf of the team.
- You should submit one single zip file to Canvas, named "ISYS2099_A2_[YourGroupName].zip".
- Replace [YourGroupName] with your actual group name, without the brackets. For example: ISYS2099_A2_TeamPhoenix.zip
- Your submission zip file should contain:
  - SourceCode folder: an exact copy of the final commit of your assigned GitHub repository, including README.md and sample data (or your data-generator script), without dependencies (see section 6).
  - Document.pdf: your project report (see section 7).
  - Github.txt: the full URL of your team's assigned private repository in the rmit-vietnam-computing-technologies organisation.
  - Youtube.txt: the link to your presentation and demo video (see section 8).
  - ISYS2099_Condition3_Declaration_[YourGroupName].pdf: your completed Condition 3 Bounded Process AI Declaration (make sure it's a PDF file). It is required even if you did not use AI; see the "AI Condition for this Assessment" section below. The declaration template is [here](Condition3_Declaration_Template.docx) ([markdown copy](Condition3_Declaration_Template.md)).

Your submission MUST follow this ZIP structure:

```
ISYS2099_A2_[YourGroupName].zip
└── ISYS2099_A2_[YourGroupName]/
    ├── SourceCode/      (exact copy of your final GitHub commit, without dependencies)
    │   ├── README.md
    │   └── ... your web application code, SQL scripts, MongoDB scripts, Neo4j scripts (Option A) and sample data
    ├── Document.pdf
    ├── Github.txt
    ├── Youtube.txt
    └── ISYS2099_Condition3_Declaration_[YourGroupName].pdf
```

The following names must be used exactly. Only [YourGroupName] is a placeholder to be replaced:

- SourceCode
- Document.pdf
- Github.txt
- Youtube.txt
- ISYS2099_Condition3_Declaration_[YourGroupName].pdf

Inside SourceCode/, preserve a complete and working copy of your project, so that it can be set up and run by following your README.md.

Failure to follow the required structure or filenames will be treated as submission non-compliance and may lose marks under the relevant criterion of the marking rubric.

### Final Checks Before Submitting

Before submitting, confirm that:

- all relevant branches have been pushed;
- the intended final work has been merged into the default branch;
- the project can be set up and run from a fresh clone by following your README.md;
- all SQL scripts, MongoDB scripts, Neo4j scripts (Option A), and sample data files (or your data-generator script) are tracked in the repository;
- backup, restore, and restore demo data work, and the demo accounts work after restoring the demo data;
- for Option B, the live website runs the final commit, the demo accounts work on it, and its URL is in README.md and Document.pdf;
- dependencies and secrets (such as database passwords) are not committed to the repository and are not included in the ZIP file;
- no required source file exists only on your local computer;
- the source code in the Canvas ZIP matches the final repository commit.

Remember these important points:

- All project code must be hosted in the private repository in our GitHub organization, not in a personal public GitHub repository. Otherwise, your project code will not be marked!
- Storing code in personal repositories could expose it to copying by other teams, which would lead to serious plagiarism issues. These problems have happened in the past.
- Make sure your project code is not leaked or duplicated in any other public GitHub repository or anywhere on the internet, including through the platform you use to host your live website, to avoid plagiarism.

## Support Resources

This assessment requires that you meet RMIT's expectations for academic integrity. More information and advice on how to avoid plagiarism are available in the Getting Started module.

Open the academic integrity page. *(link not included in the source text)*

Additional library and learning resources are available to help with the assessment in this course.

Link to Assignment Support. *(link not included in the source text)*

## Rubric

ISYS2099_2026B_Project_Prototype

### Requirements (11 pts)

All functional, technical and UI/UX requirements are implemented correctly, securely, efficiently and in a polished, user-friendly way.

| Points | Rating | Description |
|---|---|---|
| 11 to >8.8 Pts | Excellent | Meets all requirements in the criterion description to a high standard. No issues or improvements identified beyond minor polish. |
| 8.8 to >6.6 Pts | Very Good | Meets almost all requirements in the criterion description. 1 issue or improvement identified. |
| 6.6 to >4.4 Pts | Good | Meets most requirements in the criterion description. 2 issues or improvements identified. |
| 4.4 to >2.2 Pts | Fair | Meets some requirements in the criterion description. 3 issues or improvements identified. |
| 2.2 to >0 Pts | Needs Improvement | Meets few requirements in the criterion description. 4 or more issues or improvements identified. |

### Advanced Requirements (2 pts)

The chosen option is complete, sensible and well implemented.

| Points | Rating | Description |
|---|---|---|
| 2 to >1.6 Pts | Excellent | Meets all requirements in the criterion description to a high standard. No issues or improvements identified beyond minor polish. |
| 1.6 to >1.2 Pts | Very Good | Meets almost all requirements in the criterion description. 1 issue or improvement identified. |
| 1.2 to >0.8 Pts | Good | Meets most requirements in the criterion description. 2 issues or improvements identified. |
| 0.8 to >0.4 Pts | Fair | Meets some requirements in the criterion description. 3 issues or improvements identified. |
| 0.4 to >0 Pts | Needs Improvement | Meets few requirements in the criterion description. 4 or more issues or improvements identified. |

### Code Quality, GitHub Repository and Submission Organisation (6 pts)

Well-organised, readable code with a complete README and sample data. The GitHub history shows steady work, meaningful branches and commits, and contributions from every member. The submission follows the required structure and file names.

| Points | Rating | Description |
|---|---|---|
| 6 to >4.8 Pts | Excellent | Meets all requirements in the criterion description to a high standard. No issues or improvements identified beyond minor polish. |
| 4.8 to >3.6 Pts | Very Good | Meets almost all requirements in the criterion description. 1 issue or improvement identified. |
| 3.6 to >2.4 Pts | Good | Meets most requirements in the criterion description. 2 issues or improvements identified. |
| 2.4 to >1.2 Pts | Fair | Meets some requirements in the criterion description. 3 issues or improvements identified. |
| 1.2 to >0 Pts | Needs Improvement | Meets few requirements in the criterion description. 4 or more issues or improvements identified. |

### Report (Written Document) (6 pts)

Covers every required part with clear justification and real evidence. Diagrams match the implementation, the responsibilities table and references are included, and the report stays within the page limits.

| Points | Rating | Description |
|---|---|---|
| 6 to >4.8 Pts | Excellent | Meets all requirements in the criterion description to a high standard. No issues or improvements identified beyond minor polish. |
| 4.8 to >3.6 Pts | Very Good | Meets almost all requirements in the criterion description. 1 issue or improvement identified. |
| 3.6 to >2.4 Pts | Good | Meets most requirements in the criterion description. 2 issues or improvements identified. |
| 2.4 to >1.2 Pts | Fair | Meets some requirements in the criterion description. 3 issues or improvements identified. |
| 1.2 to >0 Pts | Needs Improvement | Meets few requirements in the criterion description. 4 or more issues or improvements identified. |

**Total points: 25**
