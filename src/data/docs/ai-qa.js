// AI Engineering and AI Agents & Workflows interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('ai-engineering', 'AI & ML fundamentals', [
  QA(B, 'What is the difference between AI, machine learning, deep learning and generative AI?',
    `<p><b>AI</b> is the broad goal of making computers perform tasks that seem to need intelligence. <b>Machine learning</b> is a subset where systems learn patterns from data instead of following hand-written rules. <b>Deep learning</b> is ML with many-layered neural networks. <b>Generative AI</b> uses (mostly deep learning) models to create new content: text, images, audio, code. LLMs are generative deep-learning models for language.</p>`),
  QA(B, 'What is the difference between supervised, unsupervised and reinforcement learning?',
    `<p><b>Supervised</b>: learn from labelled examples to predict labels (classification) or numbers (regression). <b>Unsupervised</b>: find structure without labels (clustering, dimensionality reduction). <b>Reinforcement learning</b>: an agent learns actions that maximise reward through trial and error; RL from human or AI feedback is used to make LLMs helpful and safe.</p>`),
  QA(B, 'What are overfitting and underfitting, and how do you detect them?',
    `<p><b>Overfitting</b>: the model memorises the training data (including noise) and performs poorly on new data: training error low, validation error high. <b>Underfitting</b>: the model is too simple to capture the pattern: both errors high. Detect by comparing training and validation/test performance. Fix overfitting with more data, regularisation, simpler models, dropout or early stopping; fix underfitting with a more expressive model or better features.</p>`),
  QA(I, 'What is gradient descent?',
    `<p>An optimisation method for training: compute the loss (error) on the data, compute the gradient (how the loss changes with each parameter), and move every parameter a small step (the <b>learning rate</b>) in the direction that reduces the loss. Repeat many times. Variants include stochastic/mini-batch gradient descent and Adam. Neural networks compute gradients with <b>backpropagation</b>.</p>`),
  QA(I, 'Explain the transformer architecture and self-attention in simple terms.',
    `<p>A transformer processes all tokens of a sequence in parallel. Each token is embedded as a vector with position information. In <b>self-attention</b>, each token creates a query, and compares it with the keys of all other tokens; the scores (softmax-normalised) decide how much of each token's value to mix into its new representation, so each token's meaning is informed by context. Multiple attention heads and stacked layers (with feed-forward networks) build rich representations. Decoder-only LLMs use causal attention (a token only sees earlier tokens) and predict the next token.</p>`),
  QA(B, 'What is the difference between training and inference?',
    `<p><b>Training</b> adjusts a model's parameters using data and is expensive (large GPU clusters, weeks for big models). <b>Inference</b> uses the trained model to produce outputs for new inputs; for LLMs this is what an API call does, and its cost scales with tokens processed and generated.</p>`),
]);

addQA('ai-engineering', 'LLMs & prompting', [
  QA(B, 'What is a token, and why does it matter?',
    `<p>The unit of text an LLM reads and writes: a word or word piece (about 4 characters of English on average). Context windows, output limits, latency and pricing are all measured in tokens, so token counts drive cost and what fits in a request. Non-English text and code usually need more tokens per word.</p>`),
  QA(B, 'What is a context window, and what happens when you exceed it?',
    `<p>The maximum number of tokens (prompt + conversation + output) a model can process in one request. Exceeding it causes an error or truncation, so applications must manage context: trim or summarise old messages, retrieve only relevant documents (RAG), and keep prompts concise. Very long contexts also cost more and can reduce how well the model uses details.</p>`),
  QA(B, 'What do temperature and top_p control?',
    `<p>Sampling randomness. <b>Temperature</b> scales the token probabilities: low values make output focused and repeatable (extraction, classification, code); higher values make it more diverse (brainstorming). <b>top_p</b> (nucleus sampling) samples only from the smallest set of tokens whose probabilities add up to p. Usually tune one, not both.</p>`),
  QA(B, 'What makes a good prompt?',
    `<p>Clear, specific instructions with the goal and why it matters; relevant context; the desired output format and length; examples of good output; constraints and what to do in edge cases (e.g. "if the information isn't in the document, say so"); clear separation of instructions and data (tags or headings). Then test it on real examples and iterate.</p>`),
  QA(I, 'What are few-shot prompting and chain-of-thought prompting?',
    `<p><b>Few-shot</b>: include a few input→output examples in the prompt so the model copies the format and judgement; choose diverse examples, including edge cases. <b>Chain of thought</b>: ask the model to reason step by step before giving the final answer (often in separate tags), which improves accuracy on multi-step problems. Many current models have built-in "thinking" modes that do this.</p>`),
  QA(I, 'How do you get reliable structured output (JSON) from an LLM?',
    `<p>Describe the schema clearly with an example, or better, use the API's structured-output/JSON-schema feature or a tool definition whose input schema is the desired shape. Always parse and validate in code (e.g. Pydantic), use enums for categories, and on validation failure retry with the error message. Keep temperature low for extraction.</p>`),
  QA(I, 'What is the system prompt, and what belongs in it?',
    `<p>Instructions that apply to the whole conversation: the assistant's role, audience, tone, rules and constraints, output format, tool-usage guidance and safety boundaries. User-specific data and per-request instructions usually go in user messages. Keep it well-structured, version it, and test changes with evals.</p>`),
  QA(A, 'How would you choose between models for a feature?',
    `<p>Define the task and success criteria, build an eval set, and test several models on quality, latency and cost. Choose the cheapest model that meets the bar, consider routing (small model for easy cases, larger for hard ones), and weigh non-functional needs: data privacy and residency (maybe open-weight or cloud-hosted models), context length, multimodal input, tool-use reliability, rate limits and vendor lock-in (abstract the provider behind your own interface).</p>`),
]);

addQA('ai-engineering', 'Embeddings & RAG', [
  QA(B, 'What are embeddings?',
    `<p>Vectors of numbers produced by an embedding model so that texts (or images) with similar meaning have similar vectors. Similarity is typically measured with cosine similarity or dot product. Used for semantic search, RAG, recommendations, clustering, deduplication and classification.</p>`),
  QA(B, 'What is RAG, and why is it used?',
    `<p>Retrieval-augmented generation: at question time, retrieve relevant chunks from your documents (via vector, keyword or hybrid search) and include them in the prompt, instructing the model to answer from them and cite sources. It gives models access to private and up-to-date knowledge without retraining, reduces hallucinations, and enables citations and access control.</p>`),
  QA(I, 'Walk through how you would build a RAG system for company documents.',
    `<p><b>Ingestion</b>: load documents (PDF, HTML, wiki), clean them, split into chunks along natural boundaries (200–1,000 tokens, with overlap), attach metadata (source, title, date, permissions), embed, and store in a vector database; re-index when documents change. <b>Query</b>: optionally rewrite the question, retrieve with hybrid search and permission filters, re-rank the top results, build a prompt with the chunks in tags, and ask the model to answer only from them with citations, saying when the answer isn't there. <b>Quality</b>: an eval set measuring retrieval (recall@k) and answers (correctness, groundedness), plus logging and user feedback.</p>`),
  QA(I, 'What is chunking, and how do you choose a chunk size?',
    `<p>Splitting documents into pieces for embedding and retrieval. Too large: chunks mix topics and match questions poorly, and waste context. Too small: chunks lose context. Start around 300–800 tokens with 10–20% overlap, split on headings/paragraphs, keep metadata, and tune using retrieval evals. Techniques like adding the document title or a summary to each chunk improve retrieval.</p>`),
  QA(I, 'What is hybrid search, and what is re-ranking?',
    `<p><b>Hybrid search</b> combines keyword search (BM25, good for exact terms like product codes and names) with vector search (good for meaning), merging the results (e.g. reciprocal rank fusion). <b>Re-ranking</b> takes the top N candidates and re-orders them with a more precise but slower model (a cross-encoder or an LLM) that looks at the question and each chunk together, so the best chunks end up in the prompt.</p>`),
  QA(A, 'Your RAG chatbot gives wrong answers. How do you debug it?',
    `<p>Separate retrieval from generation. Using failing examples, check whether the right chunk was retrieved: if not, fix ingestion (parsing, chunking), add hybrid search, query rewriting, metadata filters or re-ranking, or improve embeddings. If the right chunk was retrieved but the answer is wrong, fix the prompt (answer only from context, cite, admit unknowns), reduce noise (fewer, better chunks), or use a stronger model. Add the cases to an eval set and measure recall@k and answer quality before and after each change.</p>`),
  QA(A, 'When would you fine-tune a model instead of using RAG or prompting?',
    `<p>Fine-tune when you need a consistent style, format or behaviour that prompting can't reliably achieve, a narrow specialised skill, or to make a smaller, cheaper, faster model match a larger one on one task (distillation). Use RAG for knowledge, especially knowledge that changes or must be cited. Fine-tuning needs high-quality examples (hundreds to thousands), evals, and retraining when things change; parameter-efficient methods (LoRA) reduce cost.</p>`),
  QA(I, 'What is a vector database, and do you always need one?',
    `<p>A database optimised for storing embeddings and finding nearest neighbours quickly using approximate indexes (HNSW, IVF), with metadata filtering. Examples: pgvector, Pinecone, Qdrant, Weaviate, Chroma, Milvus. You don't always need a separate one: for modest data, pgvector in your existing Postgres or an in-memory index is often enough; for small, static document sets, long-context prompting may be simpler.</p>`),
]);

addQA('ai-engineering', 'Evaluation, safety & production', [
  QA(I, 'How do you evaluate an LLM application?',
    `<p>Create an eval set of realistic and edge-case inputs with expected outputs or grading rubrics. Grade with code where possible (exact match, schema validity, tests), with LLM-as-judge for open-ended quality (validated against human labels), and with periodic human review. Track metrics per version, run evals in CI on every prompt/model change, and add production failures to the set. Monitor real usage with feedback and logging.</p>`),
  QA(I, 'What is LLM-as-a-judge, and what are its pitfalls?',
    `<p>Using an LLM to grade outputs against a rubric (correctness, groundedness, tone), ideally returning a reason and a score. It scales better than humans. Pitfalls: position and length bias, preference for its own style, inconsistency, and vague rubrics. Mitigate with specific rubrics, binary or small scales, reference answers, randomised order in comparisons, and calibration against human-labelled samples.</p>`),
  QA(B, 'What are hallucinations, and how do you reduce them?',
    `<p>Outputs that are fluent but false or unsupported. Reduce them by grounding answers in retrieved sources (RAG), requiring citations, allowing "I don't know", lowering temperature for factual tasks, using structured output with validation, breaking tasks into steps, verifying claims with tools or a second check, and measuring with evals.</p>`),
  QA(I, 'What is prompt injection, and how do you mitigate it?',
    `<p>An attack where instructions hidden in user input or in content the model processes (web pages, emails, documents, tool results) try to override the system's instructions, e.g. to leak data or trigger actions. No filter is perfect, so design for containment: separate and label untrusted content, give the model least-privilege tools, require human confirmation for sensitive actions, validate outputs and tool arguments, restrict outbound data paths, and monitor for anomalies.</p>`),
  QA(I, 'How do you reduce the cost and latency of an LLM feature?',
    `<p>Cost: smallest adequate model (measured by evals), routing, prompt caching for repeated long prefixes, shorter prompts and fewer retrieved chunks, output token limits, batch APIs for offline jobs, caching answers. Latency: streaming, smaller/faster models, parallel calls, fewer sequential steps, and pre-computation. Track tokens and cost per request and feature.</p>`),
  QA(A, 'How would you deploy and operate an LLM feature in production?',
    `<p>Call models from the back end through an abstraction layer (switch providers/models), keep keys in a secret manager, add timeouts, retries with backoff and fallbacks, rate limits and per-user budgets. Version prompts and run evals in CI; roll out gradually with A/B tests and a kill switch. Log prompts, outputs, latency, tokens, cost, errors and feedback with privacy controls (PII masking, retention policies), and build dashboards and alerts on quality and cost.</p>`),
  QA(I, 'What privacy and responsible-AI concerns should you consider?',
    `<p>Minimise personal data sent to models; check provider data-retention and training policies; mask or redact PII; enforce access control in retrieval; disclose AI use to users; test for bias and harmful outputs; keep humans in the loop for consequential decisions; and comply with regulations (GDPR, the EU AI Act, sector rules).</p>`),
]);

addQA('ai-workflows', 'Workflows & patterns', [
  QA(B, 'What is the difference between an AI workflow and an AI agent?',
    `<p>In a <b>workflow</b>, code defines the sequence of LLM calls and tool steps (predictable, cheaper, easier to test). In an <b>agent</b>, the model decides at runtime which tools to call and when it is done, looping on observations (flexible for open-ended tasks, but more expensive, variable and risky). Start with the simplest approach that works.</p>`),
  QA(I, 'Describe common agentic workflow patterns.',
    `<p><b>Prompt chaining</b> (fixed sequential steps with checks), <b>routing</b> (classify then dispatch to specialised handlers/models), <b>parallelisation</b> (sectioning independent sub-tasks, or voting), <b>orchestrator–workers</b> (an LLM breaks down a task dynamically and delegates), and <b>evaluator–optimiser</b> (generate, critique against criteria, revise in a loop). Agents add autonomous tool use in a loop.</p>`),
  QA(I, 'When is prompt chaining better than one big prompt?',
    `<p>When the task has distinct stages (outline → draft → edit; extract → validate → transform), when intermediate outputs should be checked or stored, or when one prompt becomes unreliable. Each step is simpler and testable, and gates can stop bad runs early. Trade-offs: more latency and calls, and errors can propagate without checks.</p>`),
  QA(I, 'How does routing save cost and improve quality?',
    `<p>A cheap classifier (small model or rules) sorts requests, so easy ones go to cheap models or canned flows and hard ones to capable models, and each handler can use a focused prompt and tools. Evaluate the router itself, since misroutes hurt quality, and add a fallback or escalation path.</p>`),
  QA(A, 'How would you automate a business process with AI, end to end?',
    `<p>Map the process and decide which steps need judgement (LLM) versus deterministic code. Build it as a workflow: a trigger (email, form, schedule, webhook), steps (extract with structured output, classify, retrieve context, draft), validation and business rules, human approval where risk is high, then actions (update systems, notify). Add retries, idempotency and state persistence, logging and evals; measure accuracy and time saved; roll out gradually. Tools: code plus a queue, or n8n/Zapier/Make for simpler integrations.</p>`),
]);

addQA('ai-workflows', 'Tools, agents & MCP', [
  QA(B, 'How does tool calling (function calling) work?',
    `<p>You give the model tool definitions (name, description, JSON Schema for inputs). The model may respond with a structured tool call instead of text; your application validates and executes it, then returns the result in the next message; the model continues until it produces a final answer. The model never runs code itself.</p>`),
  QA(I, 'What makes a well-designed tool for an LLM?',
    `<p>A clear name and description (what it does, when to use it, what it returns), few simple typed parameters with examples, concise and relevant results (paginate or filter large data), actionable error messages, idempotency where possible, and the narrowest permissions needed. Prefer a few higher-level tools that match tasks over many thin API wrappers. Test tools by watching how agents actually call them.</p>`),
  QA(B, 'What is an agent loop (ReAct)?',
    `<p>The model receives a goal, reasons about what to do, calls a tool (act), receives the result (observe), and repeats until it can answer. Stop conditions include a final answer, step/time/cost limits, or needing human input. ReAct = interleaving reasoning and acting.</p>`),
  QA(I, 'What is MCP (Model Context Protocol)?',
    `<p>An open standard for connecting AI applications (clients) to external capabilities (servers). Servers expose <b>tools</b> (actions), <b>resources</b> (data) and <b>prompts</b> (templates) over JSON-RPC via stdio (local) or Streamable HTTP (remote, with OAuth). It replaces one-off integrations: build an MCP server once and any compatible client (chat apps, IDEs, agent frameworks) can use it. Only connect servers you trust.</p>`),
  QA(I, 'How do agents manage memory and long contexts?',
    `<p>Short-term memory is the conversation, managed by trimming, summarising (compaction) and clearing old tool results. Long-term memory is stored outside the model (files, notes, databases, vector stores) and retrieved when relevant. Sub-agents get isolated contexts for focused tasks and return only results. Good context engineering means putting the smallest set of high-signal information in front of the model.</p>`),
  QA(A, 'When would you use a multi-agent system, and what are the trade-offs?',
    `<p>When work parallelises (researching many sources at once), benefits from separate contexts (specialists that would otherwise overflow one context), or needs independent review. An orchestrator delegates to sub-agents and synthesises. Trade-offs: many more tokens and cost, coordination and hand-off bugs, harder debugging and evaluation. Use a single agent with good tools unless measurements show multi-agent helps.</p>`),
  QA(I, 'Compare agent frameworks such as LangGraph, the Claude Agent SDK and n8n.',
    `<p><b>LangGraph</b> models workflows/agents as a state graph with explicit control flow, checkpoints and human-in-the-loop: good for complex, durable flows in code. The <b>Claude Agent SDK</b> provides a ready agent harness (tool loop, file/shell/web tools, sub-agents, MCP, permissions, context management): good for capable autonomous agents. <b>n8n</b> (and Zapier/Make) is visual, trigger-based automation with many app integrations and AI nodes: good for business workflows and non-developers. Whatever you pick, make prompts and tool calls observable.</p>`),
]);

addQA('ai-workflows', 'Reliability & safety of agents', [
  QA(I, 'How do you make an AI agent reliable?',
    `<p>Clear instructions and stopping criteria, well-designed tools with good errors, limits on steps/time/cost, validation of tool arguments and outputs, planning and self-checking (e.g. run tests), context management, retries for transient failures, durable state for long tasks, and continuous evaluation on realistic tasks with traces to diagnose failures.</p>`),
  QA(I, 'What guardrails would you put around an agent that can take actions?',
    `<p>Least-privilege credentials and tool allow-lists; sandboxed execution and restricted file/network access; human approval for irreversible or sensitive actions (payments, external emails, deletions, deploys); budgets and rate limits; input and output validation (schemas, policies, PII filters); treating external content as untrusted (prompt injection); audit logs; and the ability to pause or stop.</p>`),
  QA(A, 'How do you evaluate an agent?',
    `<p>Build realistic tasks with verifiable outcomes (state checks, tests, graded answers), run each several times (agents are non-deterministic), and measure success rate, steps, tool errors, latency and cost. Also evaluate components: tool selection, argument accuracy, retrieval. Read traces of failures, fix tools/prompts, and keep the suite as a regression test. Combine automated graders with human review.</p>`),
  QA(A, 'How do you run long-running agent workflows in production?',
    `<p>Use durable execution: persist state after each step (database, workflow engines like Temporal, LangGraph checkpoints, queues) so runs resume after crashes; make steps idempotent with keys; run asynchronously with progress updates and notifications; support human approval pauses; version prompts, tools and models; trace and monitor; and set timeouts and budgets per run.</p>`),
  QA(I, 'How does prompt injection affect agents differently from chatbots?',
    `<p>A chatbot that's injected may say something wrong; an agent with tools may <b>do</b> something harmful: exfiltrate data, send messages, modify records. Any content an agent reads (web pages, emails, files, tool results, MCP server descriptions) can carry instructions. Mitigate by limiting tools and permissions, isolating untrusted content, requiring confirmation for sensitive actions, restricting where data can be sent, and monitoring behaviour.</p>`),
]);
})();
