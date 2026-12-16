// Remote and recovery examples for the disposable Git practice repository.
addDocs('git', 'Remotes and team workflows', [
  {
    id: 'git-doc-remote', title: 'Cloning, remotes and upstream branches',
    body: [
      `<p>A remote is a named repository location. <code>origin</code> is the default name that clone assigns to its source. An upstream tells Git which branch to use for operations such as comparing ahead and behind or pulling changes. This exercise uses a local bare repository as the remote and a second clone as a collaborator. Continue through this section in order.</p>`,
      CODE(`git init --bare -b main ../git-practice-remote.git
git remote add origin ../git-practice-remote.git
git push -u origin main
git clone ../git-practice-remote.git ../git-practice-clone
git branch -vv`, 'bash'),
    ],
  },
  {
    id: 'git-doc-fetch', title: 'Fetching and inspecting incoming changes',
    body: [
      `<p>Fetch downloads commits and ordinarily updates remote-tracking references such as <code>origin/main</code>. It leaves the working tree and checked-out branch in place. Here the second clone publishes an update while the first repository fetches and inspects it.</p>`,
      CODE(`git -C ../git-practice-clone config --local user.name "Practice Collaborator"
git -C ../git-practice-clone config --local user.email "collaborator@example.test"
printf '%s\\n' 'Update from the second clone.' >> ../git-practice-clone/README.md
git -C ../git-practice-clone add README.md
git -C ../git-practice-clone commit -m "Add collaborator note"
git -C ../git-practice-clone push origin main

git fetch origin
git log --oneline HEAD..origin/main`, 'bash'),
    ],
  },
  {
    id: 'git-doc-pull', title: 'Pulling with an explicit integration policy',
    body: [
      `<p>Pull fetches remote changes and integrates the relevant upstream. Choose the integration policy that matches how your team works. On a local main branch intended to track its remote, <code>--ff-only</code> advances it when possible and stops when histories have diverged.</p>`,
      CODE(`git switch main
git pull --ff-only
git status --short --branch
git log --oneline -2`, 'bash'),
      `<p><a href="https://git-scm.com/docs/git-pull">Git pull reference</a></p>`,
    ],
  },
  {
    id: 'git-doc-lease', title: 'Pushing a branch and using an explicit lease',
    body: [
      `<p>Push publishes the selected branch updates. A branch rewrite replaces remote history, so reserve it for branches whose collaborators have agreed to that workflow. An explicit lease asks Git to update the remote only if the target branch still points to a specific commit you have seen. This example rewrites only its own branch on the local practice remote.</p>`,
      CODE(`git switch -c docs/notes
printf '%s\\n' 'Example review notes' > review-notes.md
git add review-notes.md
git commit -m "Add notes"
git push -u origin HEAD

expected=$(git rev-parse refs/remotes/origin/docs/notes)
git commit --amend -m "Add review notes"
git push --force-with-lease=refs/heads/docs/notes:"$expected" origin HEAD:refs/heads/docs/notes`, 'bash'),
      `<p><a href="https://git-scm.com/docs/git-push">Git push reference</a></p>`,
    ],
  },
  {
    id: 'git-doc-review', title: 'Comparing a feature branch for review',
    body: [
      `<p>A pull request is a hosting-platform review workflow. Before opening one, fetch the base, list the commits the feature introduces and inspect the patch from the common ancestor to the feature head. Explain the behavior change and how you tested it.</p>`,
      CODE(`git fetch origin
git log --oneline origin/main..HEAD
git diff --stat origin/main...HEAD
git diff --check origin/main...HEAD
git diff origin/main...HEAD`, 'bash'),
      `<p><a href="https://git-scm.com/docs/gitrevisions">Git revision and range reference</a></p>`,
    ],
  },
  {
    id: 'git-doc-tracking', title: 'Inspecting and pruning remote-tracking references',
    body: [
      `<p><code>git branch -r</code> shows the remote-tracking references you last fetched. <code>git ls-remote</code> asks the remote which references it advertises now. Use <code>git remote prune --dry-run</code> to preview which local tracking references have gone stale. Pruning tracking references leaves local branches intact.</p>`,
      CODE(`git remote -v
git branch -r
git ls-remote --heads origin
git remote prune --dry-run origin`, 'bash'),
    ],
  },
]);

addDocs('git', 'Undoing changes and debugging', [
  {
    id: 'git-doc-restore', title: 'Unstaging and restoring a file',
    body: [
      `<p><code>git restore --staged</code> restores the staged version from HEAD by default, leaving working edits available. <code>git restore -- path</code> normally restores the working file from the index and discards the unstaged edits to that path. Inspect the diff before using it. The last command below discards only a disposable edit.</p>`,
      CODE(`printf '%s\\n' 'Temporary edit' >> README.md
git add README.md
git restore --staged README.md
git diff -- README.md
git restore -- README.md
git status --short`, 'bash'),
      `<p><a href="https://git-scm.com/docs/git-restore">Git restore reference</a></p>`,
    ],
  },
  {
    id: 'git-doc-revert', title: 'Reverting a published change',
    body: [
      `<p>Revert records a new commit that undoes the effect of an earlier commit. This lets collaborators receive the undo as a normal update. Review the inverse change in context because related commits can lead to conflicts or dependencies. Reverting merge commits requires a deliberate mainline choice.</p>`,
      CODE(`printf '%s\\n' 'Temporary behavior' > temporary.txt
git add temporary.txt
git commit -m "Add temporary behavior"
git revert --no-edit HEAD
git log --oneline -3`, 'bash'),
    ],
  },
  {
    id: 'git-doc-stash', title: 'Parking and restoring unfinished work',
    body: [
      `<p>Stash saves tracked changes and restores the working tree and index for those paths. Include untracked files with <code>-u</code> when needed. <code>apply</code> leaves the stash entry in the list. <code>pop</code> removes it after a successful application. Check its contents before restoring them.</p>`,
      CODE(`printf '%s\\n' 'Unfinished edit' >> README.md
printf '%s\\n' 'Draft notes' > draft.md
git stash push -u -m "Pause documentation changes"
git stash list
git stash show --stat --include-untracked 'stash@{0}'
git stash apply 'stash@{0}'
git status --short`, 'bash'),
    ],
  },
  {
    id: 'git-doc-reflog', title: 'Understanding reset and recovering with the reflog',
    body: [
      `<p>A commit-level reset moves the current branch. <code>--soft</code> preserves the index and working tree, <code>--mixed</code> resets the index, and <code>--hard</code> also resets tracked working files. The local reflog records recent reference movements. It can help you recover a commit by creating a branch at its old ID while the entry remains available.</p>`,
      CODE(`printf '%s\\n' 'Recoverable change' > recovery.md
git add recovery.md
git commit -m "Add recoverable change"

git reset --soft HEAD^
git reflog -3
git branch recovery/saved 'HEAD@{1}'
git show --no-patch recovery/saved`, 'bash'),
      `<p><a href="https://git-scm.com/docs/git-reset">Git reset reference</a> and <a href="https://git-scm.com/docs/git-reflog">Git reflog reference</a></p>`,
    ],
  },
  {
    id: 'git-doc-bisect', title: 'Finding a regression with bisect',
    body: [
      `<p>Bisect searches between known good and bad commits. At each step classify the checked-out commit by running a focused test. <code>git bisect run</code> automates the search. Have the test exit successfully when the behavior works and return a failure when it is broken. Run <code>git bisect reset</code> when you finish.</p>`,
      CODE(`printf '%s\\n' 'works' > behavior.txt
git add behavior.txt
git commit -m "Add working behavior"
git tag known-good
printf '%s\\n' 'Extra notes' > extra.md
git add extra.md
git commit -m "Add unrelated notes"
printf '%s\\n' 'broken' > behavior.txt
git add behavior.txt
git commit -m "Introduce a regression"
printf '%s\\n' 'Later update' >> extra.md
git add extra.md
git commit -m "Update notes"

git bisect start HEAD known-good
git bisect run grep -q '^works$' behavior.txt
git bisect reset`, 'bash'),
      `<p><a href="https://git-scm.com/docs/git-bisect">Git bisect reference</a></p>`,
    ],
  },
  {
    id: 'git-doc-blame', title: 'Tracing a change with blame and log search',
    body: [
      `<p><code>git blame</code> attributes lines to commits in the selected revision. Use the commit details to understand context. <code>git log -S</code> looks for changes in the number of occurrences of a literal string. Use <code>-G</code> when you want to match added or removed patch lines against a regular expression.</p>`,
      CODE(`printf '%s\\n' 'Run in debug mode for local testing.' >> README.md
git add README.md
git commit -m "Document local debug mode"
git blame -L 2,2 -- README.md
git log --oneline -S'debug mode' -- README.md`, 'bash'),
    ],
  },
]);
