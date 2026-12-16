// Linux and Bash command examples work in a disposable practice directory.
addDocs('linux', 'Files, directories and storage', [
  {
    id: 'linux-doc-start', title: 'Paths and a scratch directory',
    body: [
      `<p>Run these examples in Bash on Linux. An absolute path starts at <code>/</code>. A relative path starts from the current directory. <code>.</code> refers to the current directory and <code>..</code> to its parent. Create the scratch directory below before trying commands that write files.</p>`,
      CODE(`if practice_dir=$(mktemp -d) && cd "$practice_dir"; then
  mkdir -p notes
  printf '%s\\n' 'Linux practice' > notes/intro.txt
  pwd
  ls -la notes
else
  printf '%s\\n' 'Could not enter the practice directory.' >&2
fi`, 'bash'),
    ],
  },
  {
    id: 'linux-doc-permissions', title: 'File and directory permissions',
    body: [
      `<p>Permissions are grouped by owner, group and others. Read, write and execute have octal values 4, 2 and 1. For a directory, read lists entry names, execute provides search or traversal, and write together with search allows changes to directory entries.</p>`,
      CODE(`mkdir -p private-notes
printf '%s\\n' 'Sample configuration' > private-notes/app.conf
chmod 750 private-notes
chmod 640 private-notes/app.conf
stat -c '%a %A %n' private-notes private-notes/app.conf`, 'bash'),
      `<p><a href="https://man7.org/linux/man-pages/man7/inode.7.html">Linux inode and mode reference</a></p>`,
    ],
  },
  {
    id: 'linux-doc-links', title: 'Hard links, symbolic links and inodes',
    body: [
      `<p>A hard link is another directory entry for the same inode. Hard links to regular files must stay on the same filesystem. A symbolic link stores a target path and can point across filesystems. It can dangle when the target path disappears. Inode numbers are meaningful within a filesystem.</p>`,
      CODE(`mkdir -p links
printf '%s\\n' 'One file, multiple names' > links/original.txt
ln links/original.txt links/hard.txt
ln -s original.txt links/symbolic.txt
stat -c '%i %h %n' links/original.txt links/hard.txt
readlink links/symbolic.txt`, 'bash'),
    ],
  },
  {
    id: 'linux-doc-find', title: 'Finding files by name and type',
    body: [
      `<p><code>find</code> walks from the starting path and applies tests such as <code>-type</code> and <code>-name</code>. Quote name patterns so find receives the pattern itself. With <code>-exec ... {} +</code>, find passes matching paths as arguments and can batch them into fewer command invocations.</p>`,
      CODE(`mkdir -p reports/weekly
printf '%s\\n' 'Ready' > 'reports/weekly/status report.txt'
printf '%s\\n' 'Draft' > reports/draft.md
find reports -type f -name '*.txt' -print
find reports -type f -name '*.txt' -exec wc -l -- {} +`, 'bash'),
      `<p><a href="https://man7.org/linux/man-pages/man1/find.1.html">GNU find reference</a></p>`,
    ],
  },
  {
    id: 'linux-doc-storage', title: 'Filesystem space and directory usage',
    body: [
      `<p><code>df</code> reports space on the filesystem containing the supplied path. <code>du</code> estimates space used by files and directories under the paths it can traverse. Use <code>df -i</code> to check inode usage when file creation fails even though bytes remain available.</p>`,
      CODE(`mkdir -p usage-demo
printf '%s\\n' 'A small sample file' > usage-demo/sample.txt
df -h .
df -i .
du -sh usage-demo`, 'bash'),
    ],
  },
  {
    id: 'linux-doc-archive', title: 'Tar archives and compression',
    body: [
      `<p>An archive groups files and paths. Compression reduces the archive's byte size. With GNU tar, <code>-z</code> uses gzip. List an archive before extracting it, and extract into an intended directory after checking what paths it contains.</p>`,
      CODE(`mkdir -p archive-demo
printf '%s\\n' 'Archive this note' > archive-demo/note.txt
tar -czf notes.tar.gz archive-demo
tar -tzf notes.tar.gz`, 'bash'),
    ],
  },
]);

addDocs('linux', 'Bash arguments and execution', [
  {
    id: 'linux-doc-quoting', title: 'Quoting and shell expansion',
    body: [
      `<p>Single quotes preserve literal text. Double quotes allow expansion of variables and commands while keeping the resulting value together. An unquoted variable expansion can be split into words and then interpreted as a filename pattern. Quote variable expansions when they should remain one argument.</p>`,
      CODE(`label='weekly status report'
printf '[%s]\\n' "$label"
printf '[%s]\\n' '$label'

show_args() { printf 'Received %s argument(s)\\n' "$#"; }
show_args "$label"`, 'bash'),
      `<p><a href="https://www.gnu.org/software/bash/manual/html_node/Quoting.html">Bash quoting reference</a></p>`,
    ],
  },
  {
    id: 'linux-doc-environment', title: 'Shell variables and the environment',
    body: [
      `<p>A shell variable belongs to the current shell. Export it to make it available to child processes. A prefix assignment such as <code>MODE=review command</code> gives that value to the named command. A child process cannot export a value back into its parent shell.</p>`,
      CODE(`(
  unset mode
  mode='draft'
  bash -c 'printf "Before export: %s\\n" "\${mode-unset}"'
  export mode
  bash -c 'printf "After export: %s\\n" "$mode"'
  mode=review bash -c 'printf "One command: %s\\n" "$mode"'
  printf 'Parent still uses: %s\\n' "$mode"
)`, 'bash'),
    ],
  },
  {
    id: 'linux-doc-arguments', title: 'Positional parameters and "$@"',
    body: [
      `<p><code>$1</code> is the first argument and <code>$#</code> is the number of arguments. Quoted <code>"$@"</code> preserves each argument separately, including empty arguments. Use it when forwarding an argument list or looping over the inputs.</p>`,
      CODE(`show_args() {
  printf 'Argument count: %s\\n' "$#"
  for arg in "$@"; do
    printf '<%s>\\n' "$arg"
  done
}

show_args 'one argument with spaces' '' 'last'`, 'bash'),
    ],
  },
  {
    id: 'linux-doc-streams', title: 'Standard streams, pipes and redirection',
    body: [
      `<p>A process starts with standard input on descriptor 0, output on 1 and errors on 2. A pipe connects one command's stdout to the next command's stdin. Redirections apply left to right. For example, <code>&gt; combined.log 2&gt;&amp;1</code> sends both streams to the file.</p>`,
      CODE(`{
  printf '%s\\n' 'normal output'
  printf '%s\\n' 'diagnostic message' >&2
} > output.txt 2> errors.txt

printf '%s\\n' 'Output:'
cat output.txt
printf '%s\\n' 'Errors:'
cat errors.txt
printf '%s\\n' zeta alpha | sort`, 'bash'),
    ],
  },
  {
    id: 'linux-doc-exit-status', title: 'Exit statuses, pipefail and explicit checks',
    body: [
      `<p>Zero usually means success, and a nonzero status has a meaning defined by the command. A pipeline normally returns the last command's status. Bash's <code>pipefail</code> returns the rightmost failure. <code>set -e</code> has exceptions around conditional tests and other constructs. Handle an expected nonzero result explicitly.</p>`,
      CODE(`(
  set -o pipefail
  if false | true; then
    printf '%s\\n' 'Pipeline succeeded'
  else
    printf 'Pipeline exit status: %s\\n' "$?"
  fi
)`, 'bash'),
      `<p><a href="https://www.gnu.org/software/bash/manual/html_node/Pipelines.html">Bash pipeline reference</a></p>`,
    ],
  },
  {
    id: 'linux-doc-globs', title: 'Globs, nullglob and loops over files',
    body: [
      `<p>A glob expands to matching filenames. In Bash, a pattern with no matches normally remains literal. <code>nullglob</code> makes it expand to no arguments. Enable it in a subshell when you want the setting confined to one operation. Quote each matched filename when passing it to another command.</p>`,
      CODE(`mkdir -p imports
printf '%s\\n' 'A record' > 'imports/new order.csv'
(
  shopt -s nullglob
  for file in imports/*.csv; do
    wc -l -- "$file"
  done
)`, 'bash'),
    ],
  },
]);
