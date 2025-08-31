# replit.md

## Overview

This is a C# Game Academy application - an interactive coding education platform that teaches C# programming through game development. Students learn programming concepts by creating simple games with real-time visual feedback. The application features a lesson-based curriculum with progressive difficulty levels, an integrated code editor with Monaco Editor, a live game canvas for visualizing code execution, and progress tracking for users.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent UI design
- **State Management**: TanStack Query (React Query) for server state management and API calls
- **Routing**: Wouter for lightweight client-side routing
- **Code Editor**: Monaco Editor integration for C# syntax highlighting and editing
- **UI Components**: Comprehensive shadcn/ui component system with Radix UI primitives

### Backend Architecture  
- **Server**: Express.js with TypeScript
- **API Design**: RESTful endpoints for lessons, user progress, and code execution
- **Data Storage**: In-memory storage with interface design for future database integration
- **Code Execution**: Custom C# interpreter that translates basic C# syntax to JavaScript for educational purposes
- **Development Setup**: Vite middleware integration for hot module replacement in development

### Database Schema
- **Lessons**: Stores lesson content including title, description, difficulty, starter code, solution code, and programming concepts
- **User Progress**: Tracks completion status, current code state, and last accessed time per user per lesson  
- **Code Snapshots**: Saves periodic code states during lesson progression for recovery and analysis
- **Database ORM**: Drizzle ORM configured for PostgreSQL with schema validation using Zod

### Game Engine Integration
- **Canvas Rendering**: HTML5 Canvas with custom game engine for real-time visual feedback
- **Game State Management**: Simple game state system that updates based on interpreted C# code
- **Visual Elements**: Basic game objects with position, movement, and collision detection for educational demonstrations

### Authentication & Session Management
- **Session Storage**: Configured for PostgreSQL session storage using connect-pg-simple
- **User Management**: Basic user identification system for progress tracking
- **Security**: Express session configuration with secure defaults

## External Dependencies

### Core Technologies
- **Neon Database**: PostgreSQL serverless database (@neondatabase/serverless)
- **Drizzle**: Database ORM and migration toolkit
- **Monaco Editor**: Code editor loaded via CDN for C# syntax support
- **TanStack Query**: Server state management and caching

### UI Framework
- **Radix UI**: Accessible component primitives for complex UI elements
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Pre-built component library with consistent design system

### Development Tools
- **Vite**: Build tool with React plugin and development server
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast JavaScript bundler for production builds

### Utility Libraries
- **React Hook Form**: Form state management with validation
- **date-fns**: Date manipulation and formatting
- **class-variance-authority**: Utility for component variant management
- **Wouter**: Lightweight routing solution for React