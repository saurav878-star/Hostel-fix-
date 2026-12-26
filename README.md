# HostelFix

**Report it. Track it. Fix it.**

HostelFix is a hostel maintenance complaint management website. Students report problems in their rooms, wardens assign them to maintenance staff, and staff update the progress until the work is done. Students can follow every step with a complaint ID.

**Live site:** https://saurav878-star.github.io/Hostel-fix-/

## Features

- **Student portal:** register a complaint with hostel, room, category, priority, description and an optional photo. A unique complaint ID is generated automatically.
- **Complaint tracking:** enter the ID to see the status (Pending, In Progress, Resolved), a progress timeline and the latest update.
- **Warden dashboard:** total, pending, in-progress and resolved counts, a full complaints table, status changes and staff assignment.
- **Maintenance staff panel:** each staff member sees their assigned jobs, posts progress updates and marks work as completed.
- **Live sync between roles:** a change made by the warden or staff shows up instantly in complaint tracking.
- Responsive layout for laptop, tablet and mobile.

## How it works

1. Student submits a complaint and gets an ID.
2. Warden reviews it and assigns a maintenance staff member.
3. Staff start work, post updates and mark it completed.
4. Student tracks the status any time using the ID.

## Tech stack

- HTML, CSS and vanilla JavaScript
- localStorage for saving complaints in the browser
- No framework, no backend, no paid services

## Run it locally

1. Download or clone this repository:

   git clone https://github.com/saurav878-star/Hostel-fix-.git

2. Open `index.html` in any browser, or use the Live Server extension in VS Code.

## Project structure

- `index.html` : all pages (Home, Report, Track, Warden, Staff)
- `style.css` : design and responsive layout
- `script.js` : app logic and localStorage
- `README.md` : project description

## Notes

- Complaints are saved only in the browser they were created in. There is no server or login in this version.
- The footer has a **Reset data** link that restores the original sample complaints.

## Future scope

- Login for students, wardens and staff
- Real database and cloud storage
- Email or SMS notifications
- Reports and analytics for hostel management

## Author

[Saurav](https://github.com/saurav878-star)
