# Tutorial 06 – Software Design

## Case Study 1

During the interviews with the domain experts, the team simplified the order processing and invoicing required for a company. Listed is the summary:

1. The company produces a number of products.
2. Customer-specific discounts are given based on past relationships
3. Users of the system are classified into employees and managers
4. An order can consist of multiple items (products and quantities)
5. Wholesale prices are charged for large quantities (the required quantity varies for products)
6. Only managers are allowed to add new orders. All employees may add customers or products, despatch orders, and receive payment
7. An order is despatched only when all items are produced/filled.
8. When an order is supplied invoice must be generated.
9. An order can be canceled until it is despatched.
10. Payment can be received (must capture payment type) only after the despatch of the order and invoice.
11. Order must be closed on payment.
12. The system must allow all orders to be viewed.

Identify use cases

a. Identify actors

b. Main behaviors

![Use case diagram: order processing and invoicing](images/Week6/01_use_case_order_processing.png)

c. Identify scenarios for use cases

![Activity diagram with swimlanes: order processing and invoicing](images/Week6/02_activity_order_processing.png)

d. Questions you can ask

   i. Who are the people who use this system to enter information?

   ii. Which people use this system as recipients of information?

   iii. What are the other systems that this system will interact with?

e. Create the Class diagram of the system. Ensure you include an adequate level of detail (attributes, method, multiplicity).

![Class diagram: order processing and invoicing](images/Week6/03_class_order_processing.png)

## Case Study 2

You are involved in the Semwork project. The project is about the Conference Registration Management system. The following details are as follows:

A registrant may have one or more registrations for a given conference. Registrations may be incomplete, active, or canceled. Thus, the system allows a registrant to register for one or more activities, cancel activities, register for additional activities, and pay separately for these various registrations. A given registration may, therefore, have one or more payments. Payment may be via cash or credit card.

Each registration may have zero or one cancellation. The model allows for tracking of the cancellation request date, processing date, reason, and method (e.g. written, phone). A cancellation may or may not have an associated Refund. For example, if an incomplete registration (payment not yet made) was canceled, there would be no associated refund.

A registration is composed of one or more registration selections, as conference attendees may elect to participate in numerous conference activities. Registration Selection includes Conference offerings such as Seminars and Workshops. A registration selection may also consist of extra copies of Conference Materials, such as Proceedings, Workshop Notes, or Seminar Notes. Overall, the model is flexible to track each registrant for multiple registrations (incomplete, active, or canceled), payments, and cancellations.

Here are the requirements:

- Identify Use Cases
- Identify scenarios for use cases.

![Activity diagram with swimlanes: conference registration](images/Week6/04_activity_conference_registration.png)

- Create a class diagram for the registration system as described above. Ensure you include an adequate level of detail (attributes, method, multiplicity).

![Class diagram: conference registration](images/Week6/05_class_conference_registration.png)
