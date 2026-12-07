"""VIRÁGMEZŐK — the Flower Fields (this half year). Spring, everything new.
Local tile coordinates: x 0..64, y 0..36."""

GRASS = ['#368238', '#469e42', '#5eb84e', '#86d260']
DETAIL = dict(colors=['#ff7a9a', '#ffffff', '#ffe05a', '#a88aff', '#6ab4ff', '#ff9a4a'], density=.016, style='flower')
TREES = ['tree_green_s0', 'tree_green_b1', 'tree_lush_s1', 'tree_blossom_s0', 'tree_blossom_b1', 'tree_lush_b0', 'pine_green0', 'tree_green_s1']
SMALL = ['bush_lush0', 'bush_green1', 'bush_blossom0', 'flowers1', 'flowers2', 'flowers_spring', 'rock0']
TREE_COUNT, SMALL_COUNT = 58, 70

ROAD = [(32, 0), (30.5, 8), (28, 15), (31, 22), (32, 30), (32, 36)]
RIVER = [(53.5, 8), (56, 20), (53.5, 32)]


def build(c):
    c.path([(29, 14), (22, 13), (15, 12)], .9)                 # to the cottage & windmill
    c.path([(31, 22), (37, 23), (43, 22)], .9)                 # to the dovecote
    c.path([(31, 26), (26, 28), (24, 30)], .9)                 # to the shepherd
    c.path([(32, 30), (37, 30), (40, 29)], .9)                 # to the theatre
    c.path([(31, 33.5), (22, 35.2), (11, 35.2)], .9)           # to the training ground
    c.crops((2, 14), (15, 19))
    c.keep_clear(11, 23.5, 22, 34.5)                           # shepherd meadow
    c.keep_clear(2, 26, 12, 34)                                # training ground
    c.keep_clear(17, 3, 29, 9)                                 # the knight's resting place

    # windmill + the knight's cottage
    c.put('windmill', 8.6, 12)
    c.put('cottage', 19.5, 10.6)
    c.put('pot0', 16.6, 10.9); c.put('pot2', 22.4, 10.9)
    # the blossom tree where the knight rests
    c.put('tree_blossom_hero', 24.5, 5.8)
    c.put('flowers_spring', 22.2, 7.2, solid=False); c.put('flowers0', 26.8, 7.4, solid=False)
    # dovecote
    c.put('dovecote', 45, 20.6)
    for k in range(4):
        c.critter('pigeon', 43 + k * 1.2, 15 + k, 5, 26)
    # shepherd meadow
    for y in (24.4, 33.6):
        c.put('fence_h4', 13.6, y); c.put('fence_h4', 17.6, y); c.put('fence_h1', 20.1, y)
    c.put('fence_v4', 11.6, 33.6); c.put('fence_v4', 11.6, 29.1)
    c.put('fence_v2', 21.2, 27.4); c.put('fence_v1', 21.2, 33.6)
    for k, d in enumerate(('dog_a', 'dog_b', 'dog_c')):
        c.critter(d, 14 + k * 2.4, 27 + k * 1.6, 3, 22)
    # travelling theatre
    c.put('wagon', 42.4, 30.6)
    c.put('bench', 40.5, 33.6); c.put('bench', 44.5, 33.6)
    # training ground
    c.put('rack', 3.8, 28.2)
    c.put('dummy', 6.5, 30.4); c.put('dummy', 9.6, 29.8); c.put('dummy', 5.2, 33.2)
    c.put('haystack', 13, 21)
    c.put('signpost', 33.8, 33.6)
    for k in range(14):
        r = c.rng('butterfly', k)
        c.critter(f'butterfly{k % 3}', r.uniform(5, 50), r.uniform(2, 34), 4, 20)
