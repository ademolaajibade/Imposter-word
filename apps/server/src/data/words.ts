import type { WordPair } from '../engine/types.js';

export const WORD_PAIRS: WordPair[] = [
  // ── FOOD (25 pairs) ───────────────────────────────────────────────────────
  {
    id: 'f01', category: 'Food',
    a: 'Jollof rice', b: 'Fried rice',
    aliases: { a: ['jollof'], b: ['fried rice'] },
  },
  {
    id: 'f02', category: 'Food',
    a: 'Suya', b: 'Asun',
    aliases: { a: ['suya meat'], b: [] },
  },
  {
    id: 'f03', category: 'Food',
    a: 'Eba', b: 'Amala',
    aliases: { a: ['garri eba', 'cassava eba'], b: ['yam flour'] },
  },
  {
    id: 'f04', category: 'Food',
    a: 'Puff puff', b: 'Chin chin',
    aliases: { a: ['puff-puff'], b: ['chinchin'] },
  },
  {
    id: 'f05', category: 'Food',
    a: 'Pepper soup', b: 'Egusi soup',
    aliases: { a: ['pepper-soup'], b: ['egusi'] },
  },
  {
    id: 'f06', category: 'Food',
    a: 'Indomie', b: 'Spaghetti',
    aliases: { a: ['noodles', 'instant noodles'], b: ['pasta'] },
  },
  {
    id: 'f07', category: 'Food',
    a: 'Dodo', b: 'Boli',
    aliases: { a: ['fried plantain', 'plantain'], b: ['roasted plantain'] },
  },
  {
    id: 'f08', category: 'Food',
    a: 'Moi moi', b: 'Akara',
    aliases: { a: ['moimoi', 'bean pudding'], b: ['bean cake', 'acaraje'] },
  },
  {
    id: 'f09', category: 'Food',
    a: 'Shawarma', b: 'Burger',
    aliases: { a: ['shawama'], b: ['hamburger'] },
  },
  {
    id: 'f10', category: 'Food',
    a: 'Stockfish', b: 'Ponmo',
    aliases: { a: ['okporoko', 'dried fish'], b: ['cowskin', 'kanda'] },
  },
  {
    id: 'f11', category: 'Food',
    a: 'Zobo', b: 'Kunu',
    aliases: { a: ['zobo drink', 'hibiscus drink'], b: ['kunun zaki'] },
  },
  {
    id: 'f12', category: 'Food',
    a: 'Ugba', b: 'Abacha',
    aliases: { a: ['oil bean', 'ukpaka'], b: ['african salad', 'cassava flakes'] },
  },
  {
    id: 'f13', category: 'Food',
    a: 'Ogbono soup', b: 'Banga soup',
    aliases: { a: ['ogbono', 'draw soup'], b: ['banga', 'palm nut soup'] },
  },
  {
    id: 'f14', category: 'Food',
    a: 'Ofe onugbu', b: 'Ofe oha',
    aliases: { a: ['bitter leaf soup'], b: ['ora soup', 'oha soup'] },
  },
  {
    id: 'f15', category: 'Food',
    a: 'Coconut rice', b: 'Ofada rice',
    aliases: { a: ['coconut jollof'], b: ['ofada', 'local rice'] },
  },
  {
    id: 'f16', category: 'Food',
    a: 'Groundnut', b: 'Cashew',
    aliases: { a: ['peanut', 'epa'], b: ['cashew nut', 'kaju'] },
  },
  {
    id: 'f17', category: 'Food',
    a: 'Pap', b: 'Custard',
    aliases: { a: ['ogi', 'akamu'], b: [] },
  },
  {
    id: 'f18', category: 'Food',
    a: 'Palm wine', b: 'Ogogoro',
    aliases: { a: ['palmwine', 'nkwu enu'], b: ['local gin', 'kaikai', 'sapele water'] },
  },
  {
    id: 'f19', category: 'Food',
    a: 'Kilishi', b: 'Kuli Kuli',
    aliases: { a: [], b: ['dried beef'] },
  },
  {
    id: 'f20', category: 'Food',
    a: 'Fura da nono', b: 'Yoghurt',
    aliases: { a: ['fura', 'nono'], b: ['yogurt'] },
  },
  {
    id: 'f21', category: 'Food',
    a: 'Agege bread', b: 'Butter bread',
    aliases: { a: ['agege'], b: ['sliced bread', 'white bread'] },
  },
  {
    id: 'f22', category: 'Food',
    a: 'Nkwobi', b: 'Isi ewu',
    aliases: { a: ['cowleg', 'spicy cowleg'], b: ['goat head', 'spiced goat head'] },
  },
  {
    id: 'f23', category: 'Food',
    a: 'Ofe akwu', b: 'Egusi soup',
    aliases: { a: ['palm nut soup', 'banga'], b: ['egusi', 'melon soup'] },
  },
  {
    id: 'f24', category: 'Food',
    a: 'Tuwo shinkafa', b: 'Tuwo masara',
    aliases: { a: ['tuwo', 'rice swallow'], b: ['corn swallow'] },
  },
  {
    id: 'f25', category: 'Food',
    a: 'Efo riro', b: 'Vegetable soup',
    aliases: { a: ['efo', 'yoruba vegetable soup'], b: ['green soup'] },
  },

  // ── NAIJA LIFE (20 pairs) ─────────────────────────────────────────────────
  {
    id: 'n01', category: 'Naija life',
    a: 'Danfo', b: 'Keke',
    aliases: { a: ['yellow bus', 'molue'], b: ['keke napep', 'tricycle', 'maruwa'] },
  },
  {
    id: 'n02', category: 'Naija life',
    a: 'NEPA', b: 'Generator',
    aliases: { a: ['phcn', 'light', 'eko electricity'], b: ['gen', 'plant', 'inverter'] },
  },
  {
    id: 'n03', category: 'Naija life',
    a: 'Uber', b: 'Bolt',
    aliases: { a: [], b: ['taxify'] },
  },
  {
    id: 'n04', category: 'Naija life',
    a: 'Okada', b: 'Power bike',
    aliases: { a: ['motorcycle taxi', 'bike man'], b: ['araba', 'hausa okada'] },
  },
  {
    id: 'n05', category: 'Naija life',
    a: 'Aso ebi', b: 'Ankara',
    aliases: { a: ['aso-ebi', 'party uniform'], b: ['ankara fabric', 'african print'] },
  },
  {
    id: 'n06', category: 'Naija life',
    a: 'Agbada', b: 'Kaftan',
    aliases: { a: ['babariga', 'flowing gown'], b: ['senator', 'jalabiya'] },
  },
  {
    id: 'n07', category: 'Naija life',
    a: 'NYSC', b: 'Soldier',
    aliases: { a: ['youth service', 'corper'], b: ['civil defence'] },
  },
  {
    id: 'n08', category: 'Naija life',
    a: 'POS', b: 'ATM',
    aliases: { a: ['pos machine', 'transfer'], b: ['cash machine'] },
  },
  {
    id: 'n09', category: 'Naija life',
    a: 'Buka', b: 'Mama put',
    aliases: { a: ['local restaurant', 'buka joint'], b: ['food seller', 'roadside food'] },
  },
  {
    id: 'n10', category: 'Naija life',
    a: 'Market', b: 'Mall',
    aliases: { a: ['open market', 'balogun'], b: ['shopping mall', 'palms'] },
  },
  {
    id: 'n11', category: 'Naija life',
    a: 'Nollywood', b: 'Hollywood',
    aliases: { a: ['nigerian movies', 'nollywood film'], b: ['american films', 'hollywood film'] },
  },
  {
    id: 'n12', category: 'Naija life',
    a: 'Church', b: 'Mosque',
    aliases: { a: ['chapel', 'cathedral'], b: ['masjid', 'jumat'] },
  },
  {
    id: 'n13', category: 'Naija life',
    a: 'Mainland', b: 'Island',
    aliases: { a: ['lagos mainland'], b: ['lagos island', 'vi', 'lekki'] },
  },
  {
    id: 'n14', category: 'Naija life',
    a: 'Area boy', b: 'Agbero',
    aliases: { a: ['area boys', 'omo onile'], b: ['motor park tout', 'park tout'] },
  },
  {
    id: 'n15', category: 'Naija life',
    a: 'Owambe', b: 'House party',
    aliases: { a: ['owambe party', 'yoruba party'], b: ['indoor party'] },
  },
  {
    id: 'n16', category: 'Naija life',
    a: 'BRT', b: 'Molue',
    aliases: { a: ['bus rapid transit', 'blue bus'], b: ['old bus', 'faded bus'] },
  },
  {
    id: 'n17', category: 'Naija life',
    a: 'Lace', b: 'Aso oke',
    aliases: { a: ['lace fabric', 'george'], b: ['aso-oke', 'handwoven'] },
  },
  {
    id: 'n18', category: 'Naija life',
    a: 'Bride price', b: 'Dowry',
    aliases: { a: ['lobola', 'ije nwanyi'], b: ['bride wealth'] },
  },
  {
    id: 'n19', category: 'Naija life',
    a: 'Landlord', b: 'Caretaker',
    aliases: { a: ['oga landlord', 'property owner'], b: ['estate agent', 'property manager'] },
  },
  {
    id: 'n20', category: 'Naija life',
    a: 'WAEC', b: 'NECO',
    aliases: { a: ['west africa exams', 'o level'], b: ['national exams'] },
  },

  // ── PLACES (20 pairs) ─────────────────────────────────────────────────────
  {
    id: 'p01', category: 'Places',
    a: 'Lekki', b: 'VI',
    aliases: { a: ['lekki phase 1'], b: ['victoria island', 'v.i.'] },
  },
  {
    id: 'p02', category: 'Places',
    a: 'Abuja', b: 'Lagos',
    aliases: { a: ['fct', 'federal capital'], b: ['eko', 'lasgidi'] },
  },
  {
    id: 'p03', category: 'Places',
    a: 'Surulere', b: 'Yaba',
    aliases: { a: [], b: ['yaba left'] },
  },
  {
    id: 'p04', category: 'Places',
    a: 'Ikeja', b: 'Oshodi',
    aliases: { a: ['gra ikeja', 'airport road'], b: [] },
  },
  {
    id: 'p05', category: 'Places',
    a: 'Onitsha', b: 'Aba',
    aliases: { a: ['onitsha market'], b: ['aba made'] },
  },
  {
    id: 'p06', category: 'Places',
    a: 'Kano', b: 'Kaduna',
    aliases: { a: ['kano state'], b: ['kaduna state', 'kaduna city'] },
  },
  {
    id: 'p07', category: 'Places',
    a: 'Port Harcourt', b: 'Warri',
    aliases: { a: ['ph city', 'garden city'], b: ['warri kingdom'] },
  },
  {
    id: 'p08', category: 'Places',
    a: 'Benin City', b: 'Enugu',
    aliases: { a: ['benin', 'bini city'], b: ['coal city', 'enugu state'] },
  },
  {
    id: 'p09', category: 'Places',
    a: 'Calabar', b: 'Uyo',
    aliases: { a: ['calabar city', 'cross river'], b: ['uyo city', 'akwa ibom'] },
  },
  {
    id: 'p10', category: 'Places',
    a: 'Ibadan', b: 'Abeokuta',
    aliases: { a: ['ibadan city', 'oluyole'], b: ['ake', 'egba land'] },
  },
  {
    id: 'p11', category: 'Places',
    a: 'Ikoyi', b: 'Banana Island',
    aliases: { a: ['old ikoyi'], b: [] },
  },
  {
    id: 'p12', category: 'Places',
    a: 'Computer Village', b: 'Alaba market',
    aliases: { a: ['ikeja computer village'], b: ['alaba international'] },
  },
  {
    id: 'p13', category: 'Places',
    a: 'Balogun', b: 'Tejuosho',
    aliases: { a: ['balogun market'], b: ['yaba market', 'tejuosho market'] },
  },
  {
    id: 'p14', category: 'Places',
    a: 'Eko Atlantic', b: 'Lekki Phase 1',
    aliases: { a: ['eko atlantic city'], b: ['lekki 1'] },
  },
  {
    id: 'p15', category: 'Places',
    a: 'Maitama', b: 'Asokoro',
    aliases: { a: ['maitama abuja'], b: ['asokoro abuja', 'aso villa area'] },
  },
  {
    id: 'p16', category: 'Places',
    a: 'Festac', b: 'Satellite Town',
    aliases: { a: ['festac town', '2nd avenue'], b: ['satellite'] },
  },
  {
    id: 'p17', category: 'Places',
    a: 'Jos', b: 'Kaduna',
    aliases: { a: ['jos city', 'plateau state'], b: ['kaduna state'] },
  },
  {
    id: 'p18', category: 'Places',
    a: 'Owerri', b: 'Enugu',
    aliases: { a: ['owerri city', 'heartland'], b: ['coal city'] },
  },
  {
    id: 'p19', category: 'Places',
    a: 'Ajah', b: 'Sangotedo',
    aliases: { a: [], b: [] },
  },
  {
    id: 'p20', category: 'Places',
    a: 'Wuse', b: 'Garki',
    aliases: { a: ['wuse 2', 'wuse market'], b: ['garki abuja'] },
  },

  // ── MUSIC (25 pairs) ──────────────────────────────────────────────────────
  {
    id: 'm01', category: 'Music',
    a: 'Burna Boy', b: 'Wizkid',
    aliases: { a: ['burna', 'odogwu', 'african giant'], b: ['wiz', 'starboy', 'machala'] },
  },
  {
    id: 'm02', category: 'Music',
    a: 'Davido', b: 'D\'banj',
    aliases: { a: ['omo baba olowo', 'odb', '001'], b: ['koko master', 'dbanj'] },
  },
  {
    id: 'm03', category: 'Music',
    a: 'Rema', b: 'Fireboy DML',
    aliases: { a: [], b: ['fireboy', 'paul damixie'] },
  },
  {
    id: 'm04', category: 'Music',
    a: 'Fela Kuti', b: 'King Sunny Ade',
    aliases: { a: ['fela', 'abami eda'], b: ['ksa', 'sunny ade'] },
  },
  {
    id: 'm05', category: 'Music',
    a: 'Tiwa Savage', b: 'Yemi Alade',
    aliases: { a: ['tiwa', 'madam savage'], b: ['yemi', 'mama africa'] },
  },
  {
    id: 'm06', category: 'Music',
    a: 'Olamide', b: 'Phyno',
    aliases: { a: ['baddo', 'baddest'], b: ['phynofino', 'ezege'] },
  },
  {
    id: 'm07', category: 'Music',
    a: 'CKay', b: 'Omah Lay',
    aliases: { a: ['ckay love nwantiti'], b: [] },
  },
  {
    id: 'm08', category: 'Music',
    a: 'Asake', b: 'Seyi Vibez',
    aliases: { a: ['mr money', 'asake singer'], b: ['seyi', 'baddest'] },
  },
  {
    id: 'm09', category: 'Music',
    a: 'Flavour', b: 'Iyanya',
    aliases: { a: ['flavour n\'abania', 'ijele'], b: ['mr oreo'] },
  },
  {
    id: 'm10', category: 'Music',
    a: 'Falz', b: 'M.I Abaga',
    aliases: { a: ['falz the bahd guy'], b: ['m.i', 'jude abaga', 'chocolate city'] },
  },
  {
    id: 'm11', category: 'Music',
    a: 'Simi', b: 'Adekunle Gold',
    aliases: { a: ['simisola', 'simi singer'], b: ['ag baby', 'adekunle'] },
  },
  {
    id: 'm12', category: 'Music',
    a: 'Ayra Starr', b: 'Tems',
    aliases: { a: ['ayra', 'mavin artist'], b: ['temilade', 'tems singer'] },
  },
  {
    id: 'm13', category: 'Music',
    a: 'Zlatan', b: 'Naira Marley',
    aliases: { a: ['zlatan ibile', 'beast'], b: ['marlian', 'president of marlians'] },
  },
  {
    id: 'm14', category: 'Music',
    a: '2face Idibia', b: 'P-Square',
    aliases: { a: ['2baba', 'innocent idibia', 'african queen'], b: ['psquare', 'peter and paul okoye'] },
  },
  {
    id: 'm15', category: 'Music',
    a: 'Afrobeats', b: 'Amapiano',
    aliases: { a: ['afropop', 'afro music'], b: ['log log', 'south african music'] },
  },
  {
    id: 'm16', category: 'Music',
    a: 'Mohbad', b: 'Portable',
    aliases: { a: ['imole', 'light'], b: ['zazu zeh', 'habeeb'] },
  },
  {
    id: 'm17', category: 'Music',
    a: 'Mr Eazi', b: 'Joeboy',
    aliases: { a: ['eazi', 'bankulize'], b: [] },
  },
  {
    id: 'm18', category: 'Music',
    a: 'Ruger', b: 'Kizz Daniel',
    aliases: { a: ['ruger musician'], b: ['vado', 'buga'] },
  },
  {
    id: 'm19', category: 'Music',
    a: 'Wande Coal', b: 'Banky W',
    aliases: { a: ['mushin to mo\'hits', 'tuale'], b: ['bankole wellington', 'yes yes'] },
  },
  {
    id: 'm20', category: 'Music',
    a: 'Davido', b: 'Wizkid',
    aliases: { a: ['omo baba olowo', '30bg'], b: ['starboy', 'machala', 'wiz'] },
  },
  {
    id: 'm21', category: 'Music',
    a: '9ice', b: 'Reminisce',
    aliases: { a: ['alapomeji', '9ice singer'], b: ['alaga ibile', 'remi'] },
  },
  {
    id: 'm22', category: 'Music',
    a: 'Oxlade', b: 'Gyakie',
    aliases: { a: ['oxlade singer', 'kayt'], b: ['forever gyakie'] },
  },
  {
    id: 'm23', category: 'Music',
    a: 'Tekno', b: 'Mr Real',
    aliases: { a: ['tekno miles', 'pana'], b: ['legbegbe', 'mr real singer'] },
  },
  {
    id: 'm24', category: 'Music',
    a: 'Highlife', b: 'Fuji',
    aliases: { a: ['highlife music', 'ghanaian highlife'], b: ['fuji music', 'wasiu ayinde'] },
  },
  {
    id: 'm25', category: 'Music',
    a: 'Afropop', b: 'Afrobeat',
    aliases: { a: ['afro pop'], b: ['fela afrobeat', 'afrobeat genre'] },
  },

  // ── TECH (15 pairs) ───────────────────────────────────────────────────────
  {
    id: 't01', category: 'Tech',
    a: 'Netflix', b: 'Showmax',
    aliases: { a: [], b: [] },
  },
  {
    id: 't02', category: 'Tech',
    a: 'WhatsApp', b: 'Telegram',
    aliases: { a: ['whatsapp messenger'], b: [] },
  },
  {
    id: 't03', category: 'Tech',
    a: 'iPhone', b: 'Samsung',
    aliases: { a: ['apple phone', 'ios phone'], b: ['samsung phone', 'android', 'galaxy'] },
  },
  {
    id: 't04', category: 'Tech',
    a: 'Zoom', b: 'Google Meet',
    aliases: { a: ['zoom call', 'zoom meeting'], b: ['meet', 'google meet call'] },
  },
  {
    id: 't05', category: 'Tech',
    a: 'Twitter', b: 'Instagram',
    aliases: { a: ['x', 'x.com', 'tweeting'], b: ['ig', 'insta'] },
  },
  {
    id: 't06', category: 'Tech',
    a: 'TikTok', b: 'Instagram Reels',
    aliases: { a: ['tiktok video', 'for you page', 'fyp'], b: ['reels', 'ig reels'] },
  },
  {
    id: 't07', category: 'Tech',
    a: 'Paystack', b: 'Flutterwave',
    aliases: { a: [], b: ['flutter'] },
  },
  {
    id: 't08', category: 'Tech',
    a: 'Kuda', b: 'Opay',
    aliases: { a: ['kuda bank', 'kuda mfb'], b: ['opay bank', 'o-pay'] },
  },
  {
    id: 't09', category: 'Tech',
    a: 'Jumia', b: 'Konga',
    aliases: { a: ['jumia nigeria'], b: ['konga nigeria'] },
  },
  {
    id: 't10', category: 'Tech',
    a: 'YouTube', b: 'TikTok',
    aliases: { a: ['youtube videos'], b: ['tiktok short videos'] },
  },
  {
    id: 't11', category: 'Tech',
    a: 'Laptop', b: 'iPad',
    aliases: { a: ['notebook', 'computer'], b: ['tablet', 'apple tablet'] },
  },
  {
    id: 't12', category: 'Tech',
    a: 'Android', b: 'iOS',
    aliases: { a: ['android phone', 'google os'], b: ['apple os', 'iphone software'] },
  },
  {
    id: 't13', category: 'Tech',
    a: 'Spotify', b: 'Boomplay',
    aliases: { a: ['spotify music'], b: ['boomplay music', 'africa music app'] },
  },
  {
    id: 't14', category: 'Tech',
    a: 'Google', b: 'Bing',
    aliases: { a: ['google search', 'google.com'], b: ['microsoft bing'] },
  },
  {
    id: 't15', category: 'Tech',
    a: 'Interswitch', b: 'Remita',
    aliases: { a: ['verve card', 'interswitch payment'], b: ['remita payment'] },
  },

  // ── BRANDS (20 pairs) ─────────────────────────────────────────────────────
  {
    id: 'b01', category: 'Brands',
    a: 'MTN', b: 'Airtel',
    aliases: { a: ['mtn network', 'mtn nigeria'], b: ['airtel nigeria'] },
  },
  {
    id: 'b02', category: 'Brands',
    a: 'Pepsi', b: 'Coca-Cola',
    aliases: { a: [], b: ['coke', 'coca cola'] },
  },
  {
    id: 'b03', category: 'Brands',
    a: 'Glo', b: '9mobile',
    aliases: { a: ['globacom', 'glo network'], b: ['etisalat', '9mobile network'] },
  },
  {
    id: 'b04', category: 'Brands',
    a: 'Guinness', b: 'Star beer',
    aliases: { a: ['guinness stout', 'foreign extra'], b: ['star lager', 'star nigerian beer'] },
  },
  {
    id: 'b05', category: 'Brands',
    a: 'Milo', b: 'Ovaltine',
    aliases: { a: ['milo drink', 'nestle milo'], b: ['ovaltine drink'] },
  },
  {
    id: 'b06', category: 'Brands',
    a: 'Indomie', b: 'Minimie',
    aliases: { a: ['indomie noodles'], b: ['minimie noodles', 'dangote noodles'] },
  },
  {
    id: 'b07', category: 'Brands',
    a: 'Peak milk', b: 'Dano milk',
    aliases: { a: ['peak dairy', 'peak tin milk'], b: ['dano tin milk'] },
  },
  {
    id: 'b08', category: 'Brands',
    a: 'Omo', b: 'Ariel',
    aliases: { a: ['omo detergent', 'omo washing'], b: ['ariel detergent', 'ariel washing'] },
  },
  {
    id: 'b09', category: 'Brands',
    a: 'Chi juice', b: 'Five Alive',
    aliases: { a: ['chi exotic', 'chi limited'], b: ['five alive juice', 'coca-cola juice'] },
  },
  {
    id: 'b10', category: 'Brands',
    a: 'Shoprite', b: 'Spar',
    aliases: { a: ['shoprite nigeria'], b: ['spar supermarket'] },
  },
  {
    id: 'b11', category: 'Brands',
    a: 'Access Bank', b: 'GTBank',
    aliases: { a: ['access', 'access holdings'], b: ['guaranty trust', 'gtco', 'gt bank'] },
  },
  {
    id: 'b12', category: 'Brands',
    a: 'First Bank', b: 'UBA',
    aliases: { a: ['firstbank', 'first bank of nigeria'], b: ['united bank for africa'] },
  },
  {
    id: 'b13', category: 'Brands',
    a: 'DSTV', b: 'StarTimes',
    aliases: { a: ['dstv satellite', 'multichoice'], b: ['startimes tv', 'star times'] },
  },
  {
    id: 'b14', category: 'Brands',
    a: 'Dangote', b: 'BUA',
    aliases: { a: ['dangote group', 'dangote cement'], b: ['bua group', 'bua cement'] },
  },
  {
    id: 'b15', category: 'Brands',
    a: 'Nescafé', b: 'Lipton',
    aliases: { a: ['nescafe', 'nestle coffee'], b: ['lipton tea', 'yellow label'] },
  },
  {
    id: 'b16', category: 'Brands',
    a: 'Lucozade', b: 'Ribena',
    aliases: { a: ['lucozade boost', 'lucozade sport'], b: ['ribena drink', 'blackcurrant'] },
  },
  {
    id: 'b17', category: 'Brands',
    a: 'Cowbell', b: 'Milo',
    aliases: { a: ['cowbell cocoa', 'frieslandcampina'], b: ['milo drink', 'nestle milo'] },
  },
  {
    id: 'b18', category: 'Brands',
    a: 'Chivita', b: 'Hollandia',
    aliases: { a: ['chivita juice', 'chi limited juice'], b: ['hollandia juice', 'frieslandcampina'] },
  },
  {
    id: 'b19', category: 'Brands',
    a: 'Zenith Bank', b: 'Sterling Bank',
    aliases: { a: ['zenith', 'zenith bank plc'], b: ['sterling', 'sterling bank plc'] },
  },
  {
    id: 'b20', category: 'Brands',
    a: 'Tecno', b: 'Infinix',
    aliases: { a: ['tecno phone', 'tecno mobile'], b: ['infinix phone', 'infinix mobile'] },
  },
];
