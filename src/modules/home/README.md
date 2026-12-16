# Home Module - VideoMind

## 📁 Structure

```
home/
├── ui/
│   ├── view/
│   │   └── home-view.tsx          # Main component, handles layout
│   └── sections/
│       ├── categories-section.tsx # Category filter carousel
│       └── videos-section.tsx     # Video grid display
└── README.md
```

## 🏗️ Architecture

### Views
- **home-view.tsx** - Main view component that orchestrates all sections
  - Displays sticky category filter at top
  - Displays video grid below
  - Manages layout and spacing

### Sections
- **categories-section.tsx** - Category filtering
  - Fetches categories from tRPC
  - Horizontal carousel/scroll
  - Filters videos by selected category
  - Navigates using URL searchParams (`?categoryId=...`)

- **videos-section.tsx** - Video listing
  - Displays responsive video grid
  - Each video is a VideoCard component
  - Shows loading/error states
  - Empty state when no videos

## 🔗 Data Flow

```
Page (server-side)
  ↓
  Prefetch categories & videos data
  ↓
HydrateClient (hydrate queries)
  ↓
HomeView
  ├── CategoriesSection
  │   ├── Fetches categories
  │   └── FilterCarousel (UI)
  │
  └── VideosSection
      ├── Fetches videos by categoryId
      ├── VideoGrid
      │   └── VideoCard[] (rendered)
      └── Error/Empty states
```

## 🎨 Components Used

### From Design System (`@/components/common`)
- `VideoGrid` - Responsive grid (1-5 columns)
- `VideoCard` - Individual video card with 16:9 aspect
- `EmptyState` - Shows when no content
- `ErrorState` - Shows on error

### From Design System (`@/components/ui`)
- `FilterCarousel` - Horizontal category filter

### From tRPC (`@/trpc/client`)
- `trpc.categories.getMany` - Fetch all categories
- `trpc.videos.getMany` - Fetch videos by category

## 🔄 Data Fetching

### Categories
```ts
trpc.categories.getMany.useSuspenseQuery()
// Returns: { name, id, description }[]
```

### Videos
```ts
trpc.videos.getMany.useSuspenseQuery({
  categoryId?: string,
  limit: 20,
  offset: 0
})
// Returns: { videos[], total, hasMore }
```

## 📱 Responsive Behavior

| Breakpoint | Layout |
|-----------|--------|
| xs (320px) | 1 column |
| sm (640px) | 2 columns |
| lg (1024px) | 3 columns |
| xl (1280px) | 4 columns |
| 2xl (1536px) | 5 columns |

## 🎯 Features

✅ Category filtering via URL searchParams
✅ Responsive grid layout
✅ Loading states (Suspense)
✅ Error boundaries
✅ Empty states
✅ Server-side data prefetching

## 🚀 Future Enhancements

- [ ] Infinite scroll pagination
- [ ] Video favorites/likes
- [ ] Watch history tracking
- [ ] Trending section
- [ ] Recommended videos
- [ ] Search integration
