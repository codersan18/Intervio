// Git interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('git', 'Snapshots, staging and references', [
  QA(B, 'What is the difference between the working tree, the index and a commit?',
    `<p>The working tree contains files you can edit. The index records the staged snapshot for the next commit. A commit stores a snapshot together with metadata and parent references.</p>`),
  QA(B, 'What does HEAD refer to?',
    `<p>HEAD normally refers to the current branch, which in turn points to a commit. In detached HEAD mode it points directly to a commit instead of to a branch.</p>`),
  QA(B, 'What is the difference between a branch and a tag?',
    `<p>A branch reference advances as work is committed on it. A tag names a specific object, usually a release commit. An annotated tag also has its own metadata and message.</p>`),
  QA(B, 'What do git diff and git diff --staged compare?',
    `<p>With no revision arguments, <code>git diff</code> compares working files with the index. <code>git diff --staged</code> compares the index with HEAD, showing what the next commit would record.</p>`),
  QA(I, 'Can the same file have staged and unstaged changes?',
    `<p>Yes. Stage a version of the file, then edit it again. The staged version differs from HEAD, and the working copy differs from the staged version. Use both diff commands to see the two sets of changes.</p>`),
  QA(I, 'Why does an ignored file still appear in git status?',
    `<p>Ignore rules apply to untracked paths. If the file already belongs to the index, Git keeps tracking it. Review whether it should remain versioned before removing it from the index.</p>`),
  QA(A, 'What changes in a commit’s identity if you rebase it without changing its patch?',
    `<p>A commit ID hashes the complete commit object, including its parent IDs, tree ID and metadata. Replaying the same patch on a different parent produces a different commit object and ID.</p>`),
]);

addQA('git', 'Branching, merging and rebasing', [
  QA(B, 'What is a fast-forward merge?',
    `<p>When the current branch tip is an ancestor of the incoming branch, Git can move the branch pointer to the newer commit. No merge commit is needed.</p>`),
  QA(B, 'What does it mean to be in detached HEAD mode?',
    `<p>HEAD directly points to a commit. New commits can advance HEAD, but no branch moves with it. Create a branch at the current point to retain that work under a named reference.</p>`),
  QA(I, 'How does merge differ from rebase on diverged branches?',
    `<p>A merge combines the histories, usually with a commit that has both tips as parents. A rebase replays one side's changes on a new base, creating new commit IDs for the replayed commits.</p>`),
  QA(I, 'What do you do when a merge stops with a conflict?',
    `<p>Read the conflict and surrounding intent, edit the result, and stage each resolution. Review and test the proposed merge, then complete it. If you decide to abandon it, use <code>git merge --abort</code> when applicable.</p>`),
  QA(I, 'When is cherry-pick a good fit?',
    `<p>Use it to apply selected commits, for example a fix needed on a release branch. The resulting commit usually has a new ID. Consider dependencies and conflicts from surrounding history.</p>`),
  QA(I, 'How do you continue a rebase after resolving a conflict?',
    `<p>Edit the intended files, stage them and run <code>git rebase --continue</code>. Git may stop again at a later commit. Use <code>git rebase --abort</code> when you want to return to the pre-rebase state.</p>`),
  QA(A, 'When would you use fixup commits and autosquash?',
    `<p>Use them to record a follow-up correction without immediately rewriting work in progress. Before publishing private history, use interactive rebase with autosquash to place each fixup next to its target and fold it in. Coordinate any rewrite of shared history.</p>`),
]);

addQA('git', 'Remotes, review and collaboration', [
  QA(B, 'What is origin? What is origin/main?',
    `<p><code>origin</code> is the conventional name of a remote. <code>origin/main</code> is a local remote-tracking reference that represents the last fetched state of that remote branch. Fetch to update your local view.</p>`),
  QA(B, 'How do git fetch and git pull differ?',
    `<p>Fetch downloads commits and updates tracking references. Pull fetches and then integrates the chosen upstream using its merge or rebase policy.</p>`),
  QA(I, 'What does git push -u set up?',
    `<p>It publishes the selected branch and records an upstream relationship when the push succeeds or the ref is already up to date. That relationship helps Git show ahead and behind counts and infer a pull target.</p>`),
  QA(I, 'Why use git pull --ff-only on a branch that tracks main?',
    `<p>It advances the local branch only when the update can fast-forward. If local and remote commits diverged, Git stops so you can inspect the history and choose how to integrate it.</p>`),
  QA(I, 'How would you see what a feature branch adds to a pull request?',
    `<p>Fetch the base branch. Use <code>git log origin/main..HEAD</code> for commits reachable from the feature head and absent from the base. Use <code>git diff origin/main...HEAD</code> to compare the feature snapshot with the merge base.</p>`),
  QA(A, 'How does an explicit force-with-lease protect a remote branch?',
    `<p>It compares the remote branch tip with a specific expected commit. If the remote tip changed, the push is rejected. A lease without an explicit expected commit typically relies on a local remote-tracking ref, which a background fetch can update.</p>`),
  QA(A, 'Why can one developer see a remote-tracking branch that another has already deleted?',
    `<p>Tracking references are local records. Deleting the branch on the remote does not immediately change another clone. A fetch with pruning updates stale tracking references. Local feature branches are separate refs.</p>`),
]);

addQA('git', 'Recovery and investigation', [
  QA(B, 'How do you unstage a file while keeping its edits?',
    `<p>Run <code>git restore --staged -- path</code>. With HEAD available, it restores that index entry from HEAD and preserves the working copy.</p>`),
  QA(B, 'When would you revert a commit?',
    `<p>Use revert when the change is already shared and collaborators should receive a normal history update. It records a new commit that applies the inverse of the earlier change.</p>`),
  QA(I, 'How do soft, mixed and hard reset affect a local branch?',
    `<p>All three commit-level modes move the branch. Soft preserves the index and working tree. Mixed also resets the index and leaves working files in place. Hard also resets the tracked working files and can discard uncommitted changes.</p>`),
  QA(I, 'How do stash apply and stash pop differ?',
    `<p><code>apply</code> restores changes and leaves the stash entry. <code>pop</code> removes the entry after a successful application. By default stash covers tracked changes. Use <code>-u</code> to include untracked files.</p>`),
  QA(I, 'How would you recover a commit after resetting a local branch?',
    `<p>Find the old commit ID in <code>git reflog</code>, inspect it with <code>git show</code> and create a branch at that ID. Reflogs are local and can expire, so recovery depends on the entry and object remaining available.</p>`),
  QA(A, 'How do you automate finding a regression with Git?',
    `<p>Identify a known good and a known bad commit, start bisect with those endpoints and run a reliable test via <code>git bisect run</code>. Exit 0 for good, use a normal failure status for bad, and return 125 for commits that cannot be tested. Finish with <code>git bisect reset</code>.</p>`),
  QA(A, 'When would you reach for git log -S instead of git blame?',
    `<p>Blame attributes lines that exist in a selected version. <code>git log -S</code> searches for commits that changed the occurrence count of a string, so it can help find the addition or removal of code that no longer exists.</p>`),
]);
})();
