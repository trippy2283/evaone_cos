"""
Modular AI provider layer. For MVP, uses a deterministic mock that produces
realistic executive-style responses. Future providers (OpenAI, Anthropic, Gemini)
can be added by implementing the same `generate` interface.
"""
import random

ROLE_PROFILES = {
    "CEO": {
        "title": "Chief Executive Officer",
        "lens": "vision, strategy, and growth",
        "tone": "decisive and forward-looking",
    },
    "COO": {
        "title": "Chief Operating Officer",
        "lens": "operations, execution, and efficiency",
        "tone": "pragmatic and process-driven",
    },
    "CFO": {
        "title": "Chief Financial Officer",
        "lens": "financials, runway, and ROI",
        "tone": "analytical and risk-aware",
    },
    "CTO": {
        "title": "Chief Technology Officer",
        "lens": "engineering, scalability, and tech debt",
        "tone": "technical and systems-minded",
    },
    "CMO": {
        "title": "Chief Marketing Officer",
        "lens": "brand, positioning, and customer acquisition",
        "tone": "narrative-driven and growth-focused",
    },
}

ROLE_RESPONSE_TEMPLATES = {
    "CEO": [
        "From a strategic vantage, the core question here is whether this aligns with your 12-month vision. {q_short} I'd anchor the decision in three lenses: (1) market timing — is this a wave you're catching early; (2) competitive moat — does this widen your defensibility; (3) team energy — does it concentrate or scatter focus. My recommendation: commit decisively if 2 of 3 are a clear yes, otherwise defer and stay opportunistic.",
        "Big-picture: this is a decision that compounds. {q_short} I'd frame it as a bet on optionality. The downside is bounded if you scope a 30-day prototype with measurable signal. The upside is meaningful if it opens an adjacent category. Move fast, instrument heavily, and set a kill criterion in advance.",
    ],
    "COO": [
        "Operationally, the question becomes: what's the smallest unit of execution that proves the thesis? {q_short} I'd recommend a two-week sprint with a single owner, daily standups, and a clear definition of done. Avoid scope creep — anything not on the critical path gets parked.",
        "Process-wise, three things matter: (1) clear ownership — one DRI, no committees; (2) cadence — weekly review with metrics on the wall; (3) handoff hygiene — every dependency documented. {q_short} If you can't name the owner in 24 hours, the project isn't ready.",
    ],
    "CFO": [
        "Financially, I want to see the unit economics before we commit capital. {q_short} Key questions: what's the all-in cost (people + tools + opportunity), what's the payback window, and what's the breakeven scenario? My rule: if payback exceeds 9 months without a clear network effect, we tighten scope or kill.",
        "Risk-adjusted, the right move depends on cash runway. {q_short} If we have >12 months of runway, this is an acceptable bet at 5–10% of monthly burn. If runway is tighter, we need a paying design partner before any meaningful investment.",
    ],
    "CTO": [
        "Technically, the architecture choice here will compound. {q_short} I'd recommend the boring, well-tested path: established frameworks, managed infra, no premature optimization. Spend the saved cycles on observability and a clean data model — those compound.",
        "From a systems lens, three guardrails: (1) keep the data model normalized and well-typed; (2) instrument from day one — you can't optimize what you can't measure; (3) avoid distributed-systems complexity until you've proven product-market fit. {q_short} Velocity beats elegance in this phase.",
    ],
    "CMO": [
        "From a positioning standpoint, the story has to be sharp enough that a customer can repeat it. {q_short} I'd anchor on one wedge — the single use case where you are 10x better than the alternative — and lead every piece of marketing with that. Generic positioning is invisible.",
        "Growth-wise, the cheapest channel is the one your customers already trust. {q_short} I'd run three lightweight experiments in parallel: a founder-led content loop, a partner referral motion, and a high-signal community presence. Whatever produces qualified pipeline in 30 days gets the budget.",
    ],
}


def _summarize(question: str) -> str:
    q = question.strip().rstrip(".") + "."
    if len(q) > 180:
        q = q[:177].rsplit(" ", 1)[0] + "..."
    return f"Given the prompt — \"{q}\" —"


def generate_for_role(role: str, question: str) -> dict:
    role = role.upper()
    profile = ROLE_PROFILES.get(role)
    if not profile:
        return {
            "role": role,
            "title": role,
            "response": "Role not recognised. Try CEO, COO, CFO, CTO, or CMO.",
        }
    templates = ROLE_RESPONSE_TEMPLATES[role]
    body = random.choice(templates).format(q_short=_summarize(question))
    return {
        "role": role,
        "title": profile["title"],
        "response": body,
    }


def generate_boardroom(role: str, question: str) -> list:
    role = role.upper()
    if role == "ALL":
        return [generate_for_role(r, question) for r in ["CEO", "COO", "CFO", "CTO", "CMO"]]
    return [generate_for_role(role, question)]
