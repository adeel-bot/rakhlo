# UC-04 Approve Seller

## UC-04 Approve Seller

| Part | Description |
|---|---|
| Number and name | UC-04 Approve Seller |
| Primary actor | Administrator |
| Goal | Decide if a person who applied may sell in the store |
| Other people and what they want | The applicant wants a clear decision. Customers want to buy only from shops that somebody has checked. |
| Starts when | The Administrator opens the page "Seller approvals" |
| Before it starts | The Administrator is signed in (UC-21). At least one Customer has applied to sell (UC-16) and the application is Pending. |
| After it succeeds | The shop is Approved or Rejected. The name of the Administrator and the time are saved with the decision. After an approval the applicant has the Seller role. |
| If it fails | The application and the role of the applicant stay as they were |
| Related requirements | FR-21, FR-22 |
| Related rule | BR-10: A seller can list products only after an Administrator approves them |

### Main path

1. The Administrator opens "Seller approvals".
2. Rakhlo checks that the person has the Administrator role.
3. Rakhlo shows all Pending applications, the oldest first. Each one shows the shop name, what it will sell and the name of the applicant.
4. The Administrator reads an application and chooses "Approve seller".
5. Rakhlo shows the name of the shop and asks for a confirmation.
6. The Administrator confirms.
7. Rakhlo checks the role again and checks that the application is still Pending.
8. Rakhlo saves the shop as Approved, with the Administrator and the time, and gives the applicant the Seller role. Both are saved together or not at all.
9. Rakhlo confirms the decision and removes the application from the list.

### Alternatives

| Step | Condition | What happens |
|---|---|---|
| 2a | The person is not an Administrator | Rakhlo shows the page for missing access. The use case ends. |
| 3a | No application is waiting | Rakhlo shows "No shops are waiting." The use case ends. |
| 4a | The Administrator chooses "Reject seller" | Rakhlo asks for a confirmation. After it, the shop is saved as Rejected and the applicant keeps the Customer role. The use case continues at step 9. |
| 6a | The Administrator cancels | Nothing is saved. The use case continues at step 3. |
| 7a | Another Administrator already decided | Rakhlo shows "This application was already decided." Nothing is changed. |
| 7b | The person lost the Administrator role in the meantime | Rakhlo shows "You don't have access to this." Nothing is changed. |
| 8a | The applicant already works for the store, for example as Warehouse Staff | The shop is Approved but the person keeps the staff role. Only a Customer is made a Seller. |
| 8b | The decision cannot be saved | Rakhlo saves nothing and shows "That didn't work. Please try again." The use case continues at step 3. |

### Limits

A person can apply only once, so a rejected applicant cannot send a second application. Rakhlo does not send an email about the decision. The applicant sees it on the page "Apply to sell".
