# Week 7: UML Sequence Diagram

## Module Learning Outcomes

- MLO1: Explain the purpose of UML sequence diagrams and differentiate them from other interaction diagrams, such as communication diagrams.
- MLO2: Identify and describe the key elements of sequence diagrams, including lifelines, messages, and activation, and apply them in constructing diagrams for simple system scenarios.
- MLO3: Evaluate UML sequence diagrams for accuracy, completeness, and clarity in representing system behavior.

## What are Interaction Diagrams

- Interaction Diagrams show how certain participants (or groups of objects) collaborate in some behavior
- Generally, an Interaction Diagram describes one Use Case
- Several types
  - Communication Diagrams
  - Sequence Diagram

## Communication Diagrams

Consider the problem of an employer allocating a task to an employee.

![Employer allocate task use case](images/Week7/04_employer_allocate_task_use_case.png)

An object diagram could be ......

![Object diagram: Employer, Fred and Jim](images/Week7/04_object_diagram_employer_employees.png)

We can transform Object diagram into a Communication Diagram by showing how the objects communicate to fulfil a use-case scenario.

![Communication diagram with doTask messages](images/Week7/05_communication_diagram_do_task.png)

We can then indicate the behaviour in a class diagram.

![Class diagram Employer and Employee](images/Week7/05_class_diagram_employer_employee.png)

Fulfilling a use case may result in a cascade of communication between different objects.

![Communication diagram cascade](images/Week7/06_communication_diagram_cascade.png)

In this example, each step is completed before the next is started.

The communication between objects can be two way...

![Communication diagram two way](images/Week7/07_communication_diagram_two_way.png)

Jim will request estimates from John and Zoe, sum them and return the total to his employer. Summing these times is not shown - this is internal to Jim. We are only showing the communication between objects.

## Sequence Diagram vs Activity Diagram

| Feature | Sequence Diagram | Activity Diagram |
|---|---|---|
| Purpose | Model interactions and message flows between objects or components | Model workflows, processes, and activities within a system |
| Focus | Interactions between objects over time | Flow of activities and control |
| Representation | Object lifelines, messages, activation boxes | Actions, decisions, fork/joints, swimlanes |
| Use Cases | Modeling specific use cases or scenarios | Modeling workflows, business processes, or system logic |
| Abstraction Level | Can be more detailed, even down to method calls | Can be more abstract, showing high-level processes |
| Tool Usage | Commonly used for system design, software architecture, and scenario analysis | Widely used in business process modeling and algorithm design. |
| Examples | Describing the flow of use interactions in an online shopping system. – Showing the order of method calls in a software components. | Modeling the steps in an order processing system. – Representing the workflow of an approval process. |

## UML Tools – Sequence Diagram

- Shows the relationship between use cases and objects
- Structure
  - Shows actor as initiator
  - Shows flow of processing through objects
  - Shows abstract time flow from top to bottom
  - Perspective of one user at a time

## Major Elements of Sequence Diagram

![Major elements of UML sequence diagram](images/Week7/10_sequence_diagram_major_elements.png)

## Actor

![Actor symbol](images/Week7/11_actor_symbol.png)

- An actor is a type of role played by an entity that interacts with the subject
- Characteristics
  - Symbol: Depicted as a stick figure.
  - Position: Is placed at the far left (or top) of the diagram, outside the system boundary.
  - Role: Typically represents a role rather than an individual object.
  - Interaction: The actor sends messages to the system or receives messages from the system, triggering specific behaviors or processes within the system

## Sequence Symbol Lifelines

![Lifelines](images/Week7/12_lifelines.png)

- Represents an individual participant or object that is involved in the interaction over time.
- Characteristics:
  - A rectangle at the top with the name of the object or participants and a vertical dashed line extending downward, indicating the object's existence and active participation during the interaction.
  - Each lifeline represents an instance of a class or an entity that interacts with others in the sequence.
  - Messages are exchanged between lifelines, represented by horizontal arrows.
  - An activation bar (rectangular box) is often placed on a lifeline to indicate when an object is performing an action or processing a message.

## Important Concepts Related to Lifelines

1. Activation is often placed on a lifeline to show when the object is active and processing a message.
2. Message Sequence: The order of messages between lifelines indicates the chronological sequence of interactions.
3. Deactivation: If an object finishes its task, the activation bar ends. The objects may "deactivate" or stop interacting for the rest of the sequence.
4. Destruction: If an object is destroyed during the sequence (for example, when it's no longer needed or removed from the system), an "X" at the end of its lifeline can represent its destruction.

## Message Sequence

- Synchronous (Blocking) Message is a request that requires a response. The sender sends a message to the receiver and waits for a reply before continuing with its execution.

![Synchronous message](images/Week7/14_synchronous_message.png)

- Return Message represents the response to a previously sent synchronous message. Typically used to indicate the result or status of the requested operation.

![Return message](images/Week7/14_return_message.png)

- Self Message (Self-call) is when an object sends a message to itself. This typically indicates a recursive method call or an object invoking one of its own operations during the execution of a sequence.

![Self message](images/Week7/15_self_message.png)

- Recursive Message represents the invocation of the message of the same lifeline. Its target points to an activation on top of the activation where the message was invoked as nested messages

![Recursive message](images/Week7/15_recursive_message.png)

- Asynchronous Message (Non-blocking Message) is a request where the sender sends a message to the receiver but does not wait for a response. The sender continues its operation immediately after sending the message. The receiver processes the message at its own pace and may send a response later if needed.

![Asynchronous message](images/Week7/16_asynchronous_message.png)

- Creation Message is used to represent the creation of a new object. It indicates that one object creates another object in the system during the interaction.

![Creation message](images/Week7/16_creation_message.png)

## Understand how to use message for communication

![Message communication example with ObjectOne, ObjectTwo, ObjectThree](images/Week7/17_message_communication_example.png)

- Are displayed as arrows
- Messages can be completed, lost or found; synchronous or asynchronous; call or signal

![Message syntax example with Source and Target](images/Week7/18_message_syntax_example.png)

## Lost or Found Message

![Lost and found messages](images/Week7/19_lost_found_message.png)

- Lost messages are those that are either sent but do not arrive at the intended recipient, or which go to a recipient not show on the current diagram.
- Found messages are those that arrive from an unknown sender, or from a sender not shown on the current diagram. They are denoted going to or coming from an endpoint element.

## Example of sequence diagrams

Sequence diagrams show much the same information as a communication diagram, but they emphasize ordering...

![Sequence diagram: Employer, Jim, John, Zoe](images/Week7/20_sequence_diagram_employer_example.png)

The vertical boxes are the times that the person is busy processing the request.

## Remember this?

Scenario: A Student wants to enroll in a course. However, before enrolling in the Course, the student must first enroll in a Seminar. Only after successfully enrolling in the Seminar can the Student proceed to enroll in the course.

![Enroll Student use case diagram](images/Week7/21_enroll_student_use_case.png)

Actors/Objects involved:

- Student
- EnrollmentSystem
- Seminar
- Course

## Description of the sequence

1. Student requests to enroll in a Course.
2. EnrollmentSystem checks Seminar enrollment status.
3. If not enrolled in Seminar:
   - EnrollmentSystem prompts Student to enroll in Seminar first.
4. Student requests enrollment in Seminar.
5. EnrollmentSystem enrolls Student in Seminar.
6. EnrollmentSystem confirms Seminar enrollment.
7. Student re-requests enrollment in Course.
8. EnrollmentSystem enrolls Student in Course.
9. Enrollmentsystem confirms Course enrollment.

## Sequence diagram (Enroll Student)

![Sequence diagram Enroll Student](images/Week7/23_enroll_student_sequence_diagram.png)

## Use Case Name: Refund Membership Fee

CarMatch refunds the membership fee to members if it is unable to match them up with another car sharer. The following is a description of the process.

If it has not been possible to match a member's journeys with any other car sharer within three months, the member is entitled to a refund of the membership fee. The member's details are kept in the system. He or she is asked whether the records of the journeys requested can be kept for statistical purposes. If they are to be kept, they are flagged as defunct, otherwise, the journeys are deleted. The accounting subsystem is requested to issue the refund by cheque or by credit card, depending on how the member paid the fee in the first place.

## Sequence Diagram: CarMatch

![CarMatch sequence diagram](images/Week7/25_carmatch_sequence_diagram.png)

## Online Library System

Use Case Name: Create New Online Library Account

![Create New Online Library Account use case diagram](images/Week7/26_create_account_use_case.png)

Use Case Name: Create New Online Library Account

![Create New Online Library Account sequence diagram](images/Week7/27_create_account_sequence_diagram.png)

## Revised Sequence Diagram for Create New Online Library Account

![Revised sequence diagram for Create New Online Library Account](images/Week7/28_create_account_revised_sequence_diagram.png)

## Activity: Register New Account

Actors/Object: User, RegistrationPage, AuthService, Database

Sequence:

1. User accesses the RegistrationPage.
2. User enters details (username, password, email) and submits the form.
3. RegistrationPage sends the data to AuthService for validation.
4. AuthService checks if the username/email already exists in the Database.
5. If valid, AuthService hashes the password and stores the new user data in the Database.
6. Database confirms successful storage.
7. AuthService send confirmation to the RegistrationPage.
8. RegistrationPage displays success message to the user.

## Summary

- Communication Diagram in UML models the interaction between objects by focusing on their relationships and the messages exchanged.
- UML Sequence Diagram can be used to represent communication between objects in a system. But focuses on the timing of messages.
