# Defect log and corrected models

## Defect log

Table: Defects found in the review

| No. | Date | Found by | Where | What was wrong | How it was fixed |
|---|---|---|---|---|---|
| D-01 | 30 December 2026 | Adeel Ahmad | PackingListTest | The test ordered with the delivery time "Tomorrow". The new class DeliverySlot refuses it, so the test failed after both parts were joined. | The test now uses a real delivery time |
| D-02 | 30 December 2026 | Adeel Ahmad | Requirements FR-01 to FR-08 | FR-03 and FR-05 to FR-08 had another meaning than in the traceability matrix. The product page and the order number were missing. | The table now follows the shared list of titles |
| D-03 | 30 December 2026 | Adeel Ahmad | Actors | The text said that a Seller can add products. The website only lets a Seller edit them. | The text was corrected |
| D-04 | 30 December 2026 | Adeel Ahmad | UC-02 Request Return | The use case had the number UC-RET-01 | The number is now UC-02 |
| D-05 | 30 December 2026 | Adeel Ahmad | System sequence diagram of Request Return | The system was called "System" and not "Rakhlo" | The diagram was corrected |
| D-06 | 30 December 2026 | Adeel Ahmad | Requirements FR-09 to FR-14, NFR-03 and NFR-04 | There was no way to test them | A column with the test was added |
| D-07 | 30 December 2026 | Adeel Ahmad | Design class diagram, parts 1, 3 and 4 | PackingList, DeliverySlot and lastReturnDay were missing after the new code was joined | The three parts were drawn again |
| D-08 | 30 December 2026 | Adeel Ahmad | Requirements FR-09 to FR-14 | The short titles of our shared list were missing, so they were hard to find in the traceability matrix | The titles were added |
| D-09 | 30 December 2026 | Adeel Ahmad | UC-01 and UC-02 | The text said "the system", but UC-03, UC-04 and the diagrams say "Rakhlo" | The text now says Rakhlo |
| D-10 | 30 December 2026 | Adeel Ahmad | Requirement NFR-03 | It asked for a role on every return action. The code lets every signed-in person request a return for an item of their own order. | The requirement now separates the request from the actions of the staff |
| D-11 | 30 December 2026 | Adeel Ahmad | Package diagram | The arrow from components to app was missing. One screen in components shows the loading page of app. | The arrow was added and section 10 names it as a weak point |

## Corrected models

The first version of every corrected diagram is kept in the folder docs/report/diagrams with the ending v1. The corrected versions are in sections 8 and 10.

![First version of the system sequence diagram of Request Return, see defect D-05](diagrams/request-return-ssd-v1.png)

![First version of the design class diagram, part 4, see defect D-07](diagrams/class-diagram-4-returns-v1.png)

![First version of the package diagram, see defect D-11](diagrams/package-diagram-v1.png)
