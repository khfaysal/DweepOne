# Purpose, scope and stakeholders

DweepOne brings visitor information, local service discovery, vendor operations and administration into one Saint Martin island application. Visitors can browse services, explore the island, read travel notices, view historical photos and submit waste reports. Customers can send service requests and request restaurant tables. Vendors maintain profiles, applications and inventory and respond to customers. Administrative access is divided into owner, reviewer, support and collector responsibilities.

The code demonstrates a coordination platform: a pending request is not a confirmed booking, a map point is not automatically verified geography, and a report is not proof of completed collection. These distinctions are central to evaluating the system fairly.

| Stakeholder | Need addressed | Actual boundary |
| --- | --- | --- |
| Visitor | Public information and local discovery | No account needed for notices or published history |
| Customer | Communicate service needs and track decisions | Manual provider confirmation; no payment processing |
| Vendor | Publish approved offerings and manage requests | Ownership and business approval restrict actions |
| Owner administrator | Govern accounts, content and reporting | Owner-only features are distinct from general admin login |
| Reviewer | Review businesses and geography | Does not inherit owner content/team permissions |
| Support | View supported account/reservation directories | Reservation directory covers operational bookings |
| Collector | View assigned waste reports | No implemented collection-completion workflow |
| Teacher/developer | Evaluate design, evidence and limitations | Local tests do not prove live deployment success |

The current scope includes 20 documented features. It excludes payment settlement, ticket issuance, guaranteed passenger counting, emergency dispatch and field-survey certification. No demand survey, measured tourism impact or commercial SLA was supplied; motivation above is inferred from implemented workflows rather than claimed user research.

Start with the [feature inventory](../99-Testing-and-Evidence/Planning-Archive/02-Feature-Inventory.md), then the [actor diagram](../05-Diagrams/D03-actors-and-use-cases.md). The historical-photo feature and historical GIS comparison are separate: the first accepts admin photos; the second needs aligned, reviewed map imagery and currently lacks that dataset.
