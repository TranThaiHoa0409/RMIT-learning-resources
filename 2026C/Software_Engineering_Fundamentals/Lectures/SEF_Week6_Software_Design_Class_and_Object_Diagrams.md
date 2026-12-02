# Software Design: UML Class and Object Diagrams

## Module Learning Outcomes

- **MLO1:** Distinguish between design, technical design, and program designs, explaining their roles in the software development lifecycle.
- **MLO2:** Analyze the UML Class notation and the relationships between classes.
- **MLO3:** Construct and interpret UML class and object diagrams to model the structure and behavior of software systems.

## The Waterfall Model

![The Waterfall Model](images/Week6/03_waterfall_model.png)

## Software Design

- The design describes the solution to the problem presented during the requirements phase.
- The design describes **how** the requirements will be provided.
- The first phase of development (sufficient detail to allow programming to follow).
- Addresses ambiguity and reduces time and cost for remaining phases.

## Conceptual Design vs Technical Design

![Conceptual design vs technical design: a two part design process](images/Week6/05_conceptual_vs_technical_design.png)

## Conceptual Design

![The design process cycle](images/Week6/06_design_process_cycle.png)

The conceptual design is for the user

- High level abstraction
- Describes functions
- Implementation independent

## Technical Design

Technical design – for the developer

- **Description of hardware**
  - Communications
  - Operations – card readers etc.
- **Description of software**
  - Functions
  - Interfaces
- **Description of data**
  - Data flow, inputs, outputs and network structure
  - Database structure & verification

Often diagrammatic and systematic

Example: SQL query of XYZ Table in ABC database selection on user role and report type. Result sorted by alpha and listed in drop down selection box on webPage.htm under "Reports" heading….

## Program Design

Program design – for the coder

Most detailed technical design

- Describes the modules and their interfaces
- Focused on the algorithmic & data structure level
- Data inputs, outputs, formatting, validation & processing algorithm all described
- Pseudo-code, program map, expected values, decision reasoning explained

### Program Design Example

For a login feature:

- **Technical design:**
  - Use OAuth 2.0 for authentication
  - API endpoint: /login accepts POST request with credentials
- **Program design:**
  - Write a function validateUser(username, password)
  - Use try/catch to handle login errors
  - Store session tokens securely

### Program Design

**Example:**

```text
IF webPage.htm selected THEN
    SEARCH Financial.reportTable for This.Role.value
        IF This.Role.value==userRole THEN
            SELECT reportType value
        IF reportType.count>1 THEN
            SORT by increasing alpha order…
```

- **Procedure Name:** PopulateList()
- **Part of:** Financial Reporting Subsystem
- **Called by:** LoadPage()
- **Purpose:** To select records an load drop down list
- **Designer:** Fred Bloggs
- **Parameters:** Role.value…

## Design Patterns

- Patterns are proven methodologies for solving specific problems
- Break problem into pieces and solve for each piece (can't solve a crossword in one move)
- Each pattern describes a problem which occurs over and over again in our environment, and then describes the core of the solution to that problem, in such a way that you can use this solution a million times over, without every doing it the same way twice

- The most well known software design patterns (23 in total) were documented by The Gang of Four (GOF) in their book Design Patterns – Elements of Reusable Software (1995)
- Authors: Erich Gamma, Richard Helm, Ralph Johnson and John Vlissides
- This will be covered in detail in SEPT later in your program

## Design Techniques

Four common techniques

- **Normative:** use designs that have worked before – patterns
- **Rational:** examine variations & trade offs, speed, resource use etc (reasonable).
- **Argumentative:** brainstorm and review
- **Heuristic:** work from experience

All four may be used in one project

How are we going to design…something huge all at once?

- Cover all essential cases
- Identify the requirements, subsystems, data functions then decide how each should be implemented

## System Decomposition

| Type | Description |
|---|---|
| **Modular** | Break down a system into multiple modules by their functionality/ operation |
| **Data Oriented** | High level data structures & low-level data elements.<br>• Database – tables – fields |
| **Event Oriented** | System events, inputs, outputs, and state changes |
| **Outside-in** | Black box system, Inputs-outputs |
| **Object-oriented** | Identify classes of objects and their relationships<br>Type – attributes – actions |

## Object-oriented Design

Example:

![Object-oriented design example: Transport, Public, Private, Train, Bus, Truck, Car](images/Week6/16_oo_design_transport_example.png)

# Design with Class Diagrams

## Design Phase

- Design: specifying the structure of how a software system will be written and function, without actually writing the complete implementation
- A transition from "WHAT" the system must do, to "HOW" the system will do it
  - What classes will be needed to implement a system that meets our requirements?
  - What fields and methods will each class have?
  - How will the classes interact with each other?

## What is Class Diagram ?

**Structural UML diagram** that **describes the structure of a system** by showing the system's classes, their attributes, operations (or methods), and the relationships among objects.

At an early stage, a class diagram might give an **overall structure view of the system** without many details.

## Class Diagram in UML

![Class Diagram in the classification of UML diagram types](images/Week6/20_class_diagram_in_uml_classification.png)

## Benefits of class diagrams

- Illustrate data models for information systems, no matter how simple or complex.
- Create detailed charts that highlight any specific code needed to be programmed and implemented to the described structure.
- Provide an implementation-independent description of types used in a system that are later passed between its components.

## Class

A Class is a representation of entities with **common characteristics**

![UML representation of a class and the Bank Account example](images/Week6/22_uml_class_notation.png)

### Class: Example

```java
public class Student {

    /**
     * Default constructor
     */
    public Student() {
    }

    private String ID;
    private String Name;
    private int GPA;

    public void Enroll() {
        // TODO implement here
    }
}
```

![Student class diagram](images/Week6/23_student_class_diagram.png)

## Attribute

- A significant piece of data containing values that describe each instance of that class.
- Also called *fields, variables, properties.*

**ZOO SYSTEM**

![Animal class with attributes](images/Week6/24_animal_attributes.png)

The slide pairs the class with a photo of a tortoise labelled with an instance of Animal: name: RUTH, id: 304, age: 114.

## Method

- A significant piece of data containing values that describe each instance of that class.
- Also called *fields, variables, properties.*

**ZOO SYSTEM**

![Animal class with attributes and methods](images/Week6/25_animal_methods.png)

The slide pairs the class with the same tortoise photo, where the name changes from RUTH to RITA.

## Visibility

- Visibility markers signify how the system can access the information contained within a class.

![Animal class with visibility markers highlighted](images/Week6/26_animal_visibility.png)

**VISIBILITY**

- `-` private
- `+` public
- `#` protected
- `~` package/default

## How to draw Class Diagram ?

1. Identify all important classes
2. Draw each class with corresponding attributes and operations
3. Show Relationship between classes
4. Show Inheritance
5. Association Classes if necessary

![Class, attributes, methods and relationships](images/Week6/27_class_relationships_overview.png)

## Identify all important classes

- Class identification from project spec/requirements
  - Nouns are potential classes, objects, fields
  - Verbs are potential methods or responsibilities of a class
- Class Responsibilities Collaborator (CRC) card exercise:
  - Write down classes' names on index cards
  - Next to each class, list the following
    - Responsibilities: problems to be solved; short verb phrases
    - Collaborators: other classes that are sent messages by this class (asymmetric)

### Five stereotype (class)

- **Entity Class**
  - Describe business entity. e.g. Patient or an Invoice
- **Boundary Class**
  - Indicate the interfaces (commonly screens, forms, web pages)
- **Control Class**
  - That is used to link entity classes to boundary (interface)classes, in order to reduce class coupling.
- **Table Class**
  - Typically in a relational database.
- **Utility Class**
  - They are classes that help in performing mathematical functions, date calculation, etc.

## How to draw Class Diagram ?

### 1. Identify all important classes

Classes identified: Student, Course, Enrollment, Assessment

![Use cases mapped to domain classes](images/Week6/30_use_case_to_domain_classes.png)

### 2. Draw each class with corresponding attributes and operations for the use case "Record Student Result"

![Empty class boxes: Student, Enrollment, Course, Assessment](images/Week6/31_empty_class_boxes.png)

### 3. Show Relationship between classes

**Inheritance:** a generalization relationship

**Association:** a usage relationship

- Dependency
- Aggregation
- Composition

![Notations of association, aggregation, composition, dependency and inheritance](images/Week6/32_relationship_notations.png)

## Association Relationship

- Need to send and receive data between them (objects of the classes).
- Example:
  - A student will choose the desire courses — that means there is an association between student and course class.
  - Many staff works under a manager — Here staff and manager classes have an association

### Association + Label

![Association with label: chooses, has](images/Week6/34_association_label.png)

### Association + Label + Direction

![Association with label and direction](images/Week6/35_association_direction.png)

### Association + Label + Direction + Multiplicity

Wherever the association relationship, there must be a multiplicity

![Multiplicity table and Student 0..* chooses 1..* Course](images/Week6/36_association_multiplicity.png)

## Aggregation Relationship

Aggregation is a special type of weaker *Whole - Part association relationship* between two classes where **the part can exist separately from the whole.**

![Aggregation: Whole and Part](images/Week6/37_aggregation.png)

Example:

- Collection & Book
- Department & Employee
- Computer & Mouse
- Team & Player

## Composition Relationship

It is also special type of weaker *Whole - Part association relationship* between two classes where **the part CANNOT exist separately from the whole.**

![Composition: Whole and Part](images/Week6/38_composition.png)

Example:

- Browser & Tab
- User & Shopping Cart

## Dependency Relationship

- Exist between two classes if the **changes to the definition of one may cause changes to the other** (but not the vice versa).
- Passing objects as an argument represents the dependency relationship

Example: **Schedule** class depends on **Meeting** class

![Schedule depends on Meeting](images/Week6/39_dependency.png)

## Class Relationship Summary

- **Aggregation:** "is part of"
  - Symbolized by a clear white diamond
- **Composition:** "is entirely made of"
  - Symbolized by a black diamond
  - Stronger version of aggregation
  - The parts live and die with the whole
- **Dependency:** "uses temporarily"
  - Symbolized by dotted line
  - Often is an implementation detail, not an intrinsic part of that object's state

## How to draw Class Diagram ?

1. Identify all important classes
2. Draw each class with corresponding attributes and operations
3. Show Relationship between classes
4. Show Inheritance (Generalization)
5. Association Classes if necessary

## Inheritance

Inheritance means showing the **parent-child or superclass-subclass relationship**

![Inheritance: Parent and Child](images/Week6/42_inheritance.png)

### Inheritance: Example

![Inheritance example: Employee, Teacher, Administrator](images/Week6/43_inheritance_employee.png)

## Association Class

A class attached to an association to model an association as a UML class. It has its own name, attributes operations, just like any other ordinary class.

![Association class](images/Week6/45_association_class.png)

### Example: Students enroll in Courses

![Association class: Enrollment between Student and Course](images/Week6/46_association_class_enrollment.png)

### Example: Employee take a job in a Company

![Association class: Job between Employee and Company](images/Week6/47_association_class_employee_job.png)

## Example - People

![People example: Person, Address, Student, Professor](images/Week6/48_example_people.png)

Let's add the visibility attributes

## Example – Online Shopping

![Online shopping class diagram](images/Week6/49_example_online_shopping.png)

## Useful Tips

- It is usually best to keep the diagram as **simple as possible**.
- Only add further information if it is really likely to be **useful in understanding the requirements or producing a suitable design.**

## Class diagram Pros and Cons

Class diagrams are great for:

- Discovering related data and attributes
- Getting a quick picture of the important entities in a system
- Seeing whether the relationships between objects
- Spotting dependencies between one class/object and another

Not so great for:

- Discovering algorithmic (not data-driven) behavior
- Finding the flow of steps for objects to solve a given problem
- Understanding the app's overall control flow (event-driven? web-based? sequential? Etc.)

# Object Diagrams

## What is Object diagram?

- **An instance of class diagram** in a particular moment in runtime that have its own state and data values
- Shows a **snapshot of the detailed state of a system** at a point in time

## Object diagram vs. Class diagram

![Class diagram and the corresponding object diagram](images/Week6/54_class_vs_object_diagram.png)

## Object Diagram components

**Objects**

- **Object Name**: Class name
- **Attribute = value** *(for each attribute)*

**Links:**

- Connecting lines of one object to another.
- You can draw a link while using the lines utilized in class diagrams.

![Object notation and link symbols](images/Week6/55_object_diagram_components.png)

## Elements of Object diagram

- Object – instance of a class
  - If "Car" is a class, a Honda Civic 2017 is an object of a class
- Object attributes – the specific attributes and values of the objects.
  - Ex. name, gender and age of a person.
- Links – connecting lines of one object to another.

## Object diagram example

![Object diagram of an order management system](images/Week6/57_object_diagram_order_management.png)

## Example: Record Student Result

![Class diagram of Record Student Result](images/Week6/58_record_student_result_class_diagram.png)

## Object Diagram of Record Student Result

![Object diagram of Record Student Result](images/Week6/59_record_student_result_object_diagram.png)

# Pre-class

## Software Design with Class Diagrams

After the software architecture, comes the design. Designing a complete software or system all at once is costly in most cases. Instead, you can go for a modular approach — breaking down a system into multiple modules by their functionality or operation, or an object-oriented approach — identifying classes of objects and their relationships and actions.

Class diagrams are a type of structural UML diagram that describes a system in an object-oriented approach. It can be helpful to give you an overall structure view of the system in the early stage, without overwhelming the developers with too many details. To make class diagrams, you will need to answer these questions:

- What classes are needed to implement a system that meets the requirements?
- What fields and methods will each class have?
- How will the classes interact with each other?

But before you go find the answer to these questions, you will need to know...

### What is a Class in Programming?

A class is a representation of entities with common characteristics. In UML, it is visualised as a table with three partitions:

- Class name in the first partition
- Class attributes in the second partition: what information the class holds
- Class operations (methods) in the third partition: what actions the class can do

| Class Name |
|---|
| attributes |
| operations() |

For example, if the Saigon Zoo & Botanical Garden was to record their animals in a class diagram, it would look like:

| Animal |
|---|
| -name: string<br>-id: int<br>-age: int |
| -setName()<br>-eat() |

Feline zookeeper Mika at Saigon Zoo. Please let your lecturer know if you know how old she is. Image source: Mực Tím (2025)

If you have a code, you can also reverse-engineer the program code to identify its equivalent class and draw its class diagram. For example:

```java
public class Student {

   /**
    * Default constructor
    */
   public Student () {
   }

   private String ID;
   private String Name;
   private String GPA;

   public void Enroll() {
       // TODO implement here
   }
}
```

| Student |
|---|
| -ID<br>-Name<br>-GPA |
| +Enroll() |

Visual representations like class diagrams are helpful when you need to explain or discuss your program to stakeholders with limited technical background.

### Identifying Important Classes in a System

If you already have a use case diagram, then identifying the classes inside the system should be quite straightforward. Classes tend to be the nouns, and class operations tend to be the verbs inside the use case diagram. The process for identifying classes follows:

1. **Step 1:** Identify the key nouns in use case descriptions
2. **Step 2:** Map the nouns to the implied action(s) in each use case
3. **Step 3:** Filter and refine the previously identified nouns into final domain classes

Take this course enrollment system as an example:

You can easily identify the nouns from the uses cases and actors involved:

- **Actors:** Student, Lecturer
- **Use cases:** Enroll, Withdraw, Change Personal Details, Record Student Result, View Result

But these are just the more explicit nouns. You will find more nouns as you analyse the specific actions or steps in each use case. For example, the "Enroll" use case implies that "Student registers for a Course, resulting in an Enrollment record". Now you have found "Course" and "Enrollment" as two more nouns or candidate classes.

Once you have applied the process for all use cases and filter your noun list, the classes in the system will emerge to you as "Student", "Course", "Enrollment", and "Assessment".

Try do it yourself. Which specific classes are involved in this use case?

"Lecturer" is not a class in this system despite being one of the nouns. Why so?

Once you have identified all the classes, it is time to visualise the relationships between them and streamline the complex logic that your program will run on. Class diagrams are made for these.

## Relationships Between Classes

There are two main types of relationships in a class diagram: inheritance and association.

### Association Relationships

When classes are in an association relationship, it means that the classes need to send and receive data between each other (objects of the classes). For example, a student will choose the desired courses, so there is an association relationship between the Student class and the Course class.

To visualise the simple association relationship, like Student and Course, you simply connect the classes with a solid line. Along the line, you need to add:

- a label to indicate the action of the class (e.g., "choose"),
- direction of the action (from which class to which),
- and multiplicity (how many instances of each class).

The diagram models a system where every student is required to choose at least one course, and every course can be chosen by any number of students, from zero up to many. Student and Course are two classes in the an association relationship in the diagram.

Only if associations are always simple... Sometimes, you need to deal with special cases of association relationships like aggregation, composition, and dependency.

#### Aggregation

Aggregation represents a "Whole-Part" association relationship between two classes where the part can exist separately from the whole.

For example, the Employee class is part of the Department class, but without the specific Department that the Employee was originally associated with, the Employee class can still exist, as employees can be associated with another department in the organisation. A more specific example is that, without OpenAI, the menace of Sam Altman still exists.

Aggregation relationship is visualised as a solid line with an unfilled diamond at the association end connected to the Whole class.

#### Composition

Composition represents a "Whole-Part" association relationship between two classes where the part cannot exist separately from the whole.

For example, the Shopping Cart class is part of the Customer class, and if there is no Customer class, then there is no Shopping Cart class, as there is no customer for the need of a shopping cart.

The composition relationship is visualised as a solid line with a filled diamond at the association end connected to the Whole class.

Is this an aggregation or composition relationship?

The dependency association relationship will be covered in class.

### Inheritance Relationships

Per the name, it means a class can become a parent class (or superclass) and have child classes (or subclasses). The child classes share the same attributes or methods as their parent class, but they also have some new or different characteristics from the parent class. Inheritance is also called generalisation, as the specialised class points to the general class.

In a graphical representation of inheritance,

- The parent class or Superclass name is written in italic or inside angle brackets <<Superclass>>
- SubClass1 and SubClass2 are specialisations of the Superclass
- A solid line with a hollow arrowhead points from the child to the parent class.

#### How do inheritance relationships make things work?

The various payment options you see at the check-out screen on online shopping apps or websites utilise inheritance relationships. Credit cards, e-wallets, PayPal, etc., can all be modeled as subclasses inheriting the same attributes and behaviours from the superclass PaymentMethod.

Each subclass then adds its own unique attributes and overrides the common methods to fit their requirements — e.g., CreditCardPayment requires attributes like "cardNumber", "expirationDate", "CVV", and PayPalPayment requires attributes "payerEmail" or "token".

Inheritance relationships make the code cleaner and easier to update. When a new payment type is introduced, you simply create a new subclass that inherits from PaymentMethod.

## Prepare for Class

Try to visualise the inheritance relationship in the example above. Post your results to the sharing board.

You can have class attributes and operations different from the ones given by the example. Using the same ones is still fine.

## Further Reading

- [What is a UML Class Diagram? Learn About Class Diagrams and Their Notations – SmartDraw](http://www.youtube.com/watch?v=WI0oyCeon2A)
- [UML Class Diagram Tutorial – Lucidchart](http://www.youtube.com/watch?v=UI6lqHOVHic)
- [Class Diagram – Step by Step Guide with Example – Master2Teach](http://www.youtube.com/watch?v=iLsJ0Ix_dho)
- [What is Class Diagram? – Visual-Paradigm.com](https://www.visual-paradigm.com/guide/uml-unified-modeling-language/what-is-class-diagram)
