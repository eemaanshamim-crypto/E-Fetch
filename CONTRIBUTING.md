# Contributing — Git workflow

1. Create a branch from `main`: `cursor/<description>-58df`
2. Commit and push the **branch** only (do not push directly to `main`).
3. Open a pull request on GitHub into `main`.
4. Merge after review.

```bash
git checkout main
git pull github main
git checkout -b cursor/my-feature-58df
# ... commits ...
git push -u github cursor/my-feature-58df
gh pr create --base main --head cursor/my-feature-58df
```
