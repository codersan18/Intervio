// All exercises work with recorded requests, events, and outcomes.
(() => {
  const exercise = window.pythonPracticeExercise.bind(null, 'ai-workflows');
  const test = (label, args, expected) => ({ label, args, expected });
  const lookup = (tool, args) => ({ tool, arguments: args });
  const record = (id, key) => ({ id, key });
  const step = (id, needs = []) => ({ id, needs });
  const event = (type, revision) => ({ type, revision });
  const trace = (tokens, outcome = 'continue') => ({ tokens, outcome });

  const problems = [
    exercise('lookup-arguments', 'Validate arguments for read-only tools', 'Easy', ['Tool calls', 'Validation'],
      'validate_lookup(request)',
      'Return <code>True</code> when a recorded request contains exactly <code>tool</code> and <code>arguments</code> and matches one of the two allowed tools. <code>order_status</code> accepts only <code>order_id</code>, a positive integer. <code>inventory_lookup</code> accepts only <code>sku</code>, a string with at least one non-whitespace character. Return <code>False</code> otherwise. Booleans are invalid as order IDs.',
      'Check the request and arguments are dictionaries, then compare the argument keys for each supported tool.',
      'return isinstance(request, dict) and "tool" in request',
      'if not isinstance(request, dict) or request.keys() != {"tool", "arguments"}:\n    return False\n' +
        'tool, args = request["tool"], request["arguments"]\n' +
        'if not isinstance(args, dict):\n    return False\n' +
        'if tool == "order_status" and args.keys() == {"order_id"}:\n' +
        '    return type(args["order_id"]) is int and args["order_id"] > 0\n' +
        'if tool == "inventory_lookup" and args.keys() == {"sku"}:\n' +
        '    return isinstance(args["sku"], str) and bool(args["sku"].strip())\n' +
        'return False', [
        test('Accepts a valid order lookup', [lookup('order_status', { order_id: 5 })], true),
        test('Accepts a valid inventory lookup', [lookup('inventory_lookup', { sku: 'BK-1' })], true),
        test('Rejects an unknown tool', [lookup('catalog_search', { sku: 'BK-1' })], false),
        test('Rejects extra request fields', [{ ...lookup('order_status', { order_id: 5 }), region: 'west' }], false),
        test('Rejects missing arguments', [lookup('order_status', {})], false),
        test('Rejects an extra argument', [lookup('inventory_lookup', { sku: 'BK-1', limit: 3 })], false),
        test('Rejects a boolean order ID', [lookup('order_status', { order_id: true })], false),
        test('Rejects a nonpositive order ID', [lookup('order_status', { order_id: 0 })], false),
        test('Rejects whitespace-only inventory keys', [lookup('inventory_lookup', { sku: ' \t' })], false),
        test('Rejects arguments that are not an object', [lookup('inventory_lookup', ['BK-1'])], false),
        test('Rejects a missing request', [null], false),
      ]),
    exercise('checkpoint-keys', 'Select queued records after a restart', 'Easy', ['Idempotency', 'Checkpoints'],
      'pending_records(records, completed_keys)',
      'The report queue contains records with an <code>id</code> and an idempotency <code>key</code>. Return IDs in queue order. Skip keys already recorded in <code>completed_keys</code> and select only the first queued record for each remaining key. Treat keys as exact strings.',
      'Seed a set with the completed keys and add a key as soon as its first queued record is selected.',
      'return [record["id"] for record in records]',
      'seen = set(completed_keys)\n' +
        'pending = []\n' +
        'for record in records:\n' +
        '    key = record["key"]\n' +
        '    if key not in seen:\n' +
        '        seen.add(key)\n' +
        '        pending.append(record["id"])\n' +
        'return pending', [
        test('Skips completed keys and keeps the first queued record per key', [
          [record('r8', 'daily'), record('r2', 'weekly'), record('r5', 'weekly'), record('r1', 'monthly')],
          ['daily'],
        ], ['r2', 'r1']),
        test('Treats differently cased keys as distinct', [[record('r1', 'Daily'), record('r2', 'daily')], []], ['r1', 'r2']),
        test('Skips repeated records with completed keys', [[record('r1', 'done'), record('r2', 'done')], ['done', 'done']], []),
        test('Returns an empty list for an empty queue', [[], ['daily']], []),
      ]),
    exercise('retry-delays', 'Schedule retries for a read-only lookup', 'Medium', ['Retries', 'Backoff'],
      'retry_delays(statuses, max_attempts, base_delay_ms, max_delay_ms)',
      'Replay the recorded HTTP statuses in order and return the delay before each attempt. The first attempt has a delay of zero. Only status 429 and 500 through 599 allow a retry. The first retry waits <code>base_delay_ms</code>, then the delay doubles on each retry, capped at <code>max_delay_ms</code>. Stop after any other status, when the statuses end, or when <code>max_attempts</code> total attempts are used. Limits and delays are nonnegative.',
      'Append the delay for an attempt before examining its status. Calculate retry delays from the attempt index and cap them.',
      'return [0] * min(len(statuses), max_attempts)',
      'delays = []\n' +
        'for attempt, status in enumerate(statuses[:max_attempts]):\n' +
        '    delay = 0 if attempt == 0 else min(max_delay_ms, base_delay_ms * 2 ** (attempt - 1))\n' +
        '    delays.append(delay)\n' +
        '    if status != 429 and not 500 <= status <= 599:\n' +
        '        break\n' +
        'return delays', [
        test('Retries transient failures with exponential delays and stops on success', [[503, 429, 200, 503], 5, 100, 500], [0, 100, 200]),
        test('Caps the delay and counts the first attempt toward the limit', [[500, 502, 599, 500, 200], 4, 100, 150], [0, 100, 150, 150]),
        test('Stops at a non-retryable status', [[503, 404, 200], 6, 40, 100], [0, 40]),
        test('Applies the delay cap from the first retry', [[429, 204], 2, 80, 50], [0, 50]),
        test('Makes no attempt when the limit is zero', [[503], 0, 100, 1000], []),
        test('Adds no unrecorded attempts', [[503], 3, 100, 1000], [0]),
      ]),
    exercise('ready-steps', 'Find workflow steps ready to run', 'Medium', ['Dependencies', 'Scheduling'],
      'ready_steps(steps, outcomes)',
      'Each step has a unique <code>id</code> and a list of prerequisite IDs in <code>needs</code>. An entry in <code>outcomes</code> means the step has already started. Return unstarted step IDs whose prerequisites all have outcome <code>succeeded</code>. Preserve step order. A prerequisite with no outcome or with any other outcome blocks the step.',
      'Use a membership check for the current step and all() over the prerequisite outcomes.',
      'return [step["id"] for step in steps if step["id"] not in outcomes]',
      'return [step["id"] for step in steps\n' +
        '        if step["id"] not in outcomes\n' +
        '        and all(outcomes.get(parent) == "succeeded" for parent in step["needs"])]', [
        test('Selects ready steps in declaration order', [
          [step('extract'), step('summarize', ['extract']), step('index', ['extract']),
            step('review', ['summarize', 'index']), step('record_metrics')],
          { extract: 'succeeded' },
        ], ['summarize', 'index', 'record_metrics']),
        test('Does not queue started steps or dependents of failed and running steps', [
          [step('review', ['write', 'verify']), step('write'), step('verify'), step('render', ['write']), step('announce', ['verify'])],
          { write: 'failed', verify: 'running' },
        ], []),
        test('Requires all parents and allows forward references', [
          [step('combine', ['left', 'right']), step('left'), step('right'), step('save', ['combine'])],
          { left: 'succeeded', right: 'succeeded' },
        ], ['combine']),
        test('Does not run a join when only one parent has succeeded', [
          [step('combine', ['left', 'right']), step('left'), step('right')],
          { left: 'succeeded' },
        ], ['right']),
        test('Returns an empty list for an empty workflow', [[], {}], []),
      ]),
    exercise('review-gate', 'Apply approval to the correct draft revision', 'Hard', ['Human approval', 'State transitions'],
      'review_state(events)',
      'Replay an editorial review. Start at revision 1 in <code>draft</code> and return <code>[revision, state]</code>. For the current revision, <code>submit</code> moves draft to pending, <code>approve</code> or <code>reject</code> moves pending to approved or rejected, and <code>publish</code> moves approved to published. A <code>revise</code> event with a strictly higher revision resets any unpublished draft to the draft state at that revision. Ignore other events or invalid transitions. Published is terminal.',
      'Check for a terminal state first, handle newer revisions next, then look up transitions only when the event matches the current revision.',
      'return [1, "draft"]',
      'revision, state = 1, "draft"\n' +
        'transitions = {\n' +
        '    ("draft", "submit"): "pending",\n' +
        '    ("pending", "approve"): "approved",\n' +
        '    ("pending", "reject"): "rejected",\n' +
        '    ("approved", "publish"): "published",\n' +
        '}\n' +
        'for event in events:\n' +
        '    if state == "published":\n        break\n' +
        '    action = event["type"]\n' +
        '    if action == "revise" and event["revision"] > revision:\n' +
        '        revision, state = event["revision"], "draft"\n' +
        '    elif event["revision"] == revision:\n' +
        '        state = transitions.get((state, action), state)\n' +
        'return [revision, state]', [
        test('Ignores stale approvals and publish events after a revision', [[
          event('submit', 1), event('revise', 2), event('submit', 2), event('approve', 1), event('publish', 2),
        ]], [2, 'pending']),
        test('Applies valid transitions and keeps published terminal', [[
          event('publish', 1), event('submit', 1), event('approve', 1), event('publish', 1), event('revise', 2),
        ]], [1, 'published']),
        test('Resets approval on a newer draft and ignores older revisions', [[
          event('submit', 1), event('approve', 1), event('revise', 3), event('revise', 2),
          event('publish', 1), event('approve', 3),
        ]], [3, 'draft']),
        test('Keeps a rejected draft until there is a new revision', [[
          event('submit', 1), event('reject', 1), event('approve', 1), event('submit', 1),
        ]], [1, 'rejected']),
        test('Allows the newly reviewed revision to publish', [[
          event('submit', 1), event('reject', 1), event('revise', 2),
          event('submit', 2), event('approve', 2), event('publish', 2),
        ]], [2, 'published']),
        test('Keeps the initial state when no events occur', [[]], [1, 'draft']),
      ]),
    exercise('trace-budget', 'Enforce limits when replaying an agent trace', 'Medium', ['Step limits', 'Token budgets'],
      'replay_trace(events, max_steps, token_budget)',
      'Each recorded step has a nonnegative <code>tokens</code> cost and an <code>outcome</code> of <code>continue</code>, <code>done</code> or <code>needs_input</code>. Before consuming a step, stop with <code>step_limit</code> if the step limit is reached, or <code>token_budget</code> if its cost would exceed the remaining budget. After consuming a step, stop on <code>done</code> or <code>needs_input</code>. If the events are exhausted, use <code>trace_ended</code>. Return <code>[reason, steps_consumed, tokens_used]</code>. The limits are nonnegative.',
      'Check both limits before incrementing the counters. An event that exceeds a limit contributes neither steps nor tokens.',
      'return ["trace_ended", len(events), sum(event["tokens"] for event in events)]',
      'steps, used = 0, 0\n' +
        'for event in events:\n' +
        '    if steps == max_steps:\n        return ["step_limit", steps, used]\n' +
        '    if used + event["tokens"] > token_budget:\n        return ["token_budget", steps, used]\n' +
        '    steps += 1\n' +
        '    used += event["tokens"]\n' +
        '    if event["outcome"] in ("done", "needs_input"):\n        return [event["outcome"], steps, used]\n' +
        'return ["trace_ended", steps, used]', [
        test('Allows an exact budget match and stops on completion', [[trace(3), trace(2, 'done'), trace(20)], 4, 5], ['done', 2, 5]),
        test('Does not consume a step that exceeds the token budget', [[trace(2), trace(4, 'done')], 3, 5], ['token_budget', 1, 2]),
        test('Reports the step limit when both limits would block the next step', [[trace(3), trace(4)], 1, 3], ['step_limit', 1, 3]),
        test('Pauses for input before reading later events', [[trace(0, 'needs_input'), trace(2, 'done')], 4, 0], ['needs_input', 1, 0]),
        test('Reports an exhausted trace when no further step is recorded', [[trace(3)], 1, 3], ['trace_ended', 1, 3]),
        test('Reports an empty trace even when both limits are zero', [[], 0, 0], ['trace_ended', 0, 0]),
      ]),
  ];

  window.AiWorkflowsPractice = { problems };
})();
