// AI Agents & Workflows documentation: workflow patterns, tool use, agents, MCP, frameworks, automation and production.
// Runnable examples use a scripted stand-in for the model ("fake_llm"), so the control flow is real
// and the output is the same every time, without an API key.
addDocs('ai-workflows', 'Start Here', [
  {
    id: 'aw-roadmap', title: 'Agents & Workflows Study Roadmap',
    body: [
      `<p>AI workflows and agents connect models to tools and data so they can <b>do work</b>, not just chat. Learn the <b>AI Engineering</b> basics first (LLM APIs, prompting, structured output, RAG), then:</p>
<table><tr><th>Step</th><th>What to learn</th><th>Practice project</th></tr>
<tr><td>1. Workflow patterns</td><td>Prompt chaining, routing, parallelisation, orchestrator–workers, evaluator–optimiser</td><td>A support-ticket pipeline: classify → draft reply → self-check</td></tr>
<tr><td>2. Tool use</td><td>Function calling, JSON Schema, designing good tools, handling tool errors</td><td>A chatbot that can look up orders and the weather</td></tr>
<tr><td>3. Agents</td><td>The agent loop, planning (ReAct), memory and context management, stop conditions</td><td>A research agent that searches, reads and writes a cited summary</td></tr>
<tr><td>4. MCP</td><td>MCP servers and clients, tools/resources/prompts, building a server</td><td>An MCP server for your own notes or a database</td></tr>
<tr><td>5. Frameworks &amp; automation</td><td>Claude Agent SDK, LangGraph, OpenAI Agents SDK, CrewAI; n8n/Zapier/Make for no-code workflows</td><td>An n8n workflow: new email → summarise → post to chat</td></tr>
<tr><td>6. Multi-agent systems</td><td>Orchestrators, sub-agents, hand-offs, when not to use them</td><td>A planner + researcher + writer system</td></tr>
<tr><td>7. Production</td><td>Guardrails, human-in-the-loop, evals for agents, tracing, durable execution, security</td><td>Add evals, tracing and approval steps to your agent</td></tr></table>`,
      TRY(`
patterns = {
    "Prompt chaining": "fixed sequence of steps",
    "Routing": "classify, then send to a specialised handler",
    "Parallelisation": "independent sub-tasks at once, or voting",
    "Orchestrator-workers": "an LLM splits the task and delegates",
    "Evaluator-optimiser": "generate, critique, improve in a loop",
    "Agent": "the model chooses tools and steps in a loop",
}
for level, (name, idea) in enumerate(patterns.items(), start=1):
    print(f"{'*' * level:<7} {name:<22} {idea}")
print("\\nMore stars = more autonomy, flexibility, cost and risk. Start with the fewest that work.")`),
    ],
  },
  {
    id: 'aw-workflows-vs-agents', title: 'Workflows vs Agents',
    body: [
      `<table><tr><th></th><th>Workflow</th><th>Agent</th></tr>
<tr><td>Who decides the steps</td><td>Your code</td><td>The model, at run time</td></tr>
<tr><td>Predictability</td><td>High: same path each time</td><td>Lower: path varies</td></tr>
<tr><td>Cost &amp; latency</td><td>Lower, bounded</td><td>Higher, variable</td></tr>
<tr><td>Good for</td><td>Well-defined processes (extract → validate → store; classify → route)</td><td>Open-ended tasks where steps depend on what is found (coding, research, troubleshooting)</td></tr>
<tr><td>Testing</td><td>Test each step</td><td>Evaluate outcomes on realistic tasks; inspect traces</td></tr></table>
<p>Many real systems combine them: a deterministic workflow with an agent inside one step, or an agent whose tools are themselves workflows.</p>`,
    ],
  },
]);

addDocs('ai-workflows', 'Workflow Patterns', [
  {
    id: 'aw-chaining', title: 'Prompt Chaining',
    body: [
      `<p>Break a task into fixed steps where each LLM call handles one part and passes its output on. Add <b>gates</b> (checks in code) between steps to stop early when something is wrong. Each step gets a simpler prompt, so quality goes up and debugging is easier, at the cost of more calls.</p>`,
      TRY(`
def fake_llm(prompt):
    # Stand-in for a model call, so the example runs without an API key
    if prompt.startswith("OUTLINE"):
        return "1. What RAG is\\n2. Why it reduces hallucinations\\n3. When to use it"
    if prompt.startswith("DRAFT"):
        return "RAG retrieves documents and adds them to the prompt. Grounding answers in sources reduces hallucinations. Use it for private or changing knowledge."
    if prompt.startswith("TRANSLATE"):
        return "RAG recupera documentos y los añade al prompt. ..."
    return ""

def gate_outline(outline):
    points = [line for line in outline.splitlines() if line.strip()]
    return 2 <= len(points) <= 5, f"{len(points)} points"

topic = "Retrieval-augmented generation"
outline = fake_llm(f"OUTLINE a short post about: {topic}")
ok, reason = gate_outline(outline)
print("Step 1 - outline:", reason, "->", "pass" if ok else "stop")
if ok:
    draft = fake_llm(f"DRAFT a 3-sentence post from this outline:\\n{outline}")
    print("Step 2 - draft:", len(draft.split()), "words")
    translated = fake_llm(f"TRANSLATE into Spanish:\\n{draft}")
    print("Step 3 - translation:", translated[:40] + "...")`),
    ],
  },
  {
    id: 'aw-routing', title: 'Routing',
    body: [
      `<p><b>Routing</b> classifies an input, then sends it to the right handler: a specialised prompt, a different model (cheap for easy questions, capable for hard ones), a tool, or a human. It keeps each handler's prompt focused and saves money.</p>`,
      TRY(`
def classify(message):          # in a real app: a small, fast LLM call returning one label
    text = message.lower()
    if any(w in text for w in ("refund", "charged", "invoice")): return "billing"
    if any(w in text for w in ("error", "crash", "bug")): return "technical"
    if any(w in text for w in ("lawyer", "legal", "gdpr")): return "escalate"
    return "general"

HANDLERS = {
    "billing": lambda m: ("small model + billing prompt", "Here is how refunds work..."),
    "technical": lambda m: ("large model + docs search", "Let's troubleshoot that error..."),
    "escalate": lambda m: ("human agent queue", "A specialist will contact you."),
    "general": lambda m: ("small model", "Happy to help!"),
}

for message in ["I was charged twice", "The app shows error 500", "I'll contact my lawyer about GDPR", "What are your opening hours?"]:
    route = classify(message)
    handler, reply = HANDLERS[route](message)
    print(f"{message!r:40} -> {route:<9} via {handler}")`),
    ],
  },
  {
    id: 'aw-parallel', title: 'Parallelisation',
    body: [
      `<p>Run LLM calls <b>at the same time</b> when they don't depend on each other: <b>sectioning</b> (different aspects of a task in parallel, e.g. check a document for security, style and legal issues) and <b>voting</b> (the same task several times, then take the majority or the most cautious answer). Use <code>asyncio.gather</code> or a thread pool; respect rate limits.</p>`,
      TRY(`
import asyncio
from collections import Counter

async def fake_llm(task, delay, answer):
    await asyncio.sleep(delay)            # pretend network latency
    return task, answer

async def review(code):
    # Sectioning: three independent reviews run at the same time
    return await asyncio.gather(
        fake_llm("security", 0.03, "uses string-built SQL -> injection risk"),
        fake_llm("performance", 0.02, "loop does one query per item (N+1)"),
        fake_llm("style", 0.01, "function name is unclear"),
    )

async def vote(question):
    # Voting: ask several times, keep the majority answer
    answers = await asyncio.gather(*(fake_llm(question, 0.01, a) for a in ["unsafe", "unsafe", "safe"]))
    counts = Counter(a for _, a in answers)
    return counts.most_common(1)[0], dict(counts)

async def main():
    for aspect, finding in await review("def get(ids): ..."):
        print(f"{aspect:<12} {finding}")
    winner, counts = await vote("Is this SQL safe?")
    print("vote:", counts, "-> majority:", winner[0])

# In a normal script: asyncio.run(main())
# This editor already runs inside an event loop, so we await directly:
await main()`),
    ],
  },
  {
    id: 'aw-orchestrator', title: 'Orchestrator–Workers',
    body: [
      `<p>An <b>orchestrator</b> LLM looks at the task, decides which sub-tasks are needed (not known in advance), sends each to a <b>worker</b> (an LLM call or sub-agent with a focused prompt and context), and then <b>synthesises</b> the results. Used for coding changes across several files, research across sources, or reports with several sections.</p>`,
      TRY(`
def orchestrator_plan(task):            # a real orchestrator would be an LLM returning JSON
    return [
        {"worker": "researcher", "input": "find 3 facts about vector databases"},
        {"worker": "researcher", "input": "find 3 facts about pgvector"},
        {"worker": "writer", "input": "compare them in a short table"},
    ]

WORKERS = {
    "researcher": lambda job, notes: f"facts for '{job}'",
    "writer": lambda job, notes: f"table built from {len(notes)} research notes",
}

def run(task):
    plan = orchestrator_plan(task)
    print(f"Plan for {task!r}: {len(plan)} sub-tasks")
    notes = []
    for i, step in enumerate(plan, 1):
        result = WORKERS[step["worker"]](step["input"], notes)
        notes.append(result)
        print(f"  {i}. [{step['worker']}] {result}")
    return f"Final answer synthesised from {len(notes)} results"

print(run("Should we use a dedicated vector DB or pgvector?"))`),
    ],
  },
  {
    id: 'aw-evaluator', title: 'Evaluator–Optimiser',
    body: [
      `<p>One call <b>generates</b>, another <b>evaluates</b> against clear criteria and gives feedback, and the generator revises, until the evaluator passes it or a maximum number of rounds is reached. Works when good criteria exist and feedback measurably improves results (translation, writing to a spec, code that must pass tests).</p>`,
      TRY(`
CRITERIA = {"under 20 words": lambda t: len(t.split()) <= 20,
            "mentions the price": lambda t: "$" in t,
            "has a call to action": lambda t: "order" in t.lower()}

drafts = iter([
    "Our new ergonomic keyboard is comfortable, quiet and beautifully designed for long workdays at home or the office.",
    "Meet our ergonomic keyboard: quiet, comfortable, just $59.",
    "Meet our ergonomic keyboard: quiet, comfortable, just $59. Order today!",
])

def generate(feedback):          # stand-in for the generator LLM (uses feedback to revise)
    return next(drafts)

def evaluate(text):              # stand-in for the evaluator (could be an LLM with a rubric)
    return [name for name, check in CRITERIA.items() if not check(text)]

feedback = None
for round_number in range(1, 5):
    draft = generate(feedback)
    failed = evaluate(draft)
    print(f"round {round_number}: {draft!r}")
    print(f"   failed: {failed or 'nothing - accepted'}")
    if not failed:
        break
    feedback = "Fix: " + ", ".join(failed)`),
    ],
  },
]);

addDocs('ai-workflows', 'Tools & Agents', [
  {
    id: 'aw-tool-use', title: 'Tool Use (Function Calling)',
    body: [
      `<p>Tool use is how models act. The cycle:</p>
<ol><li>You send the conversation plus tool definitions (name, description, JSON Schema of inputs).</li>
<li>The model replies with text or a <b>tool call</b> (tool name + arguments).</li>
<li><b>Your code</b> validates the arguments, runs the tool, and sends back a <b>tool result</b> (or an error message).</li>
<li>The model continues: another tool call or the final answer.</li></ol>
<p><b>Tool design tips</b>: few, well-named tools with clear descriptions (when to use them, what they return); simple, typed parameters; return concise, relevant data (not huge raw dumps); helpful errors that say how to fix the call; make tools safe to retry (idempotent).</p>`,
      TRY(`
import json

TOOLS = {
    "get_weather": {
        "description": "Current weather for a city.",
        "schema": {"city": str},
        "run": lambda city: {"city": city, "temp_c": {"Paris": 18, "Oslo": 4}.get(city, 21), "sky": "clear"},
    },
    "convert_currency": {
        "description": "Convert an amount between currencies.",
        "schema": {"amount": float, "from_currency": str, "to_currency": str},
        "run": lambda amount, from_currency, to_currency: {"result": round(amount * {"EUR": 1.08, "USD": 1.0}[from_currency] / {"EUR": 1.08, "USD": 1.0}[to_currency], 2)},
    },
}

def call_tool(name, arguments):
    tool = TOOLS.get(name)
    if not tool:
        return {"error": f"Unknown tool {name}. Available: {sorted(TOOLS)}"}
    for param, kind in tool["schema"].items():
        if param not in arguments:
            return {"error": f"Missing argument '{param}'."}
        if not isinstance(arguments[param], kind):
            return {"error": f"'{param}' must be {kind.__name__}."}
    try:
        return tool["run"](**arguments)
    except KeyError as err:
        return {"error": f"Unsupported value {err}. Use EUR or USD."}

# Tool calls as a model would produce them
for name, args in [("get_weather", {"city": "Oslo"}),
                   ("convert_currency", {"amount": 100.0, "from_currency": "EUR", "to_currency": "USD"}),
                   ("convert_currency", {"amount": 100.0, "from_currency": "GBP", "to_currency": "USD"}),
                   ("get_weather", {}),
                   ("book_flight", {"to": "Rome"})]:
    print(f"{name}({json.dumps(args)}) -> {call_tool(name, args)}")`),
      CODE(`
import anthropic
client = anthropic.Anthropic()
tools = [{
    "name": "get_weather",
    "description": "Get the current weather for a city. Use when the user asks about weather.",
    "input_schema": {"type": "object", "properties": {"city": {"type": "string"}}, "required": ["city"]},
}]
messages = [{"role": "user", "content": "Should I take an umbrella in Oslo today?"}]
response = client.messages.create(model="claude-sonnet-5-5", max_tokens=1024, tools=tools, messages=messages)

while response.stop_reason == "tool_use":
    messages.append({"role": "assistant", "content": response.content})
    results = [{"type": "tool_result", "tool_use_id": block.id, "content": json.dumps(get_weather(**block.input))}
               for block in response.content if block.type == "tool_use"]
    messages.append({"role": "user", "content": results})
    response = client.messages.create(model="claude-sonnet-5-5", max_tokens=1024, tools=tools, messages=messages)

print(response.content[0].text)`, 'python'),
    ],
  },
  {
    id: 'aw-agent-loop', title: 'The Agent Loop',
    body: [
      `<p>An agent repeats: <b>think → act (tool call) → observe (tool result)</b> until the goal is reached. This pattern is often called <b>ReAct</b> (reason + act). The loop needs a <b>stop condition</b> (the model gives a final answer), plus limits on steps, time and cost. This example runs a real loop with a scripted stand-in for the model:</p>`,
      TRY(`
ORDERS = {"A-17": {"status": "delayed", "carrier": "DHL"}, "B-02": {"status": "delivered", "carrier": "UPS"}}
TOOLS = {
    "find_orders": lambda customer: ["A-17", "B-02"] if customer == "ana" else [],
    "get_order": lambda order_id: ORDERS.get(order_id, {"error": "not found"}),
}

def scripted_model(history):
    # Stand-in for the LLM: decides the next action from what it has observed so far
    observations = [h for h in history if h["role"] == "tool"]
    if not observations:
        return {"thought": "I need Ana's orders first.", "tool": "find_orders", "args": {"customer": "ana"}}
    order_ids = observations[0]["content"]
    if len(observations) <= len(order_ids):          # check each order in turn
        order_id = order_ids[len(observations) - 1]
        return {"thought": f"Check order {order_id}.", "tool": "get_order", "args": {"order_id": order_id}}
    return {"thought": "I have enough information.", "answer": "Your order A-17 is delayed with DHL; B-02 was delivered."}

def run_agent(goal, max_steps=5):
    history = [{"role": "user", "content": goal}]
    for step in range(1, max_steps + 1):
        decision = scripted_model(history)
        print(f"step {step}: thinks: {decision['thought']}")
        if "answer" in decision:
            return decision["answer"]
        result = TOOLS[decision["tool"]](**decision["args"])
        print(f"        calls {decision['tool']}({decision['args']}) -> {result}")
        history.append({"role": "tool", "content": result})
    return "Stopped: step limit reached."

print("\\nFinal:", run_agent("Where is my order? I'm Ana."))`),
    ],
  },
  {
    id: 'aw-memory', title: 'Memory & Context Management',
    body: [
      `<p>Agents run long and accumulate history, but the context window is limited and long contexts cost more and can reduce quality. Techniques:</p>
<ul><li><b>Short-term memory</b>: the conversation; <b>trim</b> old turns or <b>summarise</b> them (compaction).</li>
<li><b>Tool-result clearing</b>: drop bulky old tool outputs, keeping a short note.</li>
<li><b>External memory</b>: notes, to-do lists and files written by the agent and read back when needed.</li>
<li><b>Long-term memory</b>: facts about the user or project stored in a database or vector store and retrieved when relevant.</li>
<li><b>Sub-agents</b>: give a focused task its own clean context and receive only the result.</li></ul>`,
      TRY(`
def count_tokens(message):
    return len(message["content"].split())          # rough stand-in for a tokenizer

def summarise(messages):                            # stand-in for an LLM summary call
    topics = sorted({m["content"].split()[0] for m in messages})
    return {"role": "system", "content": f"Summary of {len(messages)} earlier messages about: {', '.join(topics)}"}

def compact(history, budget, keep_recent=3):
    total = sum(count_tokens(m) for m in history)
    if total <= budget:
        return history
    old, recent = history[:-keep_recent], history[-keep_recent:]
    return [summarise(old)] + recent

history = [{"role": "user" if i % 2 == 0 else "assistant", "content": f"{topic} " + "details " * 20}
           for i, topic in enumerate(["billing", "billing", "shipping", "shipping", "returns", "returns", "refund", "refund"])]
print("before:", len(history), "messages,", sum(count_tokens(m) for m in history), "tokens")
compacted = compact(history, budget=100)
print("after: ", len(compacted), "messages,", sum(count_tokens(m) for m in compacted), "tokens")
print(compacted[0]["content"])`),
    ],
  },
  {
    id: 'aw-planning', title: 'Planning & Multi-agent Systems',
    body: [
      `<p>For larger tasks, agents benefit from an explicit <b>plan</b> (a to-do list they update as they go), and from <b>checking their work</b> (running tests, re-reading sources). <b>Multi-agent</b> designs split work between agents:</p>
<ul><li><b>Orchestrator + sub-agents</b>: a lead agent delegates focused tasks (e.g. research in parallel) and combines results.</li>
<li><b>Hand-offs</b>: a triage agent passes the conversation to a specialist agent.</li>
<li><b>Reviewer agents</b>: a separate agent critiques or tests another's output.</li></ul>
<p>Multi-agent systems use many more tokens and are harder to debug: use them when tasks parallelise well or need separate contexts, not by default.</p>`,
      TRY(`
plan = [
    {"task": "Read the failing test output", "done": False},
    {"task": "Find the function that causes the failure", "done": False},
    {"task": "Fix the bug", "done": False},
    {"task": "Run the tests again", "done": False},
]

def show(plan):
    for item in plan:
        print(f"  [{'x' if item['done'] else ' '}] {item['task']}")

observations = ["AssertionError in test_total", "bug in cart.total(): ignores quantity",
                "changed price to price * qty", "12 passed"]
for item, observation in zip(plan, observations):
    item["done"] = True
    print(f"Did: {item['task']} -> {observation}")
show(plan)
print("All done:", all(item["done"] for item in plan))`),
    ],
  },
]);

addDocs('ai-workflows', 'Model Context Protocol (MCP)', [
  {
    id: 'aw-mcp', title: 'MCP Explained',
    body: [
      `<p>The <b>Model Context Protocol</b> is an open standard for connecting AI applications to external tools and data. Instead of writing a custom integration for every app and every service, a service provides one <b>MCP server</b>, and any <b>MCP client</b> (Claude apps, IDEs such as VS Code and Cursor, agent frameworks) can use it.</p>
<table><tr><th>Server provides</th><th>Meaning</th><th>Example</th></tr>
<tr><td><b>Tools</b></td><td>Actions the model can call</td><td><code>create_issue</code>, <code>run_query</code></td></tr>
<tr><td><b>Resources</b></td><td>Data the app can read into context</td><td>Files, database schemas, documents</td></tr>
<tr><td><b>Prompts</b></td><td>Reusable prompt templates</td><td>"Review this pull request"</td></tr></table>
<p>Transports: <b>stdio</b> (a local process) and <b>Streamable HTTP</b> (remote servers, with OAuth for authentication). Messages use <b>JSON-RPC 2.0</b>. Only install servers you trust: a server's tool descriptions and results go into the model's context.</p>`,
      TRY(`
import json

# The JSON-RPC messages a client and server exchange (simplified)
messages = [
    ("client", {"jsonrpc": "2.0", "id": 1, "method": "tools/list"}),
    ("server", {"jsonrpc": "2.0", "id": 1, "result": {"tools": [
        {"name": "search_notes", "description": "Search my notes by keyword",
         "inputSchema": {"type": "object", "properties": {"query": {"type": "string"}}, "required": ["query"]}}]}}),
    ("client", {"jsonrpc": "2.0", "id": 2, "method": "tools/call",
                "params": {"name": "search_notes", "arguments": {"query": "MCP"}}}),
    ("server", {"jsonrpc": "2.0", "id": 2, "result": {"content": [
        {"type": "text", "text": "2 notes found: 'MCP basics', 'Building an MCP server'"}]}}),
]
for sender, message in messages:
    arrow = "->" if sender == "client" else "<-"
    print(f"{arrow} {sender}: {json.dumps(message)[:110]}")`),
    ],
  },
  {
    id: 'aw-mcp-server', title: 'Building an MCP Server',
    body: [
      `<p>Official SDKs exist for Python, TypeScript, Java, C#, Go and more. With the Python SDK's <b>FastMCP</b>, a typed, documented function becomes a tool: the type hints become the JSON Schema and the docstring the description.</p>`,
      CODE(`
pip install "mcp[cli]"`, 'shell'),
      CODE(`
# notes_server.py
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("notes")
NOTES = {"mcp": "MCP connects AI apps to tools.", "rag": "RAG adds retrieved documents to prompts."}

@mcp.tool()
def search_notes(query: str) -> str:
    """Search my notes by keyword and return matching notes."""
    hits = [f"{k}: {v}" for k, v in NOTES.items() if query.lower() in (k + v).lower()]
    return "\\n".join(hits) or "No notes found."

@mcp.resource("notes://{name}")
def get_note(name: str) -> str:
    """Read one note."""
    return NOTES.get(name, "Not found")

if __name__ == "__main__":
    mcp.run()          # stdio transport by default`, 'python'),
      CODE(`
// Client configuration (for example a Claude Desktop / IDE "mcpServers" setting)
{
  "mcpServers": {
    "notes": { "command": "python", "args": ["notes_server.py"] }
  }
}`, 'json'),
      `<p>Test servers with the <b>MCP Inspector</b> (<code>npx @modelcontextprotocol/inspector</code>). Design tools as you would for any agent: clear names and descriptions, narrow permissions, concise results, helpful errors.</p>`,
    ],
  },
]);

addDocs('ai-workflows', 'Frameworks & Automation', [
  {
    id: 'aw-frameworks', title: 'Agent Frameworks',
    body: [
      `<table><tr><th>Framework</th><th>Style</th><th>Notes</th></tr>
<tr><td><b>Claude Agent SDK</b></td><td>Agent harness (Python, TypeScript)</td><td>The loop behind Claude Code: tools for files, shell, web; sub-agents; MCP; permissions; context compaction</td></tr>
<tr><td><b>LangGraph</b></td><td>Graph of nodes and edges with state</td><td>Explicit control flow, checkpoints, human-in-the-loop, durable execution</td></tr>
<tr><td><b>OpenAI Agents SDK</b></td><td>Agents, tools, hand-offs, guardrails</td><td>Lightweight, with tracing</td></tr>
<tr><td><b>CrewAI</b></td><td>Role-based multi-agent "crews"</td><td>Quick multi-agent prototypes</td></tr>
<tr><td><b>LlamaIndex</b></td><td>Data/RAG-centric agents and workflows</td><td>Strong document ingestion and retrieval</td></tr>
<tr><td><b>Pydantic AI</b>, <b>Vercel AI SDK</b></td><td>Typed, minimal</td><td>Python / TypeScript apps</td></tr></table>
<p>Frameworks save time but add abstraction: understand the underlying loop (tool calls and results) first, start with the plain SDK when the logic is simple, and make sure you can see the exact prompts and tool calls.</p>`,
      CODE(`
# LangGraph: a small graph with a conditional edge
from typing import TypedDict
from langgraph.graph import StateGraph, END

class State(TypedDict):
    question: str
    category: str
    answer: str

def classify(state):  return {"category": "billing" if "refund" in state["question"] else "general"}
def billing(state):   return {"answer": "Refunds take 5-10 days."}
def general(state):   return {"answer": "Happy to help!"}

graph = StateGraph(State)
graph.add_node("classify", classify)
graph.add_node("billing", billing)
graph.add_node("general", general)
graph.set_entry_point("classify")
graph.add_conditional_edges("classify", lambda s: s["category"], {"billing": "billing", "general": "general"})
graph.add_edge("billing", END)
graph.add_edge("general", END)
app = graph.compile()
print(app.invoke({"question": "Where is my refund?"})["answer"])`, 'python'),
    ],
  },
  {
    id: 'aw-no-code', title: 'No-code Automation (n8n, Zapier, Make)',
    body: [
      `<p>Automation platforms connect apps with <b>triggers</b> (new email, form submitted, schedule, webhook) and <b>actions</b> (call an LLM, update a sheet, post to Slack, create a ticket), drawn as a visual workflow. They're great for business processes and quick prototypes:</p>
<ul><li><b>n8n</b>: open source, self-hostable, code nodes, built-in AI agent and LLM nodes, MCP support.</li>
<li><b>Zapier</b>: huge app catalogue, easy for non-developers, AI steps and agents.</li>
<li><b>Make</b>: visual scenarios with branching and data mapping.</li>
<li><b>Power Automate</b>: Microsoft 365 ecosystem.</li></ul>
<p>Typical AI automations: summarise incoming emails and draft replies; classify support tickets and route them; extract data from invoices into a spreadsheet; generate a daily report from several sources; enrich CRM leads.</p>`,
      TRY(`
# The shape of a trigger -> steps -> actions automation, as code
emails = [
    {"from": "client@shop.com", "subject": "Invoice #881 overdue?", "body": "We have not received invoice 881."},
    {"from": "news@weekly.io", "subject": "This week in AI", "body": "Top stories..."},
    {"from": "boss@company.com", "subject": "Urgent: deck for Monday", "body": "Please send the sales deck by Monday."},
]

def classify(email):                       # AI step (stand-in)
    text = (email["subject"] + email["body"]).lower()
    if "newsletter" in text or email["from"].startswith("news@"): return "newsletter"
    if "urgent" in text: return "urgent"
    return "normal"

def summarise(email):                      # AI step (stand-in)
    return email["body"].split(".")[0][:50]

daily_report = {"urgent": [], "normal": [], "newsletter": []}
for email in emails:                       # trigger: "new email"
    label = classify(email)
    daily_report[label].append(f"{email['subject']} - {summarise(email)}")

for label, items in daily_report.items():  # action: "post report to chat"
    print(f"{label.upper()} ({len(items)})")
    for item in items:
        print("  -", item)`),
    ],
  },
]);

addDocs('ai-workflows', 'Agents in Production', [
  {
    id: 'aw-guardrails', title: 'Guardrails & Human-in-the-Loop',
    body: [
      `<ul><li><b>Limits</b>: maximum steps, tokens, time and money per run.</li>
<li><b>Least privilege</b>: scoped API keys, read-only by default, allow-lists of tools and domains, sandboxes (containers) for code execution and file access.</li>
<li><b>Input checks</b>: detect off-topic or abusive requests; treat tool results and web content as untrusted data (prompt injection).</li>
<li><b>Output checks</b>: validate tool arguments and final outputs (schemas, policies, PII filters).</li>
<li><b>Human-in-the-loop</b>: require approval for irreversible or sensitive actions (payments, emails to customers, deleting data, deploying); let people pause and stop agents.</li>
<li><b>Audit logs</b> of every action.</li></ul>`,
      TRY(`
POLICY = {
    "read_file": "allow",
    "search_web": "allow",
    "write_file": "allow_in_workspace",
    "send_email": "ask_human",
    "transfer_money": "deny",
}
BUDGET = {"max_steps": 4, "max_cost_usd": 0.50}

def check(action, args, step, cost):
    if step > BUDGET["max_steps"] or cost > BUDGET["max_cost_usd"]:
        return "STOP (budget)"
    rule = POLICY.get(action, "deny")
    if rule == "allow_in_workspace":
        return "allow" if args.get("path", "").startswith("workspace/") else "deny (outside workspace)"
    return rule

plan = [("read_file", {"path": "workspace/report.md"}), ("write_file", {"path": "/etc/passwd"}),
        ("send_email", {"to": "team@company.com"}), ("transfer_money", {"amount": 500}),
        ("search_web", {"q": "pricing"})]
cost = 0.0
for step, (action, args) in enumerate(plan, start=1):
    cost += 0.12
    print(f"step {step} {action:<15} {str(args):<32} -> {check(action, args, step, cost)}")`),
    ],
  },
  {
    id: 'aw-evaluating-agents', title: 'Evaluating & Observing Agents',
    body: [
      `<p>Evaluate agents on <b>realistic tasks</b> with checkable outcomes (was the ticket resolved? do the tests pass? is the answer correct and cited?). Track <b>success rate</b>, steps, tool errors, tokens, cost and latency, and run each task several times because agents vary. <b>Trace</b> every run (prompts, tool calls, results, timings) with tools such as LangSmith, Langfuse, Arize Phoenix or OpenTelemetry; read failing traces to find causes: unclear tool descriptions, missing context, bad stopping rules.</p>`,
      TRY(`
runs = [
    {"task": "refund status", "success": True, "steps": 3, "tool_errors": 0, "cost": 0.04},
    {"task": "refund status", "success": True, "steps": 4, "tool_errors": 1, "cost": 0.05},
    {"task": "change address", "success": False, "steps": 10, "tool_errors": 4, "cost": 0.21},
    {"task": "change address", "success": True, "steps": 5, "tool_errors": 0, "cost": 0.06},
    {"task": "cancel order", "success": True, "steps": 2, "tool_errors": 0, "cost": 0.02},
]

by_task = {}
for run in runs:
    by_task.setdefault(run["task"], []).append(run)

print(f"{'task':<16}{'success':>9}{'avg steps':>11}{'tool errors':>13}{'avg cost':>10}")
for task, task_runs in by_task.items():
    n = len(task_runs)
    print(f"{task:<16}{sum(r['success'] for r in task_runs) / n:>9.0%}"
          f"{sum(r['steps'] for r in task_runs) / n:>11.1f}"
          f"{sum(r['tool_errors'] for r in task_runs):>13}"
          f"{sum(r['cost'] for r in task_runs) / n:>10.3f}")

worst = max(runs, key=lambda r: r["tool_errors"])
print(f"\\nInspect the trace of: {worst['task']} ({worst['tool_errors']} tool errors, {worst['steps']} steps)")`),
    ],
  },
  {
    id: 'aw-production-agents', title: 'Deploying Agents & Workflows',
    body: [
      `<ul><li><b>Durable execution</b>: long-running workflows must survive crashes and restarts: save state after each step and resume (queues and workers, Temporal, LangGraph checkpointing, Step Functions).</li>
<li><b>Idempotency</b>: steps may be retried, so make actions safe to repeat (idempotency keys for payments and emails).</li>
<li><b>Asynchronous UX</b>: run long tasks in the background and notify users; stream progress.</li>
<li><b>Versioning</b>: version prompts, tools and models; evaluate before rollout; keep a kill switch.</li>
<li><b>Security</b>: secrets in a secret manager, scoped credentials per user, sandboxed execution, audit logs, review MCP servers before use.</li>
<li><b>Cost control</b>: per-user budgets, caching, cheaper models for sub-steps.</li></ul>`,
      TRY(`
import json

state_store = {}      # in production: a database, so state survives restarts

def run_workflow(run_id, steps, crash_at=None):
    state = state_store.get(run_id, {"done": [], "data": {}})
    for name, fn in steps:
        if name in state["done"]:
            print(f"  skip {name} (already done)")
            continue
        if name == crash_at:
            print(f"  CRASH during {name}")
            return
        state["data"][name] = fn(state["data"])
        state["done"].append(name)
        state_store[run_id] = json.loads(json.dumps(state))      # checkpoint after each step
        print(f"  done {name}")
    print("  result:", state["data"])

steps = [("fetch", lambda d: "12 new tickets"), ("classify", lambda d: "3 urgent"), ("notify", lambda d: "sent to #support")]
print("first attempt:")
run_workflow("run-42", steps, crash_at="notify")
print("after restart:")
run_workflow("run-42", steps)`),
    ],
  },
]);

addDocs('ai-workflows', 'References', [
  {
    id: 'aw-cheatsheet', title: 'Patterns Cheat Sheet',
    body: [
      `<table><tr><th>Pattern</th><th>Use when</th><th>Watch out for</th></tr>
<tr><td>Single LLM call</td><td>The task fits one well-written prompt</td><td>Try this first</td></tr>
<tr><td>Prompt chaining</td><td>Fixed, sequential sub-tasks</td><td>Errors propagating: add gates</td></tr>
<tr><td>Routing</td><td>Distinct input types need different handling</td><td>Misclassification: evaluate the router</td></tr>
<tr><td>Parallelisation</td><td>Independent sub-tasks or a need for confidence (voting)</td><td>Rate limits, cost</td></tr>
<tr><td>Orchestrator–workers</td><td>Sub-tasks unknown until runtime</td><td>Complexity, cost</td></tr>
<tr><td>Evaluator–optimiser</td><td>Clear criteria; feedback improves output</td><td>Endless loops: cap rounds</td></tr>
<tr><td>Agent</td><td>Open-ended, many-step tasks with tools</td><td>Reliability, cost, safety: guardrails and evals</td></tr>
<tr><td>Multi-agent</td><td>Parallel research, separate contexts</td><td>Token cost, coordination bugs</td></tr></table>`,
    ],
  },
]);
