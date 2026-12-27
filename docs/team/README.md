# Team plan

Everyone owns one story from start to finish: the requirements, a use case, its diagrams, a design pattern and a piece of the Java code. In the viva any of us can be asked about any part, so owning a story is not enough. See "Before the viva" below.

| Person | Story | Task file |
|---|---|---|
| Kaynat | A customer places an order | [kaynat.md](kaynat.md) |
| Ayesha | A customer returns an item | [ayesha.md](ayesha.md) |
| Umar | A rider delivers a parcel | [umar.md](umar.md) |
| Adeel | The website, the architecture and joining everything | below |

## Who does which report section

Every minimum from the PDF, the 24 requirement titles, the file names and the peer review checklist are in [What the project PDF asks for](pdf-checklist.md).

| Section in the PDF | Owner |
|---|---|
| 1 Problem, 2 Actors, 3 Scope | Kaynat |
| 4 Business rules | Ayesha. All ten are agreed, see [the shared names](../CODEX-BRIEF.md#shared-names) |
| 5 Requirements | Everyone. FR-01 to FR-08 Kaynat, FR-09 to FR-14 Ayesha, FR-15 to FR-20 Umar, FR-21 to FR-24 Adeel. Two NFRs each |
| 6 Use case model | Umar joins the diagram. One fully dressed use case each |
| 7 Prototype and classmate feedback | Adeel |
| 8 Analysis models | One system sequence diagram and one detailed sequence diagram each for Kaynat, Ayesha and Umar. Domain model Adeel |
| 9 Verification | Everyone checks one other person: Kaynat checks Ayesha, Ayesha checks Umar, Umar checks Adeel, Adeel checks Kaynat |
| 10 Architecture and design | Adeel |
| 11 Behavior models | State machine and activity diagram for returns Ayesha, for orders Umar |
| 12 Design patterns | Strategy Kaynat, State Ayesha, Observer Umar |
| 13 Java code | Everyone, see your file |
| 14 Testing | Tests for your own code. Traceability matrix Adeel |
| 15 Report and presentation | Adeel joins the report. Everyone presents their own story |

## Adeel's list
- [ ] FR-21 to FR-24 and two NFRs: seller approval, products, users and roles
- [ ] Fully dressed use case: UC-04 Approve Seller
- [ ] Prototype with feedback from a classmate **outside our group**
- [ ] Domain model, architecture note, package diagram, design class diagram
- [ ] Traceability matrix, final PDF and slides

## Order of work
The PDF says to fix one phase before starting the next, so go in this order:
1. Sections 1 to 6: the text and the use cases
2. Section 8 and 11: the diagrams, then the check in section 9
3. Your Java task and section 12
4. Report and presentation

You can start your Java task early if you are waiting for someone.

## Set up your computer once
1. Send Adeel your GitHub username and accept the invitation to `rakhlo`.
2. Install Git and IntelliJ IDEA (the free edition is enough).
3. Tell Git who you are. Use **your own** name and the email of **your own** GitHub account, or your work will not count as yours:
   ```bash
   git config --global user.name "Your Name"
   ```
   ```bash
   git config --global user.email "your-github-email"
   ```
4. Get the project:
   ```bash
   git clone https://github.com/adeel-bot/rakhlo.git
   ```
5. In IntelliJ open the folder `order-service`. If it asks for a JDK, let it download version 21.
6. Right click `src/test/java` and choose **Run All Tests**. All of them should be green before you change anything.

## How to hand in work
1. Make your own branch, for example `git switch -c kaynat/delivery-slot`.
2. Your file splits your work into **5 commits**. Do them in that order, each with a clear message, such as "Check the delivery slot".
3. Push with `git push -u origin kaynat/delivery-slot` and open a pull request on GitHub.
4. Keep pushing to the same branch. New commits appear in the same pull request, so you need only one.
5. The person who checks you (section 9 above) reads it there. When all 5 commits are in, write "Ready" as a comment and Adeel merges it with "Create a merge commit", which keeps your commits in your name.
6. A red Vercel check on your pull request is normal. Only Adeel's commits go online.

Put report text in `docs/report/`, for example `docs/report/06-place-order.md`. Put diagrams in `docs/report/diagrams/`, both the picture and the file you can edit. draw.io is free and works well, and PlantUML is good if a coding agent helps you.

## Rules for everyone
- You may use a coding agent. Your own file ends with everything it needs. You still read, understand and commit the work yourself.
- Show your draft diagrams to the instructor in class before you finish them.
- Do your own part and commit it yourself. Nobody commits for someone else.
- Use exactly the names from [the shared names](../CODEX-BRIEF.md#shared-names): "Delivery Agent", not "Rider" or "Courier". The PDF takes marks for names that do not match.
- Every diagram has a title.
- Never commit passwords, keys or `.env` files.
- Found something wrong in someone's part? Write it in `docs/report/09-defect-log.md` with the date, what was wrong and how it was fixed. Real defects are what section 9 asks for.

## Before the viva
Each person explains their story to the other three in 10 minutes, with the code open. The others ask questions until they could explain it themselves.
