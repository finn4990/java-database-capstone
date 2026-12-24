## Section 1: Architecture summary

The Smart Clinic Management System follows a three-tier web architecture, which separates the system into three distinct layers:
1. **Presentation Tier**
2. **Application Tier**
3. **Data Tier**

This architecture improves scalability, maintainability and deployment flexibility.

The technology used to develop the system is based on Spring Boot, which simplifies backend development while enforcieng best pratices. The framework comprends:
- **Spring MVC**, for admin and doctor dashboards
- **REST APIs**, for patient user modules
- **Spring DATA JPA**, to manage structured data as patient, doctor, appointment and admin
- **Spring Data MongoDB**, to manage unstructured document-based data as prescription

For Deployability and CI/CD strategy are used:
- **Docker** and **Kubernates**, for a cloud-native development
- **GitHub Actions** and **Jenkins**, for automated build, tests and deployments.

<img width="1405" height="813" alt="image" src="https://github.com/user-attachments/assets/ad46c7cf-44a1-4b62-b457-4fa6e68a5334" />


## Section 2: Numbered flow of data and control

1. **User Interface Layer**: The system supports different user pages for admin, doctor and patient. Dashboards are dedicated to back office users, while REST Modules uses JSON API to interact with backend via HTTP messages for patient users.
2. **Controller Layer**: The backend controllers manages the request based on the URL path and the HTTP method. When a patient interacts REST Controllers call backend logic and response in JSON format. When admin or doctor interacts Thymeleaf Controllers return .html templates that will be filled with dynamic data and rendered in the browser.
3. **Service Layer**: The service components are tasked to applies buisness logic rules and validations, coordinate workflows across multiple entities, ensures a clean separation between controller logic and data access.
4. **Repository Layer**: This provides to perform data access operations to MySQL Server and MongoDB Server. The repositories abstract the database access logic and expose a simple, declarative interface for fetching and persisting data.
5. **Database access**: Via the corresponding driver, the database repositories perform the storaging operation. MySQL stores all core entities that are structured and relational. MongoDB stores flexible and nested data structures.
6. **Model binding**: To represent and process the data retrieved from databases, the system uses JPA entities for MySQL datas and document objects for MongoDB datas.
7. **Application models in use**: The bound models are used int he response layer; in MVC flows, models are passed from the controller to Thymeleaf templates, where they are rendered as dynamic HTML for the browser; in REST flows, the same models (or transformed DTOs) are serialized into JSON and sent back to the client as part of an HTTP response.


