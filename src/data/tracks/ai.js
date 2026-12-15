// AI & Workflows: AI engineering (LLMs, prompting, RAG, evaluation) and AI agents & workflows.
addTrack({
  id: 'ai-engineering', name: 'AI Engineering', category: 'ai', icon: 'AI', color: '#a855f7', lang: 'py',
  blurb: 'Build products with large language models: how LLMs work, prompting, embeddings, RAG, evaluation and safety.',
  lessons: [
    {
      id: 'ai-llm-basics', title: 'How large language models work',
      body: `<p>A <b>large language model</b> (LLM) is a neural network (a <b>transformer</b>) trained on huge amounts of text to predict the next <b>token</b> (a word piece). Generating text means predicting one token at a time, each time feeding the output back in.</p>
<ul><li><b>Tokens</b>: models read and bill by tokens (roughly ¾ of an English word). Limits like the <b>context window</b> (how much text the model sees at once) are measured in tokens.</li>
<li><b>Training</b>: pre-training on general text, then fine-tuning and reinforcement learning from feedback to follow instructions and be helpful and safe.</li>
<li><b>Sampling</b>: <code>temperature</code> controls randomness (0 = most likely tokens; higher = more varied).</li>
<li><b>Limits</b>: models can <b>hallucinate</b> (state false things confidently), have a knowledge cut-off, and don't remember past conversations unless you send them again.</li></ul>`,
      codeLang: 'python',
      code: `# Calling an LLM through an API (Anthropic Python SDK)
import anthropic

client = anthropic.Anthropic()          # reads ANTHROPIC_API_KEY from the environment
message = client.messages.create(
    model="claude-sonnet-5-5",
    max_tokens=500,
    system="You are a concise technical tutor.",
    messages=[{"role": "user", "content": "Explain what a token is in one paragraph."}],
)
print(message.content[0].text)
print(message.usage.input_tokens, message.usage.output_tokens)`,
      quiz: [
        Q('What does an LLM fundamentally do when generating text?', ['Looks answers up in a database', 'Predicts the next token repeatedly', 'Runs a search engine', 'Copies training documents'], 1, 'Generation is repeated next-token prediction.'),
        Q('What is the context window?', ['The chat UI', 'The maximum number of tokens the model can consider at once', 'The training data size', 'The response time'], 1, 'Prompt + conversation + output must fit in it.'),
        Q('What does a temperature of 0 do?', ['Makes the model refuse', 'Makes output most deterministic', 'Disables the system prompt', 'Doubles the context'], 1, 'Low temperature picks the most likely tokens.'),
        Q('What is a hallucination?', ['A slow response', 'A confident but false or made-up output', 'A rate-limit error', 'A long prompt'], 1, 'Ground answers in sources and verify important facts.'),
      ],
    },
    {
      id: 'ai-prompting', title: 'Prompt engineering',
      body: `<p>A good prompt is a clear brief for a capable colleague who knows nothing about your situation.</p>
<ul><li>Say <b>who the user is, what the goal is and what good output looks like</b>; give context and constraints.</li>
<li>Use a <b>system prompt</b> for the role and rules; separate instructions from data with headings or XML-style tags.</li>
<li>Give <b>examples</b> (few-shot) of the exact format you want.</li>
<li>For hard tasks, let the model <b>think step by step</b> before answering, or split the task into a chain of smaller prompts.</li>
<li>Ask for <b>structured output</b> (JSON matching a schema) when code will read the answer.</li>
<li>Iterate: test prompts on real examples and measure, don't guess.</li></ul>`,
      codeLang: 'python',
      code: `SYSTEM = """You classify customer support tickets.
Return JSON only: {"category": "billing" | "bug" | "feature" | "other", "urgent": true | false}"""

PROMPT = """<ticket>
{ticket}
</ticket>

Examples:
"I was charged twice this month" -> {{"category": "billing", "urgent": true}}
"Dark mode would be nice" -> {{"category": "feature", "urgent": false}}"""

prompt = PROMPT.format(ticket="The app crashes when I upload a photo")`,
      quiz: [
        Q('Why separate instructions from user-provided data with tags?', ['It is required by every API', 'It makes it clear what is data and reduces prompt-injection confusion', 'It reduces cost', 'It enables streaming'], 1, 'Clear structure helps the model follow instructions.'),
        Q('What is few-shot prompting?', ['Calling the API a few times', 'Including examples of inputs and desired outputs', 'Using a small model', 'Limiting output tokens'], 1, 'Examples show the exact format and judgement you want.'),
        Q('When code must parse the answer, you should…', ['Ask for a poem', 'Ask for structured output such as JSON with a schema, and validate it', 'Use temperature 2', 'Avoid system prompts'], 1, 'Structured output plus validation makes LLM output reliable.'),
      ],
    },
    {
      id: 'ai-rag', title: 'Embeddings & RAG',
      body: `<p><b>Embeddings</b> turn text into vectors of numbers so that similar meanings are close together; similarity is measured with <b>cosine similarity</b>. They power semantic search, recommendations and clustering.</p>
<p><b>Retrieval-augmented generation (RAG)</b> answers questions from your own documents: split documents into <b>chunks</b>, embed them and store them in a <b>vector database</b> (pgvector, Pinecone, Qdrant, Chroma…); at question time, retrieve the most relevant chunks and put them in the prompt, asking the model to answer only from them and cite sources.</p>
<p>Improve RAG with good chunking, <b>hybrid search</b> (keywords + vectors), <b>re-ranking</b>, metadata filters, and by evaluating retrieval and answers separately.</p>`,
      codeLang: 'python',
      code: `# RAG in outline
chunks = split_into_chunks(documents, size=800, overlap=100)
vectors = embed(chunks)                       # an embedding model
store.add(chunks, vectors)                    # a vector database

def answer(question):
    hits = store.search(embed([question])[0], top_k=5)
    context = "\\n\\n".join(f"<doc id={h.id}>{h.text}</doc>" for h in hits)
    return llm(f"Answer using only these documents and cite their ids.\\n{context}\\n\\nQuestion: {question}")`,
      quiz: [
        Q('What does RAG add to an LLM?', ['More parameters', 'Relevant retrieved documents in the prompt, so answers are grounded in your data', 'Faster GPUs', 'Fine-tuning'], 1, 'Retrieval supplies up-to-date, private knowledge at question time.'),
        Q('What does cosine similarity between embeddings measure?', ['Text length', 'How similar in meaning two texts are', 'Spelling errors', 'Token cost'], 1, 'Vectors pointing the same way mean similar meaning.'),
        Q('A RAG system gives wrong answers although the right document exists. What do you check first?', ['The font', 'Whether retrieval actually returns that document (chunking, search, re-ranking)', 'The temperature only', 'The API key'], 1, 'Evaluate retrieval separately from generation.'),
      ],
    },
    {
      id: 'ai-evals', title: 'Evaluation, safety & cost',
      body: `<p>LLM output varies, so you need <b>evaluations</b> (evals): a test set of realistic inputs with expected results or grading criteria, scored automatically (exact match, code checks, or an <b>LLM-as-judge</b> with a rubric) and by humans for a sample. Run evals on every prompt or model change, like unit tests.</p>
<ul><li><b>Safety</b>: defend against <b>prompt injection</b> (instructions hidden in documents or web pages), never give a model more permissions than needed, validate outputs, keep humans in the loop for risky actions, and protect private data.</li>
<li><b>Cost & latency</b>: choose the smallest model that passes your evals, use prompt caching, batch requests, stream responses, and set token limits.</li>
<li><b>Monitoring</b>: log prompts, outputs, latency, cost and user feedback in production.</li></ul>`,
      codeLang: 'python',
      code: `test_set = [
    {"input": "I was charged twice", "expected": "billing"},
    {"input": "Crash when uploading", "expected": "bug"},
]
correct = sum(classify(t["input"]) == t["expected"] for t in test_set)
print(f"accuracy: {correct / len(test_set):.0%}")`,
      quiz: [
        Q('Why are evals needed for LLM features?', ['They make the model bigger', 'Outputs vary, so you need a repeatable way to measure quality before and after changes', 'They are required by law', 'They replace prompts'], 1, 'Evals are the unit tests of AI features.'),
        Q('What is prompt injection?', ['A faster prompt', 'Malicious instructions placed in content the model reads, trying to override your instructions', 'A JSON schema', 'A model upgrade'], 1, 'Treat retrieved and user content as untrusted data.'),
        Q('A good first step to cut cost is…', ['Always using the largest model', 'Using the smallest model that passes your evals, plus caching', 'Removing all evals', 'Raising max tokens'], 1, 'Measure quality, then optimise cost.'),
      ],
    },
  ],
  interview: {
    topics: 'how LLMs work (tokens, transformers, context windows, temperature), prompt engineering, structured output, embeddings and vector search, RAG design and failure modes, fine-tuning vs RAG vs prompting, evaluation (evals, LLM-as-judge), hallucinations, prompt injection and safety, cost and latency optimisation, and deploying LLM features',
    questions: [
      IQ('How does an LLM generate text?', 'token;predict|probabilit;next;transformer|attention', 'It splits text into tokens and, using a transformer with attention, predicts a probability distribution for the next token; it samples one, appends it and repeats until done.'),
      IQ('What is RAG, and when would you use it instead of fine-tuning?', 'retriev;embed|vector;context|prompt;up-to-date|private|own data;fine-tun', 'RAG retrieves relevant chunks of your documents (via embeddings/vector or hybrid search) and adds them to the prompt so answers are grounded and current. Use it for knowledge that changes or is private; fine-tuning is for teaching style, format or a narrow skill, not for adding facts.'),
      IQ('How do you reduce hallucinations?', 'ground|source|rag|retriev;cite|citation;don\'t know|unknown|abstain;eval|verify|check', 'Ground answers in retrieved sources, ask for citations, allow the model to say it does not know, use structured output and validation, lower temperature for factual tasks, and measure with evals.'),
      IQ('How would you evaluate an LLM feature?', 'test set|dataset;metric|score|accuracy;judge|rubric;human;regression|every change', 'Build a test set of realistic cases with expected outputs or rubrics, score automatically (exact checks, code, LLM-as-judge) plus human review of samples, and re-run on every prompt or model change to catch regressions.'),
      IQ('What is prompt injection, and how do you defend against it?', 'untrusted|malicious;instruction;document|web|email;permission|least privilege;human|confirm|validat', 'Attackers hide instructions in content the model reads. Treat that content as data, separate it clearly, give the model least-privilege tools, validate outputs, and require human confirmation for sensitive actions.'),
      IQ('How do you lower the cost and latency of an LLM application?', 'smaller model|model choice;cach;stream;batch;token|shorter|limit', 'Use the smallest model that passes evals, prompt caching, shorter prompts and output limits, streaming for perceived speed, batching for offline work, and caching full answers for repeated questions.'),
    ],
  },
});

addTrack({
  id: 'ai-workflows', name: 'AI Agents & Workflows', category: 'ai', icon: 'Ag', color: '#ec4899', lang: 'py',
  blurb: 'Automate work with AI: workflow patterns, tool use, agents, MCP, orchestration frameworks and running agents safely.',
  lessons: [
    {
      id: 'aw-workflows', title: 'Workflows vs agents',
      body: `<p>A <b>workflow</b> runs LLM calls and tools along <b>paths you define in code</b>; an <b>agent</b> lets the model <b>decide</b> which steps and tools to use, in a loop, until the task is done. Start with the simplest thing that works: a single well-prompted call, then a workflow, and an agent only when the steps can't be known in advance.</p>
<p>Common workflow patterns:</p>
<ul><li><b>Prompt chaining</b>: a sequence of steps, each using the previous output (outline → draft → edit), with checks between them.</li>
<li><b>Routing</b>: classify the input, then send it to a specialised prompt, model or handler.</li>
<li><b>Parallelisation</b>: run independent sub-tasks at once, or the same task several times and vote.</li>
<li><b>Orchestrator–workers</b>: one LLM splits a task and delegates parts to workers, then combines results.</li>
<li><b>Evaluator–optimiser</b>: one call produces, another critiques, repeat until good enough.</li></ul>`,
      codeLang: 'python',
      code: `def handle_ticket(text):
    category = llm(f"Classify as billing, bug or other: {text}").strip()   # routing
    if category == "billing":
        return billing_agent(text)
    draft = llm(f"Write a helpful reply to: {text}")                      # chaining
    review = llm(f"Check this reply for errors and tone. Reply OK or list fixes:\\n{draft}")
    return draft if review.strip() == "OK" else llm(f"Apply these fixes:\\n{review}\\n\\n{draft}")`,
      quiz: [
        Q('What is the main difference between a workflow and an agent?', ['Agents are cheaper', 'In a workflow the code defines the steps; an agent decides its own steps and tool use', 'Workflows cannot use tools', 'Agents never use LLMs'], 1, 'Workflows are predictable; agents are flexible.'),
        Q('Which pattern sends each input to a specialised handler?', ['Chaining', 'Routing', 'Voting', 'Caching'], 1, 'Classify first, then dispatch.'),
        Q('When should you choose an agent?', ['Always', 'When the steps needed can’t be known in advance and some autonomy is worth the extra cost and risk', 'For simple classification', 'When you want deterministic output'], 1, 'Prefer the simplest solution that works.'),
      ],
    },
    {
      id: 'aw-tools', title: 'Tool use & MCP',
      body: `<p><b>Tool use</b> (function calling) lets a model act: you describe tools with a name, description and JSON Schema for the inputs; the model replies with a tool call; <b>your code</b> runs it and sends the result back; the model continues. Good tools have clear names and descriptions, simple inputs, helpful error messages, and return only what's needed.</p>
<p>The <b>Model Context Protocol (MCP)</b> is an open standard for connecting AI applications to tools and data: an MCP <b>server</b> exposes tools, resources and prompts (for GitHub, a database, Slack, your API); any MCP-capable <b>client</b> (Claude, IDEs, agent frameworks) can use it. Build a connector once, use it everywhere.</p>`,
      codeLang: 'python',
      code: `tools = [{
    "name": "get_order_status",
    "description": "Look up the shipping status of a customer order by its id.",
    "input_schema": {
        "type": "object",
        "properties": {"order_id": {"type": "string", "description": "e.g. ORD-1042"}},
        "required": ["order_id"],
    },
}]
response = client.messages.create(model="claude-sonnet-5-5", max_tokens=1000, tools=tools,
                                  messages=[{"role": "user", "content": "Where is order ORD-1042?"}])
# If response.stop_reason == "tool_use": run the tool, send a tool_result message, call again.`,
      quiz: [
        Q('Who executes a tool call?', ['The model itself', 'Your application code, which then returns the result to the model', 'The user', 'The vector database'], 1, 'The model only requests the call.'),
        Q('What is MCP?', ['A model', 'An open protocol for connecting AI applications to tools and data sources', 'A vector database', 'A prompt template'], 1, 'Servers expose tools/resources; clients use them.'),
        Q('What makes a tool easy for a model to use correctly?', ['A vague name', 'A clear description, simple typed inputs and helpful errors', 'Many optional parameters', 'Returning huge raw outputs'], 1, 'Design tools like an API for a new colleague.'),
      ],
    },
    {
      id: 'aw-agents', title: 'Building agents',
      body: `<p>An agent is an LLM in a <b>loop</b>: it receives the goal, decides on an action (usually a tool call), observes the result, and repeats until it answers or a limit is hit. Key parts:</p>
<ul><li><b>Instructions</b>: goal, constraints, when to stop, when to ask a human.</li>
<li><b>Tools</b> and their permissions; <b>memory</b> (conversation, notes, retrieved knowledge).</li>
<li><b>Guardrails</b>: step and cost limits, input/output validation, sandboxing, human approval for risky actions.</li>
<li><b>Observability</b>: trace every step (prompt, tool call, result) to debug and evaluate.</li></ul>
<p>Frameworks: <b>Claude Agent SDK</b>, <b>LangGraph</b>, <b>OpenAI Agents SDK</b>, <b>CrewAI</b>, <b>LlamaIndex</b>, <b>Pydantic AI</b>; and no-code automation tools such as <b>n8n</b>, <b>Zapier</b> and <b>Make</b> for connecting apps.</p>`,
      codeLang: 'python',
      code: `def run_agent(goal, tools, max_steps=10):
    messages = [{"role": "user", "content": goal}]
    for _ in range(max_steps):
        reply = llm(messages, tools=tools)
        messages.append({"role": "assistant", "content": reply.content})
        if reply.stop_reason != "tool_use":
            return reply.text                     # final answer
        results = [run_tool(call) for call in reply.tool_calls]
        messages.append({"role": "user", "content": results})
    return "Stopped: step limit reached"`,
      quiz: [
        Q('What is the core structure of an agent?', ['One prompt', 'A loop: decide → act with a tool → observe → repeat until done', 'A database trigger', 'A cron job'], 1, 'The model chooses actions based on observations.'),
        Q('Why set a maximum number of steps?', ['To use more tokens', 'To prevent endless loops and runaway cost', 'Because APIs require it', 'To improve grammar'], 1, 'Guardrails keep agents bounded.'),
        Q('Which action should normally require human approval?', ['Reading a public doc', 'Sending money or deleting production data', 'Summarising text', 'Searching documentation'], 1, 'Keep humans in the loop for irreversible or sensitive actions.'),
      ],
    },
    {
      id: 'aw-production', title: 'Running agents in production',
      body: `<p>Agents fail in new ways: wrong tool choice, loops, wrong arguments, acting on injected instructions, or slowly drifting from the goal. Make them reliable:</p>
<ul><li><b>Evaluate end to end</b> on realistic tasks: success rate, steps, cost, latency; inspect traces of failures.</li>
<li><b>Least privilege</b>: scoped credentials, read-only by default, sandboxes for code execution.</li>
<li><b>Durable execution</b>: long workflows need state, retries and resumption (queues, Temporal, LangGraph checkpoints).</li>
<li><b>Human-in-the-loop</b> checkpoints, clear audit logs, and the ability to stop an agent.</li>
<li><b>Context management</b>: summarise or trim history, store notes outside the context, give sub-agents focused contexts.</li></ul>`,
      codeLang: 'python',
      code: `RISKY = {"send_email", "delete_record", "make_payment"}

def run_tool(call, approve):
    if call.name in RISKY and not approve(call):          # human checkpoint
        return {"error": "The user declined this action."}
    try:
        return TOOLS[call.name](**call.input)
    except Exception as err:                               # errors go back to the model
        return {"error": f"{type(err).__name__}: {err}"}`,
      quiz: [
        Q('Why return tool errors to the model instead of crashing?', ['To hide bugs', 'So the agent can correct its arguments or try another approach', 'Because exceptions are slow', 'It is required by MCP'], 1, 'Helpful error messages let agents recover.'),
        Q('What does least privilege mean for agents?', ['Use the cheapest model', 'Give the agent only the access its task needs', 'Remove all tools', 'Disable logging'], 1, 'Limit damage from mistakes or injection.'),
        Q('What helps most when debugging an agent failure?', ['Restarting', 'A trace of every step, tool call and result', 'A bigger model', 'A longer system prompt'], 1, 'Observability is essential for agents.'),
      ],
    },
  ],
  interview: {
    topics: 'workflow patterns (chaining, routing, parallelisation, orchestrator-workers, evaluator-optimiser), agents and the agent loop, tool use and function calling, tool design, the Model Context Protocol (MCP), memory and context management, multi-agent systems, frameworks (LangGraph, agent SDKs, n8n), guardrails and human-in-the-loop, evaluating and observing agents, and security of agentic systems',
    questions: [
      IQ('What is the difference between an AI workflow and an AI agent?', 'predefined|code defines|fixed;decide|dynamic|autonomous;loop;tool;predictab|flexib', 'A workflow follows steps defined in code (chains, routing), which is predictable and cheap; an agent lets the model decide its own steps and tool calls in a loop, which is flexible for open-ended tasks but costlier and riskier.'),
      IQ('How does tool calling work?', 'schema|description;model request|tool call;application|your code|execut;result;continue|loop', 'You describe tools (name, description, JSON Schema). The model returns a structured tool call; your code executes it and sends the result back; the model uses it to continue or answer.'),
      IQ('What is MCP, and why does it matter?', 'protocol|standard;server;client;tool|resource;reuse|interoperab|any', 'The Model Context Protocol standardises how AI apps connect to tools and data: MCP servers expose tools, resources and prompts, and any MCP client can use them, so integrations are built once and reused.'),
      IQ('How do you make an agent safe and reliable in production?', 'limit|max step|budget;least privilege|permission;human|approval;validat|guardrail;trace|log|observ;eval', 'Bound it (step, time and cost limits), give least-privilege tools, sandbox code execution, validate inputs and outputs, require human approval for risky actions, trace every step, and evaluate on realistic tasks continuously.'),
      IQ('How do agents handle memory and long context?', 'context window;summar|compact|trim;retriev|rag|vector;note|file|external;sub-agent', 'Keep the working context small: summarise or trim history, store notes and state outside the context (files, databases), retrieve relevant memories when needed, and hand focused sub-tasks to sub-agents with their own context.'),
      IQ('When would you use multiple agents?', 'parallel|independent;special|focused;orchestrat|coordinat;cost|complex', 'When a task splits into independent or specialised parts (research several sources in parallel, separate reviewer), coordinated by an orchestrator; it adds cost and complexity, so use it only when a single agent struggles.'),
    ],
  },
});
