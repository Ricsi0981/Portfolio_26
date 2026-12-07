"""Appearance recipes for every character. Personalities and dialogue live in js/villagers.js."""

CAST = {
    # the player
    'lovag': dict(hair='#7a4428', hairstyle='swept', top='#2f5fa8', bottom='#4a3c34', acc=['cape', 'sword'], capecol='#24488a', skin='fair'),

    # ------------------------------------------------ Old Quarter (last year)
    'halasz': dict(kind='old', hair='#e8e4dc', hairstyle='bald', beard='full', beardcol='#f2eee6', top='#4a6a8a', bottom='#5a4a3a',
                   hat='straw', hatcol='#d8bc7a', bandcol='#4a6a8a', skin='tan', closedeyes=True, mouth='smile'),
    'fogados': dict(hair='#a8442a', hairstyle='bun', top='#b8402e', dress=True, dresscol='#8a2e2a', acc=['apron'], skin='fair', mouth='grin', blush=True),
    'arus': dict(hair='#1e1a24', hairstyle='swept', top='#6a3aa6', bottom='#2a2438', acc=['scarf'], scarfcol='#f2c440', hat='beret', hatcol='#3a2a5a',
                 skin='tan', mouth='smirk', brows='raised'),
    'lovasz': dict(hair='#d0502a', hairstyle='ponytail', top='#3a7a4a', bottom='#5a4030', shoes='#2a1a12', skin='light', freckles=True, mouth='grin', acc=['scarf'], scarfcol='#e8c040'),
    'kovacs': dict(kind='big', hair='#2a2220', hairstyle='bald', beard='full', beardcol='#2a2220', top='#7a5a3a', acc=['apron'], aproncol='#4a3a34', skin='tan', mouth='flat'),
    'keretezo': dict(hair='#e8d070', hairstyle='curly', top='#d86a8a', bottom='#3a3a5a', hat='beret', hatcol='#2a6a8a', glasses=True, skin='light', mouth='open', brows='raised'),
    'allatgondozo': dict(hair='#6a3a1e', hairstyle='braids', top='#8a6a3a', bottom='#4a5a3a', freckles=True, skin='fair', acc=['bag'], mouth='smile'),
    'revesz': dict(hair='#3a3030', hairstyle='short', top='#3a4a5a', bottom='#2a2a32', hat='hood', hatcol='#3a4a5a', beard='full', beardcol='#4a4040', skin='light', mouth='flat', brows='calm'),
    'lampas': dict(kind='old', hair='#c8c8c8', hairstyle='wild', top='#4a4a6a', bottom='#3a3030', hat='cap', hatcol='#2a2a3a', skin='pale', mouth='grin', brows='raised', glasses=True),
    'szerzetes': dict(hair='#8a6a4a', hairstyle='bald', top='#7a5a3a', robe=True, skin='light', closedeyes=True, mouth='smile'),
    'zsoldos': dict(hair='#2a1e1a', hairstyle='spiky', top='#8a2e2e', bottom='#3a3030', hat='bandana', hatcol='#2a2a2a', skin='brown', scar=True, mouth='smirk', brows='angry', acc=['sword']),
    'idojos': dict(kind='old', hair='#d8d8e8', hairstyle='bun', top='#3a5aa6', dress=True, dresscol='#2a4a8a', glasses=True, skin='light', acc=['cane', 'scarf'], scarfcol='#e8e0f0', mouth='smile'),
    'josno': dict(hair='#1e1424', hairstyle='long', top='#6a2a8a', dress=True, dresscol='#4a1a6a', hat='kerchief', hatcol='#d8a83a', skin='brown', mouth='smirk', brows='raised', acc=['scarf'], scarfcol='#d6344a'),
    'festo': dict(hair='#3a8ad6', hairstyle='bob', top='#f2c440', bottom='#d6344a', acc=['apron'], aproncol='#e8e0ff', skin='fair', mouth='grin', blush=True),
    'buvesz': dict(kind='kid', hair='#2a1a14', hairstyle='spiky', top='#d6344a', bottom='#2a2a5a', hat='wizard', hatcol='#2a2a6a', skin='tan', mouth='grin', acc=['cape'], capecol='#2a2a6a'),
    'komuves': dict(hair='#6a5a4a', hairstyle='short', top='#c8803a', bottom='#4a4a5a', hat='cap', hatcol='#e0c060', beard='mustache', skin='fair', mouth='frown', brows='angry'),
    'kertesz': dict(hair='#3a2a1a', hairstyle='curly', top='#5aa04a', bottom='#6a5a3a', hat='straw', hatcol='#e8cc80', bandcol='#5aa04a', skin='dark', mouth='smile', blush=True),
    'szabo': dict(hair='#2a2a2a', hairstyle='swept', top='#2a2a3a', bottom='#2a2a3a', acc=['scarf'], scarfcol='#e8c040', glasses=True, skin='light', mouth='flat', brows='raised', beard='mustache'),
    'alkimista': dict(kind='old', hair='#f0f0f0', hairstyle='wild', top='#5a3a8a', robe=True, glasses=True, beard='long', beardcol='#f0f0f0', skin='light', mouth='grin', brows='raised'),
    'remete': dict(kind='old', hair='#9aa89a', hairstyle='long', top='#2a3a2a', robe=True, hat='hood', hatcol='#2a3a2a', beard='long', beardcol='#a8b8a8', skin='pale', eyecol='#3aff8a', mouth='flat'),
    'irnok': dict(hair='#e8e8f0', hairstyle='long', top='#1e3a6a', robe=True, skin='pale', glasses=True, mouth='smile', eyecol='#3a7ad6', acc=['book'], bookcol='#c89a2a'),
    'nagyi': dict(kind='old', hair='#e8e8e8', hairstyle='bun', top='#7a4a6a', dress=True, dresscol='#5a3a5a', hat='kerchief', hatcol='#c84a5a', acc=['cane'], skin='fair', mouth='smile', closedeyes=True),
    'mosono': dict(hair='#8a5a3a', hairstyle='bun', top='#5a8ab4', dress=True, dresscol='#3a6a94', acc=['apron'], hat='kerchief', hatcol='#f2f0e8', skin='tan', mouth='open', brows='raised'),
    'gyerek1': dict(kind='kid', hair='#e8c050', hairstyle='short', top='#3a8ad6', bottom='#5a4a3a', skin='fair', freckles=True, mouth='grin'),
    'gyerek2': dict(kind='kid', hair='#4a2a1a', hairstyle='braids', top='#e86a8a', dress=True, dresscol='#e86a8a', skin='brown', mouth='open'),

    # ------------------------------------------------ Flower Fields (this half year)
    'fegyvermester': dict(hair='#9a9a9a', hairstyle='short', top='#5a6a7a', bottom='#3a3a42', hat='helmet', beard='mustache', beardcol='#c8c8c8', skin='tan', scar=True, mouth='flat', brows='angry'),
    'szinesz': dict(hair='#c8402a', hairstyle='long', top='#d6344a', bottom='#2a2a3a', hat='beret', hatcol='#f2c440', skin='light', mouth='open', brows='raised', acc=['cape'], capecol='#6a2a8a'),
    'rendezo': dict(hair='#3a3a3a', hairstyle='short', top='#2a5a5a', bottom='#2a2a2a', glasses=True, acc=['scarf', 'book'], scarfcol='#f2f0e8', bookcol='#2a2a2a', skin='brown', mouth='flat', beard='full', beardcol='#3a3a3a'),
    'galambasz': dict(hair='#d8a050', hairstyle='swept', top='#3a6ab4', bottom='#5a4a3a', hat='cap', hatcol='#d6344a', acc=['bag'], skin='fair', mouth='grin', freckles=True),
    'pasztorlany': dict(hair='#f0d070', hairstyle='ponytail', top='#f2f0e8', dress=True, dresscol='#6aa8e0', hat='flowers', skin='light', mouth='grin', blush=True),
    'molnar': dict(kind='big', hair='#f2f0e8', hairstyle='short', top='#e8e0d0', bottom='#8a7a6a', beard='full', beardcol='#f2f0e8', hat='cap', hatcol='#f2f0e8', skin='fair', mouth='grin'),
}
