# Tutorial 03 – Requirements Engineering

## Part A: User Story

Identify the category of the following user stories and determine if the user story is ready for the Sprint.

1. As an online shopper, I want to add items to my wishlist so that I can easily find and buy them in the future

   **Model Ans.** Small (3-day effort) – Ready – simple, and achievable

2. As a developer, I want to implement blockchain-based authentication so that I can enhance system security and ensure user credentials are tamper-proof.

   **Model Ans.** XXL / Epic Story. Not ready – requires planning dependency analysis

3. As a user, I want a mobile app version of the website with synchronized logins so I can easily switch between devices without signing in repeatedly.

   **Model Ans.** Big Story (~13 to 20 points). Partially ready – can be decomposed by feature.

4. As a user, I want to reset my password via email verification so that I can securely regain access to my account.

   **Model Ans.** Medium Story (5 – 8 points) – Ready for Sprint

5. As a user, I want to view my account balance on the dashboard so that I can easily check my balance.

   **Model Ans.** Small (3-day effort) – Ready – simple, and achievable

## Part B: Use Case

1. From the given scenario, create the use case diagram and the appropriate relationships (include, extend)

   **Janet**: When we are selling insurance, the first thing to do is to get the details of the member: their age and occupation, where they live, and their insurance history (any recent accident). If customers are not sure of the policy they want, we recommend the ones that best meet their needs.

   **Perez**: Where does the customer information come from?

   **Janet**: It may be from the system or collected over the phone.

   **Perez**: How do you choose the right policy?

   **Janet**: We'll try to find the best policy search by searching for the most appropriate one based on the information provided.

   **Model Ans.**

   ![Insurance System use case diagram](images/Week3/01_insurance_system_use_case.png)

2. Draw the use case diagram of the given scenario

   The Online Library System allows students to search for books, borrow books, and return them. The librarian manages book records, approves borrowing requests, and updates book availability. The administrator maintains user accounts.

   **Model Ans.**

   ![Online Library System use case diagram](images/Week3/02_online_library_use_case.png)

## Part C: Functional or Non-Functional Requirements

Identify if the statement is functional requirements (FR) or non-functional requirements (NFR)

1. The Mentcare system shall run on hardware (Linux servers) that is available in the authority's data centre. Note that the maximum server memory available is currently 32GB. System administrators in the center are responsible for system backup. **NFR**
2. The Mentcare system shall include a search feature that allows users to discover the records for individual patients. Search may be based on patient name or the patient's national health identifier. **FR**
3. The Mentcare system shall be continuously available during 'normal' clinic working hours between 0800 and 1830, Monday to Friday. **NFR**
4. It shall be possible to update a patient record during a consultation when the record has been opened or at a later date. Records that have not been updated during a consultation should be flagged to indicate that they are not completely up-to-date. **FR**
5. The Mentcare system shall make use of the Mid-Scotland health authority's single sign-on authentication system. **FR**
6. Periods of scheduled maintenance for the Mentcare system shall normally be arranged during the authority's "systems at risk" periods i.e. between 2100 and midnight, Monday to Friday, and between 0800 and 1200, Sunday. **NFR**

## Part B: Activity

Imagine you (students) are a software engineer working in a software development organization and want to develop an Online Bookstore Platform. The Online Bookstore Platform stores and sells different types of books. In the following parts, you are expected to work on the requirements engineering process of the Online Bookstore Platform. You have freedom and have to add more features, services, requirements, etc. to the Online Bookstore Platform.

### A. Stakeholders of the Online Bookstore Platform (15 mins)

1. Identify **TWO** stakeholders for the Online Bookstore Platform using the following template.
2. Discuss which of those stakeholders are end-users of the Online Bookstore Platform.

| Stakeholder Name |
|---|
| Description: A short description of the goal, services used/provided by, or responsibility of the stakeholder. |

**Answers**

Stakeholders: Customers (end-users), Publishers (end-users), Writers, Payment Companies, Manager/Staff, Shipping Companies

| Stakeholder Name: Payment Companies |
|---|
| Description: Payment companies are responsible to process all payment requests. |

### B. User and System Requirements of the Online Bookstore Platform (15 mins)

1. Write **ONE** user requirement for the Online Bookstore Platform and then write **TWO** system requirements based on the user requirement.

**Answers**

**User Requirement:** The system shall generate reports for management staff.

**System Requirement 1:** The Manager should be able to generate a report of the list of books that are sold each week.

**System Requirement 2:** The system shall generate a report of the top five monthly sold books in each topic for the manager.

### C: Functional Requirements of the Online Bookstore Platform (15 mins)

1. Identify ONE functional requirement for each stakeholder of the Online Bookstore Platform using the following template.

*Template The shall/should/must `<function>`*

**Answers**

1. The customer shall be able to cancel an order maximum of six hours after they made the order.
2. The system shall notify the customer if their ordered book will be delayed.
3. The Manager should be able to generate a report of the list of books that are sold each week.
4. The system shall send the nonfiction of newly arrived books to registered customers based on their preferences.
5. The system shall provide facilities for customers to search books based on different criteria, e.g., author name, publisher name, ISBN, topics.

### D: Non-functional Requirements of the Online Bookstore Platform (20 mins)

1. Identify and document TWO to FOUR non-functional requirements of the Online Bookstore Platform using the following template.
2. Discuss which of these non-functional requirements are the most important for the Online Bookstore Platform.
3. Discuss which of these non-functional requirements are (more) important for the identified stakeholders.

*Template The shall/should/must `<function>`*

**Answers**

1. The system shall be available on both Windows and Mac systems.
   1. This is important for Customers.
2. The system should communicate with Payment Companies using Secure Sockets Layer (SSL).
   1. This is important for Customers and Payment Companies.
3. The system should encrypt personal information of customers using a public key algorithm.
   1. This is important for Customers
4. The system shall return the results of a search in less than five seconds.
   1. This is important for Customers and Managers/Staff
