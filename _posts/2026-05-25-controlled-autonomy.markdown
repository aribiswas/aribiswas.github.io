---
layout: post
title: "Controlled Autonomy"
subtitle: "Designing the loop around the model"
excerpt: "Most production agent failures are better explained by the loop around the model than the model itself. A control engineer's view of what it takes to build LLM agents that hold up: observable loops, bounded tool surfaces, and explicit escalation."
seo_title: "Controlled Autonomy: Designing the Loop Around AI Agents"
seo_description: "Most AI agent failures live in the loop around the model. What control engineering teaches about replanning, monitoring and tool design."
tags:
  [
    ai-agents,
    llm,
    control-theory,
    systems-engineering,
    observability,
    evaluation,
    robotics,
    aerospace,
  ]
thumbnail-img: assets/2026-05-25-controlled-autonomy/thumb.jpg
share-img: assets/2026-05-25-controlled-autonomy/share.jpg
date: 2026-05-25 08:32:06 -0400
canonical_url: https://aribiswas.substack.com/p/controlled-autonomy
sitemap: false
---

_First published on [Substack](https://aribiswas.substack.com/p/controlled-autonomy)._

An auto-tuning agent brings up a new fixture. The PID error won't shrink, so the agent bumps the integral gain. Still nothing. It bumps it again. By the fifth iteration the actuator is jammed against its mechanical stop. The error has gone quiet because nothing is moving. The agent reports back that the tuning has converged. The fixture is bent because the loop had no way to ask, between adjustments, whether the plant was still responding.

This is the moment AI agents have reached, and the older engineering disciplines have already been here. Aerospace learned, the expensive way, that an aircraft is not its engine. You could have the most beautiful turbofan in the world and still lose the airframe because the engine, the controls, the fuel system, and the pilot weren't designed as one thing.

Agents are about to repeat that arc. Most of the rediscovery is happening from scratch.

So: *the LLM is not the agent system. The agent system is the loop around the LLM*, and most production failures live in that loop. Weak observability. Brittle retries. Escalation paths that don't exist. Tool surfaces that don't actually cover the goals you've set. The model is one component inside a runtime that decides what to do next, and the runtime is where the wheels usually come off.

If you're an engineer from controls, robotics, automotive, or aerospace just starting to build with LLMs, you already have most of the right instincts. The agent literature mostly hides this from you behind unfamiliar vocabulary. I'm not trying to force agents into control theory. I'm trying to translate a few hard-won systems habits into a domain that badly needs them. The frame I'll use is controlled autonomy.

## Controlled autonomy isn't a slogan

The phrase is overloaded enough that I want to pin down what I mean. An agent is operating under controlled autonomy when its state is observable, its action surface is bounded, it has an explicit path to escalate when it should, and a human can preempt it at any time. Drop any of those and the term stops meaning anything useful.

This is a different question from levels of autonomy, which are about how much the machine does on its own. Controlled autonomy is about how the loop is engineered. It's also different from shared autonomy in assistive robotics, where the human co-executes a physical task with the system. The control here is loop control, not motion control. If you find yourself picturing two hands on the same yoke, you've drifted into the wrong analogy.

In production this shows up as an agent runtime: a state machine or graph that manages context, tool calls, permissions, retries, checkpoints, escalation. The LLM lives inside it as one component. Whether the runtime is LangGraph, the OpenAI Agents SDK, a Temporal workflow, or something hand-rolled, the engineering instinct doesn't change. The tools and permissions decide what the agent can actually do. The traces are where you figure out what it did. Replanning is what turns execution from a script into a loop.

One caveat that's worth saying out loud. Agents are not control systems. The guarantees that come with linear or smooth nonlinear dynamics don't transfer to LLM agents. Controllability proofs, Lyapunov stability, observer convergence: none of that comes along for the ride. What transfers is the engineering posture. *Borrow the habits, not the theorems.*

## Most agents are open loops pretending otherwise

The oldest distinction in control is the right place to start. An open-loop controller computes a plan and executes it without looking at the output. The agent equivalent is plan-then-execute: an LLM produces a multi-step plan, the runtime dispatches every step, and whatever falls out is the answer. It works for toy tasks. It breaks the moment reality disagrees with the plan, which in production is most of the time.

![Open loop vs closed loop: plan-then-execute on the left running into the wall of reality; act-observe-replan cycling on the right.](/assets/2026-05-25-controlled-autonomy/open-vs-closed-loop.jpg)

Closed loops observe and adjust. A lot of the agent architectures that actually work have a receding-horizon feel: act, observe, replan, avoid committing too far ahead. [Voyager](https://arxiv.org/abs/2305.16291), [ReAct](https://arxiv.org/abs/2210.03629), [Tree of Thoughts](https://arxiv.org/abs/2305.10601), and [LATS](https://arxiv.org/abs/2310.04406) are variations on horizon length, branching factor, and how aggressively the system throws old plans away. Nobody who built them would call them Model Predictive Control, and they aren't, but the structural intuition rhymes. [LLMPC](https://arxiv.org/html/2501.02486v1) takes a direct swing at making the connection literal.

In practice, the distinction that earns its keep is retry versus replan. Retry is doing the same thing again and hoping the environment changed in your favor. Replan is using what you just observed to decide what to do next.

The auto-tuning failure from the opening is a retry failure dressed up as something cleverer. The agent had one move, bump the gain, and it kept reaching for it. Each time the error didn't shrink, the conclusion was the same: try harder. Nothing in the loop asked the question a controls engineer would have asked at iteration three: is the plant still responding to me at all? Once the actuator hit its stop, it wasn't, and every gain bump after that was landing on a plant that no longer looked like the one the agent thought it was tuning. Closing that loop, so each new observation actually updates the agent's picture of what's happening instead of being appended to a frustrated stack of context, is one of the cheapest reliability upgrades available. Most production agents skip it.

Classical MPC has a plant model with closed-form dynamics. Agents don't. The shape transfers; the math underneath does not, at least not yet.

## Eval and monitoring keep solving the same problem twice

In control, when you can't directly measure the state of a system, you build an observer. A Kalman filter, a particle filter, whatever fits your noise profile and your budget. The discipline is sequential. Decide what state you care about. Pick channels that measure it. Fuse them. Deploy.

Eval and monitoring should be doing the same thing in the same order, and they usually aren't. The theorems don't follow you over (LLM agents have no plant model in any usable sense), but the design discipline does. What I keep seeing is teams that build offline evals and online monitoring as two separate disciplines, by two different people, against two different definitions of correctness. The eval suite says the agent is 92% accurate on a curated benchmark. But in production, the team keeps receiving incident reports the benchmark never caught. A bigger benchmark won't fix it. Treating both as the same observer, one estimator deployed at two points in time against the same definition of the state you care about, will.

So: what state is worth estimating? Five operational layers usually matter more than mechanistic ones:

- What the agent is actually trying to do right now, which has a habit of drifting from what you assigned.
- What it assumes is true about the world, which may include things that aren't.
- Whether it's making any progress at all; twelve tool calls deep with the plan unchanged for six is a signal even if every individual call returned a clean 200.
- Whether it has what it needs (tools, context, permissions) to actually finish the task, or whether it's improvising around a gap.
- Risk: how close it is to a boundary you don't want it crossing.

Activation-level probes (sparse autoencoders, persona vectors, linear probes) are real and worth watching, but they're rarely the first row of a production observability strategy. Start with the operational five.

For each dimension you care about, pick a few channels at different latencies and costs. Some run offline on a curated set every release; that's your eval suite. Some run online on every trace; that's your monitoring. One observer, deployed twice. The plumbing is mostly a solved problem now: [OpenTelemetry](https://opentelemetry.io) with [OpenInference](https://github.com/Arize-ai/openinference) conventions handles tracing, and tools like [LangSmith](https://www.langchain.com/langsmith) wrap eval and observability on top.

![Eval and monitoring feeding into a single shared observer, both producing the same state estimate.](/assets/2026-05-25-controlled-autonomy/observer-deployed-twice.jpg)

The artifact I keep coming back to is a one-page hidden-state map, in version control, answering six questions: what state are we estimating, what signals measure it, what runs offline, what runs online, what triggers escalation, who owns the signal. A toy example: a dimension called `plant_responsive`, with an offline eval over a curated set of stuck-plant scenarios (saturated actuator, disconnected sensor, hysteresis edge), an online check on whether the plant is still responding to the agent's inputs at all, and a trace-level probe that fires when the agent has made the third identical adjustment without the error moving. Three channels, three latencies, one estimate. If you can't put that page together for your agent, what you have is logs, not an observability discipline.

## No prompt fixes an unreachable goal

In control theory a system is uncontrollable if no input sequence can drive it to certain states. The actuators just can't get the system to where the goal is. The controller's cleverness is irrelevant. For agents, the cleaner word is reachability, and it maps directly onto tool surface design.

If your agent's tools don't, in combination, expose the operations a goal needs, no amount of prompt engineering will get you there. The failure looks like a model problem. It isn't. The goal sits outside the reachable set. The fix is a tool that exposes the missing operation.

I see this in customer-support agents constantly. Picture one that's asked to "resolve a billing dispute." Its tools include read-only access to billing records, the ability to send templated emails, and an "open ticket" function. It cannot issue a refund. So it loops: pulls the record, drafts an email, opens a ticket, drafts another email, opens another ticket. The model isn't confused. The reachable set, given that tool surface, doesn't contain "resolved dispute." No prompt fixes that.

For any tool surface you're shipping, the practical questions are these. Which goals are reachable today and which aren't? Which sequences of tools (that an agent could plausibly discover at runtime) expand the reachable set in useful ways? And which tools introduce states the user can't undo, destructive operations with no inverse?

There's a related pattern worth borrowing. The safety filter, sometimes called a [simplex architecture](https://ieeexplore.ieee.org/document/931215), is standard in aerospace and automotive run-time assurance. A primary controller proposes actions. A verifier checks each one against a safety contract. Unsafe actions get clamped, or replaced by a certified fallback. The same shape fits agent tool calls almost without modification. The LLM proposes, a verifier checks the call against a contract (schema, scope, blast radius), and only verified calls go through. Verifying the model itself is intractable. Verifying what crosses a specific boundary is feasible, and feasible is what matters.

Classical controllability proofs use the dynamics matrices of a linear system, and there's no such matrix here. Tool-surface reachability is empirical and combinatorial. So you measure it. Run coverage audits. Track which goals the agent routinely fails to deliver. That's the practical substitute for a proof.

## Where the borrowing stops paying off

Control theory is the most useful borrowed frame I know for agent engineering. It is not enough on its own.

Classical control assumes continuous state with bounded derivatives. Agent state is discrete and non-smooth. A single token can flip the whole trajectory.

You can't inspect an LLM the way you inspect a PID gain or an LQR matrix. Mechanistic interpretability is making real progress, but for the purposes of building with the thing today, the model is closer to a black-box plant whose own behavior you also have to estimate.

Control systems have a specified objective. Agents get deployed against fuzzy, multi-stakeholder objectives that drift week to week. Designing the reward signal is less a math exercise than an ongoing negotiation with stakeholders.

We can write safety contracts at output boundaries: schemas, validators, classifiers. We cannot write a Lyapunov function for the agent, a global certificate that the behavior stays safe. Whatever verification you can do is real but local. It lives at boundaries, not over the system as a whole.

## What to take into Monday

Five things that have done the most for the teams I've watched, if you don't know where to start.

- *Instrument before you scale.* Decide what hidden state you care about, and what channels you'll use to estimate it, before tuning prompts or swapping models. A trace that doesn't help you estimate the state of the system isn't doing observability work; it's filling disk.

- *Replan rather than retry.* After every step, the question should be "given what I now know, what should happen next," not "should I try that again." Most agent reliability work comes down to making the first question impossible to skip.

- *Audit tool-surface reachability.* For each class of goal the agent is supposed to handle, write down the tool calls a competent human would use. Check that your surface admits the sequence. Where it doesn't, you have a reachability gap, and no amount of model tuning will close it.

- *Add watchdogs.* Cheap heuristics that catch non-progress (twelve tool calls deep, six without a plan change) and force a replan or an escalation. Aerospace readers will recognize this as a flight-mode timer that fires when the inner loop hasn't converged.

- *Maintain a hidden-state map.* One artifact in version control, listing what hidden state you measure, how, at what cost, and who owns it. On every team I've watched do this, putting that page together has done more for reliability than any model upgrade in the same quarter.

## What gets interesting from here

If your background is in control, robotics, aerospace, or automotive, you have a real advantage in this market. A lot of agent builders are reaching for these concepts from scratch.

A few directions worth watching, roughly in increasing order of speculation.

Observer and probe design for agent hidden state is the most underbuilt corner of applied agent engineering right now. Decades of state-estimation discipline are sitting there, waiting to be translated into a domain that hasn't seen it.

World models and MPC-style architectures for agents aren't in production at scale yet, but the patterns will look familiar to anyone who has worked on receding-horizon control.

Reachability analysis of tool surfaces is barely developed. Whoever builds a credible methodology here owns a category.

Eval frameworks that explicitly target hidden state, layer by layer, may give the teams that build them a real diagnostic advantage.

Formal verification adapted for non-smooth agent dynamics is harder still. The neuro-symbolic shape, where the model generates and formal methods certify at the boundary, is where decades of run-time assurance experience start to pay back.

The verification-boundary piece deserves its own post. We can't verify the LLM. We can verify what crosses specific boundaries (outputs, plans, tool calls against contracts), and that's enough to do real engineering even when it falls short of a global proof.

What aerospace learned the expensive way is sitting there, essentially for free. Most teams won't take it. *That's the actual opportunity.*

## Further reading

A few useful references behind this framing:

- [ReAct](https://arxiv.org/abs/2210.03629): the cleanest starting point for agents that interleave reasoning, action, and observation.
- [Tree of Thoughts](https://arxiv.org/abs/2305.10601) and [LATS](https://arxiv.org/abs/2310.04406): useful precedents for branching, backtracking, and search over reasoning and action trajectories.
- [Voyager](https://arxiv.org/abs/2305.16291): a good example of an agent that learns through environment feedback, self-verification, and a growing skill library.
- [LLMPC](https://arxiv.org/html/2501.02486v1): a direct attempt to connect LLM planning with model-predictive-control-style thinking.
- [OpenTelemetry](https://opentelemetry.io), [OpenInference](https://github.com/Arize-ai/openinference), and [LangSmith](https://www.langchain.com/langsmith): practical references for tracing, observability, and eval infrastructure.
- [Simplex Architecture](https://ieeexplore.ieee.org/document/931215): the classic runtime-assurance pattern behind the "LLM proposes, verifier gates" framing.

If you only read three, read ReAct, Simplex, and one observability reference close to your team's stack. They cover the three places this post argues the engineering actually lives: the loop, the boundary, and the observer.
