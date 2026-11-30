# Activity Diagram

## Classification of UML Diagrams

![Classification of UML Diagrams](images/Week4/03_uml_diagram_classification.png)

## What is Activity Diagram ?

A subset of UML *behavior* diagrams

Activity diagrams are object-oriented flowcharts to describe procedural logic, business process, and workflow.

Visually represent **the flow of a particular activity**

**Categories of nodes:**

- **Action nodes** – atomic units of work within the activity;
- **Control nodes** – control the flow through the activity;
- **Object nodes** – represent objects used in the activity.

**Categories of edges:**

- **Control flows** – represent the flow of control through the activity;
- **Object flows** – represent the flow of objects through the activity.

### Activities: Example

![Activities example: Initial Node, Action node, Control Flow, Final Node](images/Week4/05_activities_example.png)

### Brief Example

![Brief example: Attend Lecture](images/Week4/06_brief_example_attend_lecture.png)

### Decompose "Pay Attention"

![Decompose Pay Attention](images/Week4/07_decompose_pay_attention.png)

## When to use Activity Diagrams

- Describe and clarify the **steps performed in a UML use case**.
- Understanding parallel **workflows** (and synchronization conditions) **across multiple use cases**.
- Model and demonstrate software architecture elements, such as **algorithms, methods, functions, and operations**.
- Understanding **multi-threaded programs**.
- Illustrate a **business process** or **workflow**.

## Notation

![Notation of activity diagram elements](images/Week4/09_notation.png)

## Activity Diagram Element

![Prepare for School activity diagram with element labels](images/Week4/10_prepare_for_school_diagram.png)

**Initial Node:** control node at which flow starts when activity is invoked.

**Activity Edge (Transition)**

- Shows the path from one node to the next.

**Action**

- A single step/behaviour within the diagram.
- Not atomic (could represent other activities).

**Final Node**

- Activity Final Node
- Flow Final Node

### Start & Stop Marker

![Initial Node, Activity Final Node, Flow Final Node symbols](images/Week4/11_start_stop_symbols.png)

- **Initial Node**
  - Control node at which "flow" starts when activity is invoked.
  - Activity may have *multiple Initial Nodes*.
- **Flow Final Node**
  - Ends the activity flow.
  - Does NOT affect other activities/flows.
- **Activity Final Node**
  - Terminates the Activity (Activity Diagram).
  - Stops **ALL** executing actions.
  - Behaviours invoked Asynchronous are **NOT** terminated (another Activity for example).
  - *If there are multiple **Activity Final Nodes**, the first one reached is the "winner."*

### Activity Edges

![Connectors and weight on activity edges](images/Week4/12_connectors_weight.png)

Activity Edges can have **"Connectors"**

- Allows diagrams to cross many pages
- Keeps diagram clean
- Need matching connector
- Unique name within diagram

Activity Edges can have **"weight."**

- Can be a variable.
- Quantifies how many objects participate.

### Decision Node

- A control node that **chooses between outgoing flows**.
- Guards are Boolean conditions for selecting of the outgoing flow.

![Decision node with two outgoing edges with guards; decision node with decision input behavior](images/Week4/13_decision_node_examples.png)

### Transition Guards

- must not overlap (not ambiguous).
- must cover all possibilities.
- **else** is final (default) transition if all others fail.

![Decision node with guards [priority=1], [priority=2], [else]](images/Week4/14_transition_guards_diagram.png)

### Merge Node

- A control node that **brings together multiple alternate flows**
- Should NOT be used to synchronize concurrent flows.

![Decision node and merge node example](images/Week4/15_merge_node_example.png)

### Example: Decision and Merge

![Decision and Merge examples: Release work Order and Wake Up](images/Week4/16_17_decision_merge_examples.png)

## Fork and Join Nodes

![Fork node and join node](images/Week4/18_fork_join_nodes.png)

**Fork Node**

- Splits a flow into multiple concurrent flows

**Join Node**

- Brings together (synchronizes) incoming concurrent flows

Join node with join specification shown in curly braces:

![Join specification examples: joinSpec sum >= 2, AND, OR](images/Week4/18_join_specification.png)

### Example: Fork and Join

![Fork and join example with Take Shower and Brush Teeth](images/Week4/19_fork_join_example.png)

- Synchronization bars allow activities to be ordered or selected.
  - Without them, activities have to be performed sequentially.

## Nodes summary

![Nodes summary diagram: initial node, decision node, fork node, join node, merge node, activity final node](images/Week4/20_nodes_summary.png)

**Alternate flows**

- Decision node
- Merge node

**Concurrent flows**

- Fork node
- Join node

## Activity Diagram and Use Case Modeling

![Use case Create New Customer Account and its activity diagram](images/Week4/21_activity_diagram_use_case_modeling.png)

## Activity Partitions/SwimLanes

![Customer and System swimlanes](images/Week4/22_swimlanes_customer_system.png)

- The activity diagrams so far show the actions within a workflow, but not who does them.
- In programming, this means that the diagram does not convey which class is responsible for each action.
- In business process modeling, this does not convey which part of an organization carries out which action.
- We can show who is responsible for the actions by using "swimlanes" ("partitions") - all the actions within one are done by one entity/role
- Swimlanes are any grouping you think makes sense

### Swimlane

- A swimlane specifies the flow of activities
- To **partition** the activity states on an activity **diagram into groups.**
  - Each group representing the business organization responsible for those activities
  - Each group is called a swimlane
- Each swimlane is divided from its neighbor by a **vertical/horizontal solid line**
- Each swimlane has a **unique name** within its diagram
- Each swimlane may represent some **real-world entity**
- Each swimlane may be implemented by one or more **classes**
- Every activity belongs to exactly one swimlane, but **transitions may cross lanes**.
- Swimlanes doesn't have to identical with class or actor.

### Activity Partitions/Swim Lanes

![Partition notations: swimlane, hierarchical, multidimensional (UML Standard 2.5.1)](images/Week4/25_partition_notations.png)

### Example

![Library Member and Librarian swimlanes](images/Week4/26_library_swimlane_diagram.png)

![Order Processing and Accounting Clerk partitions across Seattle and Reno (UML Standard 2.5.1)](images/Week4/27_swimlane_order_processing_example.png)

## Actions with Sub Activities

![Order Processing, Accounting Clerk, Customer swimlanes with Ship Order rake symbol](images/Week4/28_sub_activity_rake_symbol.png)

- An activity diagram can contain actions with **sub activities**
- Such actions are indicated with a **rake symbol**

## Object Flow

![Object flow example with object nodes](images/Week4/29_object_flow_example.png)

- **Objects** may be involved in the flow of control in an Activity Diagram.
- We can show objects being **created, changes of state,** etc.
- Input and output edges of an Object are called **Object flows**

## Time Signal

![Time signal examples: end of business year, wait 10 seconds](images/Week4/30_time_signal_examples.png)

- A time signal occurs because of the passage of time.
- Such signals might execute when its time expression is true:
  - an event in time (e.g., end of business year);
  - a point in time (e.g., on 11/03/1960);
  - a duration (e.g., wait 10 seconds).

## Accept Signal

Accept signal waits for the occurrence of a specific event.

![Accept signal example: Pack Bags, Taxi Arrives, Leave for Airport](images/Week4/31_accept_signal_example.png)

## Activity Diagram Advantages

- Activity diagrams describe the **flow of activities** to achieve a **goal /user requirement**.
- They are ***easy for customers to understand***
- Good to identify activities that can take place in parallel.
- Often, systems (based on people) are engineered without thinking about:
  - What can be done **sequentially** and
  - What can be done in **parallel**.

## Example

- Draw the activity diagram of online shopping.
  - Online customer can **browse or search** items, **view** specific item, **add** it to *shopping cart*, **view** and **update** shopping cart or **checkout**.
  - Users should be allowed to view shopping cart or proceed to checkout **at any time**. (Assume checkout includes user registration and login.)

![Online Shopping activity diagram](images/Week4/34_online_shopping_diagram.png)

## Question: Withdraw Money from ATM

- What actions should be taken in the **"Withdraw Money from ATM"** activity?
- What decisions should be made?
- What actions can be performed in parallel?
- What units/sections/stakeholders are involved?

![Withdraw Money from ATM activity diagram with Customer, ATM Machine, Bank swimlanes](images/Week4/36_withdraw_money_atm.png)

- After each fork node, we should have a join node
- After each decision node, we should have a merge node

## Question: Process Order

- What actions should be taken in the **"Process Order"** activity?
- What decisions should be made?
- What actions can be performed in parallel?
- What units/sections/stakeholders are involved?

![Process Order activity diagram](images/Week4/38_process_order.png)

# Pre-class

## The Activity Diagram

After identifying actors and their interactions with a use case diagram, we use an activity diagram to explore what actually happens inside the system, which shows the steps, decisions, and flows that help us optimise user experiences and design better software architecture.

### What is an Activity Diagram?

Remember the last time you had to make a multi-step decision?

No matter what the decision is, like what to eat when you're hungry, or whether to stay in while it's raining outside or travel to campus, these decisions can be demonstrated with an Activity diagram.

> An activity diagram is a UML behavioural diagram that shows the flow of actions and decisions in a process.

### When do we use Activity Diagrams?

- To show the detailed steps of a use case.
- To map out choices and parallel tasks happening at the same time.
- To visualise how parts of a system work (like functions, methods, or operations).
- To understand programs that run tasks in parallel (multi-threaded programs).
- To illustrate a real-world process or business workflow in a clear way.

Although a flowchart and an activity diagram use similar UML elements, they actually communicate different things.

### Components of an Activity Diagram

Let's get to know different components, or notations, of an activity diagram and what they mean.

![Activity diagram notations infographic](images/Week4/20_nodes_summary.png)

Here's what each notation represents:

- **Initial node:** Where the process starts.
- **Activity node:** A single action or step.
- **Decision node:** Branches the flow based on a condition.
- **Merge node:** Brings branches back together.
- **Fork / Join nodes:** Split and synchronise parallel actions.
- **Final node:** Where the process ends.

You'll see several symbols in this diagram, like start and end points, decision diamonds, and rectangles that show data (such as Requested Order or Invoice) at work in this example:

![Process Order activity diagram](images/Week4/38_process_order.png)

## Activity Partitions and Swimlanes

Earlier, you learned that activity diagrams show how processes flow, but in real systems, different people or components are responsible for different steps.

To make this clear, UML lets us partition the diagram into groups, and these groups are called swimlanes.

### What are Partitions and Swimlanes?

In UML, a partition is a way to organise activities in an activity diagram. Each partition groups activities that belong to a specific role, department, or system.

- Each partition is shown as a swimlane.
- Each swimlane represents who or what performs those activities.
- The swimlanes are divided by solid lines (vertical or horizontal).
- Together, they make it easy to see who does what and how responsibilities flow through the process.

Think of a swimlane like lanes in a swimming pool: each person stays in their lane, but together they move toward the same goal.

![Process Order with Customer, Order Clerk, Accounting, Shipping swimlanes](images/Week4/pre_01_process_order_swimlanes.png)

### How swimlanes connect to use case diagrams

In your use case diagram, you identified actors: the people, systems, or roles that interact with your system.

Those same actors often become swimlanes in your activity diagram.

Each swimlane shows the activities that the actor is responsible for, so the two diagrams work together to tell the full story of your system.

Swimlanes make activity diagrams easier to read by clearly showing who does what in a process. Each partition helps you track how actions move between people, teams, or systems.

In your upcoming assignment, you'll be expected to draw an activity diagram with swimlanes to represent the roles and responsibilities in your chosen process. Be sure to show clear partitions and logical flow between them!

## Prepare for Class

You've learned what activity diagrams are, what their symbols mean, and how swimlanes help show who does what in a process.

Now it's your turn to apply what you've learned to practical problems. These exercises will help you engage in in-class discussion, as well as prepare you for assignment 1.

### Practice spotting the flaw and optimising the flow in activity diagrams

- Look at the example activity diagram provided.
- Identify any flaws, inefficiencies, or missing elements in the process flow.
- Then, suggest how you would improve the diagram for better clarity or logic.

![Online shopping activity diagram with flaws](images/Week4/pre_02_online_shopping_flawed_diagram.png)

How did you do? Maybe you caught a few mistakes right away, or maybe some steps were trickier to notice. Either way, that's the kind of thinking you'll need next. Ready for a new challenge?

### Practice drawing an activity diagram

Create an activity diagram for withdrawing money from an ATM.

Include:

- a clear start and end,
- decisions (like "Is the PIN correct?"),
- and swimlanes to show what the customer does and what the ATM system does.

You can draw this using Lucidchart, diagrams.net, or any UML tool, or just sketch it neatly by hand is OK👌

Remember: A good activity diagram tells a story that anyone can follow: clear, logical, and easy to read. Get ready to discuss your work in class!

## Further Reading

- [UML Activity Diagrams – Decision node](https://www.uml-diagrams.org/activity-diagrams-controls.html#decision-node)
- [UML Activity Diagrams – Merge node](https://www.uml-diagrams.org/activity-diagrams-controls.html#merge-node)
- [UML Activity Diagrams – Fork node](https://www.uml-diagrams.org/activity-diagrams-controls.html#fork-node)
- [UML Activity Diagrams – Join node](https://www.uml-diagrams.org/activity-diagrams-controls.html#join-node)
- [TutorialsPoint – UML Activity Diagram](http://www.tutorialspoint.com/uml/uml_activity_diagram.htm)

Books:

- Activity Diagrams, Object-Oriented Analysis and Design, Kenneth M. Anderson.
- Hoffer J.A. et.al, (2011), Modern System Analysis and Design 6th ed, Pearson