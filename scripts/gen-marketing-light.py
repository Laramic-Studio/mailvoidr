#!/usr/bin/env python3
"""
Generates src/styles/marketing-light.css.

The marketing pages were designed dark and use hardcoded colours
(text-white/50, bg-[#161616], border-[#262626], inline rgba(255,255,255,…)).
This script scans them and writes light-mode overrides, active only when
<html> has the `mkt-light` class (set by MarketingLayout when the theme is light).

Anything inside an element with class `mkt-dark` keeps its dark look
(code editors, terminals).

Re-run after adding new hardcoded colours to marketing code:
    python3 scripts/gen-marketing-light.py
"""
import os
import re

ROOT = os.path.join(os.path.dirname(__file__), "..", "src")
SCAN = [
    "pages/marketing",
    "components/marketing",
    "components/layouts/footer.tsx",
]
OUT = os.path.join(ROOT, "styles", "marketing-light.css")

SCOPE = ":where(html.mkt-light)"
NOT_DARK = ":where(:not(.mkt-dark, .mkt-dark *))"
FG = "var(--foreground)"  # hsl triplet


def files():
    for entry in SCAN:
        path = os.path.join(ROOT, entry)
        if os.path.isfile(path):
            yield path
            continue
        for dirpath, _, names in os.walk(path):
            for n in names:
                if n.endswith((".tsx", ".ts")):
                    yield os.path.join(dirpath, n)


def esc(cls: str) -> str:
    return "".join(c if re.match(r"[a-zA-Z0-9_-]", c) else "\\" + c for c in cls)


def hex_rgb(h: str):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def is_gray(rgb):
    return max(rgb) - min(rgb) < 14


def dark_surface(rgb, alpha=None):
    """Light-mode stand-in for a dark grey surface."""
    l = sum(rgb) / 3
    if l <= 0x0E:
        base = "var(--background)"
    elif l <= 0x17:
        base = "var(--card)"
    elif l <= 0x22:
        base = "240 5% 96%"
    elif l <= 0x30:
        base = "240 5% 92%"
    else:
        base = "240 5% 86%"
    return f"hsl({base} / {alpha})" if alpha is not None else f"hsl({base})"


def dark_border(rgb):
    return "hsl(240 6% 84%)" if sum(rgb) / 3 > 0x30 else "hsl(var(--border))"


MINT = "hsl(151 60% 30%)"


def parse_alpha(a: str | None):
    if a is None:
        return None
    a = a.strip("[]")
    v = float(a)
    return v / 100 if v > 1 else v


PROPS = {
    "text": "color",
    "bg": "background-color",
    "border": "border-color",
    "border-t": "border-top-color",
    "border-b": "border-bottom-color",
    "border-l": "border-left-color",
    "border-r": "border-right-color",
    "border-x": "border-left-color",  # also right, handled below
    "border-y": "border-top-color",
    "divide": "border-color",
    "fill": "fill",
    "stroke": "stroke",
    "outline": "outline-color",
    "ring": "--tw-ring-color",
    "placeholder": "color",
}

CLASS_RE = re.compile(
    r"(?<![\w\-:\[])"
    r"((?:hover:|group-hover:|focus-visible:|focus:|placeholder:)?)"
    r"(text|bg|border-[tblrxy]|border|divide|fill|stroke|outline|ring|from|via|to)-"
    r"(white|black|\[#[0-9a-fA-F]{3,8}\])"
    r"(?:/(\[[0-9.]+\]|[0-9.]+))?"
    r"(?![\w\-\[])"
)


def color_for(util, color, alpha):
    """Return the light-mode colour value, or None to leave the class alone."""
    if color == "white":
        if util == "text":
            return f"hsl({FG})" if alpha is None else f"hsl({FG} / {alpha})"
        if util in ("from", "via", "to"):
            return None
        # Solid / near-solid white surfaces are already light (mail previews): keep.
        if alpha is None or alpha >= 0.6:
            return None
        return f"hsl({FG} / {alpha})"
    if color == "black":
        if util == "bg":
            return "hsl(var(--background))" if alpha is None else f"hsl(var(--background) / {alpha})"
        if util == "to":
            return "hsl(var(--background))"
        return None
    rgb = hex_rgb(color[2:-1])
    lum = sum(rgb) / 3
    if is_gray(rgb) and lum < 0x45:
        if util.startswith("border") or util in ("divide", "outline", "ring"):
            return dark_border(rgb)
        if util in ("bg", "fill"):
            return dark_surface(rgb, alpha)
        if util == "stroke":
            return dark_border(rgb)
        if util == "text":
            return f"hsl({FG})"
        return None
    # Pale mint accents are unreadable on white.
    if not is_gray(rgb) and lum > 0xB0 and rgb[1] > rgb[0]:
        if util in ("text", "from", "via", "to", "stroke", "fill"):
            return MINT
    return None


def selector(variant, cls):
    base = f"{SCOPE} .{esc(cls)}{NOT_DARK}"
    if variant == "hover:":
        return f"{SCOPE} .{esc(cls)}:hover{NOT_DARK}"
    if variant == "group-hover:":
        return f"{SCOPE} .group:hover .{esc(cls)}{NOT_DARK}"
    if variant == "focus-visible:":
        return f"{SCOPE} .{esc(cls)}:focus-visible{NOT_DARK}"
    if variant == "focus:":
        return f"{SCOPE} .{esc(cls)}:focus{NOT_DARK}"
    if variant == "placeholder:":
        return f"{SCOPE} .{esc(cls)}{NOT_DARK}::placeholder"
    return base


def declarations(util, value):
    if util in ("from",):
        return [f"--tw-gradient-from: {value} var(--tw-gradient-from-position)",
                "--tw-gradient-to: transparent var(--tw-gradient-to-position)",
                "--tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to)"]
    if util == "via":
        return [f"--tw-gradient-stops: var(--tw-gradient-from), {value} var(--tw-gradient-via-position), var(--tw-gradient-to)"]
    if util == "to":
        return [f"--tw-gradient-to: {value} var(--tw-gradient-to-position)"]
    if util == "border-x":
        return [f"border-left-color: {value}", f"border-right-color: {value}"]
    if util == "border-y":
        return [f"border-top-color: {value}", f"border-bottom-color: {value}"]
    return [f"{PROPS[util]}: {value}"]


# ---- arbitrary values containing rgba(255,255,255,a) / rgba(0,0,0,a) ----
ARB_RE = re.compile(r"(?<![\w\-:])((?:bg|shadow)-\[[^\]\s\"']*rgba\((?:255,255,255|0,0,0),[0-9.]+\)[^\]\s\"']*\])")


def flip_rgba(value: str) -> str:
    def white(m):
        return f"rgba(10,10,12,{min(1.0, float(m.group(1)) * 1.1):.3f})"

    def black(m):
        return f"rgba(0,0,0,{float(m.group(1)) * 0.25:.3f})"

    value = re.sub(r"rgba\(255,255,255,([0-9.]+)\)", white, value)
    value = re.sub(r"rgba\(0,0,0,([0-9.]+)\)", black, value)
    return value


def arbitrary_rule(cls):
    util, inner = cls.split("-[", 1)
    inner = inner[:-1].replace("_", " ")
    inner = flip_rgba(inner)
    sel = f"{SCOPE} .{esc(cls)}{NOT_DARK}"
    if util == "bg":
        prop = "background-image" if "gradient" in inner or "url(" in inner else "background-color"
        return f"{sel} {{ {prop}: {inner}; }}"
    return f"{sel} {{ --tw-shadow: {inner}; box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), {inner}; }}"


# ---- SVG presentation attributes and inline styles ----
ATTR_RE = re.compile(r"\b(stroke|fill|stopColor)=\"(rgba\(255,255,255,[0-9.]+\)|#[0-9a-fA-F]{3,6})\"")
STYLE_RE = re.compile(r"\"rgba\(255,255,255,([0-9.]+)\)\"")


def attr_rule(attr, value):
    css_attr = "stop-color" if attr == "stopColor" else attr
    sel = f"{SCOPE} [{css_attr if attr != 'stopColor' else 'stop-color'}=\"{value}\"]{NOT_DARK}"
    if value.startswith("rgba"):
        a = float(value[:-1].split(",")[-1])
        return f"{sel} {{ {css_attr}: rgba(10,10,12,{min(1.0, a * 1.1):.3f}); }}"
    rgb = hex_rgb(value)
    if is_gray(rgb) and sum(rgb) / 3 < 0x45:
        return f"{sel} {{ {css_attr}: {dark_surface(rgb) if attr == 'fill' else dark_border(rgb)}; }}"
    if not is_gray(rgb) and sum(rgb) / 3 > 0xB0 and rgb[1] > rgb[0]:
        return f"{sel} {{ {css_attr}: {MINT}; }}"
    return None


def main():
    classes, arbitrary, attrs, inline_alphas = set(), set(), set(), set()
    for path in files():
        src = open(path, encoding="utf-8").read()
        for m in CLASS_RE.finditer(src):
            classes.add((m.group(1), m.group(2), m.group(3), m.group(4) or ""))
        for m in ARB_RE.finditer(src):
            arbitrary.add(m.group(1))
        for m in ATTR_RE.finditer(src):
            attrs.add((m.group(1), m.group(2)))
        for m in STYLE_RE.finditer(src):
            inline_alphas.add(m.group(1))

    rules = []
    # Base classes first, variants after, so hover wins at equal specificity.
    for variant, util, color, alpha_raw in sorted(classes, key=lambda c: (c[0] != "", c)):
        alpha = parse_alpha(alpha_raw or None)
        value = color_for(util, color, alpha)
        if value is None:
            continue
        cls = f"{variant}{util}-{color}" + (f"/{alpha_raw}" if alpha_raw else "")
        sel = selector(variant, cls)
        if util == "divide":
            sel = sel + " > :not([hidden]) ~ :not([hidden])"
        if util == "text" and color == "white" and alpha is None:
            # Keep white text on filled buttons and badges.
            sel = sel.replace(NOT_DARK, NOT_DARK + ':where(:not([class*="bg-primary"], [class*="bg-[hsl"]))')
        rules.append(f"{sel} {{ {'; '.join(declarations(util, value))}; }}")

    for cls in sorted(arbitrary):
        rules.append(arbitrary_rule(cls))

    for attr, value in sorted(attrs):
        rule = attr_rule(attr, value)
        if rule:
            rules.append(rule)

    # Inline style colours React writes as "rgba(255, 255, 255, a)".
    for a in sorted(inline_alphas):
        v = f"rgba(255, 255, 255, {a})"
        flipped = f"rgba(10, 10, 12, {min(1.0, float(a) * 1.1):.3f})"
        rules.append(f'{SCOPE} [style*="background-color: {v}"]{NOT_DARK} {{ background-color: {flipped} !important; }}')
        rules.append(f'{SCOPE} [style*="border-color: {v}"]{NOT_DARK} {{ border-color: {flipped} !important; }}')
        rules.append(f'{SCOPE} [style*="color: {v}"]:not([style*="-color: {v}"]){NOT_DARK} {{ color: {flipped} !important; }}')
        raw = f"rgba(255,255,255,{a})"
        flipped_raw = f"rgba(10,10,12,{min(1.0, float(a) * 1.1):.3f})"
        rules.append(f'{SCOPE} [fill="{raw}"]{NOT_DARK} {{ fill: {flipped_raw}; }}')
        rules.append(f'{SCOPE} [stroke="{raw}"]{NOT_DARK} {{ stroke: {flipped_raw}; }}')

    # Hex colours held in JS and passed to SVG props (e.g. stroke={l.color}).
    for hexv in sorted(set(re.findall(r'"(#[0-9a-fA-F]{6})"', "".join(open(f, encoding="utf-8").read() for f in files())))):
        rgb = hex_rgb(hexv)
        if not is_gray(rgb) and sum(rgb) / 3 > 0xB0 and rgb[1] > rgb[0]:
            rules.append(f'{SCOPE} [stroke="{hexv}"]{NOT_DARK} {{ stroke: {MINT}; }}')
            rules.append(f'{SCOPE} [fill="{hexv}"]{NOT_DARK} {{ fill: {MINT}; }}')

    # Pale accents that only read on dark backgrounds.
    pale = {
        "text-amber-200": "color: hsl(32 90% 34%)",
        "text-amber-200/80": "color: hsl(32 90% 34% / 0.85)",
        "text-amber-200/90": "color: hsl(32 90% 34% / 0.95)",
        "border-amber-300/30": "border-color: hsl(32 90% 40% / 0.35)",
        "border-amber-300/40": "border-color: hsl(32 90% 40% / 0.45)",
        "text-[#ff8a8a]": "color: hsl(0 70% 45%)",
        "text-[#ff8a8a]/80": "color: hsl(0 70% 45% / 0.85)",
    }
    for cls, decl in pale.items():
        rules.append(f"{SCOPE} .{esc(cls)}{NOT_DARK} {{ {decl}; }}")

    header = "/* Generated by scripts/gen-marketing-light.py. Do not edit by hand. */\n"
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write(header + "\n".join(dict.fromkeys(rules)) + "\n")
    print(f"wrote {len(rules)} rules to {os.path.relpath(OUT)}")


if __name__ == "__main__":
    main()
