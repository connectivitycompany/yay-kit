# Changesets

Every change that should reach npm gets a changeset: a small note saying which packages
changed and how much (patch, minor or major).

```bash
pnpm changeset
```

Commit the file it creates with your change. When it lands on `main`, the Release workflow
opens a "Version packages" pull request. Merging that pull request publishes to npm.
