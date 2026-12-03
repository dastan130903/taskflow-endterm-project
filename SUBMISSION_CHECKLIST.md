# End-Term Submission Checklist

- [x] 100+ seeded task records
- [x] 3 connected API resources (tasks, projects, assignments)
- [x] Project full CRUD with persisted browser data
- [x] Business operation to assign task to project
- [x] 6 API-level filters, search, 4 sorts, pageSize, URL synchronization
- [x] Separate list and details; details expose 7+ fields
- [x] Router: layout, nested route, dynamic route, protected profile, custom 404, React.lazy
- [x] Redux Toolkit, slices, async thunks, memoized selectors
- [x] 3+ custom hooks
- [x] PWA manifests/icons, SW caching, offline page/indicator
- [x] Dashboard with 4 KPIs, 3 breakdowns and category filter
- [x] Firebase Auth integration and Firestore user-specific favorites code
- [x] Fake API automated tests
- [ ] `npm install` and `npm run build` on a machine with npm network access
- [ ] Configure Firebase Auth and Firestore (see README)
- [ ] Publish verified HTTPS deployment and test all routes
- [ ] Test PWA installation/offline/reconnection on production
- [ ] Test actual Firebase sessions and per-user isolation
- [ ] Register distinctive project name/functionality in class list
- [ ] Push to GitHub and submit GitHub URL and deployed URL
- [ ] Individual defense (4/10 points)

**Known limitation:** the workspace used to generate this ZIP could not download npm dependencies, so Vite build and browser interaction were not verified. The JS/JSX files passed syntax parsing and internal relative-import resolution; Fake API tests passed.
