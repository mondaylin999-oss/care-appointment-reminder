# Care Appointment Reminder

**Hackathon:** CUREX 2k27  
**Round 1 idea brief** (PDF stand-in for the requested PPT)  
**Prepared for:** Monday Lin Paing Kee  
**Note:** Local prototype packaging only. This document is not a submission.

## Problem

Patients and family caregivers miss clinic visits because appointment details live in paper slips, chat messages, and memory. A small clinic desk also spends the morning calling people who never received a clear reminder. Missed visits delay follow-up care and leave empty slots that another patient could have used.

## Who faces it

- Older patients who rely on a son, daughter, or neighbour to keep the date
- Family caregivers managing more than one person’s clinic visits
- Front-desk staff at a neighbourhood clinic
- Patients who need a same-day reminder for a review or lab follow-up

## Proposed solution

Care Appointment Reminder is a shared board for today’s visits. Each appointment shows the patient, time, clinician, reason, reminder status, and visit status. Staff or a caregiver can mark a reminder sent, confirm the visit, or flag a miss. A new appointment can be added to the board in a few fields. The board makes due reminders visible before the slot is lost.

## How it helps

- Caregivers see which visits still need a reminder today
- The clinic desk can confirm who is coming
- Missed visits stay visible for follow-up
- A simple add form keeps the day’s list current

## Technology stack

- Node.js and Express for a local server
- HTML, CSS, and JavaScript for the board
- Seeded JSON data for patients and appointments
- No paid API key and no live SMS gateway in this prototype

## Implementation approach

1. Load seeded clinic, patient, and appointment data.
2. Show today’s visits and reminder counts.
3. Let the user mark a reminder sent, confirm a visit, or mark a miss.
4. Allow a new appointment to be added for a seeded patient.
5. Provide a README so a reviewer can install, start, and try the workflow on localhost.

A later version could send SMS or WhatsApp reminders. The first build proves the core job: see today’s care appointments, close the reminder loop, and keep missed visits visible.

## Limits

This prototype does not send real messages and does not replace a clinic booking system. Phone numbers in the seed file are demo values only.
