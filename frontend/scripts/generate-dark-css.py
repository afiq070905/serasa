#!/usr/bin/env python3
"""Generate src/dark.css from the compiled Vite CSS (npm run build first).

Usage: python3 scripts/generate-dark-css.py dist/assets/index-*.css src/dark.css
Every color-bearing declaration is mirrored under `html.dark` with a palette-aware
mapping, keeping the original @layer/@media structure so the cascade is preserved.
"""
import colorsys
import math
import re
import sys

COLOR_PROPS_FG = {"color", "fill", "stroke", "caret-color", "text-decoration-color", "-webkit-text-fill-color",
                  "outline-color", "column-rule-color", "accent-color", "text-emphasis-color"}
BG_PREFIX = ("background", "box-shadow", "--tw-shadow", "--tw-inset-shadow", "--tw-gradient", "--tw-drop-shadow", "text-shadow", "filter")
BORDER_PREFIX = ("border", "outline", "--tw-ring", "--tw-inset-ring", "--tw-ring-offset")
NAMED = {"white": (255, 255, 255, 1), "black": (0, 0, 0, 1)}
SKIP_AT = ("@keyframes", "@-webkit-keyframes", "@property", "@font-face", "@import", "@charset", "@page")


# ---------------- parsing ----------------
def parse(css, i=0, end_char=None):
    nodes = []
    n = len(css)
    while i < n:
        while i < n and css[i] in " \n\t\r":
            i += 1
        if i >= n:
            break
        if css.startswith("/*", i):
            j = css.find("*/", i + 2)
            i = n if j < 0 else j + 2
            continue
        if css[i] == "}":
            return nodes, i + 1
        # read header until { or ; at depth 0
        j, depth, q = i, 0, None
        while j < n:
            c = css[j]
            if q:
                if c == "\\":
                    j += 2
                    continue
                if c == q:
                    q = None
            elif c in "\"'":
                q = c
            elif c == "(" or c == "[":
                depth += 1
            elif c == ")" or c == "]":
                depth -= 1
            elif depth == 0 and c in "{;":
                break
            elif depth == 0 and c == "}":
                break
            j += 1
        header = css[i:j].strip()
        if j >= n or css[j] in ";}":
            if header:
                nodes.append(("stmt", header))
            i = j + 1 if j < n and css[j] == ";" else j
            continue
        if header.startswith("@"):
            if header.startswith(SKIP_AT):
                k = skip_block(css, j)
                i = k
                continue
            children, k = parse(css, j + 1)
            nodes.append(("at", header, children))
            i = k
        else:
            k = skip_block(css, j)
            body = css[j + 1:k - 1]
            if "{" in body:  # nested css (rare) -> treat as block of rules
                children, _ = parse(body)
                nodes.append(("nested", header, children))
            else:
                nodes.append(("rule", header, split_decls(body)))
            i = k
    return nodes, i


def skip_block(css, j):
    depth, q, n = 0, None, len(css)
    while j < n:
        c = css[j]
        if q:
            if c == "\\":
                j += 2
                continue
            if c == q:
                q = None
        elif c in "\"'":
            q = c
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return j + 1
        j += 1
    return n


def split_top(s, sep):
    out, depth, q, cur = [], 0, None, []
    for c in s:
        if q:
            if c == q:
                q = None
        elif c in "\"'":
            q = c
        elif c in "([":
            depth += 1
        elif c in ")]":
            depth -= 1
        elif c == sep and depth == 0:
            out.append("".join(cur))
            cur = []
            continue
        cur.append(c)
    out.append("".join(cur))
    return out


def split_decls(body):
    decls = []
    for part in split_top(body, ";"):
        if ":" not in part:
            continue
        k, v = part.split(":", 1)
        k, v = k.strip(), v.strip()
        if k:
            decls.append((k, v))
    return decls


# ---------------- colors ----------------
def oklch_to_rgb(L, C, H):
    h = math.radians(H)
    a, b = C * math.cos(h), C * math.sin(h)
    l_ = L + 0.3963377774 * a + 0.2158037573 * b
    m_ = L - 0.1055613458 * a - 0.0638541728 * b
    s_ = L - 0.0894841775 * a - 1.2914855480 * b
    l, m, s = l_ ** 3, m_ ** 3, s_ ** 3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bb = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s

    def tos(x):
        x = max(0.0, min(1.0, x))
        return 12.92 * x if x <= 0.0031308 else 1.055 * x ** (1 / 2.4) - 0.055
    return tuple(round(tos(x) * 255) for x in (r, g, bb))


COLOR_RE = re.compile(r"#[0-9a-fA-F]{3,8}\b|rgba?\([^()]*\)|hsla?\([^()]*\)|oklch\([^()]*\)|\b(?:white|black)\b")


def parse_color(tok):
    t = tok.lower()
    if t in NAMED:
        return NAMED[t]
    if t.startswith("#"):
        h = t[1:]
        if len(h) in (3, 4):
            h = "".join(c * 2 for c in h)
        if len(h) not in (6, 8):
            return None
        r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
        a = int(h[6:8], 16) / 255 if len(h) == 8 else 1
        return (r, g, b, a)
    nums = re.findall(r"-?[\d.]+%?|none", t[t.index("(") + 1:-1])
    if t.startswith("rgb"):
        if len(nums) < 3:
            return None
        def ch(x):
            return float(x[:-1]) * 2.55 if x.endswith("%") else float(x)
        a = nums[3] if len(nums) > 3 else "1"
        a = float(a[:-1]) / 100 if a.endswith("%") else float(a)
        return (ch(nums[0]), ch(nums[1]), ch(nums[2]), a)
    if t.startswith("hsl"):
        hh, ss, ll = float(nums[0]), float(nums[1].rstrip("%")) / 100, float(nums[2].rstrip("%")) / 100
        r, g, b = colorsys.hls_to_rgb(hh / 360, ll, ss)
        a = nums[3] if len(nums) > 3 else "1"
        a = float(a[:-1]) / 100 if a.endswith("%") else float(a)
        return (r * 255, g * 255, b * 255, a)
    if t.startswith("oklch"):
        vals = [x for x in nums]
        L = float(vals[0][:-1]) / 100 if vals[0].endswith("%") else float(vals[0])
        C = 0 if vals[1] == "none" else float(vals[1])
        H = 0 if vals[2] == "none" else float(vals[2])
        a = 1
        if len(vals) > 3:
            a = float(vals[3][:-1]) / 100 if vals[3].endswith("%") else float(vals[3])
        r, g, b = oklch_to_rgb(L, C, H)
        return (r, g, b, a)
    return None


def fmt(r, g, b, a):
    r, g, b = (max(0, min(255, round(x))) for x in (r, g, b))
    if a >= 0.999:
        return "#%02x%02x%02x" % (r, g, b)
    return "rgba(%d,%d,%d,%s)" % (r, g, b, ("%.3f" % a).rstrip("0").rstrip("."))


def to_hls(r, g, b):
    return colorsys.rgb_to_hls(r / 255, g / 255, b / 255)


def from_hls(h, l, s):
    r, g, b = colorsys.hls_to_rgb(h, max(0, min(1, l)), max(0, min(1, s)))
    return r * 255, g * 255, b * 255


BRAND_HUE = 172 / 360


def map_bg(c, alpha_hint=None):
    r, g, b, a = c
    h, l, s = to_hls(r, g, b)
    if a <= 0.2 and l > 0.6:
        return c  # translucent glass overlays keep working on dark surfaces
    if l < 0.5:
        if l < 0.03 and a < 0.6:  # black shadows -> deeper
            return (r, g, b, min(1, a * 2.2))
        return c
    nl = 0.085 + (1 - l) * 0.42
    if s < 0.08 or l > 0.95:
        h, s = BRAND_HUE, 0.22
    else:
        s = min(s, 0.9) * 0.34
    return (*from_hls(h, nl, s), a)


def map_border(c):
    r, g, b, a = c
    h, l, s = to_hls(r, g, b)
    if a <= 0.2 and l > 0.6:
        return c
    if l < 0.5:
        return c
    nl = 0.17 + (1 - l) * 0.45
    if s < 0.08:
        h, s = BRAND_HUE, 0.18
    else:
        s = min(s, 0.8) * 0.4
    return (*from_hls(h, nl, s), a)


def map_fg(c):
    r, g, b, a = c
    h, l, s = to_hls(r, g, b)
    if l >= 0.56:
        return c
    nl = 0.93 - l * 0.55
    s = min(s, 0.55)
    return (*from_hls(h, nl, s), a)


def map_value(val, kind, roots):
    v = resolve_vars(val, roots)

    def repl(m):
        c = parse_color(m.group(0))
        if c is None:
            return m.group(0)
        out = {"fg": map_fg, "bg": map_bg, "border": map_border}[kind](c)
        return fmt(*out)
    # color-mix(in oklab, X N%, transparent) with low N acts as an overlay: keep as-is
    def cm(m):
        inner = m.group(0)
        pct = re.search(r"(\d+(?:\.\d+)?)%", inner)
        if kind != "fg" and pct and float(pct.group(1)) < 30 and re.search(r"#fff|white|255,255,255", inner):
            return inner
        return COLOR_RE.sub(repl, inner)
    v = re.sub(r"color-mix\((?:[^()]|\([^()]*\))*\)", cm, v)
    v2 = []
    last = 0
    for m in re.finditer(r"color-mix\((?:[^()]|\([^()]*\))*\)", v):
        v2.append(COLOR_RE.sub(repl, v[last:m.start()]))
        v2.append(m.group(0))
        last = m.end()
    v2.append(COLOR_RE.sub(repl, v[last:]))
    return "".join(v2)


VAR_RE = re.compile(r"var\((--[\w-]+)\)")


def resolve_vars(val, roots, depth=0):
    if depth > 4:
        return val
    def r(m):
        name = m.group(1)
        if name in roots:
            return roots[name]
        return m.group(0)
    out = VAR_RE.sub(r, val)
    return resolve_vars(out, roots, depth + 1) if out != val else out


def has_color(val, roots):
    return bool(COLOR_RE.search(resolve_vars(val, roots))) or bool(re.search(r"var\(--tw-(shadow|ring|inset|gradient)", val))


def classify(prop, val):
    p = prop.lower()
    if re.search(r"radius|style|width|offset$|collapse|spacing|image-source|-size|-position|-repeat|-clip|-origin|-attachment|blend", p) and not p.startswith("--"):
        return None
    if p in COLOR_PROPS_FG:
        return "fg"
    if p.startswith(BORDER_PREFIX):
        return "border"
    if p.startswith(BG_PREFIX):
        return "bg"
    if p.startswith("--"):
        if not COLOR_RE.search(val):
            return None
        if re.search(r"ink|text|fg|muted|heading", p):
            return "fg"
        if re.search(r"line|border|ring", p):
            return "border"
        return "bg"
    return None


# ---------------- emitting ----------------
def prefix_selector(sel):
    out = []
    for s in split_top(sel, ","):
        s = s.strip()
        if not s:
            continue
        if ".dark" in s or ":host" in s:
            continue
        if s.startswith(":root"):
            out.append("html.dark" + s[5:])
        elif re.match(r"html\b", s):
            out.append("html.dark" + s[4:])
        else:
            out.append("html.dark " + s)
    return ",".join(out)


def collect_roots(nodes, roots):
    for n in nodes:
        if n[0] == "at":
            collect_roots(n[2], roots)
        elif n[0] == "rule":
            sels = [x.strip() for x in split_top(n[1], ",")]
            if any(x in (":root", "html", ":host") for x in sels):
                for k, v in n[2]:
                    if k.startswith("--") and COLOR_RE.fullmatch(v.strip() or "x"):
                        roots[k] = v.strip()
                    elif k.startswith("--") and k not in roots and "var(" in v and not re.search(r"[;{}]", v):
                        roots.setdefault(k, v.strip())


def emit(nodes, roots, in_theme=False):
    out = []
    for n in nodes:
        if n[0] == "at":
            head = n[1]
            if head.startswith("@layer properties") or head.startswith("@layer theme"):
                continue
            inner = emit(n[2], roots)
            if inner:
                out.append(head + "{" + inner + "}")
        elif n[0] == "stmt":
            if n[1].startswith("@layer"):
                out.append(n[1] + ";")
        elif n[0] == "rule":
            sel = n[1]
            sels = [x.strip() for x in split_top(sel, ",")]
            is_root = any(x in (":root", ":host") for x in sels)
            if any(k.endswith("background-clip") and "text" in v for k, v in n[2]):
                continue  # gradient text is handled manually in polish.css
            decls = []
            for k, v in n[2]:
                if is_root and k.startswith("--"):
                    continue  # globals are resolved at the usage site instead
                kind = classify(k, v)
                if not kind:
                    continue
                if k.startswith("--") and not COLOR_RE.search(v):
                    continue
                if not has_color(v, roots) and not re.search(r"transparent|none|inherit|currentcolor|initial|unset", v, re.I):
                    continue
                decls.append(k + ":" + map_value(v, kind, roots))
            if not decls:
                continue
            ps = prefix_selector(sel)
            if ps:
                out.append(ps + "{" + ";".join(decls) + "}")
    return "".join(out)


def main():
    src, dst = sys.argv[1], sys.argv[2]
    css = open(src, encoding="utf8").read()
    nodes, _ = parse(css)
    roots = {}
    collect_roots(nodes, roots)
    body = emit(nodes, roots)
    header = "/* AUTO-GENERATED by scripts/generate-dark-css.py — mode gelap SERASA. Jangan edit manual; sesuaikan di polish.css. */\n"
    open(dst, "w", encoding="utf8").write(header + body + "\n")
    print("written", dst, len(body), "chars; roots:", len(roots))


if __name__ == "__main__":
    main()
