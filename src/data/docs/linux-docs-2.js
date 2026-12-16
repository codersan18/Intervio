// Linux text processing and operational diagnostics.
addDocs('linux', 'Text processing and automation', [
  {
    id: 'linux-doc-grep', title: 'Searching text with grep',
    body: [
      `<p>Use <code>grep -F</code> for literal text and <code>grep -E</code> for extended regular expressions. <code>-n</code> adds line numbers. A grep status of 1 means no lines matched, while a status of 2 usually indicates an error. Handle the no-match case when it is a valid outcome.</p>`,
      CODE(`printf '%s\\n' 'INFO service ready' 'ERROR job [42] failed' > search.log
grep -nF -- '[42]' search.log
grep -nE -- '^(ERROR|WARN) ' search.log`, 'bash'),
    ],
  },
  {
    id: 'linux-doc-sort-uniq', title: 'Counting and ranking repeated values',
    body: [
      `<p><code>uniq</code> compares adjacent lines. Sort first when equal values can appear far apart. Use <code>uniq -c</code> to count runs, then sort the counts numerically. <code>LC_ALL=C</code> can make text ordering reproducible across machines.</p>`,
      CODE(`printf '%s\\n' 'timeout' 'permission' 'timeout' 'parse' 'timeout' 'parse' > errors.txt
LC_ALL=C sort errors.txt | uniq -c | LC_ALL=C sort -nr`, 'bash'),
    ],
  },
  {
    id: 'linux-doc-awk', title: 'Reading and summarizing fields with awk',
    body: [
      `<p><code>awk</code> processes input as records and fields. Use <code>-F</code> for a delimiter. A condition can select records, and an <code>END</code> block can print accumulated results. This example uses simple delimiter-separated input. Quoted CSV with embedded separators needs a CSV parser.</p>`,
      CODE(`printf '%s\\n' 'region|units' 'east|3' 'west|4' 'east|2' > orders.psv
awk -F '|' 'NR > 1 && $1 == "east" { total += $2 } END { print total + 0 }' orders.psv`, 'bash'),
    ],
  },
  {
    id: 'linux-doc-sed', title: 'Transforming streams with sed',
    body: [
      `<p><code>sed</code> processes a text stream and writes transformed output. By default, a substitution replaces the first match on each line. Add <code>g</code> to replace every match on a line. Preview output first and redirect it to a separate file when you need a saved copy.</p>`,
      CODE(`printf '%s\\n' 'HTTP DEBUG' 'DB DEBUG DEBUG' > trace.log
sed 's/DEBUG/TRACE/g' trace.log > trace-preview.log
cat trace-preview.log`, 'bash'),
    ],
  },
  {
    id: 'linux-doc-read', title: 'Reading lines without changing their content',
    body: [
      `<p>Use <code>IFS= read -r</code> to preserve surrounding spaces and literal backslashes. A final record can lack a newline, so check for a nonempty value even when read returns a nonzero status. Redirect the file into the loop when later commands need variables set inside it.</p>`,
      CODE(`printf '%s\\n' '  north zone  ' 'back\\slash' > locations.txt
printf '%s' 'last line' >> locations.txt

count=0
while IFS= read -r line || [[ -n "$line" ]]; do
  printf '<%s>\\n' "$line"
  count=$((count + 1))
done < locations.txt
printf 'Lines read: %s\\n' "$count"`, 'bash'),
    ],
  },
  {
    id: 'linux-doc-xargs', title: 'Passing filenames with null separators',
    body: [
      `<p>Filenames can contain spaces and newlines. On Linux with GNU tools, <code>find -print0</code> and <code>xargs -0</code> preserve filename boundaries. GNU <code>xargs -r</code> avoids running a command when input is empty. <code>find -exec ... {} +</code> is another way to pass paths directly as arguments.</p>`,
      CODE(`mkdir -p input
printf '%s\\n' 'First record' > 'input/first report.txt'
printf '%s\\n' 'Second record' > 'input/second report.txt'
find input -type f -name '*.txt' -print0 | xargs -0 -r wc -l --`, 'bash'),
    ],
  },
]);

addDocs('linux', 'Processes, services and networking', [
  {
    id: 'linux-doc-processes', title: 'Processes, job IDs and signals',
    body: [
      `<p><code>ps</code> shows process details at a point in time. The shell stores the PID of its most recent background job in <code>$!</code>. <code>kill -TERM</code> requests termination that the program can handle. <code>SIGKILL</code> ends a process without letting it run cleanup. This example signals only the sleep process it starts.</p>`,
      CODE(`sleep 30 &
demo_pid=$!
ps -p "$demo_pid" -o pid,ppid,stat,comm
kill -TERM "$demo_pid"
if wait "$demo_pid"; then
  printf '%s\\n' 'Process exited normally'
else
  printf 'Wait status: %s\\n' "$?"
fi`, 'bash'),
      `<p><a href="https://man7.org/linux/man-pages/man7/signal.7.html">Linux signal reference</a></p>`,
    ],
  },
  {
    id: 'linux-doc-resources', title: 'CPU, load, memory and swap',
    body: [
      `<p>Check multiple signals before diagnosing a slow host. Load averages include tasks that are runnable and tasks waiting in uninterruptible sleep, so a high load can reflect more than CPU demand. <code>free</code> estimates memory available to new applications. The process list sorts by CPU use averaged over each process's lifetime. On hosts that expose VM statistics, sample <code>vmstat</code> over an interval to see recent activity.</p>`,
      CODE(`uptime
free -h
ps -eo pid,stat,pcpu,pmem,comm --sort=-pcpu | sed -n '1,6p'
if [[ -r /proc/vmstat ]]; then
  vmstat 1 2
fi`, 'bash'),
    ],
  },
  {
    id: 'linux-doc-systemd', title: 'Inspecting a service and its journal',
    body: [
      `<p>On a Linux system that boots with systemd, <code>systemctl</code> reports service state and <code>journalctl</code> reads recorded logs. Check the unit's active state and query recent records for the same unit. Available logs depend on your permissions and the journal's retention settings.</p>`,
      CODE(`if [[ "$(ps -p 1 -o comm=)" == systemd ]]; then
  systemctl show systemd-journald.service -p ActiveState -p SubState
  journalctl -u systemd-journald.service --since '30 minutes ago' -n 10 --no-pager
else
  printf '%s\\n' 'This service example needs systemd as PID 1.'
fi`, 'bash'),
      `<p><a href="https://www.freedesktop.org/software/systemd/man/latest/journalctl.html">systemd journalctl reference</a></p>`,
    ],
  },
  {
    id: 'linux-doc-sockets', title: 'Listening sockets and process ownership',
    body: [
      `<p>Use <code>ss</code> to inspect local sockets. <code>-l</code> selects listeners, <code>-t</code> selects TCP, <code>-u</code> selects UDP and <code>-n</code> keeps addresses and ports numeric. With <code>-p</code>, process details are shown when your permissions allow it. The host must expose the relevant kernel socket diagnostics.</p>`,
      CODE(`ss -ltnp
ss -lun
ss -ltn 'sport = :8080'`, 'bash'),
      `<p><a href="https://man7.org/linux/man-pages/man8/ss.8.html">Linux ss reference</a></p>`,
    ],
  },
  {
    id: 'linux-doc-http', title: 'Name resolution and a local HTTP check',
    body: [
      `<p><code>getent</code> uses the system's configured name lookup sources. <code>curl</code> can check an application endpoint after name resolution and connection succeed. This example assumes your own loopback service responds to <code>/health</code> on port 8080, or on the port specified by <code>DEMO_PORT</code>. A timeout bounds the wait and <code>--fail</code> reports many HTTP errors as failures.</p>`,
      CODE(`getent ahostsv4 localhost
demo_port=\${DEMO_PORT:-8080}
curl --fail --silent --show-error --max-time 5 "http://127.0.0.1:$demo_port/health"`, 'bash'),
    ],
  },
  {
    id: 'linux-doc-timers', title: 'Inspecting scheduled jobs and systemd timers',
    body: [
      `<p>Automation needs a schedule and a way to inspect the job's result. Cron launches commands based on time rules. A systemd timer activates a service unit, so its schedule and the service's logs can be inspected separately. This example lists timers without changing the system.</p>`,
      CODE(`if [[ "$(ps -p 1 -o comm=)" == systemd ]]; then
  systemctl list-timers --all --no-pager
else
  printf '%s\\n' 'This timer example needs systemd as PID 1.'
fi`, 'bash'),
      `<p><a href="https://www.freedesktop.org/software/systemd/man/latest/systemd.timer.html">systemd timer reference</a></p>`,
    ],
  },
]);
