# Invented Expressir identity: isometric wireframe cubes (the LutaML family
# language) arranged as an expression tree — a teal root cube branching to
# four tinted runtimes (one engine, every language).
NAVY   = "#264997"
BLUE   = "#2f75b9"
WHITE  = "#feffff"
SHADE  = "#edf4fb"
TEAL   = "#66c4ab"
BLUE_M = "#5b9cd4"
CORAL  = "#e48d67"
TEAL_L = "#a4d9cc"
BLUE_L = "#bcd6f0"
TXT_DK = "#f2f6ff"
BLUE_D = "#7db4ea"
STROKE_D = "#9fc3ee"
SIDE_D = "#f7faff"

def iso_cube(cx, cy, w, h, v, top, stroke, sw, left=WHITE, right=SHADE):
    """Isometric cube: top rhombus apex at (cx, cy); full width 2w, height 2h+v."""
    top_pts  = f"{cx},{cy} {cx+w},{cy+h} {cx},{cy+2*h} {cx-w},{cy+h}"
    left_pts = f"{cx-w},{cy+h} {cx},{cy+2*h} {cx},{cy+2*h+v} {cx-w},{cy+h+v}"
    right_pts= f"{cx+w},{cy+h} {cx},{cy+2*h} {cx},{cy+2*h+v} {cx+w},{cy+h+v}"
    st = f'stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"'
    return (f'<g {st}>\n'
            f'  <polygon points="{left_pts}" fill="{left}"/>\n'
            f'  <polygon points="{right_pts}" fill="{right}"/>\n'
            f'  <polygon points="{top_pts}" fill="{top}"/>\n'
            f'</g>\n')

def icon_svg(dark=False, bg=None, size=900):
    stroke = STROKE_D if dark else NAVY
    left = SIDE_D if dark else WHITE
    right = SHADE if dark else SHADE
    root_w, root_h, root_v = 84, 42, 110     # root top at (450, 200), bottom 394
    ch_w, ch_h, ch_v = 60, 30, 84            # children top at y=550, bottom 694
    root_x, root_y = 450, 200
    child_y = 550
    kids = [186, 362, 538, 714]
    tops = [BLUE_M, CORAL, TEAL_L, BLUE_L]
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 900 900">']
    if bg:
        s.append(f'<rect width="900" height="900" fill="{bg}"/>')
    # edges: root bottom vertex to each child's top apex (drawn behind the cubes)
    rb = (root_x, root_y + 2*root_h + root_v)
    for cx in kids:
        s.append(f'<line x1="{rb[0]}" y1="{rb[1]}" x2="{cx}" y2="{child_y}" stroke="{stroke}" stroke-width="6" stroke-linecap="round"/>')
    s.append(iso_cube(root_x, root_y, root_w, root_h, root_v, TEAL, stroke, 7, left=left, right=right))
    for cx, t in zip(kids, tops):
        s.append(iso_cube(cx, child_y, ch_w, ch_h, ch_v, t, stroke, 5, left=left, right=right))
    s.append('</svg>\n')
    return "".join(s)

def wordmark(x, baseline, fs, c1, c2, weight="bold"):
    return (f'<text x="{x}" y="{baseline}" font-family="Avenir Next" font-weight="{weight}" '
            f'font-size="{fs}" letter-spacing="-4">'
            f'<tspan fill="{c1}">Express</tspan><tspan fill="{c2}">ir</tspan></text>')

def full_svg(dark=False):
    stroke = STROKE_D if dark else NAVY
    left = SIDE_D if dark else WHITE
    c1, c2 = (TXT_DK, BLUE_D) if dark else (NAVY, BLUE)
    # icon scaled 0.8: 900 -> 720 box placed at (20, 90)
    root_w, root_h, root_v = 84, 42, 110
    ch_w, ch_h, ch_v = 60, 30, 84
    s = ['<svg xmlns="http://www.w3.org/2000/svg" width="2590" height="900" viewBox="0 0 2590 900">',
         '<g transform="translate(-92,-20) scale(1.05)">']
    rb = (450, 200 + 2*root_h + root_v)
    for cx in [186, 362, 538, 714]:
        s.append(f'<line x1="{rb[0]}" y1="{rb[1]}" x2="{cx}" y2="550" stroke="{stroke}" stroke-width="6" stroke-linecap="round"/>')
    s.append(iso_cube(450, 200, root_w, root_h, root_v, TEAL, stroke, 7, left=left, right=SHADE))
    for cx, t in zip([186, 362, 538, 714], [BLUE_M, CORAL, TEAL_L, BLUE_L]):
        s.append(iso_cube(cx, 550, ch_w, ch_h, ch_v, t, stroke, 5, left=left, right=SHADE))
    s.append('</g>\n')
    s.append(wordmark(770, 545, 400, c1, c2))
    s.append('</svg>\n')
    return "".join(s)

def og_svg():
    inner = icon_svg(True)
    open_tag = '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 900 900">'
    body = inner.replace(open_tag, "").replace("</svg>", "")
    head = ('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">'
            '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">'
            '<stop offset="0" stop-color="#101d40"/><stop offset="1" stop-color="#1f3a7a"/>'
            '</linearGradient></defs>'
            '<rect width="1200" height="630" fill="url(#bg)"/>')
    icon_part = '<g transform="translate(398,55) scale(0.45)">' + body + '</g>'
    word = wordmark(270, 480, 150, TXT_DK, BLUE_D)
    tag = ('<text x="600" y="560" text-anchor="middle" font-family="Avenir Next" '
           'font-size="34" fill="#bcd6f0">One EXPRESS engine, every language.</text>')
    return head + icon_part + word + tag + '</svg>\n'

open("expressir-logo_logo-icon-light.svg","w").write(icon_svg(False))
open("expressir-logo_logo-icon-dark.svg","w").write(icon_svg(True))
open("expressir-logo_logo-full-light.svg","w").write(full_svg(False))
open("expressir-logo_logo-full-dark.svg","w").write(full_svg(True))
open("og-image.svg","w").write(og_svg())
print("svgs written")
