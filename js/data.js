// First Optic — catalogue and stores.
// This file is the only place products live. Swap it for an API/database call that returns the same shape.
// lens: w,h,bridge,temple in millimetres. shape: see SHAPES in outline.js. glb: optional path to a scanned GLB model.

export const TINTS = {
  fume:     { c: '#17181b', o: .90, field: '#2b2c2f', name: ['Fumé', 'دخاني', 'Smoke'] },
  bordeaux: { c: '#5e0d22', o: .80, field: '#5b1024', name: ['Bordeaux', 'عنابي', 'Burgundy'] },
  ambre:    { c: '#8c4a0c', o: .74, field: '#8a4a10', name: ['Ambre', 'عنبري', 'Amber'] },
  vert:     { c: '#1b3a28', o: .84, field: '#1f3d2c', name: ['Vert bouteille', 'أخضر داكن', 'Bottle green'] },
  petrole:  { c: '#0a4752', o: .78, field: '#0c4a54', name: ['Pétrole', 'بترولي', 'Petrol'] },
  clair:    { c: '#e4eef0', o: .07, field: '#cfd0cb', name: ['Transparent', 'شفاف', 'Clear'] },
};

const F = { // frame finishes
  noir:    { kind: 'solid', c: '#0b0b0c', sw: '#131314', name: ['Noir', 'أسود', 'Black'] },
  ecaille: { kind: 'tortoise', c: '#8a4a1a', sw: '#7a431b', name: ['Écaille', 'صدفي', 'Tortoise'] },
  olive:   { kind: 'solid', c: '#25301f', sw: '#36432c', name: ['Olive', 'زيتوني', 'Olive'] },
  cristal: { kind: 'crystal', c: '#dcdad2', sw: '#d8d6cd', name: ['Cristal', 'كريستال', 'Crystal'] },
  prune:   { kind: 'solid', c: '#3b0b1b', sw: '#4d1226', name: ['Prune', 'خوخي', 'Plum'] },
  miel:    { kind: 'crystal', c: '#c77f2c', sw: '#c9893c', name: ['Miel', 'عسلي', 'Honey'] },
  or:      { kind: 'metal', c: '#d9a94e', sw: '#c99b45', name: ['Or', 'ذهبي', 'Gold'] },
  argent:  { kind: 'metal', c: '#d5d8da', sw: '#b9bdbf', name: ['Argent', 'فضي', 'Silver'] },
  canon:   { kind: 'metal', c: '#4a4c50', sw: '#4a4c50', name: ['Canon de fusil', 'رمادي معدني', 'Gunmetal'] },
};
const v = (f, t) => ({ id: f + '-' + t, ...F[f], tint: t });

// SAMPLE catalogue: names, prices, stock and popularity are placeholders to be replaced with the real stock list.
export const PRODUCTS = [
  { id: 'medina', name: 'Medina', type: 'sun', gender: 'men', shape: 'square', mat: 'acetate', w: 52, h: 40, bridge: 20, temple: 145, rim: 4.6, price: 219, pop: 98, isNew: true, feat: true, stock: 'in',
    v: [v('noir', 'bordeaux'), v('ecaille', 'ambre'), v('olive', 'vert')],
    d: ['Un carré épais aux angles adoucis. Le verre bordeaux se voit de loin, la monture tient toute seule le reste de la tenue.', 'إطار مربع سميك بزوايا ناعمة. العدسة العنابية تلفت النظر من بعيد.', 'A thick square with softened corners. The burgundy lens reads from across the street.'] },
  { id: 'zarzis', name: 'Zarzis', type: 'sun', gender: 'men', shape: 'aviator', mat: 'metal', w: 57, h: 48, bridge: 16, temple: 140, rim: 1.1, price: 249, pop: 91, isNew: true, feat: true, stock: 'in',
    v: [v('or', 'ambre'), v('canon', 'fume'), v('argent', 'petrole')],
    d: ['Le pilote à double pont, en métal fin. Large sur le visage, presque rien sur le nez.', 'نظارة طيار بجسر مزدوج من معدن رقيق. واسعة على الوجه وخفيفة على الأنف.', 'A double-bridge aviator in fine metal. Wide on the face, almost nothing on the nose.'] },
  { id: 'gammarth', name: 'Gammarth', type: 'sun', gender: 'unisex', shape: 'panto', mat: 'acetate', w: 48, h: 43, bridge: 22, temple: 145, rim: 3.8, price: 199, pop: 88, feat: true, stock: 'in',
    v: [v('ecaille', 'vert'), v('noir', 'fume'), v('miel', 'ambre')],
    d: ['Un panto rond en bas, droit en haut. La forme qui va à presque tout le monde, en écaille profonde.', 'شكل دائري من الأسفل ومستقيم من الأعلى، يناسب معظم الوجوه.', 'Round below, straight above. The shape that suits almost everyone, in deep tortoise.'] },
  { id: 'korba', name: 'Korba', type: 'sun', gender: 'women', shape: 'cat', mat: 'acetate', w: 54, h: 40, bridge: 17, temple: 140, rim: 4.4, price: 229, pop: 94, isNew: true, feat: true, stock: 'in',
    v: [v('prune', 'bordeaux'), v('noir', 'fume'), v('cristal', 'petrole')],
    d: ['Un œil-de-chat franc, relevé juste ce qu’il faut. Il tire le regard vers les tempes.', 'إطار عين القطة مرفوع بالقدر المناسب، يشدّ النظرة نحو الأعلى.', 'A frank cat-eye, lifted exactly enough. It draws the gaze toward the temples.'] },
  { id: 'kerkennah', name: 'Kerkennah', type: 'sun', gender: 'unisex', shape: 'oval', mat: 'metal', w: 50, h: 32, bridge: 20, temple: 140, rim: 1.1, price: 189, pop: 82, stock: 'order',
    v: [v('argent', 'petrole'), v('or', 'bordeaux'), v('canon', 'vert')],
    d: ['Petit ovale métal, porté un peu bas. Les années 90 sans la nostalgie.', 'إطار معدني بيضاوي صغير بروح التسعينات.', 'A small metal oval worn slightly low. The nineties without the nostalgia.'] },
  { id: 'tozeur', name: 'Tozeur', type: 'sun', gender: 'women', shape: 'rect', mat: 'acetate', w: 53, h: 31, bridge: 18, temple: 140, rim: 4.8, price: 179, pop: 76, stock: 'in',
    v: [v('miel', 'ambre'), v('noir', 'fume'), v('olive', 'vert')],
    d: ['Bas, large, épais. L’acétate miel laisse passer la lumière sur la joue.', 'منخفض وعريض وسميك. لون العسل يترك الضوء يمر على الوجنة.', 'Low, wide, thick. Honey acetate lets light through onto the cheek.'] },
  { id: 'sahel', name: 'Sahel', type: 'optical', gender: 'unisex', shape: 'panto', mat: 'acetate', w: 47, h: 41, bridge: 21, temple: 145, rim: 2.9, price: 169, pop: 96, feat: true, isNew: true, stock: 'in',
    v: [v('ecaille', 'clair'), v('cristal', 'clair'), v('noir', 'clair')],
    d: ['La monture de tous les jours. Assez fine pour l’écran, assez présente pour la photo.', 'إطار لكل يوم: رقيق أمام الشاشة وحاضر في الصورة.', 'The everyday frame. Slim enough for the screen, present enough for the photo.'] },
  { id: 'dougga', name: 'Dougga', type: 'optical', gender: 'men', shape: 'rect', mat: 'acetate', w: 54, h: 35, bridge: 18, temple: 145, rim: 3.2, price: 159, pop: 79, stock: 'in',
    v: [v('noir', 'clair'), v('ecaille', 'clair'), v('olive', 'clair')],
    d: ['Un rectangle net, pensé pour les verres progressifs : la hauteur est là où il faut.', 'مستطيل واضح يناسب العدسات التقدمية.', 'A clean rectangle with enough height for progressive lenses.'] },
  { id: 'nabeul', name: 'Nabeul', type: 'optical', gender: 'unisex', shape: 'round', mat: 'metal', w: 48, h: 46, bridge: 21, temple: 145, rim: 1, price: 189, pop: 85, stock: 'in',
    v: [v('or', 'clair'), v('argent', 'clair'), v('canon', 'clair')],
    d: ['Deux cercles, un pont, rien d’autre. Plaquettes réglables pour les nez fins comme pour les larges.', 'دائرتان وجسر لا أكثر. وسائد أنف قابلة للتعديل.', 'Two circles, one bridge, nothing else. Adjustable pads for narrow and wide noses.'] },
  { id: 'bizerte', name: 'Bizerte', type: 'optical', gender: 'women', shape: 'cat', mat: 'acetate', w: 52, h: 38, bridge: 17, temple: 140, rim: 3, price: 179, pop: 90, feat: true, stock: 'in',
    v: [v('cristal', 'clair'), v('prune', 'clair'), v('ecaille', 'clair')],
    d: ['L’œil-de-chat en version légère. En cristal, il disparaît presque ; en prune, il s’affirme.', 'عين القطة بنسخة خفيفة: يكاد يختفي بلون الكريستال ويبرز بلون الخوخ.', 'The cat-eye, lighter. In crystal it nearly vanishes; in plum it speaks up.'] },
  { id: 'carthage', name: 'Carthage', type: 'optical', gender: 'women', shape: 'hex', mat: 'metal', w: 50, h: 44, bridge: 20, temple: 140, rim: 1.1, price: 199, pop: 73, stock: 'order',
    v: [v('or', 'clair'), v('canon', 'clair'), v('argent', 'clair')],
    d: ['Six côtés à peine marqués. De loin c’est rond, de près c’est dessiné.', 'ستة أضلاع خفيفة: من بعيد دائري، ومن قريب مرسوم بدقة.', 'Six sides, barely marked. Round from afar, drawn up close.'] },
  { id: 'monastir', name: 'Monastir', type: 'optical', gender: 'men', shape: 'square', mat: 'acetate', w: 53, h: 39, bridge: 19, temple: 150, rim: 3.8, price: 169, pop: 70, stock: 'in',
    v: [v('olive', 'clair'), v('noir', 'clair'), v('miel', 'clair')],
    d: ['Un carré généreux pour les visages larges, avec des branches de 150 mm.', 'مربع واسع للوجوه العريضة بأذرع طولها 150 مم.', 'A generous square for wider faces, with 150 mm temples.'] },
];

// From First Optic's Instagram profile and Facebook cover (checked 22 Dec 2026). Open 7 days a week.
export const STORES = [
  { id: 'msaken', city: ['M’saken', 'مساكن', 'M’saken'], addr: ['94, rue Farhat Hached, 4070 M’saken, Sousse', '94 شارع فرحات حشاد، 4070 مساكن، سوسة', '94 Farhat Hached St, 4070 M’saken, Sousse'], tel: '27859565', open: 9, close: 19.5, q: 'First Optic, 94 rue Farhat Hached, Msaken' },
  { id: 'aouina', city: ['L’Aouina', 'العوينة', 'L’Aouina'], addr: ['Résidence Les Émeraudes, L’Aouina, Tunis', 'إقامة الزمرد، العوينة، تونس', 'Résidence Les Émeraudes, L’Aouina, Tunis'], tel: '26272922', open: 9, close: 21, q: 'First Optic, Laouina, Tunis' },
  { id: 'menzah', city: ['El Menzah 8', 'المنزه 8', 'El Menzah 8'], addr: ['40, avenue Othman Ibn Affane, Ariana', '40 شارع عثمان بن عفان، أريانة', '40 Othman Ibn Affane Ave, Ariana'], tel: '21262645', open: 9, close: 20, q: 'First Optic, 40 avenue Othman Ibn Affane, Ariana' },
];
// TEST VERSION: marks every WhatsApp message as a test. Set to false for the real launch.
export const TEST = true;
export const ORDER_TEL = '29411817';
export const EMAIL = 'optic.first@gmail.com';
export const SOCIAL = { Instagram: 'https://www.instagram.com/first_opticc/', Facebook: 'https://www.facebook.com/FirstOptique/', TikTok: 'https://www.tiktok.com/@firstopticc' };
export const byId = id => PRODUCTS.find(p => p.id === id);
