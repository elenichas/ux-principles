# 10. Perceived Performance

**The principle.** How fast an interface feels matters as much as how fast it is. Show the layout immediately, reserve space for content, and update optimistically for actions that almost always succeed. If an optimistic action fails, roll it back and explain.

## Examples

**A — Loading a feed**
- Before: a feed shows a blank screen with a spinner until all the data arrives. Posts then appear, and images load without reserved space, pushing the content down.
- After: skeleton placeholders appear instantly in the final layout, including fixed-ratio image boxes. Content replaces them in place, and nothing moves.

**B — Optimistic like**
- Before: tapping the heart shows a spinner until the server answers; only then does the heart fill. On a flaky network it spins and then shows an error.
- After: the heart fills and the count updates instantly while the request runs in the background. On failure the heart rolls back and a toast says "Couldn't like post. Try again."

## In code

```tsx
// Before: blank spinner, images without reserved space
if (isLoading) return <Spinner />
return posts.map((p) => <img src={p.image} />)

// After: skeletons in the final layout, fixed aspect ratio
if (isLoading) return <FeedSkeleton count={3} />
return posts.map((p) => <img src={p.image} className="aspect-[4/3] w-full object-cover" />)

// Optimistic update with rollback (TanStack Query)
useMutation({
  mutationFn: likePost,
  onMutate: async (id) => { const prev = setLiked(id, true); return { prev } },
  onError: (_e, _id, ctx) => { restore(ctx.prev); toast.error("Couldn't like post. Try again.") },
})
```

## What to look for

- Full-screen or full-section spinners (`isLoading ? <Spinner/> : …`) where the layout is known in advance.
- Images, embeds and ads without width/height or `aspect-ratio`, causing layout shift.
- Simple, high-success actions (like, star, follow, toggle, reorder, mark done) that wait for the server before updating.
- Mutations with no rollback on error, or optimistic updates that fail silently.
- Sequential requests that could run in parallel or be prefetched.
- Already applied: skeleton components, `aspect-ratio` boxes, `onMutate` / `useOptimistic`, prefetch on hover or route preload.

## When not to apply it

- **Actions that often fail, or where failure is costly**: payments, bookings, sending money, irreversible operations. Show honest progress instead of pretending success.
- **Very fast loads** (under about 300 ms). Skeletons that flash for a split second feel slower than a short blank; delay them slightly or skip them.
- **Unknown layouts.** If you can't predict the shape of the content, a generic skeleton can mislead; a simple, stable placeholder is better.

## How to fix it

- Replace blank spinners with skeletons that match the final layout.
- Reserve space for images and media with `aspect-ratio` or fixed dimensions.
- Make low-risk actions optimistic, with rollback and a clear message on failure.
- Prefetch the likely next screen; load above-the-fold content first.
