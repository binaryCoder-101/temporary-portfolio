"""Run the real ContextAnvil pipeline (up to allocation) on two scenarios and export what the
browser playground needs: items, real scores and score parts, variants with exact token counts,
and, for checking the JavaScript port, the real library's build() result at every budget step.

Usage: python prep.py <contextanvil repo> <out.json> <check.json>
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

repo = Path(sys.argv[1])
sys.path.insert(0, str(repo / "src"))
sys.path.insert(0, str(repo / "examples"))

from contextanvil import Assembler, Budget, SectionLimit  # noqa: E402
from contextanvil.errors import BudgetInfeasibleError  # noqa: E402
from contextanvil.history import recent_ids  # noqa: E402
from contextanvil.normalize import normalize_inputs  # noqa: E402
from contextanvil.ordering import DOCS_SEPARATOR, doc_text, render_doc  # noqa: E402
from contextanvil.scorers import item_text  # noqa: E402
from contextanvil.scorers.lexical import LexicalScorer, tokenize_words  # noqa: E402
from contextanvil.scorers.recency import RecencyScorer  # noqa: E402
from contextanvil.tokenizers import REPLY_PRIMING  # noqa: E402
from contextanvil.types import Section, VariantKind, canonical_json  # noqa: E402

import importlib  # noqa: E402

support = importlib.import_module("02_support_bot")

MODEL = "gpt-4o-mini"
STEP = 10


# --- scenario 2: a many-tools travel agent (sample data written for the portfolio page) ---
def fn(name: str, description: str, params: dict[str, str], required: list[str]) -> dict:
    return {
        "type": "function",
        "function": {
            "name": name,
            "description": description,
            "parameters": {
                "type": "object",
                "properties": {p: {"type": "string", "description": d} for p, d in params.items()},
                "required": required,
            },
        },
    }


TRAVEL_TOOLS = [
    fn("get_weather_forecast", "Daily weather forecast for a city. Returns highs, lows and rain chance per day.",
       {"city": "City name.", "days": "Number of days, 1 to 10.", "units": "celsius or fahrenheit."}, ["city"]),
    fn("get_current_weather", "Current weather for a city. Returns temperature, wind and conditions now.",
       {"city": "City name.", "units": "celsius or fahrenheit."}, ["city"]),
    fn("search_flights", "Search flights between two airports. Returns prices, times and airlines.",
       {"origin": "IATA code of the departure airport.", "destination": "IATA code of the arrival airport.", "date": "Departure date, YYYY-MM-DD."}, ["origin", "destination", "date"]),
    fn("book_flight", "Book a flight found by search_flights. Charges the saved card.",
       {"offer_id": "The flight offer to book.", "passengers": "Number of passengers."}, ["offer_id"]),
    fn("search_hotels", "Search hotels in a city for given dates. Returns prices and ratings.",
       {"city": "City name.", "check_in": "Check-in date, YYYY-MM-DD.", "check_out": "Check-out date, YYYY-MM-DD."}, ["city", "check_in", "check_out"]),
    fn("book_hotel", "Book a hotel room found by search_hotels.",
       {"offer_id": "The room offer to book.", "guests": "Number of guests."}, ["offer_id"]),
    fn("cancel_booking", "Cancel a flight or hotel booking. Refund rules depend on the fare.",
       {"booking_id": "The booking to cancel."}, ["booking_id"]),
    fn("convert_currency", "Convert an amount between two currencies at today's rate.",
       {"amount": "The amount.", "from": "Currency code to convert from.", "to": "Currency code to convert to."}, ["amount", "from", "to"]),
    fn("convert_units", "Convert between units, such as fahrenheit and celsius or miles and kilometres.",
       {"value": "The number to convert.", "from_unit": "Unit to convert from.", "to_unit": "Unit to convert to."}, ["value", "from_unit", "to_unit"]),
    fn("geocode_city", "Find the coordinates and country of a city by name.",
       {"city": "City name."}, ["city"]),
    fn("local_time", "Current local time and time zone in a city.",
       {"city": "City name."}, ["city"]),
    fn("translate_text", "Translate text into another language.",
       {"text": "Text to translate.", "language": "Target language."}, ["text", "language"]),
    fn("find_restaurants", "Find restaurants near a place. Filters by cuisine and price.",
       {"near": "Address or landmark.", "cuisine": "Type of food.", "price": "1 to 4."}, ["near"]),
    fn("public_transport_route", "Public transport route between two places in a city.",
       {"from_place": "Start address.", "to_place": "Destination address.", "city": "City name."}, ["from_place", "to_place"]),
    fn("rent_car", "Search rental cars at an airport or city for given dates.",
       {"location": "Pick-up location.", "start": "Start date.", "end": "End date."}, ["location", "start", "end"]),
    fn("visa_requirements", "Visa rules for a passport holder visiting a country.",
       {"passport": "Passport country.", "destination": "Country to visit."}, ["passport", "destination"]),
    fn("travel_advisories", "Official travel advisories and safety notes for a country.",
       {"country": "Country name."}, ["country"]),
    fn("packing_list", "Suggest a packing list for a trip, based on activities.",
       {"activities": "Planned activities.", "nights": "Number of nights."}, ["activities"]),
    fn("create_calendar_event", "Add an event to the user's calendar.",
       {"title": "Event title.", "start": "Start time.", "end": "End time."}, ["title", "start"]),
    fn("send_email", "Send an email from the user's account.",
       {"to": "Recipient address.", "subject": "Subject line.", "body": "Message text."}, ["to", "subject", "body"]),
    fn("get_stock_price", "Latest price of a stock by ticker symbol.",
       {"ticker": "Ticker symbol."}, ["ticker"]),
    fn("set_reminder", "Set a reminder for a time.",
       {"text": "What to remind about.", "time": "When."}, ["text", "time"]),
    fn("play_music", "Play a song or playlist.", {"query": "Song, artist or playlist."}, ["query"]),
    fn("order_taxi", "Order a taxi to a pick-up address.",
       {"pickup": "Pick-up address.", "destination": "Destination address."}, ["pickup"]),
]

TRAVEL_DOCS = [
    {"id": "lisbon-guide", "text": "Lisbon in spring. Days are mild, usually 17 to 22 C, with cool evenings near the river. "
     "Rain comes in short showers, so a light jacket is enough. Trams 28 and 15 reach most sights; buy a Viva Viagem card at any metro station."},
    {"id": "weather-units", "text": "Units. Forecasts from get_weather_forecast use the units you pass. If the user asks for Celsius, "
     "pass units=celsius rather than converting afterwards; converting rounded Fahrenheit values loses a degree."},
    {"id": "booking-rules", "text": "Booking rules. Always confirm dates and the number of travellers before booking. Never book "
     "without an explicit yes from the user. Hotel prices are per night and exclude city tax."},
    {"id": "porto-guide", "text": "Porto day trip. Trains from Lisbon Santa Apolonia take about three hours. The Ribeira district "
     "and the port cellars across the river in Gaia are the usual first stops."},
]

TRAVEL_HISTORY = [
    {"role": "user", "content": "Hi! I'm planning a trip to Portugal next week."},
    {"role": "assistant", "content": "Lovely. Which cities are you thinking of?"},
    {"role": "user", "content": "Mostly Lisbon, maybe a day in Porto."},
    {"role": "assistant", "content": "Great choice. Do you need flights or hotels?"},
    {"role": "user", "content": "I already booked both, thanks. Can you check what time it is there now?"},
    {"role": "assistant", "content": None, "tool_calls": [{"id": "call_1", "type": "function",
     "function": {"name": "local_time", "arguments": "{\"city\": \"Lisbon\"}"}}]},
    {"role": "tool", "tool_call_id": "call_1", "content": "{\"time\": \"14:05\", \"zone\": \"WEST (UTC+1)\"}"},
    {"role": "assistant", "content": "It's 14:05 in Lisbon (UTC+1)."},
    {"role": "user", "content": "Thanks. Also, do I need a visa with a US passport?"},
    {"role": "assistant", "content": "No visa is needed for stays under 90 days in the Schengen area."},
]

SCENARIOS = {
    "support": dict(
        title="Support bot",
        source="examples/02_support_bot.py",
        query="My order 7781 still hasn't arrived. Can I get a refund?",
        system="You are a friendly support agent for an online home-goods shop. Be concise.",
        history=support.build_history(),
        docs=[{"id": k, "text": t} for k, t in support.ARTICLES.items()],
        tools=[support.tool_schema(*s) for s in support.TOOL_SPECS]
        + [support.tool_schema(n, f"{n.replace('_', ' ').capitalize()}.", []) for n in support.FILLER_TOOLS],
        reserve=300,
        limits=lambda total: {"tools": SectionLimit(min=60, max=total // 3), "docs": SectionLimit(min=100)},
        summary="Earlier in this chat (10 turns): the customer asked about blue sofas (three in stock, "
        "two- and three-seat), paying with PayPal (accepted), the loyalty program (1 point per "
        "dollar) and changing their email (account page, under preferences).",
    ),
    "travel": dict(
        title="Many-tools agent",
        source="sample data for this page",
        query="What will the weather be in Lisbon on Saturday, in Celsius?",
        system="You are a travel assistant. Use tools for live data and never guess prices or weather.",
        history=TRAVEL_HISTORY,
        docs=TRAVEL_DOCS,
        tools=TRAVEL_TOOLS,
        reserve=300,
        limits=lambda total: {"tools": SectionLimit(min=80, max=total // 2)},
        summary="Earlier in this chat: the user is visiting Portugal next week, mostly Lisbon with a "
        "possible day in Porto, and has already booked flights and hotels.",
    ),
}


def budget_for(sc: dict, total: int, limits: bool) -> Budget:
    return Budget(total=total, reserve_output=sc["reserve"], sections=sc["limits"](total) if limits else {})


def export(key: str, sc: dict) -> tuple[dict, dict]:
    asm = Assembler(model=MODEL, budget=budget_for(sc, 4000, True))
    tok = asm.tokenizer
    norm = normalize_inputs(query=sc["query"], system=sc["system"], history=sc["history"], docs=sc["docs"], tools=sc["tools"])
    items = norm.all_items()
    query_text = item_text(norm.query)
    full_cost = {i.id: asm._cost(i, i.content, norm) for i in items}
    raw, _ = asm.scorer.score_all(query_text, items)
    recent = recent_ids(norm.history, asm.config.history.keep_recent_turns)
    hist = list(norm.history)
    rec = RecencyScorer(asm.config.scoring.half_life_turns).score(query_text, hist)
    lex_hist = LexicalScorer().score(query_text, hist)
    qterms = set(tokenize_words(query_text))

    out_items = []
    for item in items:
        score = raw.get(item.id, 0.0)
        if item.pinned:
            score = 1.0
        elif item.id in recent:
            score = max(score, asm.config.history.recent_min_score)
        score = round(score, 6)
        text = item_text(item)
        variants = []
        for v in asm._variants(item, full_cost[item.id], norm):
            d = {"kind": v.kind.value, "tokens": v.tokens, "u": v.utility_factor}
            if v.content is not None:
                d["content"] = v.content if isinstance(v.content, str) else canonical_json(v.content)
                if item.section is Section.DOCS:
                    d["block"] = tok.count_text(render_doc(asm.config.doc_template, item.id, doc_text(v.content)))
                    d["blockText"] = render_doc(asm.config.doc_template, item.id, doc_text(v.content))
                if item.section is Section.TOOLS:
                    d["pretty"] = json.dumps(v.content, indent=2)
            variants.append(d)
        entry = {
            "id": item.id, "section": item.section.value, "role": item.role, "pinned": item.pinned,
            "group": item.group, "turn": item.metadata.get("turn"), "position": item.metadata.get("position", 0),
            "recent": item.id in recent, "score": score, "raw": round(raw.get(item.id, 0.0), 6),
            "text": text, "matched": sorted(qterms & set(tokenize_words(text))),
            "content": item.content if isinstance(item.content, str) else canonical_json(item.content),
            "variants": variants,
        }
        if item.section is Section.HISTORY:
            entry["recency"] = rec.get(item.id)
            entry["lexical"] = lex_hist.get(item.id)
        out_items.append(entry)

    docs_overhead = asm._empty_message(asm.config.docs_role) if norm.docs else 0
    summary_msg = {"role": "user", "content": sc["summary"]}

    # Real build() at every budget step, with and without section limits, for checking the port.
    pinned = sum(full_cost[i.id] for i in items if i.pinned)
    lo = ((pinned + REPLY_PRIMING + docs_overhead + sc["reserve"]) // STEP) * STEP
    hi = ((sum(full_cost.values()) + REPLY_PRIMING + docs_overhead + sc["reserve"]) // STEP + 2) * STEP
    checks, hashes = {}, {}
    for limits in (True, False):
        rows = []
        for total in range(lo, hi + 1, STEP):
            try:
                a = Assembler(model=MODEL, budget=budget_for(sc, total, limits))
                hashes[f"{int(limits)}:{total}"] = a.config.config_hash()
                r = a.build(query=sc["query"], system=sc["system"], history=sc["history"], docs=sc["docs"], tools=sc["tools"]).report
                rows.append({"total": total, "after": r.tokens_after, "overhead": r.tokens_overhead,
                             "decisions": [[d.decision.value, d.tokens_final, d.reason] for d in r.decisions],
                             "warnings": r.warnings})
            except (BudgetInfeasibleError, ValueError) as exc:
                rows.append({"total": total, "error": f"{type(exc).__name__}: {exc}"})
        checks[str(int(limits))] = rows

    data = {
        "key": key, "title": sc["title"], "source": sc["source"], "model": MODEL, "tokenizer": tok.name,
        "query": sc["query"], "reserve": sc["reserve"], "fixedOverhead": REPLY_PRIMING + docs_overhead,
        "docsMsgBase": tok.count_message({"role": asm.config.docs_role, "content": ""}),
        "replyPriming": REPLY_PRIMING, "range": [lo, hi], "step": STEP,
        "limits": "support" if key == "support" else "travel",
        "keepRecentTurns": asm.config.history.keep_recent_turns,
        "summary": {"content": sc["summary"], "tokens": tok.count_message(summary_msg), "u": 0.7},
        "hashes": hashes, "items": out_items,
    }
    return data, checks


def docs_join_check(sc: dict) -> list[int]:
    """Exact tokens of the joined docs message minus the sum of its block estimates, over many subsets."""
    import random
    asm = Assembler(model=MODEL, budget=budget_for(sc, 4000, True))
    tok = asm.tokenizer
    norm = normalize_inputs(query=sc["query"], docs=sc["docs"])
    blocks = []
    for item in norm.docs:
        for v in asm._variants(item, asm._cost(item, item.content, norm), norm):
            if v.content is not None:
                blocks.append(render_doc(asm.config.doc_template, item.id, doc_text(v.content)))
    rng = random.Random(1)
    diffs = set()
    for _ in range(3000):
        k = rng.randint(1, min(8, len(blocks)))
        pick = rng.sample(blocks, k)
        joined = DOCS_SEPARATOR.join(pick)
        exact = tok.count_text(joined)
        parts = sum(tok.count_text(b) for b in pick)
        diffs.add(exact - parts - (k - 1) * tok.count_text(DOCS_SEPARATOR))
    return sorted(diffs)


if __name__ == "__main__":
    out, checks = {}, {}
    for key, sc in SCENARIOS.items():
        print(key, "docs join diffs:", docs_join_check(sc))
        out[key], checks[key] = export(key, sc)
        print(key, len(out[key]["items"]), "items, range", out[key]["range"])
    Path(sys.argv[2]).write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    Path(sys.argv[3]).write_text(json.dumps(checks, ensure_ascii=False), encoding="utf-8")
