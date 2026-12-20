# CivicPulse File Map

Har file ka module, owner aur purpose. Viva ke liye reference.

## Backend (server/)

- [Auth and Users] civic_pulse/server/src/controllers/authController.js (Member 2): Register, login, current user logic
- [Auth and Users] civic_pulse/server/src/controllers/userController.js (Member 2): Profile view and edit, phone privacy logic
- [Auth and Users] civic_pulse/server/src/models/User.js (Member 4): User schema: name, email, phone with privacy setting, role, status
- [Auth and Users] civic_pulse/server/src/routes/authRoutes.js (Member 2): URL paths for register, login, me
- [Auth and Users] civic_pulse/server/src/routes/userRoutes.js (Member 2): URL paths for user profiles and settings
- [Backend Core] civic_pulse/server/src/app.js (Member 3): Builds the Express app: middleware, CORS, routes, error handler
- [Backend Core] civic_pulse/server/src/middleware/errorHandler.js (Member 3): Central place that formats all errors, hides stack traces in production
- [Backend Core] civic_pulse/server/src/middleware/upload.js (Member 3): Image upload with file type and size limits
- [Database] civic_pulse/server/src/config/db.js (Member 4): Connects to MongoDB Atlas with a reusable connection
- [Deployment] civic_pulse/server/api/index.js (Member 4): Vercel entry point, exports the Express app as a serverless function
- [Discussion] civic_pulse/server/src/controllers/messageController.js (Member 3): Send and fetch initiative messages for polling
- [Discussion] civic_pulse/server/src/models/Message.js (Member 4): Initiative chat message schema, sender comes from the token
- [Fundraising] civic_pulse/server/src/controllers/fundraisingController.js (Member 4): Fundraising goal, contributions, expenses and totals
- [Fundraising] civic_pulse/server/src/models/Contribution.js (Member 4): Organizer-reported collection record, not platform money
- [Fundraising] civic_pulse/server/src/models/Expense.js (Member 4): Organizer-entered expense record with optional receipt
- [Fundraising] civic_pulse/server/src/routes/initiativeRoutes.js (Member 3): Fundraising URLs (goal, contributions, expenses) are nested under /:id here
- [Initiatives] civic_pulse/server/src/controllers/initiativeController.js (Member 3): Create, list, search, filter, edit, close initiatives
- [Initiatives] civic_pulse/server/src/models/Initiative.js (Member 4): Initiative schema: title, category, area, status, resources, fundraising goal
- [Initiatives] civic_pulse/server/src/routes/initiativeRoutes.js (Member 3): URL paths for initiatives and their members, messages, fundraising, updates
- [Moderation] civic_pulse/server/src/controllers/adminController.js (Member 4): Admin stats, review reports, hide initiative, suspend user
- [Moderation] civic_pulse/server/src/controllers/reportController.js (Member 4): Submit reports, prevent duplicate reports
- [Moderation] civic_pulse/server/src/models/AdminAction.js (Member 4): Log of important admin actions
- [Moderation] civic_pulse/server/src/models/Report.js (Member 4): Report against an initiative, user, message or fundraising record
- [Moderation] civic_pulse/server/src/routes/adminRoutes.js (Member 4): URL paths for admin only, protected by role check
- [Moderation] civic_pulse/server/src/routes/reportRoutes.js (Member 4): URL paths for submitting reports
- [Notifications] civic_pulse/server/src/controllers/notificationController.js (Member 2): List notifications, mark as read
- [Notifications] civic_pulse/server/src/models/Notification.js (Member 4): In-app notification with read or unread flag
- [Notifications] civic_pulse/server/src/routes/notificationRoutes.js (Member 2): URL paths for notifications
- [Notifications] civic_pulse/server/src/utils/notify.js (Member 2): Helper that creates a notification for a user
- [Progress] civic_pulse/server/src/controllers/updateController.js (Member 3): Post progress updates, mark initiative completed
- [Progress] civic_pulse/server/src/models/ProgressUpdate.js (Member 4): Progress timeline post with optional images
- [Security] civic_pulse/server/src/middleware/auth.js (Member 3): Verifies JWT token and attaches the logged-in user to the request
- [Security] civic_pulse/server/src/middleware/requireRole.js (Member 3): Allows a route only for given roles such as admin
- [Validation] civic_pulse/server/src/utils/phone.js (Member 2): Pakistani phone format check and normalization
- [Validation] civic_pulse/server/src/utils/validators.js (Member 2): Reusable input validation rules
- [Validation] civic_pulse/server/src/utils/queryHelpers.js (Member 2): Small helpers that make search and filter input safe
- [Volunteers] civic_pulse/server/src/controllers/membershipController.js (Member 3): Join, approve or reject, list members
- [Volunteers] civic_pulse/server/src/models/Membership.js (Member 4): Links a user to an initiative: join or volunteer, approval status

> REMOVED FEATURE — Volunteer task assignment was dropped by team decision;
> volunteers coordinate through the discussion instead. These 3 files are no
> longer wired into the app and can be deleted:
>   - civic_pulse/server/src/controllers/taskController.js
>   - civic_pulse/server/src/models/Task.js
>   - civic_pulse/server/src/routes/taskRoutes.js

## Frontend (client/) — React + Vite

- [Frontend Core] civic_pulse/client/vite.config.js (Member 1): Vite dev/build config, runs on port 5173
- [Frontend Core] civic_pulse/client/index.html (Member 1): HTML shell, loads fonts and the React app
- [Frontend Core] civic_pulse/client/src/main.jsx (Member 1): App entry point: router + auth provider + styles
- [Frontend Core] civic_pulse/client/src/App.jsx (Member 1): Page layout (nav + footer) and all routes
- [Frontend Core] civic_pulse/client/src/api/client.js (Member 1): One axios instance, attaches the login token to every request
- [Frontend Core] civic_pulse/client/src/components/NavBar.jsx (Member 1): Top navigation, changes for guests vs logged-in users
- [Frontend Core] civic_pulse/client/src/components/Footer.jsx (Member 1): Footer with the no-money / no-government disclaimer
- [Frontend Core] civic_pulse/client/src/components/Spinner.jsx (Member 1): Loading indicator
- [Frontend Core] civic_pulse/client/src/components/ImageUpload.jsx (Member 1): Pick a photo (phone camera/gallery), compress in browser, upload to Cloudinary, return the URL
- [Frontend Core] civic_pulse/client/src/pages/LandingPage.jsx (Member 1): Public home page (hero)
- [Frontend Core] civic_pulse/client/src/pages/HelpPage.jsx (Member 1): About / Help page
- [Frontend Core] civic_pulse/client/src/pages/NotFoundPage.jsx (Member 1): 404 page
- [Frontend Core] civic_pulse/client/src/pages/ComingSoonPage.jsx (Member 1): Temporary placeholder for pages built in later milestones
- [Design System] civic_pulse/client/src/styles/tokens.css (Member 1): All colors, fonts, spacing, radius in one place
- [Design System] civic_pulse/client/src/styles/base.css (Member 1): Shared classes: buttons, cards, chips, forms, nav, states
- [Auth and Users] civic_pulse/client/src/api/auth.js (Member 2): Calls the backend register, login and me endpoints
- [Auth and Users] civic_pulse/client/src/context/AuthContext.jsx (Member 2): Holds the logged-in user for the whole app (useAuth hook)
- [Auth and Users] civic_pulse/client/src/components/ProtectedRoute.jsx (Member 2): Sends guests to login; blocks non-admins from admin pages
- [Auth and Users] civic_pulse/client/src/pages/RegisterPage.jsx (Member 2): Registration form with field-level errors
- [Auth and Users] civic_pulse/client/src/pages/LoginPage.jsx (Member 2): Login form
- [Initiatives] civic_pulse/client/src/constants.js (Member 1): Category and status lists + label helpers (match backend enums)
- [Initiatives] civic_pulse/client/src/api/initiatives.js (Member 1): Calls initiative + membership endpoints
- [Initiatives] civic_pulse/client/src/components/InitiativeCard.jsx (Member 1): One initiative card in the Explore grid
- [Initiatives] civic_pulse/client/src/pages/ExplorePage.jsx (Member 1): Browse with search, filters, sort, pagination
- [Initiatives] civic_pulse/client/src/pages/InitiativeFormPage.jsx (Member 1): Create or edit an initiative, with similar-check
- [Initiatives] civic_pulse/client/src/pages/InitiativeDetailsPage.jsx (Member 1): Full initiative view, join/leave, member list, section links
- [Initiatives] civic_pulse/client/src/pages/MyInitiativesPage.jsx (Member 1): Initiatives I organize and ones I joined
- [Discussion] civic_pulse/client/src/api/discussion.js (Member 1): Calls the discussion endpoints (polling)
- [Discussion] civic_pulse/client/src/pages/DiscussionPage.jsx (Member 1): Initiative chat using API polling
- [Progress] civic_pulse/client/src/api/progress.js (Member 1): Calls progress-update + completion endpoints
- [Progress] civic_pulse/client/src/pages/ProgressPage.jsx (Member 1): Progress timeline; organizer posts updates / marks completed
- [Fundraising] civic_pulse/client/src/api/fundraising.js (Member 1): Calls the fundraising endpoints
- [Fundraising] civic_pulse/client/src/pages/FundraisingPage.jsx (Member 1): Organizer-reported goal / contributions / expenses UI
- [Auth and Users] civic_pulse/client/src/api/users.js (Member 2): Calls the profile endpoints
- [Auth and Users] civic_pulse/client/src/pages/ProfilePage.jsx (Member 2): View a user profile (phone shown only if allowed)
- [Auth and Users] civic_pulse/client/src/pages/SettingsPage.jsx (Member 2): Edit own profile + phone privacy
- [Notifications] civic_pulse/client/src/api/notifications.js (Member 2): Calls the notification endpoints
- [Notifications] civic_pulse/client/src/pages/NotificationsPage.jsx (Member 2): In-app notifications with read/unread
- [Moderation] civic_pulse/client/src/api/reports.js (Member 4): Calls the report endpoints
- [Moderation] civic_pulse/client/src/api/admin.js (Member 4): Calls the admin-only endpoints
- [Moderation] civic_pulse/client/src/components/ReportDialog.jsx (Member 4): Pop-up to report an initiative or user
- [Moderation] civic_pulse/client/src/pages/MyReportsPage.jsx (Member 4): Status of reports I submitted
- [Moderation] civic_pulse/client/src/pages/AdminDashboardPage.jsx (Member 4): Admin stats, review reports, hide/suspend
