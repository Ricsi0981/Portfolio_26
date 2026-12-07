"""ÓVÁROS — the Old Quarter (last year's work). Autumn, golden hour.
Local tile coordinates: x 0..64, y 0..48 (top = the wall towards the Flower Fields)."""

GRASS = ['#6e8a2e', '#8aa436', '#a8bc46', '#c8d466']
DETAIL = dict(colors=['#e8843a', '#d0482e', '#f2c048', '#b0602a'], density=.010, style='leaf')
TREES = ['tree_autumn_o_s0', 'tree_autumn_o_b1', 'tree_autumn_r_s1', 'tree_autumn_y_s0', 'tree_autumn_y_b0', 'tree_autumn_o_b0', 'tree_autumn_r_s0', 'tree_autumn_y_s1']
SMALL = ['bush_autumn_o0', 'bush_autumn_y1', 'bush_autumn_o1', 'bush_autumn_y0', 'rock0', 'flowers3', 'bush_autumn_o0']
TREE_COUNT, SMALL_COUNT = 62, 80

ROAD = [(32, 4), (32, 10), (32, 16)]
RIVER = [(55, 8), (57, 20), (55.5, 32), (57, 42), (56, 50)]


def build(c):
    # ---------------------------------------------------------------- ground
    c.path([(32, 33), (32, 40), (31.5, 48)], 1.35)                       # south exit
    c.path([(22, 18), (17, 14), (16, 10), (15, 8)], 1.0)                 # to the stables
    c.path([(22, 24), (19, 25), (15, 29), (15.5, 33)], 1.0)              # to the tent & pond
    c.path([(42, 20), (46, 20), (49, 22), (51, 26)], 1.0)                # to the dyer
    c.path([(42, 27), (47, 30), (52, 29)], .9)                           # to the dock
    c.path([(38, 33), (42, 36), (45, 38)], .9)                           # to the tower
    c.path([(35, 9), (40, 6), (45, 3.5)], .9)                            # to the weather hill
    c.path([(25, 33), (22, 36), (20, 39)], .9)                           # to the mason & chess
    c.cobble((22, 16), (42, 33), ring=(32, 23))                          # town square
    c.pond((9.5, 37), 6.2, 3.9)
    c.garden((34.5, 36), (43.5, 42))
    c.dirt((3, 12.5), (15, 17))                                          # paddock
    c.hill((46, 5), 5, 3.4)
    c.keep_clear(1, 19.5, 14, 30.5)                                      # menagerie
    c.keep_clear(40, 2, 51, 8)                                           # weather hill

    # ---------------------------------------------------------------- the wall + arch to the Flower Fields
    ay = 0.9
    c.put('arch', 32, ay, solid=False)
    c.block(29.7, ay - 1.2, 30.7, ay); c.block(33.3, ay - 1.2, 34.3, ay)
    x = 29.7
    while x - 4 > -0.5:
        c.put('wall4', x - 2, ay); x -= 4
    x = 34.3
    while x + 4 < 52:
        c.put('wall4', x + 2, ay); x += 4
    c.put('wall1', x + 0.5, ay)

    # ---------------------------------------------------------------- town square
    c.put('fountain', 32, 25.2)
    c.put('scrolldesk', 27, 24.6)
    c.put('notice', 35.5, 17.6)
    for (lx, ly) in ((22.6, 16.9), (41.4, 16.9), (22.6, 33), (41.4, 33), (30.6, 41), (33.4, 47), (30.4, 4), (33.6, 4)):
        c.put('lamp', lx, ly)
    c.put('bench', 28, 30.5); c.put('bench', 36, 30.5)
    c.put('boxes9', 37.8, 27.6)
    c.put('stall_red', 25.6, 32.3)
    c.put('stall_blue', 38.6, 32.3)
    c.put('cart', 24, 21.5)
    c.put('pot0', 22.8, 26); c.put('pot1', 41.2, 23); c.put('pot2', 41.2, 26)

    # ---------------------------------------------------------------- around the square
    c.put('inn', 26, 15.6)
    c.put('barrel', 21.8, 15.3); c.put('barrel', 22.6, 15.6); c.put('crate', 30.2, 15.4)
    c.put('dicetable', 19.6, 18.4); c.put('barrel', 18.2, 18.2)
    c.critter('cat', 24.5, 16.6, 1.2, 8)
    c.put('gallery', 38.5, 15.6)
    c.put('easel', 42.8, 15.8)
    c.put('vane', 47.6, 5.3); c.put('telescope', 45.3, 5.6)
    c.put('house_d', 40, 8.3)
    c.put('tailor_house', 47, 15.6)
    c.put('smithy', 46.5, 24.4)
    c.put('crate', 50.6, 24.2); c.put('barrel', 51.2, 23.6)
    c.put('vats', 49.4, 21.2)
    # dock + boat (the dock is walkable over the water)
    c.put('dock3', 54, 30.4, solid=False)
    c.clear(51.5, 29.2, 56.5, 30.3)
    c.put('boat', 55.6, 31.8, solid=False)
    # alchemist's tower
    c.put('tower', 47.6, 41.2)
    c.put('barrel', 50.8, 41); c.put('crate', 51.6, 41.4)
    # garden fence
    c.put('fence_h4', 36.5, 35.9); c.put('fence_h1', 42.5, 35.9)
    c.put('fence_h4', 36.5, 42.7); c.put('fence_h1', 42.5, 42.7)
    c.put('fence_v3', 34.2, 42.6); c.put('fence_v3', 43.8, 42.6)
    c.clear(34.5, 38.4, 35.5, 39.6)
    c.put('pot1', 44.8, 43.5)
    # mason's unfinished wall
    c.put('ruin', 19, 42.6); c.put('crate', 15.4, 42.3)
    # chess under a red tree, Nagyi's bench
    c.put('tree_autumn_r_b0', 23.2, 35.4)
    c.put('chess', 21.6, 38.2)
    c.put('bench', 27.6, 37.2)
    # pond
    c.put('stump', 16.4, 37.6)
    c.put('log', 4.4, 33.2)
    for k in range(3):
        c.critter('duck', 8 + k * 1.8, 36.6 + (k % 2), 2.4, 6)
    # fortune teller
    c.put('tent', 17, 25.4)
    # menagerie
    c.put('fence_h4', 3.4, 20.4); c.put('fence_h4', 7.4, 20.4); c.put('fence_h3', 10.9, 20.4); c.put('fence_h1', 12.9, 20.4)
    c.put('fence_h4', 3.4, 29.6); c.put('fence_h4', 7.4, 29.6); c.put('fence_h1', 9.9, 29.6); c.put('fence_h1', 12.9, 29.6)
    for fx in (1.4, 13.2):
        c.put('fence_v4', fx, 29.6); c.put('fence_v4', fx, 25.2)
    for (k, x, y) in (('fox', 4, 23), ('pelican', 9, 24), ('gator', 5, 27.5), ('leopard', 10, 27.6), ('camel', 7, 25.5)):
        c.critter(k, x, y, 2.2, 10)
    c.put('haystack', 2.8, 32.6)
    # stables + paddock
    c.put('stable', 9.4, 12.1)
    c.put('fence_h4', 4.4, 17.7); c.put('fence_h4', 8.4, 17.7); c.put('fence_h4', 12.4, 17.7)
    c.put('fence_v1', 2.4, 17.6); c.put('fence_v1', 15.0, 17.6); c.put('fence_v2', 2.4, 15.9)
    for k, h in enumerate(('horse_red', 'horse_orange', 'horse_white', 'horse_black')):
        c.critter(h, 4.5 + k * 2.6, 14.4 + (k % 2) * 1.2, 1.6, 12)
    c.put('haystack', 15.8, 12.2)
    for k in range(4):
        c.critter('chicken', 18.5 + k * .8, 10.5 + (k % 2), 2.0, 10)
    c.put('house_e', 19.5, 9.6)
    # the hermit's hidden corner
    c.put('crystal', 3.3, 5.6)
    c.put('hut', 3.8, 3.6)
    # south houses
    c.put('well', 30.6, 44.2)
    c.put('house_a', 11, 45.6)
    c.put('house_c', 25.6, 46.8)
    c.put('house_b', 43, 47)
    c.put('cottage', 4.5, 41.6)
    c.put('signpost', 34.4, 46.6)
    c.keep_clear(30, 44.5, 34, 48)          # keep the entrance open
    # butterflies
    for k in range(4):
        r = c.rng('butterfly', k)
        c.critter(f'butterfly{k % 3}', r.uniform(10, 48), r.uniform(30, 46), 4, 20)
