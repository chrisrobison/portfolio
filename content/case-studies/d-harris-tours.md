# Running a bus company on software you built yourself

**D. Harris Tours · Chief Technology Officer · 2020 – present**
Sanitized case study. The source code is private and proprietary, and nothing here contains customer, driver, vehicle or financial data.

## The problem
D. Harris Tours is a San Francisco Bay Area charter-bus and accessible-transportation operator. When Christopher joined as CTO the business ran on manual quoting, scheduling and billing. Every trip needed a quote, a bus, a driver, a confirmation, a payment and an invoice, and each step lived in someone's head or a spreadsheet.

## What was built
A single custom web platform, written in PHP, that follows a trip from first inquiry to paid invoice:

- **Quote and trip requests.** Customers request trips and view quotes in a web portal.
- **Scheduling and dispatch.** Buses and drivers are assigned to jobs; drivers see their own jobs.
- **Fleet telematics.** Scripts integrate with a commercial fleet-telematics service (Samsara) for driver logs and live GPS vehicle positions, shown on a live map.
- **Customer and driver portal API.** A server API exposes bus locations, driver jobs, outstanding and overdue items, invoices, trip reports and employee reports to the portal.
- **Invoicing and payment collection.** Trips roll up into invoices per customer account, and the trip pages include payment updates.
- **Payroll.** A time-clock application processes payroll for drivers and staff.

A separate push-to-talk voice system for dispatch-to-driver communication was prototyped as an independent project (see the PTT System entry in the project explorer).

## What the code review confirmed
The platform's source was reviewed on 2026-12-02 by sampling seven first-party files through the GitHub API: the telematics scripts, the portal API, the trip request and quote pages, and the payroll script. The review inspected structure, function names and integration points. It did **not** execute the code, run tests or test the production system.

## Reported outcomes
These come from Christopher's resume and have not been independently verified:
- The fleet grew from 2 to 14 buses during his tenure.
- Yearly revenue is reported to have grown from roughly $400k to more than $4M this year. This is a figure reported by Christopher; the supporting charts and numbers are held by him and are not published here.
- AI-driven trip and route optimization is reported to have raised bus and driver utilization and daily revenue by about 30% with no added overhead.
- Quoting, fulfillment and invoicing were redesigned around the platform, and trip, driver-confirmation and maintenance notifications were automated by email and SMS.

The sampled code did not contain a route-optimization module or an SMS/email notification module. Those capabilities may live in files that were not sampled, so they are listed as reported, not demonstrated.

## Engineering notes
- **One system instead of many tools.** Quoting, dispatch, billing and payroll share one data model, so a quote becomes a trip, then an invoice, without re-entry.
- **Integrate, don't rebuild.** GPS and driver logs come from an existing telematics service rather than custom hardware work.
- **Pragmatic stack.** Server-rendered PHP and plain JavaScript keep a small business's platform cheap to run and easy for one engineer to maintain.

## Honest limitations
- The repository is an accumulated web-root with years of unrelated tools, vendored libraries and customer-document folders. It is unsuitable for publication and would need a clean extraction.
- Only a sample of first-party code was reviewed, and there is no automated test suite in the files examined.

## Capabilities demonstrated
Business process automation · Customer/driver portal and API design · Fleet telematics integration · Payments and invoicing workflows · Engineering leadership of a small operation
