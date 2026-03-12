# Supabase Table Viewer

A Next.js web application built to connect to your Supabase projects and manage your table data. It supports OAuth2 authentication, viewing tables, pagination, and full CRUD operations directly on your database rows.

## Features

- **OAuth 2.0 Integration**: Securely connect to your Supabase account without directly exposing your database credentials.
- **Project Selection**: Browse all your available Supabase projects and select one to manage.
- **Table Data Viewer**: View records from any public table within the selected project.
- **CRUD Operations**: Add, Edit, and Delete records effortlessly with intuitive modals.
- **Sorting & Pagination**: Easily navigate large datasets with built-in functionality.
- **Clean Architecture**: Built using modern Next.js App Router patterns, Tailwind CSS for styling, and strict TypeScript rules.

## Setup Instructions

1. **Clone the repository and install dependencies:**
   ```bash
   npm install
   ```

2. **Configure your Environment Variables:**
   Copy `.env.example` to `.env.local` and add your Supabase OAuth App credentials.
   ```bash
   cp .env.example .env.local
   ```
   *Note: You must register this application in the Supabase Dashboard under your organization's OAuth Apps to obtain the Client ID and Secret.*

3. **Start the Development Server:**
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) with your browser to launch the app.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript (Strict Typing)
- **Styling**: Tailwind CSS
- **Authentication**: PKCE OAuth Flow
- **API**: Internal Next.js API Routes wrapping Supabase endpoints

## Development & Code Quality

The project adheres to high-quality code standards suitable for an assignment test, featuring:
- ESLint configuratons strictly enforced (0 errors/warnings).
- Elimination of all excessive implicit `any` types.
- Dedicated Server Components and Client Components structure.
- Environment variables safely managed and properly instantiated.
