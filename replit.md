# Overview

BrightPath Contractors is a dynamic contractor directory platform that connects businesses with professional contractors through intelligent, location-based and category-specific search capabilities. The application serves as a comprehensive marketplace where contractors can list their services and customers can discover local professionals for their home improvement and construction needs. The platform features responsive design, advanced search functionality, admin management tools, and integrated payment processing for contractor listings.

# User Preferences

Preferred communication style: Simple, everyday language.

# Recent Changes

## Payment Flow Fix (January 2025)
- Fixed critical 404 redirect issue after payment completion
- Updated pricing from $199 to $49.99 with marketing display (strikethrough $99.99, "50% OFF" badge)
- Created comprehensive business profile setup page with form validation
- Added public contractor creation endpoint for authenticated paid users
- Fixed all payment redirect URLs from non-existent `/dashboard` to `/business-profile-setup`
- Implemented immediate redirect after payment success to prevent 404 loops

# System Architecture

## Frontend Architecture
- **React with TypeScript**: Modern component-based UI with type safety
- **Tailwind CSS**: Utility-first styling framework for responsive design
- **Vite**: Fast development server and build tool for optimal performance
- **Wouter**: Lightweight client-side routing for single-page application navigation
- **TanStack Query**: Data fetching and caching layer for efficient API communication
- **React Hook Form**: Form state management with Zod validation
- **Radix UI**: Accessible, unstyled UI components for consistent design system

## Backend Architecture
- **Express.js**: Node.js web framework handling API routes and middleware
- **TypeScript**: End-to-end type safety across the entire application
- **Session-based Authentication**: Passport.js with local strategy and secure session management
- **Multi-layer Storage Pattern**: Abstracted data access layer separating business logic from database operations
- **RESTful API Design**: Organized route handlers for contractors, categories, blog posts, and admin functions

## Database Architecture
- **PostgreSQL**: Primary relational database for data persistence
- **Drizzle ORM**: Type-safe database operations with schema management
- **Connection Pooling**: Neon serverless with WebSocket support for production scalability
- **Complex Indexing**: Multi-column indexes on category_id, city, state, and zipcode for optimized location-based searches
- **Structured Schema**: Separate tables for users, contractors, categories, blog posts, contact requests, and subscriptions

## Authentication & Authorization
- **Dual Authentication System**: Supports both bcrypt (new) and legacy scrypt password hashing
- **Role-based Access Control**: Admin-only routes protected by middleware with user role verification
- **Session Persistence**: Express-session with PostgreSQL session store for reliable user state
- **Protected Routes**: Client-side route protection with authentication checks

## External Dependencies

- **Stripe Payment Processing**: Complete payment integration for contractor listing subscriptions
- **SMTP Email Service**: Nodemailer with Gmail support for transactional emails and notifications
- **Anthropic Claude AI**: Content generation service for automated blog post creation
- **Font Awesome**: Icon library for consistent UI elements across categories
- **Google Fonts**: Typography with Montserrat, Open Sans, and Roboto Condensed
- **CSV Processing**: Multer file upload with CSV parsing for bulk contractor imports
- **SEO Optimization**: React Helmet for dynamic meta tags and sitemap generation
- **AdSense Integration**: Google advertising platform for revenue generation
- **Ahrefs Analytics**: Web analytics for traffic monitoring and insights