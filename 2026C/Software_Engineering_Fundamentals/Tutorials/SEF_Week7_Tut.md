# Tutorial 07 – Sequence Diagram

## Sequence Diagram (Exercise)

Create a sequence diagram to register a student for an exam. A student s needs to view available exam sessions for a course c and register for one session. Ensure the sequence diagram aligns with the provided class diagram and use case description.

**Use Case Scenario:** Create a sequence diagram for a student s to register for an exam in course c.

- Create a sequence diagram to register a student for an exam.
- A student s needs to retrieve available exam sessions and select one to complete the registration.
- You must use the following operations in the classes ExamSystem, Course, ExamSession, and Student.
- ExamSystem class has the operation `registerExam(studentID:String, courseID:String)` which uses `getCourse(cID:String)` and `getStudent(sID:String)` to obtain object references before invoking `createExamRegistration()` on the Course object.
- Course class has an operation `createExamRegistration()` that finds an available session using `getExamSession()`, creates a new ExamSession object, and calls `add()` on the Student object.
- ExamSession class has an operation `add(e:ExamSession)` to store a new exam registration.
- In this scenario, es is an instance of ExamSystem, c is an instance of Course, and s is an instance of Student.
- The use case is initiated by the `registerExam(sID, cID)` message of the ExamSystem class.
- The ExamSystem class acts as the application controller.

### Class Diagram

![Class diagram of the Exam System](images/Week7/01_class_diagram.png)

### Sequence Diagram

**Model Ans.**

![Sequence diagram SequenceDiagram2ExamSystem](images/Week7/02_sequence_diagram.png)
