# Tutorial 05 – Software Architecture

Imagine you (students) are a software engineer working in a software development organization and want to develop an Online Bookstore Platform. The Online Bookstore Platform stores and sells different types of books. In the following parts, you are expected to work on the requirements engineering process of the Online Bookstore Platform. You have freedom and have to add more features, services, requirements, etc. to the Online Bookstore Platform.

## Part A: Architecture Pattern (20 mins)

1. What are (positive or negative) impacts of the following patterns on Performance, Availability, Security, and Maintainability? Justify your answer.

   Note: A pattern might have both positive and negative effects on a quality attribute.

   **Model Ans.**

   | Pattern | Performance | Availability | Security | Maintainability |
   |---|---|---|---|---|
   | Layered Architecture | - | +/- | - | + |
   | Repository Architecture | + | - | - | + |
   | Client-Server Architecture | +/- | + | +/- | + |
   | MVC Pattern | +/- | +/- | +/- | + |

## Part B: Architecture Design of the Online Bookstore Platform (30 mins)

1. Suggest an architecture for the Online Bookstore Platform and use a Box and Line diagram to represent it. Try to suggest the components that might be part of the Online Bookstore Platform: For example, a component that allows users to see books and their prices, search books; a component that allows users to buy books; a component that allows the IT team to manage books.

   **Model Ans.**

   ![Box and Line architecture diagram of the Online Bookstore Platform](images/Week5/01_architecture_diagram.png)

## Part B: Architectural Design Decision of the Online Bookstore Platform (30 mins)

1. Make and document 1-2 architectural decisions for the Online Bookstore Platform and use the following template to document them. Each decision should include two architectural options.

   **Model Ans.**

   | Design Issue | Which database should be selected to store data? |
   |---|---|
   | Context | The Online Bookstore Platform should store and retrieve information regarding customers, books, publishers, and purchases. Given the size of the data in the Online Bookstore Platform is exponentially increasing, an effective database system to handle data is needed. |
   | Quality Attributes | Performance and Cost |

   **Architectural Option 1**

   | Field | Content |
   |---|---|
   | Identifier | Oracle Database |
   | Description | Using Oracle Database to handle the data. |
   | Status | Accepted |
   | Evaluation | Performance: The research shows that Oracle Database works well when large-scale data. This means that Oracle Database can quickly execute queries and complete the large-scale data efficiently.<br>Cost: It is expensive for the development team as it has a costly license. |
   | Rationale | This option is accepted because Performance is a much more important quality attribute than Cost for the Online Bookstore Platform. |

   **Architectural Option 2**

   | Field | Content |
   |---|---|
   | Identifier | Microsoft SQL Server |
   | Description | Using Microsoft SQL Server to handle the data. |
   | Status | Rejected |
   | Evaluation | Performance: It may be more suitable for small to medium-sized data.<br>Costs: The cost of MS SQL Server is reasonable for the development team. |
   | Rationale | This option is rejected because Cost is not an issue for the development team. Further to this, the number of customers of the platform is rapidly increasing. So, the size of the data will be extensively huge in the next five years, which may not easily handle by MS SQL Server in a reasonable time. |
