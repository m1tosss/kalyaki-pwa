"""Generate rough sketches of a fox for the class missing from Quick, Draw!"""
import math
import random as rng


def fox_drawing():
    # A pointed muzzle, large triangular ears and an optional bushy tail.
    strokes = []
    def line(*points):
        strokes.append([(x + rng.gauss(0, 3.2), y + rng.gauss(0, 3.2)) for x, y in points])

    def ring(x, y, radius):
        line(*[(x + radius * math.cos(i*math.pi/6), y + radius * math.sin(i*math.pi/6))
               for i in range(13)])

    size = rng.uniform(0.7, 1.25)
    bottom = rng.uniform(55, 96)
    apex = rng.uniform(41, 96)
    ears = rng.uniform(55, 112)
    inner = rng.uniform(16, 49)
    eye = rng.uniform(22, 42)
    for sign in (-1, 1):
        def x(n): return sign * n
        line((0, -27), (x(inner), -27), (x(apex), -ears), (x(76), 1),
             (x(91), 5), (x(42), 42), (0, bottom))
        if rng.random() < .6:
            line((x(inner+8), -20), (x(apex), -ears + 25), (x(61), -5))
        if rng.random() < .52:
            line((x(82), 5), (x(30), 24), (0, bottom-5))
        ring(x(eye), 5, rng.uniform(2, 11))
    ring(0, bottom-7, rng.uniform(4, 14))
    if rng.random() < .46:
        line((-42,45),(-57,120),(-57,174),(59,176),(54,95),(42,45))
        line((-14,125),(-16,174),(11,177),(11,119))
        line((56,159),(93,108),(153,88),(177,38),(187,113),(138,159),(55,171))
        line((122,102),(115,122),(143,123),(130,145),(155,150))
    xs, ys = zip(*(point for stroke in strokes for point in stroke))
    ratio = 255 / max(max(xs)-min(xs), (max(ys)-min(ys))*size)
    return [[[(x-min_x)*ratio for x,y in stroke], [(y-min_y)*size*ratio for x,y in stroke]]
            for min_x, min_y in [(min(xs), min(ys))] for stroke in strokes]
