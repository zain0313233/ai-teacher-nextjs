# AI Teacher Assistant - Next.js

**Full project logic (portals, modules, env):** see [`../PROJECT_DOCUMENTATION.md`](../PROJECT_DOCUMENTATION.md).

This is the Next.js frontend for Ustaad AI (student, teacher, and admin portals).

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **UI Components**: Radix UI (shadcn/ui style)
- **Icons**: Lucide React
- **State Management**: React Hooks

## Project Structure

```
ai-teacher-nextjs/
├── app/
│   ├── dashboard/
│   │   ├── layout.tsx          # Dashboard layout wrapper
│   │   ├── page.tsx             # Dashboard home
│   │   ├── documents/           # Documents management (TODO)
│   │   ├── patterns/            # Paper patterns (TODO)
│   │   ├── generate/            # Exam generation (TODO)
│   │   ├── preview/             # Exam preview (TODO)
│   │   ├── history/             # Exam history (TODO)
│   │   └── settings/            # Settings (TODO)
│   ├── login/
│   │   └── page.tsx             # Login page
│   ├── signup/
│   │   └── page.tsx             # Signup page
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Landing page
│   └── globals.css              # Global styles
├── components/
│   ├── DashboardLayout.tsx      # Dashboard layout component
│   └── ui/                      # UI components (TODO: copy from original)
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

## Completed Pages

✅ Landing Page (`/`)
✅ Login Page (`/login`)
✅ Signup Page (`/signup`)
✅ Dashboard Home (`/dashboard`)
✅ Dashboard Layout Component

## TODO: Pages to Convert

The following pages need to be converted from the original Vite project:

- [ ] Documents Management (`/dashboard/documents`)
- [ ] Paper Patterns List (`/dashboard/patterns`)
- [ ] Create/Edit Pattern (`/dashboard/patterns/create`, `/dashboard/patterns/edit/:id`)
- [ ] Generate Exam (`/dashboard/generate`)
- [ ] Exam Preview (`/dashboard/preview`)
- [ ] Exam History (`/dashboard/history`)
- [ ] Settings (`/dashboard/settings`)
- [ ] Not Found (404)

## TODO: Components to Copy

Copy the following from `AI Teacher Assistant Platform/src/app/components/ui/`:

- All Radix UI component wrappers (button, card, dialog, etc.)
- Utility functions (utils.ts, use-mobile.ts)

## Getting Started

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## Key Differences from Vite Version

1. **Routing**: Changed from React Router to Next.js App Router
   - `Link` from `react-router` → `Link` from `next/link`
   - `useNavigate()` → `useRouter()` from `next/navigation`
   - `useLocation()` → `usePathname()` from `next/navigation`

2. **Client Components**: Pages with interactivity need `'use client'` directive

3. **File Structure**: 
   - Pages are `page.tsx` files in route folders
   - Layouts are `layout.tsx` files
   - No need for separate routing configuration

4. **Image Optimization**: Use `next/image` for images (when needed)

5. **API Routes**: Can add API routes in `app/api/` folder (for future backend integration)

## Next Steps

1. Copy remaining page components from original project
2. Copy UI components from `components/ui/`
3. Add API integration (when backend is ready)
4. Add authentication context/middleware
5. Add form validation with react-hook-form
6. Add state management (if needed)
7. Set up environment variables for API endpoints

## Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## License

Private - AI Teacher Assistant Platform
