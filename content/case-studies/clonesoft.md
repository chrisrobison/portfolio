# CloneSoft: running a pet-cloning laboratory on a metadata-driven PHP framework

**Genetic Savings & Clone · Senior Programmer/Architect, promoted to VP Engineering · 2004 – 2006**
Historical, sanitized case study. The source code is private, and no customer, pet-owner, genetic, financial or credential data appears here.

## The problem
Genetic Savings & Clone offered genetic preservation and, later, commercial pet cloning. A single customer order passed through order intake and payment, laboratory sample handling, cryogenic storage, clinic and veterinarian coordination, and delivery. The company needed one system to follow each order end to end and give managers reports.

## What was built
CloneSoft was an internal web application in PHP and MySQL. The core idea was to **drive the user interface from database metadata** and not from hand-built pages.

- **A "boss" framework.** A hierarchy of Module, Process, Action and Operation records stored in the database generated navigation and screens.
- **A generic object layer.** One database-object layer handled search, store and relate for every entity.
- **Form generation and validation.** Forms and validators were built from definitions.
- **Workflow screens.** About 60 template screens covered laboratory work, storage inventory, clinic coordination, order intake with payment authorization, and reporting.
- **Administration tools.** Tools for users and groups, database editing, file management and application configuration.
- **Built-in help and a bug tracker** for internal staff.

A companion web database, CatBank, identified feline DNA records for the company's genetic bank. The resume describes it as integrated with gene-analysis hardware; that integration was not part of this review.

## A memorable milestone
Christopher took part in the company's commercial cloning work and personally delivered Little Nicky, the first commercially cloned cat, to his owner.

## What the code review confirmed
On 2026-12-02 the surviving code was reviewed from a private repository holding a later import of the original files. The review confirmed the framework structure, the object layer, the workflow templates and the admin tools described above. It did not run the code.

## Reported outcomes
From Christopher's resume, not independently verified: business-process automation reduced manual order processing time by about half, and the cloning milestone raised the company's visibility.

## Engineering notes
- **Metadata over pages.** Adding a workflow meant adding records, not writing screens, which suited a small team building many internal tools quickly.
- **One object layer.** A single persistence abstraction kept dozens of screens consistent.
- **Period-appropriate trade-offs.** It was PHP 4-era code with global state and configuration held in source, normal for 2004 and not a pattern to copy today.

## Honest limitations
- It is historical and unmaintained and cannot run as it stands.
- Original CVS revision history was not preserved in git, so authorship and dates rest on the surviving files and the resume.
- The repository contains sensitive material and will stay private; this case study is hand-written and is the only public description.

## Capabilities demonstrated
Business process automation · Database architecture · Metadata-driven application frameworks · Workflow modeling · Engineering leadership
