// Git command examples use disposable repositories.
addDocs('git', 'Snapshots and everyday commands', [
  {
    id: 'git-doc-start', title: 'Create a practice repository',
    body: [
      `<p>Run these commands in Git Bash on Windows, or a compatible shell on macOS or Linux. Start in a directory where you can create <code>git-practice</code>. The name and email below apply only to this repository. For a separate exercise that changes history or files, start again with a fresh practice repository. The remote exercises build on one another.</p>`,
      CODE(`git init -b main git-practice
cd git-practice
git config --local user.name "Practice Learner"
git config --local user.email "learner@example.test"
printf '%s\\n' 'Practice project' > README.md
git add README.md
git commit -m "Start practice project"`, 'bash'),
    ],
  },
  {
    id: 'git-doc-areas', title: 'Working tree, index and HEAD',
    body: [
      `<p>The working tree is the set of files you edit. The index, also called the staging area, holds the snapshot for the next commit. <code>HEAD</code> identifies the checked-out commit through a branch or directly in detached mode. After staging a file, later edits stay in the working tree until you stage them again.</p>`,
      CODE(`printf '%s\\n' 'Install dependencies' >> README.md
git add README.md
printf '%s\\n' 'Run the project' >> README.md
git status --short
git diff -- README.md
git diff --staged -- README.md`, 'bash'),
    ],
  },
  {
    id: 'git-doc-inspect', title: 'Inspecting history and snapshots',
    body: [
      `<p>Use <code>git log</code> to see commit history and <code>git show</code> to inspect a commit. In a revision expression such as <code>HEAD:README.md</code>, the path selects the file stored in that commit. This is useful when you want to inspect an older version while keeping your current files in place.</p>`,
      CODE(`git log --oneline --decorate -5
git show --stat HEAD
git show HEAD:README.md`, 'bash'),
    ],
  },
  {
    id: 'git-doc-ignore', title: 'Ignore rules and already tracked files',
    body: [
      `<p><code>.gitignore</code> prevents matching untracked files from appearing as ordinary candidates for staging. It does not change files already tracked. Use <code>git check-ignore -v</code> to see which rule applies. If a real secret was committed, rotate it and follow the team's incident process.</p>`,
      CODE(`printf '%s\\n' '/build/' '.env' > .gitignore
mkdir -p build
printf '%s\\n' 'Generated file' > build/output.txt
git check-ignore -v build/output.txt
git status --short
git add .gitignore`, 'bash'),
      `<p><a href="https://git-scm.com/docs/gitignore">Git ignore reference</a></p>`,
    ],
  },
  {
    id: 'git-doc-stage', title: 'Staging focused changes',
    body: [
      `<p>Stage the paths that belong in one change. Use <code>git add -p</code> when only some hunks in a file belong in the commit. Review <code>git diff --staged</code> before committing, and keep a separate note of any edits still in the working tree.</p>`,
      CODE(`printf '%s\\n' 'Run tests before publishing.' >> README.md
printf '%s\\n' 'Later: add an example.' > notes.txt
git add README.md
git diff --staged
git commit -m "Document the test step"
git status --short`, 'bash'),
    ],
  },
  {
    id: 'git-doc-tags', title: 'Annotated tags and releases',
    body: [
      `<p>Branches move as you add commits. A tag gives a specific object a stable name until someone explicitly changes or deletes the tag. An annotated tag records metadata and a message of its own. Publish the specific tag when your team is ready to release it.</p>`,
      CODE(`git tag -a v0.1.0 -m "First practice release"
git show --no-patch v0.1.0
git log --oneline --decorate -1`, 'bash'),
    ],
  },
]);

addDocs('git', 'Branches and integration', [
  {
    id: 'git-doc-branches', title: 'Branches, switching and detached HEAD',
    body: [
      `<p>A branch is a movable reference to a commit. <code>git switch -c</code> creates a branch and checks it out. In detached HEAD mode, commits advance HEAD without advancing a branch. Create a branch at the current commit before leaving detached mode if you want to retain new work.</p>`,
      CODE(`git switch -c docs/overview
printf '%s\\n' 'Add an overview.' > overview.md
git add overview.md
git commit -m "Add an overview"
git switch main
git branch --list`, 'bash'),
      `<p><a href="https://git-scm.com/docs/git-switch">Git switch reference</a></p>`,
    ],
  },
  {
    id: 'git-doc-merge', title: 'Fast-forward and three-way merges',
    body: [
      `<p>A fast-forward moves a branch pointer forward when its current commit is an ancestor of the target. Diverged histories can be combined with a three-way merge that uses their common ancestor and usually creates a two-parent commit. <code>--ff-only</code> makes Git stop if a fast-forward is impossible.</p>`,
      CODE(`git switch -c docs/setup
printf '%s\\n' 'Setup notes' > setup.md
git add setup.md
git commit -m "Add setup notes"
git switch main
git merge --ff-only docs/setup
git log --oneline --graph --all`, 'bash'),
    ],
  },
  {
    id: 'git-doc-conflicts', title: 'Resolving a merge conflict',
    body: [
      `<p>Git stops when it cannot combine overlapping edits. Inspect <code>git status</code> and the conflicted file, choose the intended result, stage the resolution and finish the merge after testing. Use <code>git merge --abort</code> to abandon an in-progress merge when appropriate. This example creates a conflict and resolves it by keeping both descriptions.</p>`,
      CODE(`git switch -c docs/banner
printf '%s\\n' 'Practice project for learners' > README.md
git add README.md
git commit -m "Describe the learning goal"
git switch main
printf '%s\\n' 'Practice project with Git examples' > README.md
git add README.md
git commit -m "Describe the Git examples"

git merge docs/banner || test -n "$(git ls-files -u)"
git status --short
printf '%s\\n' 'Practice project with Git examples for learners' > README.md
git add README.md
git diff --staged --check
git commit -m "Combine the project descriptions"`, 'bash'),
      `<p><a href="https://git-scm.com/docs/git-merge">Git merge reference</a></p>`,
    ],
  },
  {
    id: 'git-doc-rebase', title: 'Rebasing private commits',
    body: [
      `<p>Rebase replays commits onto a new base and creates new commit IDs for the replayed changes. Use it for private work or when the team explicitly agrees on a branch rewrite. If rebase stops, resolve the conflict, stage the files and run <code>git rebase --continue</code>. Use <code>git rebase --abort</code> to return to the starting state.</p>`,
      CODE(`git switch -c docs/examples
printf '%s\\n' 'An example' > examples.md
git add examples.md
git commit -m "Add an example"
git switch main
printf '%s\\n' 'Project license notes' > license-notes.md
git add license-notes.md
git commit -m "Add license notes"

git switch docs/examples
git rebase main
git log --oneline --graph --all`, 'bash'),
      `<p><a href="https://git-scm.com/docs/git-rebase">Git rebase reference</a></p>`,
    ],
  },
  {
    id: 'git-doc-fixup', title: 'Fixup commits and interactive rebase',
    body: [
      `<p>Create a fixup commit to record a correction before folding it into an earlier private commit. <code>rebase -i --autosquash</code> prepares the rewrite plan. Review the plan when using this on real branches. The scratch example accepts the generated plan automatically with a temporary sequence editor setting.</p>`,
      CODE(`git switch -c docs/fixup
printf '%s\\n' 'Usage notes' > guide.md
git add guide.md
git commit -m "Add usage notes"
printf '%s\\n' 'Run the tests.' >> guide.md
git add guide.md
git commit --fixup=HEAD

git -c sequence.editor=true rebase -i --autosquash main
git log --oneline main..HEAD`, 'bash'),
    ],
  },
  {
    id: 'git-doc-cherry-pick', title: 'Cherry-picking a targeted change',
    body: [
      `<p>Cherry-pick applies a selected commit's change to the current branch and usually creates a new commit ID. It is useful for a targeted fix when a full merge would bring unrelated changes. A conflict can require resolution if the target branch has different surrounding code.</p>`,
      CODE(`git switch -c docs/hotfix
printf '%s\\n' 'Corrected instruction' > correction.md
git add correction.md
git commit -m "Correct the instructions"

git switch main
git cherry-pick docs/hotfix
git show --stat HEAD`, 'bash'),
    ],
  },
]);
