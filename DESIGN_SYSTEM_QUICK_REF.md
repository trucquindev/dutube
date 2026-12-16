# VideoMind Design System - Quick Reference

## Color Tokens

### Light Mode Palette
```
Background:        #F7F7F7  rgb(247, 247, 247)
Foreground:        #191A1A  rgb(25, 26, 26)
Primary (Blue):    #3B70FF  rgb(59, 112, 255)
Secondary (Cyan):  #00C9B7  rgb(0, 201, 183)
Accent (Purple):   #5B42FF  rgb(91, 66, 255)
Muted:             #D9D9D9  rgb(217, 217, 217)
Border:            #E5E5E5  rgb(229, 229, 229)
```

### Dark Mode Palette
```
Background:        #191A1A  rgb(25, 26, 26)
Foreground:        #F2F2F2  rgb(242, 242, 242)
Primary (Blue):    #3B70FF  rgb(59, 112, 255)  [Same]
Secondary (Cyan):  #00C9B7  rgb(0, 201, 183)  [Same]
Accent (Purple):   #5B42FF  rgb(91, 66, 255)  [Same]
Muted:             #404040  rgb(64, 64, 64)
Border:            #333333  rgb(51, 51, 51)
```

## Typography Scale

| Level | Size | Weight | Line Height | Use Case |
|-------|------|--------|-------------|----------|
| h1 | 36px | 700 | 44px | Page titles |
| h2 | 30px | 700 | 36px | Section titles |
| h3 | 24px | 700 | 32px | Subsection titles |
| h4 | 20px | 600 | 28px | Card titles |
| h5 | 18px | 600 | 26px | List titles |
| h6 | 16px | 600 | 24px | Labels |
| Body | 14px | 400 | 20px | Main text |
| Small | 12px | 400 | 16px | Captions, metadata |

## Spacing Scale

| Token | Value | Use Case |
|-------|-------|----------|
| xs | 4px | Minimal gaps |
| sm | 8px | Small spacing |
| md | 12px | Medium spacing |
| lg | 16px | Standard padding |
| xl | 24px | Section spacing |
| 2xl | 32px | Large sections |
| 3xl | 48px | Full sections |

Tailwind: `gap-xs`, `px-lg`, `py-2xl`, etc.

## Component Library

### Layout
```
<AppLayout>              Main wrapper
  <AppHeader />          Fixed top bar (sticky)
  <AppSidebar />         Left navigation (desktop only)
  <MobileNav />          Bottom nav (mobile only)
  <main>                 Content area
    {children}
  </main>
</AppLayout>
```

### Common Components
```
<VideoCard />            Individual video preview (16:9 thumbnail)
<VideoGrid />            Responsive grid of VideoCards
<ChannelAvatar />        Avatar with fallback and tooltip
<LoadingSkeleton />      Shimmer loaders
<EmptyState />           No content message
<ErrorState />           Error display with retry
<ThemeToggle />          Light/Dark mode switcher
```

## Usage Examples

### Basic Layout
```tsx
import { AppLayout } from '@/components/layout/app-layout';

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>
          <AppLayout>
            {children}
          </AppLayout>
        </body>
      </html>
    </ClerkProvider>
  );
}
```

### Video Grid
```tsx
import { VideoCard } from '@/components/common/video-card';
import { VideoGrid } from '@/components/common/video-grid';

export function HomePage({ videos }) {
  return (
    <VideoGrid>
      {videos.map(video => (
        <VideoCard key={video.id} {...video} />
      ))}
    </VideoGrid>
  );
}
```

### Theme Toggle
```tsx
import { ThemeToggle } from '@/components/common/theme-toggle';

export function Header() {
  return (
    <header>
      {/* other header content */}
      <ThemeToggle />
    </header>
  );
}
```

### Error Handling
```tsx
import { ErrorState } from '@/components/common/error-state';
import { EmptyState } from '@/components/common/empty-state';

export function VideoList({ videos, error, isLoading }) {
  if (error) {
    return <ErrorState title="Failed to load videos" />;
  }

  if (videos.length === 0) {
    return <EmptyState title="No videos found" />;
  }

  return (
    <VideoGrid>
      {videos.map(v => <VideoCard key={v.id} {...v} />)}
    </VideoGrid>
  );
}
```

## Responsive Breakpoints

```
Mobile:          xs (320px)  → sm (640px)
Tablet:          md (768px)
Desktop:         lg (1024px) ← Sidebar shows here
Large Desktop:   xl (1280px)
Ultra-wide:      2xl (1536px)
```

## Component Styling Patterns

### Using Custom Spacing
```tsx
<div className="px-lg py-xl">         {/* padding: 16px 24px */}
<div className="gap-md">             {/* gap: 12px */}
<div className="mb-2xl">             {/* margin-bottom: 32px */}
```

### Responsive Classes
```tsx
<div className="
  grid 
  grid-cols-1              {/* mobile: 1 column */}
  sm:grid-cols-2           {/* sm: 2 columns */}
  lg:grid-cols-3           {/* lg: 3 columns */}
  gap-lg
">

<div className="
  hidden lg:flex           {/* hidden on mobile, flex on desktop */}
  px-lg py-sm
">
```

### Theme Colors
```tsx
<div className="bg-primary text-primary-foreground">    {/* Primary button */}
<div className="bg-muted text-muted-foreground">        {/* Muted area */}
<div className="border border-border">                   {/* Border */}
<div className="shadow-lg">                             {/* Shadow */}
```

## Accessibility Guidelines

✅ **Always**
- Use semantic HTML (`<button>`, `<nav>`, `<article>`)
- Include `aria-label` on icon-only buttons
- Maintain 4.5:1 contrast ratio for text
- Use `sr-only` class for screen readers

❌ **Avoid**
- Using `<div>` for buttons or links
- Color alone to convey information
- Auto-playing videos or sounds
- Low contrast text

## File Locations Quick Reference

```
Components:
  Layout    → src/components/layout/
  Common    → src/components/common/
  UI        → src/components/ui/
  Providers → src/components/providers/

Configuration:
  Tailwind  → tailwind.config.ts
  Colors    → src/app/globals.css
  Root      → src/app/layout.tsx

Utilities:
  Hooks     → src/hooks/use-is-mobile.ts
  Lib       → src/lib/formatting.ts
  Types     → Each component has inline interfaces
```

## Common Tasks

### Add a New Page
```tsx
// src/app/my-page/page.tsx
export default function MyPage() {
  return (
    <div className="px-lg py-xl">
      <h1>My Page</h1>
      {/* AppLayout already wraps this */}
    </div>
  );
}
```

### Create a Loading State
```tsx
import { VideoGridSkeleton } from '@/components/common/loading-skeleton';

export function VideoListLoading() {
  return <VideoGridSkeleton count={8} />;
}
```

### Handle Empty State
```tsx
import { EmptyState, Search } from 'lucide-react';

export function NoResults() {
  return (
    <EmptyState
      icon={Search}
      title="No results found"
      description="Try different search terms"
    />
  );
}
```

### Toggle Theme
```tsx
// Theme automatically toggles in AppHeader
// Or manually in any component:
import { ThemeToggle } from '@/components/common/theme-toggle';

<ThemeToggle />
```

## CSS Variables Reference

```css
/* Colors - Use in custom CSS if needed */
var(--background)
var(--foreground)
var(--primary)
var(--secondary)
var(--accent)
var(--muted)
var(--border)
var(--input)
var(--ring)

/* Radius */
var(--radius)

/* Sidebar specific */
var(--sidebar-background)
var(--sidebar-foreground)
var(--sidebar-primary)
var(--sidebar-primary-foreground)
```

## Performance Tips

1. **Images**: Use Next.js `<Image>` component
2. **Animations**: Use CSS transforms, not JS
3. **Lazy Loading**: Use dynamic imports for heavy components
4. **Responsive**: Mobile-first approach (cascade upward)
5. **TypeScript**: Enable strict mode for better DX

## Browser Support

✅ **Supported**
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest 2 versions)
- Mobile browsers (iOS 12+, Android 6+)

❌ **Not Supported**
- IE11
- Very old mobile browsers

## Useful Resources

- [Tailwind CSS Docs](https://tailwindcss.com)
- [Next.js App Router](https://nextjs.org/docs/app)
- [React Best Practices](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Web Accessibility Guidelines](https://www.w3.org/WAI/WCAG21/quickref)

---

**Last Updated**: January 6, 2025  
**Version**: 1.0 (VideoMind Design System Phase 1)
