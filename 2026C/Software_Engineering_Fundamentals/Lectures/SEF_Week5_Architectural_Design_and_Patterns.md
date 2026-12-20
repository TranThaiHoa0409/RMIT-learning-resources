# Week 5: Architectural Design and Patterns

## Module Learning Outcomes

- MLO1: Define what software architecture and architectural design decisions are.
- MLO2: Differentiate and analyze software architecture and architectural design, including architectural styles such as layered, client-server, and microservices.
- MLO3: Evaluate and communicate architectural decisions by considering quality attributes and documenting designs using appropriate diagrams and models.

## Overview

On this lecture, you will ...

- Overview types of software architectures
- Understand web applications' general architecture
- Understand MVC pattern

Reading

- Pressman, Roger S., Author, and Maxim, Bruce R. Software Engineering: A Practitioner's Approach. Eighth ed. New York, NY: McGraw-Hill Education, 2015. Web. Chapter 16 and 17.
- Otero, Carlos. Software Engineering Design. 1st ed. CRC, 2012. Applied Software Engineering Ser. Chapter 3 and 4.

## What is Architecture?

- A high-level model of a *thing* (a house, bridge, system, car, etc.)
  - Describes critical aspects of the *thing*
  - Understandable to many stakeholders
    - architects, engineers, workers, managers, customers
  - Allows evaluation of the thing's properties before it is built

## What do we mean by architecture?

**Software Architecture:** The fundamental organization of a system embodied in its components, their relationships to each other, and to the environment, and the principles guiding its design and evolution.

IEEE 1471-2000 - IEEE Recommended Practice for Architectural Description for Software-Intensive Systems.

Software Architecture = A Set of Architectural Design Decisions

But how do we know which components and relationships are important?

> "In most successful software projects, the expert developers working on that project have a shared understanding of the system design. This shared understanding is called 'architecture.' This understanding includes how the system is divided into components and how the components interact through interfaces. These components are usually composed of smaller components, but the architecture only includes the components and interfaces that are understood by all the developers."
>
> Ralph Johnson, quoted in "Who need an Architect?" Fowler (2003)

## Components

- A component is a unit of computation or a data store.
- Components:
  - Clients
  - Servers
  - Databases
  - Filters
  - Layers
  - Abstract Data Types (ADTs)
  - A component may be simple or composite.

## Connectors/Interfaces

- A connector is an architectural element that models:
  - Interactions among components
  - Rules that govern those interactions
- Simple interactions
  - Procedure calls
  - Shared variable access
- Complex and semantically rich interactions
  - Client-Server Protocols
  - Database Access Protocols

## Why is architecture important?

- Software architecture provides a representation that facilitates communication among all stakeholders.
- The architecture highlights early design decisions that will have a profound impact on all software engineering work that follows.
- Architecture "constitutes a relatively small, intellectually graspable model of how the system is structured and how its components work together" (Pressman, 2015)

## Even Simple Software is Complex

Source code level view of an application

![Source code level view of an application](images/Week5/10_source_code_level_view.png)

## Architecture Alleviates the Complexity

Architecture level view of the application

![Architecture level view of the application](images/Week5/11_architecture_level_view.png)

## Architectural representations

- Simple, informal block diagrams showing entities and relationships are the most frequently used method for documenting software architectures.
- But these have been criticized because they lack semantics, and do not show the types of relationships between entities nor the visible properties of entities in the architecture.
- Depends on the use of architectural models. The requirements for model semantics depend on how the models are used.

## Box and line diagrams

- Each box in the diagram represents a component
- Arrows/lines mean that data and or control signals are passed from component to component in the direction of the arrows.
- Very abstract - they do not show the nature of component relationships nor the externally visible properties of the subsystems.
- However, useful for communication with stakeholders and for project planning.

## The architecture of a packing robot control system

![Architecture of a packing robot control system](images/Week5/14_packing_robot_architecture.png)

## Architecture and system characteristics

- Performance
  - Localise critical operations and minimise communications. Use large rather than fine-grain components.
- Security
  - Use a layered architecture with critical assets in the inner layers.
- Availability
  - Include redundant components and mechanisms for fault tolerance.
- Maintainability
  - Use fine-grain, replaceable components.

## Architectural design decision

- Architectural design is a creative process, so the process differs depending on the type of system being developed.
- However, a number of common decisions span all design processes and these decisions affect the non-functional characteristics of the system.

## Architectural design decisions

![Architectural design decisions](images/Week5/17_architectural_design_decisions.png)

## Design Issues, Options and Decisions

- A designer/architect is faced with a series of **design issues**
  - These are sub-problems of the overall design problem.
  - Each issue normally has several **alternative solutions** (or **design options**)
  - The designer makes a **design decision** to resolve each issue.
    - This process involves choosing the best option from among the alternatives.

![Design issues, options and decisions](images/Week5/18_design_issues_options_decisions.png)

## Questions

Q1: Is this sentence correct? "all architecture is design but not all design is architecture." Justify your answer

## Architecture vs Design

![Architecture vs Design: level of abstraction](images/Week5/20_architecture_vs_design_abstraction.png)

![Architecture of the packing robot control system vs design of the Vision system](images/Week5/21_architecture_vs_design_vision_system.png)

## Questions?

Q2: Name one artifact that the architect uses to design the architecture of a system.

- Q2.1: Are all requirements captured in the requirements documents equally important for the architect?
- Q2.2: Should the architect consider all these requirements to design the architecture of a system?

## Architecturally Significant Requirements

- Architecturally significant requirements (ASRs) are requirements that will have a profound effect on the architecture.
- From whom/sources the architect can gather ASRs?
  - From Requirements Documents
  - By Interviewing Stakeholders
  - By Understanding the Business Golas

## An Architectural Decision in the Grab Food App*

Design Issue: Which mapping API (Application Programming Interface) service should be used for tracking and routing deliveries?

### Decision 1

| Field | | Content |
|---|---|---|
| Design issue | | Which mapping API (Application Programming Interface) service should be used for tracking and routing deliveries? |
| Context | | One of the key features of the Uber Eats app is tracking of orders and routing or selecting available riders near the restaurant. An efficient and accurate mapping API service with long term support is a must have for the app. |
| Quality attributes | | Accuracy, Cross-Platform Compatibility |
| Architectural options | Identifier | Using Google Maps API |
| | Description | Using google maps API to get directions, distance between and find the closest rider to the restaurant |
| | Status | Accepted |
| | Evaluation | **Accuracy** - The Google Maps API is highly accurate, and the traffic estimation is also perfectly accurate due to the wide number of Google car users.<br>**Accuracy** - The time estimation provided is very accurate as it considers the ongoing traffic data.<br>**Cross-Platform Compatibility** - Compatible across all platforms |
| | Rationale | This option is chosen as it more accuracy and is compatible for all devices and platforms. |

### Decision 2

| Field | | Content |
|---|---|---|
| Design issue | | Which mapping API (Application Programming Interface) service should be used for tracking and routing deliveries? |
| Context | | One of the key features of the Uber Eats app is tracking of orders and routing or selecting available riders near the restaurant. An efficient and accurate mapping API service with long term support is a must have for the app. |
| Quality attributes | | Accuracy, Cross-Platform Compatibility |
| Architectural options | Identifier | Using Microsoft Bing Maps API |
| | Description | Using Bing maps API to get directions, distance between and find the closest rider to the restaurant |
| | Status | Rejected |
| | Evaluation | **Accuracy** - The Bing Maps API is highly accurate (i.e., location).<br>**Accuracy** - The time estimation provided is not that accurate as and often shows a higher time variance.<br>**Cross-Platform Compatibility** - Compatible across all platforms but image quality is less when viewing through mobile devices. |
| | Rationale | This option is rejected as the accuracy of time estimation is not that good and that is a crucial factor for Uber Eats app.. |

## Is there any mistake in the documented ADD?

| Field | | Content |
|---|---|---|
| Design issue | | How can we solve the problem of user privacy protection? |
| Context | | Uber Eats is a service-based system with a large user base. The system should protect the user's privacy as much as possible when the delivery man delivers the food. There needs to be an effective way to deal with these privacy issues. |
| Quality attributes | | Performance, Security |
| Architectural options | Identifier | Hide customer phone numbers |
| | Description | Delivery workers and businesses must go through transit stations to reach customers |
| | Status | Accepted |
| | Evaluation | **Performance**: Slow. Delivery workers and businesses were unable to contact customers in the first place to report problems. They need to go through transit to reach customers.<br>**Security**: high. In this way, delivery attendants and merchants cannot know users' real phone numbers, protecting users' privacy. |
| | Rationale | By contrast, slow performance is not a big deal. Protecting users' private information is a top priority. |

## Is there any mistakes in the documented ADD?

| Field | | Content |
|---|---|---|
| Design issue | | How can we solve the problem of user privacy protection? |
| Context | | Uber Eats is a service-based system with a large user base. The system should protect the user's privacy as much as possible when the delivery man delivers the food. There needs to be an effective way to deal with these privacy issues. |
| Quality attributes | | Performance, Security |
| Architectural options | Status | Rejected |
| | Evaluation | **Performance**: poor. Customers can not experience the convenience brought by the system, but also have to go to the collection point to pick up the food.<br>**Security**: high. In this way, users' privacy can be completely protected. |
| | Rationale | This approach is open to debate. The real purpose of Uber Eats is to provide convenience to customers, but it's putting the cart before the horse by denying convenience to users for privacy reasons. |

> The design issue is correct, but the design options are not related to architecture. They do not impact the architectural design at all.

## An Example of Design Decision for Firefighting Software-intensive System

![Design decision for a firefighting software-intensive system](images/Week5/29_firefighting_gateway_decision.png)

## Use this Template for Document Architectural Decisions

| Field | | Content |
|---|---|---|
| Design issue | | What was the design issue that needed to be solved (by taking a decision)? |
| Context | | Motivate why the design issue has been selected under the context of the software system |
| Quality attributes | | What quality attributes have been used to select the decision based on the available options. |
| Architectural options (Repeat for each option) | Identifier | Name of the option |
| | Description | Short description of the option |
| | Status | Has this option been accepted or rejected? |
| | Evaluation | To which extent does this option impacts quality attributes? |
| | Rationale | Why has this option been accepted or rejected? |

Source: Qing Gu et al., A template for SOA design decision making in an educational setting, 2010

## Quality Attributes

A quality attribute (QA) is a measurable or testable property of a system that is used to indicate how well the system satisfies the needs of its stakeholders beyond the basic function of the system.

![Quality attributes (ISO/IEC 25010 product quality)](images/Week5/32_quality_attributes_tree.png)

| Quality attribute | Definition |
|---|---|
| Functional suitability | Degree to which a product or system provides functions that meet the stated and implied needs when used under the specified conditions. |
| Performance efficiency | Performance relative to the amount of resources used under the stated conditions. |
| Compatibility | Degree to which a product, system, or component can exchange information with other products, systems, or components, and/or perform its required functions, while sharing the same hardware or software environment. |
| Usability | Degree to which a product or system can be used by specified users to achieve specified goals with effectiveness, efficiency, and satisfaction in a specified context of use. |
| Reliability | Degree to which a system, product, or component performs the specified functions under the specified conditions for a specified period. |
| Security | Degree to which a product or system protects information and data so that persons or other products or systems have the degree of data access appropriate to their types and levels of authorization. |
| Maintainability | Degree of effectiveness and efficiency with which a product or system can be modified by the intended maintainers. |
| Portability | Degree of effectiveness and efficiency with which a system, product, or component can be transferred from one hardware, software, or other operational or usage environment to another. |

## Architectural Patterns (Software Design Patterns)

- An architectural pattern is a general, reusable solution to a commonly occurring problem in software architecture within a given context*.
- An architectural pattern is a stylized description of good design practice, which has been tried and tested in different environments.
- Patterns should include information about when they are and when they are not useful.
- Patterns may be represented using tabular and graphical descriptions.

\* R. N. Taylor, N. Medvidović and E. M. Dashofy, Software architecture: Foundations, Theory and Practice. Wiley, 2009.

## Tabular Description of Patterns

| Name | |
|---|---|
| Description | |
| Example | |
| When used | |
| Advantages | |
| Disadvantages | |

## Microservices

- Processes that communicate over a network using technology-agnostic protocols (e.g. HTTP / Messaging)
- Modeled around business Concepts
- Can be implemented using different programming languages, persistence layers, etc.
- **Small and independently deployable**
- **Fully autonomous**
- Distributed
- Observable and Monitoring

![Microservices architecture: user, gateway and services with their own databases](images/Week5/37_38_microservices_architecture.png)

Modularity

- ✓ Scalable
- ✓ Fault tolerant and Resilient
- ✓ Distributed development and deployment
- ✓ Changes do not affect other services
- ✗ Design and runtime complexity
- ✗ Distributed environment
- ✗ Networks are slow and additional source of problems

## Example Microservices architecture pattern

| Name | Microservices |
|---|---|
| Description | An architectural style that structures an application as a collection of small, independently deployable services. Each service runs in its own process and communicates over a network. |
| Example | E-commerce applications (e.g. separate services for payment, inventory, and user management). |
| When used | When a complex application that requires scalability, flexibility, and frequent updates, provided the team is ready to handle the associated complexities. |
| Advantages | **Scalability:** Services can be scaled individually based on load.<br>**Flexibility:** Different services can use different technologies and programming languages.<br>**Resilience:** Failure in one service doesn't directly impact others.<br>**Development Speed:** Teams can develop and deploy services independently. |
| Disadvantages | **Complexity:** increased operational complexity due to managing multiple services.<br>**Data Consistency:** Maintaining data consistency across services can be challenging<br>**Network Latency:** Increased network communication may lead to latency issues.<br>**Monitoring:** Requires robust monitoring and logging solutions to track service interactions and performance. |

## Layered architecture pattern

- Used to model the interfacing of sub-systems.
- Organizes the system into a set of layers (or abstract machines) each of which provides a set of services.
- Supports the incremental development of sub-systems in different layers.
- When a layer's interface/functionalities change, only the next layer is affected.

## Example architecture of the Mentcare System

![Example architecture of the Mentcare system](images/Week5/41_mentcare_layered_architecture.png)

## The layered architecture pattern

| Name | Layered architecture |
|---|---|
| Description | Organizes the system into layers with related functionality associated with each layer. A layer provides services to the layer above it so the lowest-level layers represent core services that are likely to be used throughout the system. |
| Example | The architecture of the Mentcare system |
| When used | Used when building new facilities on top of existing systems; when the development is spread across several teams with each team responsibility for a layer of functionality; when there is a requirement for multi-level security. |
| Advantages | **Allows replacement of entire layers so long as the interface is maintained.** Redundant facilities (e.g., authentication) can be provided in each layer to increase the dependability of the system. |
| Disadvantages | In practice, providing a clean separation between layers is often difficult and a high-level layer may have to interact directly with lower-level layers rather than through the layer immediately below it. **Performance can be a problem because of multiple levels of interpretation of a service request as it is processed at each layer.** |

## The organization of the Model-View-Controller

![Organization of the Model-View-Controller](images/Week5/43_mvc_organization.png)

- The Model component manages the system data and associated operations on that data.
- The View component defines and manages how the data is presented to the user (e.g., Chart, diagram or table).
- The Controller component manages user interaction (e.g., key presses, mouse clicks, etc.) and passes these interactions to the View and the Model.

## Web application architecture using the MVC pattern

![Web application architecture using the MVC pattern](images/Week5/44_web_application_mvc_architecture.png)

## The Model-View-Controller (MVC) pattern

| Name | MVC (Model-View-Controller) |
|---|---|
| Description | Separates presentation and interaction from the system data. The system is structured into three logical components that interact with each other. The Model component manages the system data and associated operations on that data. The View component defines and manages how the data is presented to the user. The Controller component manages user interaction (e.g., key presses, mouse clicks, etc.) and passes these interactions to the View and the Model. |
| Example | The architecture of a web-based application system organized using the MVC pattern. |
| When used | **Used when there are multiple ways to view and interact with data.** Also used when the future requirements for interaction and presentation of data are unknown. |
| Advantages | **Allows the data to change independently of its representation and vice versa.** Supports presentation of the same data in different ways with changes made in one representation shown in all of them. |
| Disadvantages | **Can involve additional code and code complexity** when the data model and interactions are simple. |

## Key points

- A software architecture is a description of how a software system is organized.
- Architectural design decisions include decisions on the type of application, the distribution of the system, the architectural styles to be used.
- Architectural patterns are foundational solutions that describe the overall structure and organization of software systems.

# Pre-class

## Software Architecture

Architecture is often understood as the high-level model of a thing, which describe critical aspects of said thing, is understandable to its multiple stakeholders, and allows evaluation before the thing is even built.

If you just want to set up a tent, architecture is more than unnecessary overthinking. But if you want to build a house that last for years and can even be upgraded when your needs evolve, then architecture is necessary. The same thing goes for software and software architecture.

### What Does a Software Architecture Entail?

> [...] system is divided into components and how the components interact through interfaces. These components are usually composed of smaller components, but the architecture only includes the components and interfaces that are understood by all developers.
>
> Martin Fowler (2003) in Who Needs an Architect?

Software architecture is often represented as simple, informal block diagrams showing entities and relationships.

But even simple software is complex. The front-end and back-end of a system would require at least two different programming languages, and building each part of the system would require a different domain of expertise. How detailed should a developer building a specific part be able to explain the entire system? A software architecture should not overwhelm its developers before they even start working.

Sometimes, people use "architecture" to talk about design to make it sound more important.

Compare the information conveyed in a software architecture chart and a software design chart. How are they similar to or different from each other?

Architecture view of an application

![Architecture view of an application](images/Week5/pre_01_architecture_view.png)

System design view of an application

![System design view of an application](images/Week5/pre_02_system_design_view.png)

Ultimately, an architecture includes all the important elements of a system, whatever the elements may be. But how do we recognise what elements are important in the system? By going through and making decisions.

### Architectural Design Decisions

The architectural design decision-making process will differ depend on the type of system being developed, but generally, you will be asking common questions like:

- What will be the fundamental approach used to structure the system? What architectural patterns or styles might be used? Is there a generic application architecture that can act as a template for the system being designed?
- What strategy will be used to control the operation of the components in the system? How will the structural components in the system be decomposed into sub-components? How will the system be distributed across hardware cores or processors?
- What architectural organisation is best for delivering the non-functional requirements of the system?
- How should the architecture of the system be documented?

Architecture can be defined as "a set of design decision that must be made early in a project," even though Fowler (2003) argues that it's closer to "the decisions you wish you could get right early in a project." As a software architect, you will find yourself facing many design issues, each with its own sub-problems and several alternative solutions, or design options, to resolve them. It is the architect's job to make a design decision on the best option from among the alternatives.

To document the alternatives weighing process, you will use this template:

#### Template for Documenting Architectural Decisions

| Field | | Content |
|---|---|---|
| Design issue | | What was the design issue that needed to be solved? |
| Context | | Why the design issue has been selected under the context of the software system. |
| Quality attributes | | What quality attributes have been used to select the decision based on the available options. |
| Architectural options (Repeat for each option) | Identifier | Name of the option |
| | Description | Short description of the option |
| | Status | Has this option been accepted or rejected? |
| | Evaluation | To which extent does this option impacts quality attributes? |
| | Rationale | Why has this option been accepted or rejected? |

Assignment Note: This template will appear again in your Assignment 3 (In-Class Test) in Week 12.

That is enough musing about software architecture. Anymore than this would overwhelm you too.

## Architectural Designs and Patterns

An architectural pattern is a general solution to a commonly occurring problem in software architecture within a given context — when a pattern is useful and when it is not. This week, you will explore three common architectural patterns: model-view-controller (MVC), microservices, and layered.

### Model-View-Controller (MVC)

The MVC architecture is one of the first approaches to describe software constructs in terms of their responsibilities. It separates the presentation and interaction from the system data, structuring the system into three components that interact with each other:

- **Model** component manages the system data and associated operations on that data.
- **View** component defines and manages how the data is presented to the user — e.g., chart, diagram or table.
- **Controller** component manages user interaction — e.g., key presses, mouse clicks and passes these interactions to View and Model.

![MVC components infographic](images/Week5/pre_03_mvc_components.png)

This diagram illustrates the organisation and flow of the Model-View-Controller (MVC) architecture. Model encapsulates application state and notifies view of state change. View renders model, requests model updates, and sends user events to controller. Controller maps user actions to model updates and selects view.

The data and control signals flow in a cycle: The View sends User events to the Controller. The Controller maps those actions, potentially causing a State change in the Model. The View requests a State query (data) from the Model to update the display. The Model sends a Change notification back to the View when its data has been updated. The Controller also provides View selection logic to the View.

Match this web application's MVC responsibilities to its corresponding component.

This diagram shows a web application architecture using the MVC pattern and how it interacts with a browser.

![Web application MVC responsibilities matching](images/Week5/pre_04_mvc_web_application.png)

This pattern is commonly used for designing web-based applications. It allows the data to change independently of its representation and vice versa. However, even when the model and interactions are fairly simple, the MVC architecture can still involve code complexity.

MVC is good for the days when you are solely reliant on a single front-end like a web browser. These days, you may want to use the same back-end service no matter if you were using a mobile app, TV, or even smart refrigerator. For scalability like that, microservices architecture is better than MVC.

### Microservices

The microservices architecture structures an application as a collection of small and deployable services. They communicate over a network, but each service runs in its own process, different programming languages even, so one's failure won't impact the whole application.

You can think of an e-commerce application that has separate services for order, payment, inventory, user management, etc. If the payment service was down, it would just affect customers who were checking out their orders at the time, and other users would still be able to use the app normally.

However, the flexibility of microservices comes with great operational complexities.

![Microservices architecture pattern: a user accessing a Gateway, which routes requests to Service 1, Service 2, Service 3, each with its own database](images/Week5/pre_05_microservices_pattern.png)

Which application do you know or think is using the microservices architecture?

Share their name in the word cloud below.

Do you think the microservices architecture has benefited or disadvantaged the application? Cite any incident(s) that made you think so.

Microservices architecture is not recommended for simple systems due to the complexities associated with it. Instead, you should look into layered architecture.

### Layered

The layered architecture is a relatively straight-forward pattern. It organises the system into a set of layers, where each layer provides a set of services to the layer above it. The lowest-level layers represent the core services that are used throughout system. When a layer's interface or functionalities change, only the next layer is affected.

Take this medical information system as an example of a layered architecture:

![Layered architecture of a medical information system](images/Week5/pre_06_layered_medical_information_system.png)

The layered architecture is appropriate when you need multi-level security (e.g. providing authentication in each layer), and an entire layer of services can be replaced, as long as the interface is maintained. It is also fitting for when you are building new facilities on top of existing systems, or when the development is spread across several teams, with each team responsible for a layer of functionality.

However, in practice, providing a clean separation between layers is often difficult and a high-level layer may interact directly with lower-level layers, rather than through the layer immediately below it. This eventually can result in performance problems.

Ultimately, each architectural pattern has its own advantages and disadvantages, cases where it is useful and where it is not. There is no right or wrong to software architecture design, as long as you can justify your decisions.

## Further Reading

- [Who Needs an Architect? (Martin Fowler, 2003)](https://martinfowler.com/ieeeSoftware/whoNeedsArchitect.pdf)
- [Software Architecture: An Introduction (Nenad Medvidovic)](http://ilab.usc.edu/classes/2003cs597f/CS597.ppt)
- [Towards a UML Profile for Software Product Lines (UML diagram image source)](https://www.researchgate.net/publication/220941908_Towards_a_UML_Profile_for_Software_Product_Lines)
