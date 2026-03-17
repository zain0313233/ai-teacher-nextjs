# Conversion Guide: Vite React → Next.js

## Quick Reference for Converting Remaining Pages

### Step-by-Step Conversion Process

#### 1. Create the Page File

For a page like `Documents.tsx`:
- Original: `AI Teacher Assistant Platform/src/app/pages/Documents.tsx`
- New: `ai-teacher-nextjs/app/dashboard/documents/page.tsx`

#### 2. Add 'use client' Directive

If the page uses:
- `useState`, `useEffect`, or other React hooks
- Event handlers (`onClick`, `onChange`, etc.)
- Browser APIs

Add at the top:
```typescript
'use client';
```

#### 3. Update Imports

Replace:
```typescript
import { Link, useNavigate } from 'react-router';
```

With:
```typescript
import Link from 'next/link';
import { useRouter } from 'next/navigation';
```

#### 4. Update Navigation

Replace:
```typescript
// Old
import { useNavigate } from 'react-router';
const navigate = useNavigate();
navigate('/dashboard/preview');

// New
import { useRouter } from 'next/navigation';
const router = useRouter();
router.push('/dashboard/preview');
```

#### 5. Update Links

Replace:
```typescript
// Old
<Link to="/dashboard/generate">Generate</Link>

// New
<Link href="/dashboard/generate">Generate</Link>
```

#### 6. Export as Default

Replace:
```typescript
// Old
export function Documents() {
  return <div>...</div>;
}

// New
export default function Documents() {
  return <div>...</div>;
}
```

## Example Conversion

### Before (Vite/React Router)

```typescript
import { Link, useNavigate } from 'react-router';
import { useState } from 'react';

export function Documents() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);

  const handleClick = () => {
    navigate('/dashboard/preview');
  };

  return (
    <div>
      <Link to="/dashboard">Back</Link>
      <button onClick={handleClick}>Preview</button>
    </div>
  );
}
```

### After (Next.js)

```typescript
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function Documents() {
  const router = useRouter();
  const [data, setData] = useState([]);

  const handleClick = () => {
    router.push('/dashboard/preview');
  };

  return (
    <div>
      <Link href="/dashboard">Back</Link>
      <button onClick={handleClick}>Preview</button>
    </div>
  );
}
```

## Common Patterns

### URL Parameters

```typescript
// Old (React Router)
import { useParams } from 'react-router';
const { id } = useParams();

// New (Next.js)
// In app/dashboard/patterns/edit/[id]/page.tsx
export default function EditPattern({ params }: { params: { id: string } }) {
  const { id } = params;
}
```

### Query Parameters

```typescript
// Old (React Router)
import { useSearchParams } from 'react-router';
const [searchParams] = useSearchParams();
const pattern = searchParams.get('pattern');

// New (Next.js)
'use client';
import { useSearchParams } from 'next/navigation';
const searchParams = useSearchParams();
const pattern = searchParams.get('pattern');
```

### Pathname

```typescript
// Old (React Router)
import { useLocation } from 'react-router';
const location = useLocation();
const isActive = location.pathname === '/dashboard';

// New (Next.js)
'use client';
import { usePathname } from 'next/navigation';
const pathname = usePathname();
const isActive = pathname === '/dashboard';
```

## Pages to Convert (Priority Order)

1. **Documents** (`/dashboard/documents`)
   - File: `app/dashboard/documents/page.tsx`
   - Needs: 'use client', useState, file upload handling

2. **Generate Exam** (`/dashboard/generate`)
   - File: `app/dashboard/generate/page.tsx`
   - Needs: 'use client', form handling, useRouter

3. **Exam Preview** (`/dashboard/preview`)
   - File: `app/dashboard/preview/page.tsx`
   - Needs: 'use client', state management

4. **Paper Patterns** (`/dashboard/patterns`)
   - File: `app/dashboard/patterns/page.tsx`
   - Needs: 'use client', list rendering

5. **Create Pattern** (`/dashboard/patterns/create`)
   - File: `app/dashboard/patterns/create/page.tsx`
   - Needs: 'use client', form handling

6. **Edit Pattern** (`/dashboard/patterns/edit/[id]`)
   - File: `app/dashboard/patterns/edit/[id]/page.tsx`
   - Needs: 'use client', dynamic routing, params

7. **Exam History** (`/dashboard/history`)
   - File: `app/dashboard/history/page.tsx`
   - Needs: 'use client', list rendering

8. **Settings** (`/dashboard/settings`)
   - File: `app/dashboard/settings/page.tsx`
   - Needs: 'use client', form handling

9. **Not Found** (404)
   - File: `app/not-found.tsx`
   - Simple static page

## UI Components

Copy all files from:
- `AI Teacher Assistant Platform/src/app/components/ui/`

To:
- `ai-teacher-nextjs/components/ui/`

These are already compatible with Next.js!

## Testing Checklist

After converting each page:
- [ ] Page loads without errors
- [ ] Navigation works (links, buttons)
- [ ] Forms submit correctly
- [ ] State updates properly
- [ ] Styling looks correct
- [ ] Mobile responsive
- [ ] No console errors

## Common Issues & Solutions

### Issue: "You're importing a component that needs useState..."

**Solution**: Add `'use client'` at the top of the file

### Issue: "Link is not defined"

**Solution**: Change `import { Link } from 'react-router'` to `import Link from 'next/link'`

### Issue: "useNavigate is not a function"

**Solution**: Use `useRouter` from `next/navigation` instead

### Issue: "Cannot read property 'pathname' of undefined"

**Solution**: Use `usePathname()` from `next/navigation` instead of `useLocation()`

## Need Help?

Refer to:
- Next.js Docs: https://nextjs.org/docs
- App Router Migration: https://nextjs.org/docs/app/building-your-application/upgrading/app-router-migration
