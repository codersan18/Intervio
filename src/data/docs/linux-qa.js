// Linux and Bash interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('linux', 'Files, permissions and storage', [
  QA(B, 'How do absolute and relative paths differ?',
    `<p>An absolute path starts at the filesystem root. A relative path is resolved from the current working directory. Use <code>pwd</code> to check where relative paths will start.</p>`),
  QA(B, 'What does chmod 640 mean for a regular file?',
    `<p>The owner can read and write, the group can read and others have no permissions through those mode bits. The octal digits are sums of 4 for read, 2 for write and 1 for execute.</p>`),
  QA(B, 'What does execute permission mean on a directory?',
    `<p>It grants search or traversal, so a process can access an entry by name when the remaining permissions allow it. Read permission controls listing the names. Changing entries generally requires write and execute permission on the directory.</p>`),
  QA(I, 'What is the difference between a hard link and a symbolic link?',
    `<p>A hard link is another directory entry for the same inode on the same filesystem. A symbolic link has its own inode and stores a target path, which can cross filesystems or refer to a missing target.</p>`),
  QA(I, 'Why does df sometimes report more usage than du?',
    `<p><code>df</code> reports filesystem-wide allocation. <code>du</code> walks paths it can see. An open file that was unlinked may still occupy blocks, and mount boundaries, permissions or filesystem metadata can account for other differences.</p>`),
  QA(I, 'Why might a filesystem reject a new file while disk space is available?',
    `<p>It may have reached an inode limit, quota or a separate filesystem's capacity. Check the mount used by that path with <code>df -h path</code> and check inode availability with <code>df -i path</code>.</p>`),
  QA(A, 'How would you safely pass arbitrary filenames from find to another tool?',
    `<p>Pass them as arguments with <code>find ... -exec command -- {} +</code> when the receiving command supports <code>--</code>. With GNU tools you can also use <code>-print0</code> with <code>xargs -0</code>. Both preserve whitespace and newline characters in filenames.</p>`),
]);

addQA('linux', 'Bash behavior and scripting', [
  QA(B, 'How do single and double quotes differ in Bash?',
    `<p>Single quotes keep their contents literal. Double quotes allow certain expansions while preserving the resulting value as part of one argument. Unquoted expansions can undergo word splitting and pathname expansion.</p>`),
  QA(B, 'What are stdin, stdout and stderr?',
    `<p>They are the standard input, output and error streams, usually file descriptors 0, 1 and 2. Redirection can connect each descriptor to a file, pipe or another descriptor.</p>`),
  QA(B, 'What does export do to a shell variable?',
    `<p>It marks the variable for inclusion in the environment of child processes. Changing the variable in a child does not change its value in the parent.</p>`),
  QA(I, 'Why forward arguments with "$@" instead of "$*" or unquoted $@?',
    `<p>Quoted <code>"$@"</code> expands each positional parameter into a separate argument, preserving spaces and empty values. Quoted <code>"$*"</code> joins the parameters together and unquoted expansions can split or glob.</p>`),
  QA(I, 'How do > log 2>&1 and 2>&1 > log differ?',
    `<p>Redirections apply left to right. The first points stdout at the file and then makes stderr share that destination. The second copies the previous stdout destination to stderr first and then redirects only stdout to the file.</p>`),
  QA(I, 'How does pipefail change a pipeline’s exit status?',
    `<p>Without it, a pipeline ordinarily reports the last command's status. With <code>pipefail</code>, Bash reports the status of the rightmost failed command, or zero when every command succeeds.</p>`),
  QA(A, 'Why can a script keep running after a failure with set -e enabled?',
    `<p>Bash exempts failures in several contexts, including condition tests in <code>if</code>, some commands in AND or OR lists, and pipeline elements whose status is not the pipeline's status. Explicitly check important operations and handle expected failures.</p>`),
]);

addQA('linux', 'Text processing and automation', [
  QA(B, 'When should you use grep -F?',
    `<p>Use it when your pattern is literal text. A value such as <code>[42]</code> then matches the brackets as written. Use <code>-E</code> when you need extended regular expression operators.</p>`),
  QA(B, 'Why is sort often placed before uniq -c?',
    `<p><code>uniq</code> groups adjacent equal lines. Sorting brings repeated lines together so <code>uniq -c</code> can count each value's occurrences.</p>`),
  QA(I, 'When would you choose awk over grep for a log task?',
    `<p>Choose grep for selecting matching lines. Choose awk when you also need structured field selection or aggregation, such as counting failures by status code.</p>`),
  QA(I, 'What do grep exit statuses 0, 1 and 2 mean?',
    `<p>Zero means at least one match was found, 1 means there were no matches, and 2 usually indicates an error. A script that expects an empty result should treat status 1 separately from an error.</p>`),
  QA(I, 'Why use IFS= read -r when reading a file line by line?',
    `<p>An empty <code>IFS</code> prevents trimming or field splitting, and <code>-r</code> preserves backslashes. Check for a nonempty line when read reaches EOF so that a last line without a newline is still processed.</p>`),
  QA(I, 'What happens when a Bash glob matches no files?',
    `<p>With the usual defaults, the pattern stays literal. <code>nullglob</code> removes the unmatched pattern, which makes a file loop run zero times. <code>failglob</code> reports an expansion error when an unmatched pattern should be a failure.</p>`),
  QA(A, 'Why might sort | head cause a failure under pipefail?',
    `<p>After printing enough lines, head can close the pipe while sort is still writing. The writer may receive SIGPIPE, giving the pipeline a nonzero status under <code>pipefail</code>. Choose a consumer that reads the full stream or handle that expected outcome at the narrow command boundary.</p>`),
]);

addQA('linux', 'Processes, services and networking', [
  QA(B, 'What is the difference between SIGTERM and SIGKILL?',
    `<p>SIGTERM requests termination and can be handled so a program can clean up. SIGKILL cannot be caught or ignored and the process cannot run cleanup code in response.</p>`),
  QA(B, 'How do ps and top differ?',
    `<p><code>ps</code> gives a snapshot of selected processes. <code>top</code> displays a refreshed view and is useful for watching changes in activity over time.</p>`),
  QA(I, 'Why can load average be high even with spare CPU?',
    `<p>Linux load includes runnable tasks and tasks in uninterruptible sleep, which often includes I/O waits. Check CPU use, runnable and blocked counts, and storage behavior before concluding that the CPU is saturated.</p>`),
  QA(I, 'How do you find which process is listening on TCP port 8080?',
    `<p>Use a local socket check such as <code>ss -ltnp 'sport = :8080'</code>. The output shows the listening address and may show the owning process if your permissions allow it. Distinguish a loopback listener from one bound to all interfaces.</p>`),
  QA(I, 'What would you check when a systemd service fails to start?',
    `<p>Inspect <code>systemctl status</code> and recent logs from <code>journalctl -u</code> for the unit. Note the exit code and failure time, then check the relevant configuration, permissions or dependencies before retrying.</p>`),
  QA(A, 'How would you distinguish a name resolution failure from an HTTP error?',
    `<p>Check name resolution with <code>getent</code>, then check whether the client can connect to the expected service and port. An HTTP status means a server responded at the application layer. Connection errors and timeouts happen before or while waiting for that response.</p>`),
  QA(A, 'A scheduled script runs manually but fails from cron. What would you compare?',
    `<p>Compare the scheduled user's identity, working directory, PATH, shell, configuration and file permissions. Use explicit paths where helpful and record the job's output and exit status. Check whether the script inadvertently relies on interactive shell setup.</p>`),
]);
})();
