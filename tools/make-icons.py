# Draws the launcher icon: an "l" and an "r" written as one unbroken road, from
# where you start to where you get off.
#
#   python tools/make-icons.py      (needs Pillow)
import os

from PIL import Image, ImageDraw

RES = os.path.join(os.path.dirname(__file__), '..', 'android/app/src/main/res')
ORANGE, INK, WHITE, LIME = '#FF5B22', '#14120F', '#FFFFFF', '#D6FF3D'

# Everything is on a 512 x 512 square.
ROAD = [
    'M150,116V326C150,414 270,414 270,326V250',
    'M270,286C270,222 312,196 370,204',
]
# The same two strokes, as points for Pillow: start, then curves (lines are
# curves with their handles on the ends).
STROKES = [
    [(150, 116), ((150, 116), (150, 326), (150, 326)),
     ((150, 414), (270, 414), (270, 326)),
     ((270, 326), (270, 250), (270, 250))],
    [(270, 286), ((270, 222), (312, 196), (370, 204))],
]
WIDTH = 60
STOPS = [((150, 116), WHITE), ((370, 204), LIME)]
STOP = 22
BIG = 4  # Drawn large, then shrunk, so that the edges are smooth.


def points(stroke):
    start = stroke[0]
    for one, two, end in stroke[1:]:
        for i in range(401):
            t = i / 400
            u = 1 - t
            yield tuple(
                u ** 3 * start[k] + 3 * u * u * t * one[k]
                + 3 * u * t * t * two[k] + t ** 3 * end[k]
                for k in (0, 1))
        start = end


def dot(draw, x, y, radius, colour):
    draw.ellipse([(x - radius) * BIG, (y - radius) * BIG,
                  (x + radius) * BIG, (y + radius) * BIG], fill=colour)


def icon(round_shape):
    image = Image.new('RGBA', (512 * BIG, 512 * BIG))
    draw = ImageDraw.Draw(image)
    box = [16 * BIG, 16 * BIG, 496 * BIG, 496 * BIG]
    if round_shape:
        draw.ellipse(box, fill=ORANGE)
    else:
        draw.rounded_rectangle(box, radius=96 * BIG, fill=ORANGE)
    for stroke in STROKES:
        for x, y in points(stroke):
            dot(draw, x, y, WIDTH / 2, INK)
    for (x, y), colour in STOPS:
        dot(draw, x, y, STOP, colour)
    return image


# Newer phones cut their own shape out of a background and this drawing.
def adaptive():
    def circle(x, y, r):
        return f'M{x - r},{y}a{r},{r} 0 1,0 {2 * r},0a{r},{r} 0 1,0 {-2 * r},0'

    def vector(road, stops):
        paths = ''.join(
            f'        <path android:pathData="{d}" android:strokeColor="{road}"\n'
            f'            android:strokeWidth="{WIDTH}" android:strokeLineCap="round"\n'
            '            android:strokeLineJoin="round" />\n' for d in ROAD)
        paths += ''.join(
            f'        <path android:pathData="{circle(x, y, STOP)}"\n'
            f'            android:fillColor="{colour}" />\n'
            for (x, y), colour in stops)
        # Small enough to stay inside whatever shape the phone uses.
        return (
            '<?xml version="1.0" encoding="utf-8"?>\n'
            '<!-- Made by tools/make-icons.py. Change that, not this. -->\n'
            '<vector xmlns:android="http://schemas.android.com/apk/res/android"\n'
            '    android:width="108dp" android:height="108dp"\n'
            '    android:viewportWidth="108" android:viewportHeight="108">\n'
            '    <group android:scaleX="0.14" android:scaleY="0.14"\n'
            '        android:translateX="17.6" android:translateY="18.44">\n'
            f'{paths}    </group>\n</vector>\n')

    layers = (
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
        '    <background android:drawable="@color/icon_background" />\n'
        '    <foreground android:drawable="@drawable/icon_foreground" />\n'
        '    <monochrome android:drawable="@drawable/icon_foreground" />\n'
        '</adaptive-icon>\n')
    colour = (
        '<resources>\n'
        f'    <color name="icon_background">{ORANGE}</color>\n'
        '</resources>\n')
    return {
        'drawable/icon_foreground.xml': vector(INK, STOPS),
        'mipmap-anydpi-v26/ic_launcher.xml': layers,
        'mipmap-anydpi-v26/ic_launcher_round.xml': layers,
        'values/icon.xml': colour,
    }


for folder, size in [('mdpi', 48), ('hdpi', 72), ('xhdpi', 96),
                     ('xxhdpi', 144), ('xxxhdpi', 192)]:
    for name, round_shape in [('ic_launcher', False), ('ic_launcher_round', True)]:
        icon(round_shape).resize((size, size), Image.LANCZOS).save(
            os.path.join(RES, f'mipmap-{folder}', f'{name}.png'))

for name, text in adaptive().items():
    path = os.path.join(RES, name)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', newline='\n') as file:
        file.write(text)
