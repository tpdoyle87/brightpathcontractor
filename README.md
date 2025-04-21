# BrightPath Contractors

A dynamic contractor directory platform that connects businesses with professional contractors through intelligent, location-based and category-specific search capabilities.

## Features

- React frontend with TypeScript
- Tailwind CSS for responsive design
- PostgreSQL database with Drizzle ORM
- Advanced geolocation search functionality
- Enhanced authentication system
- Dynamic contractor profile management
- Admin dashboard with CSV import capabilities
- Gmail SMTP email integration
- SEO-friendly URLs for contractors (category-municipality/business-name)

## Deployment Instructions

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- SMTP email service (Gmail recommended)

### Environment Variables

The following environment variables are needed:

```
DATABASE_URL=postgres://user:password@host:port/database
STRIPE_SECRET_KEY=sk_test_...
VITE_STRIPE_PUBLIC_KEY=pk_test_...
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=youremail@gmail.com
EMAIL_PASS=your-app-password
EMAIL_RECIPIENT=notifications@yourdomain.com
```

### Deployment Steps

1. Clone the repository
2. Install dependencies: `npm install`
3. Push the database schema: `npm run db:push`
4. Build the application: `npm run build`
5. Start the server: `npm start`

### Admin Setup

The application will automatically create an admin user during the first server startup if one doesn't exist already. The default admin credentials are:

- Email: tpdoyle87@gmail.com
- Username: admin
- Password: Tyiou*18!@#

If the automatic setup fails, you can manually create the admin user by running:

```
./setup-admin.sh
```

## Development

To start the development server:

```
npm run dev
```

### CSV Import

The application supports importing contractors from CSV files. The CSV files should follow the format exported by Google Maps Extractor with the following columns:

- Name
- Description
- Fulladdress
- Street
- Municipality
- Categories
- Time Zone
- Amenities
- Phone
- Phones
- Claimed
- Review Count
- Average Rating
- Review URL
- Google Maps URL
- Latitude
- Longitude
- Website
- Domain
- Opening Hours
- Featured Image

## API Endpoints

### Authentication
- POST /api/register - Register a new user
- POST /api/login - Login a user
- POST /api/logout - Logout the current user
- GET /api/user - Get the current user

### Contractors
- GET /api/contractors - Get all contractors
- GET /api/contractors/:id - Get a specific contractor
- GET /api/contractors/featured - Get featured contractors
- GET /api/search - Search contractors by query and location
- POST /api/contractors - Create a new contractor
- PATCH /api/contractors/:id - Update a contractor
- DELETE /api/contractors/:id - Delete a contractor

### Categories
- GET /api/categories - Get all categories
- GET /api/categories/:id - Get a specific category
- POST /api/categories - Create a new category
- PATCH /api/categories/:id - Update a category
- DELETE /api/categories/:id - Delete a category

### Contact Requests
- POST /api/contact - Create a new contact request
- GET /api/contact - Get all contact requests (admin only)
- PATCH /api/contact/:id/read - Mark a contact request as read (admin only)
- DELETE /api/contact/:id - Delete a contact request (admin only)

### Blog Posts
- GET /api/blog - Get all blog posts
- GET /api/blog/:id - Get a specific blog post
- POST /api/blog - Create a new blog post (admin only)
- PATCH /api/blog/:id - Update a blog post (admin only)
- DELETE /api/blog/:id - Delete a blog post (admin only)

### Stripe Payment
- POST /api/create-payment-intent - Create a payment intent for a one-time payment