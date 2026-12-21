// All words for Axin' ur Taxin'. Wren (Writer). Rework words of 20 Dec 2026 (was content2.js), merged by Theo.
// Contract: see CLAUDE.md, "AX.CONTENT".
window.AX = window.AX || {};
window.AX.CONTENT = {

  // 1. Companies. size: sole (S), partnership (M), limited (L).
  // logo = a pixel-logo idea for Mira, 4 words or fewer.
  // Crumbsworth Bakery is "just a bakery", so it has no directors and is not audited here.
  companies: [
    { id: 'tuck',    name: 'F. Tuck Tweed Repairs',   trade: 'Tailoring',  directors: ['Fennimore Tuck'],                 size: 'sole',        logo: 'Flat cap, needle' },
    { id: 'gord',    name: 'McNab Gardens',           trade: 'Gardening',  directors: ['Gordy McNab'],                    size: 'sole',        logo: 'Bobble hat trowel' },
    { id: 'vance',   name: 'Vance Drives',            trade: 'Lessons',    directors: ['Vance Oduya'],                    size: 'sole',        logo: 'L-plate with shades' },
    { id: 'rex',     name: 'Rex Harlowe Magic',       trade: 'Magic',      directors: ['Rex Harlowe'],                    size: 'sole',        logo: 'Top hat, sparkles' },
    { id: 'dot',     name: 'Dot Hemming Alterations', trade: 'Sewing',     directors: ['Dorothy Hemming'],                size: 'sole',        logo: 'Pincushion heart' },
    { id: 'bloom',   name: 'Bloom & Bright',          trade: 'Tutoring',   directors: ['Margery Bloom', 'Ada Bright'],    size: 'partnership', logo: 'Apple on books' },
    { id: 'pip',     name: 'Pip & Juno Removals',     trade: 'Removals',   directors: ['Pip Lindqvist', 'Juno Patel'],    size: 'partnership', logo: 'Box with legs' },
    { id: 'sudd',    name: 'Suddsworth & Fry',        trade: 'Laundry',    directors: ['Hal Suddsworth', 'Bea Fry'],      size: 'partnership', logo: 'Sock in bubbles' },
    { id: 'quill',   name: 'Quill & Inkpen',          trade: 'Printing',   directors: ['Otto Quill', 'Nell Inkpen'],      size: 'partnership', logo: 'Inky quill' },
    { id: 'cobble',  name: 'Cobble & Lace',           trade: 'Shoes',      directors: ['Ned Cobble', 'Iris Lace'],        size: 'partnership', logo: 'Boot with bow' },
    { id: 'tinker',  name: 'Tinkerbell Clocks Ltd',   trade: 'Clocks',     directors: ['Ivor Tinkerbell'],                size: 'limited',     logo: 'Clock, one hand' },
    { id: 'drizzle', name: 'Drizzle Umbrellas Ltd',   trade: 'Umbrellas',  directors: ['Wendy Drizzle', 'Monty Drizzle'], size: 'limited',     logo: 'Umbrella, raindrop' },
    { id: 'pudding', name: 'Proper Pudding Co Ltd',   trade: 'Catering',   directors: ['Agnes Custard'],                  size: 'limited',     logo: 'Steaming pudding' },
    { id: 'snip',    name: 'Snip Snip Barbers Ltd',   trade: 'Haircuts',   directors: ['Ray Snipps', 'Lola Comb'],        size: 'limited',     logo: 'Pole and scissors' },
    { id: 'kettle',  name: 'Kettle Brothers Ltd',     trade: 'Plumbing',   directors: ['Bob Kettle', 'Rob Kettle'],       size: 'limited',     logo: 'Wrench, kettle spout' },
    { id: 'wobble',  name: 'Wobbly Table Cafe Ltd',   trade: 'Cafe',       directors: ['Sunny Mbeki'],                    size: 'limited',     logo: 'Mug on tilted table' }
  ],

  // Private taxpayers (build 7, Wren): audited at Axin' ur Taxin' (JOBS.auditor.subject = 'person').
  // cat: employed | self | retired picks the right return form. face = portrait tp_<face>.
  // Crumbsworth Bakery is a cameo only (cameo: true): never audited, it turns up as a ledger line.
  taxpayers: [
    { id: 'tuck', name: 'Mr. Fennimore Tuck', face: 'tuck', cat: 'retired',
      flavour: 'Small, round, tweed flat cap, grey tufts, very cross. Still claims his pigeon. "What do you meaaan!"' },
    { id: 'crumb', name: 'Crumbsworth Bakery', face: '1', cameo: true,
      flavour: 'A bakery, not a person. Pink awning, bread-loaf sign. Deducts "morale buns" every week.' },
    { id: 'vance', name: 'Vance Oduya', face: '2', cat: 'self',
      flavour: 'Driving instructor. Tall, neat moustache, mirrored shades. Owns four cars, for reasons.' },
    { id: 'pip', name: 'Pip Lindqvist', face: '3', cat: 'employed',
      flavour: 'Student. Messy blue hair, huge headphones, hoodie. Has moved flat three times this term.' },
    { id: 'marg', name: 'Margery Bloom', face: '4', cat: 'retired',
      flavour: 'Retired teacher. White bun, round glasses on a chain, cardigan. Does sums in green pen.' },
    { id: 'rex', name: 'Rex Harlowe', face: '5', cat: 'self',
      flavour: 'Street magician. Slicked black hair, top hat, sparkly waistcoat. Numbers vanish. So do signatures.' },
    { id: 'juno', name: 'Juno Patel', face: '6', cat: 'employed',
      flavour: 'Busy nurse. Dark ponytail, teal scrubs, tired eyes, kind face. Always files at 23:59.' },
    { id: 'gord', name: 'Gordy McNab', face: '7', cat: 'self',
      flavour: 'Gardener. Ginger beard, bobble hat, muddy cheek. Runs on biscuits and good intentions.' }
  ],

  // Generated private taxpayers (Wren, 20 Dec 2026): one-off faces for the first workplace, built from parts.
  // people.first.{m,f,n}: first names (m, f, gender-neutral), each 7 letters or fewer.
  // people.last: surnames, each 9 letters or fewer. So "Title First Last" stays at 22 characters or fewer.
  // people.titles.{m,f,n}: put in front on about 1 name in 3 (n can also take none).
  // people.quirks.{employed,self,retired}: one line under the name, 40 characters or fewer, no he/she
  // (the name and face are random). The quirk hints at what turns up on the ledger.
  people: {
    first: {
      m: ['Arlo', 'Bertie', 'Cyril', 'Dev', 'Emeka', 'Felix', 'Hamish', 'Idris', 'Jasper', 'Kofi',
          'Lars', 'Milo', 'Nils', 'Omar', 'Percy', 'Rafi', 'Stan', 'Tariq', 'Ulf', 'Vikram',
          'Wilf', 'Yusuf', 'Alfie', 'Barney', 'Clem', 'Dmitri', 'Errol', 'Frank', 'Gideon', 'Hugo',
          'Ivo', 'Jonty', 'Kwame', 'Len', 'Malik', 'Ossie', 'Pavel', 'Reggie', 'Sanjay', 'Teddy',
          'Viktor', 'Walt', 'Arjun', 'Cedric', 'Desmond', 'Elmer', 'Fergus', 'Gareth', 'Hiro', 'Ilya',
          'Kenji', 'Leon', 'Mateo', 'Neville', 'Oscar', 'Piotr', 'Rufus', 'Sven', 'Wendell', 'Yosef',
          'Basil', 'Carlos', 'Duncan', 'Enzo', 'Godfrey', 'Harold', 'Ivan', 'Linus', 'Norman', 'Otis'],
      f: ['Agatha', 'Beryl', 'Cleo', 'Dina', 'Edna', 'Fatima', 'Greta', 'Hattie', 'Ingrid', 'Joy',
          'Keiko', 'Lottie', 'Mabel', 'Nadia', 'Olive', 'Priya', 'Queenie', 'Rosa', 'Sunita', 'Tilly',
          'Ursula', 'Vera', 'Winnie', 'Yasmin', 'Zara', 'Aoife', 'Bunty', 'Carmen', 'Delia', 'Elsa',
          'Freya', 'Gwen', 'Hilda', 'Imani', 'Jean', 'Kirsten', 'Lena', 'Maude', 'Noor', 'Opal',
          'Pearl', 'Ruth', 'Thea', 'Una', 'Viv', 'Wanda', 'Amara', 'Bridget', 'Cora', 'Doreen',
          'Esme', 'Flora', 'Gloria', 'Hana', 'Ida', 'June', 'Lucia', 'Mei', 'Odette', 'Petra',
          'Rhoda', 'Selma', 'Tamsin', 'Wilma', 'Yara', 'Zelda', 'Astrid', 'Dolly', 'Ines', 'Sadie'],
      n: ['Alex', 'Sam', 'Robin', 'Jules', 'Kit', 'Ash', 'Remy', 'Frankie', 'Jessie', 'Morgan',
          'Rowan', 'Sasha', 'Charlie', 'Jo', 'Nico', 'Ari', 'Billie', 'Quinn', 'Ellis', 'Dara',
          'Femi', 'Lou', 'Laurie', 'Toni', 'Eden']
    },
    last: ['Abara', 'Ahmed', 'Alder', 'Ashby', 'Bakshi', 'Banerjee', 'Barrow', 'Batty', 'Beck', 'Birch',
           'Blom', 'Bowe', 'Brannigan', 'Burrows', 'Byrne', 'Carmody', 'Castell', 'Chandra', 'Chen', 'Clegg',
           'Coates', 'Crabbe', 'Crane', 'Cruz', 'Dabrowski', 'Dale', 'Darby', 'Delacroix', 'Dimitrov', 'Doyle',
           'Drummond', 'Dunmore', 'Eklund', 'Ellery', 'Esposito', 'Evers', 'Fairley', 'Farouk', 'Fenwick', 'Finch',
           'Fitch', 'Forde', 'Fosse', 'Gallo', 'Garnett', 'Gill', 'Goldberg', 'Gomez', 'Greaves', 'Grundy',
           'Gupta', 'Haddock', 'Halloran', 'Hartley', 'Hassan', 'Hegarty', 'Holm', 'Hooper', 'Huang', 'Ingle',
           'Iqbal', 'Jansen', 'Jarvis', 'Jeffs', 'Joshi', 'Kaur', 'Keane', 'Kemp', 'Khan', 'Kowalski',
           'Krause', 'Kumar', 'Lacey', 'Lamb', 'Larkin', 'Lund', 'Lyle', 'Macklin', 'Maddox', 'Mahony',
           'Malone', 'Marsh', 'Mendes', 'Moreau', 'Mossop', 'Mott', 'Nakamura', 'Nash', 'Nguyen', 'Nolan',
           'Novak', 'Nyberg', 'Obi', 'Okafor', 'Olsen', 'Osei', 'Otway', 'Paley', 'Parfitt', 'Pearce',
           'Pennock', 'Perez', 'Pickles', 'Plunkett', 'Popov', 'Pryce', 'Quinlan', 'Rahman', 'Rao', 'Reyes',
           'Rhodes', 'Roskilly', 'Rossi', 'Rudd', 'Ruiz', 'Sato', 'Scully', 'Seddon', 'Shah', 'Sharma',
           'Silva', 'Singh', 'Sorensen', 'Sparrow', 'Stubbs', 'Sugden', 'Tan', 'Thorne', 'Tilley', 'Toft',
           'Trask', 'Tran', 'Truelove', 'Tsang', 'Ubaka', 'Underhill', 'Varga', 'Vos', 'Wade', 'Walsh',
           'Weller', 'Whitlow', 'Wick', 'Winkle', 'Wong', 'Yates', 'Yilmaz', 'Zielinski', 'Zubair', 'Akinola',
           'Bonney', 'Cobb', 'Conti', 'Daly', 'Diallo', 'Eze', 'Fagan', 'Grieve', 'Hobbs', 'Jaffrey',
           'Kerr', 'Lindgren', 'Mbatha', 'Oakes', 'Pike', 'Rook', 'Strand', 'Vale', 'Webb', 'Ackroyd',
           'Bramwell', 'Cheung', 'Dewar', 'Engel', 'Fallon', 'Gulati', 'Ivers', 'Lowry', 'Mensah', 'Nilsson',
           'Ortiz', 'Pratt', 'Ramos'],
    titles: { m: ['Mr.'], f: ['Ms.', 'Mrs.'], n: ['Mx.'] },
    quirks: {
      employed: ['Bus driver. Knows every pothole.', 'Night porter. Files at 3 a.m.', 'Dental nurse. Firm on flossing.',
                 'Crossing patrol. Fearless.', 'Shop till. Counts very fast.', 'Office temp. Seventh desk this year.',
                 'Postie. Has opinions on dogs.', 'Librarian. Late fines are personal.', 'Chef. Claims the good knives.',
                 'Call centre. Your call matters.', 'Bank clerk. Wary of round sums.', 'Zookeeper. Smells faintly of llama.',
                 'Lab tech. Labels everything.', 'Hotel cleaner. Finds a lot of socks.', 'Junior accountant. Checks our sums.',
                 'Lifeguard. Very good posture.', 'Train guard. Always on time.', 'Florist. Ribbon costs add up.',
                 'Bin crew. Up before the birds.', 'Shop assistant. Staff discount pro.', 'Classroom helper. Glue on every form.',
                 'Barista. Spells names wrong.', 'Security guard. Has seen things.', 'Museum guide. Knows one great fact.',
                 'Pharmacist. Neat handwriting, for once.'],
      self:     ['Dog groomer. Claims the dogs.', 'Window cleaner. The ladder is family.', 'Party DJ. Morale disco, weekly.',
                 'Piano tuner. One note, two bills.', 'Cake maker. Tasting is research.', 'Mobile hairdresser. Van of combs.',
                 'Clown. Claims the nose. And the car.', 'Chimney sweep. Leaves smudges.', 'Taxi driver. Owns a spare taxi.',
                 'Yoga teacher. Calm about deadlines.', 'Locksmith. Locked out of the van.', 'Ice cream van. Summer money only.',
                 'Wedding photos. Cries every time.', 'Plumber. Bills in buckets.', 'Decorator. Expert in beige.',
                 'Beekeeper. Pays clients in honey.', 'Pet sitter. Has eleven keys.', 'Tattoo artist. Signs with a rose.',
                 'Busker. Paid in coins and crisps.', 'Fortune teller. Saw this coming.', 'Upholsterer. Claims the sofa.',
                 'Food truck. Lunch counts as stock.', 'Personal trainer. Bananas, bulk.', 'Handyman. Fixes all but forms.',
                 'Knitwear seller. Claims all the wool.'],
      retired:  ['Grows prize marrows.', 'Retired postie. Still walks the route.', 'Bowls champion, 1987.',
                 'Writes to the paper. Weekly.', 'Keeps hens. Each one has a name.', 'Ex-head teacher. Marks our spelling.',
                 'Retired pilot. The cat is crew.', 'Birdwatcher. Owns three binoculars.', 'Crosswords. Pen, never pencil.',
                 'Retired nurse. Still checks pulses.', 'Model railway. It ate the loft.', 'Bingo regular. Wins quite a lot.',
                 'Ballroom dancer. Shoes cost a lot.', 'Ex-sailor. Ties forms in knots.', 'Bakes for the whole street.',
                 'Jigsaws. 5,000 pieces, one lost.', 'Helps at the charity shop.', 'Retired magician. Still finds coins.',
                 'Knits jumpers for the dog.', 'Walks a very old tortoise.', 'Ex-bank manager. Reads small print.',
                 'Choir tenor. Hums while signing.', 'Allotment. Claims the shed.', 'Grandparent of nine. Fridge is full.',
                 'Fishes. Has never caught a thing.']
    }
  },

  // Tax return line labels for private people (build 7 expense items): ok = plain lines, the rest are the funny ones.
  items: {
    ok: ['Printer ink', 'Work boots', 'Train ticket', 'Laptop repair', 'Desk chair',
         'Phone bill', 'Office rent', 'Seed trays', 'Flour, 25 kg', 'Hi-vis vest',
         'Stapler (big one)', 'Accounting course', 'Ladder', 'Van insurance',
         'Bus pass', 'Uniform', 'Name badge', 'Safety goggles', 'Tool belt', 'Union fees',
         'Reading glasses', 'Paper, one ream', 'Envelopes', 'Postage stamps', 'Ink pad',
         'Calculator', 'Bike repair', 'Parking permit', 'Toolbox', 'Paint, white',
         'Brushes', 'Sewing machine', 'Gloves, work', 'Mop and bucket', 'Laptop bag',
         'Extension lead', 'Torch', 'Kettle', 'First aid kit', 'Overalls',
         'Spirit level', 'Notebooks', 'Pens, blue', 'Internet', 'Heating'],
    pets: ['Pigeon (dependent)', 'Hamster tuition', 'Goldfish (temp)', 'Cat (life coach)',
           'Dog, co-founder', 'Tortoise pension', 'Parrot (reception)',
           'Budgie, consultant', 'Rabbit, nights', 'Ferret (security)', 'Guinea pig intern',
           'Snail, very slow', 'Horse (work car)', 'Hen, egg division', 'Lizard, IT dept',
           'Goat (lawn boss)', 'Gerbil, trainee', 'Stick insect, temp', 'Cat no. 2 (backup)',
           'Llama (morale)'],
    snacks: ['Crisps (research)', 'Biscuits, bulk', 'Midnight toast', 'Emergency fudge',
             'Brain jelly beans', 'Crackers (clients)', 'Cake, for focus',
             'Toffee, bulk', 'Scones (QA)', 'Liquorice (focus)', 'Biscuit tin, gold',
             'Jam, three jars', 'Pastries (cough)', 'Nuts, mixed, vital', 'Doughnut fund',
             'Teacakes, urgent', 'Cheese, aged, work', 'Sweets, petty cash', 'Popcorn (training)',
             'Fudge, backup'],
    car: ['Car: hatchback', 'Car: estate', 'Car: the red one', 'Car: spare', 'Car: convertible',
          'Car: for Sundays', 'Car: the blue one', 'Car: just in case', 'Car: for the dog',
          'Car: vintage', 'Car: for parking', 'Car: in the garage', 'Car: borrowed?', 'Car: still a kit'],
    morale: ['Morale buns', 'Morale balloons', 'Morale nap', 'Morale karaoke', 'Morale hot tub',
             'Team morale disco', 'Morale candle', 'Crumbsworth buns',
             'Team bouncy castle', 'Morale pony ride', 'Morale fondue', 'Morale fireworks',
             'Morale massage', 'Morale banjo', 'Morale paddle pool', 'Morale trifle',
             'Morale bubble wrap', 'Morale lie-in', 'Morale gnome', 'Morale yacht'],
    // Optional plain lines that fit each return type (not used yet; lineLabel only reads the keys above).
    employed: ['Uniform', 'Name badge', 'Bus pass', 'Train ticket', 'Work boots', 'Union fees',
               'Safety goggles', 'Hi-vis vest', 'Lunchbox', 'Locker padlock', 'Training day', 'Parking permit'],
    self:     ['Van insurance', 'Office rent', 'Toolbox', 'Ladder', 'Printer ink', 'Accounting course',
               'Phone bill', 'Fuel', 'Business cards', 'Website', 'Market stall fee', 'Adverts, paper'],
    retired:  ['Reading glasses', 'Heating', 'Bus pass', 'Seed trays', 'Garden hose', 'Hearing aid',
               'Pension advice', 'Knitting wool', 'Allotment rent', 'Bowls club fee', 'Stamps, birthdays', 'Slippers']
  },

  // Private returns: form per category, the tax office's received stamp (right, wrong).
  // Person versions of the check and trick lines (Wren). Tricks not listed here use the company line.
  returnForms: { employed: 'TR-E', self: 'TR-S', retired: 'TR-R' },
  offices: { right: 'Mudford Tax Office', wrong: 'Upper Mudford Tax Office' },
  checksPerson: {
    names:     { title: 'Names',  line: 'Name and tax no. match the record.' },
    sum:       { title: 'Sum',    line: 'The lines add up to the total.' },
    signature: { title: 'Signed', line: 'Signed by them. Their own squiggle.' },
    dates:     { title: 'Dates',  line: 'Right birthday. In by the due date.' },
    filed:     { title: 'Filed',  line: 'Right form for them. Our stamp.' }
  },
  tricksPerson: {
    name_plc:      { check: 'names',     line: 'One digit of the tax no. has slipped.' },
    name_extra:    { check: 'names',     line: 'A plus-one on the return. Who?' },
    sig_nondir:    { check: 'signature', line: 'Their squiggle. Someone else\'s name.' },
    date_yearend:  { check: 'dates',     line: 'Birthdays don\'t move. This one did.' },
    file_code:     { check: 'filed',     line: 'Wrong form for this person.' },
    file_wrongreg: { check: 'filed',     line: 'Upper Mudford stamped it. Not us.' }
  },

  // People on no record card: the extra director, the non-director signer.
  strangers: ['Barry Notonit', 'Cousin Clive', 'D. Fishy', 'A. Nonymous', 'Mrs. Whoever', 'Gary (no surname)'],

  // 2. Ledger line labels. Plain lines, then the funny ones, then refunds (shown in brackets).
  ledger: {
    plain: ['Flour, 25 kg', 'Van insurance', 'Printer ink', 'Shop rent', 'Work boots',
            'Stapler (big one)', 'Hi-vis vest', 'Phone bill', 'Thread, assorted', 'Ladder, one',
            'Kettle descaler', 'Electricity'],
    funny: ['Pigeon (dependent)', 'Cat (life coach)', 'Parrot (reception)', 'Goldfish (temp)',
            'Dog, co-founder', 'Morale buns', 'Morale nap', 'Team morale disco', 'Biscuits, bulk',
            'Emergency fudge', 'Crisps (research)', 'Cake, for focus', 'Cover for umbrella',
            'Glitter (magic?)', 'Spare spare key', 'Tea, emergency', 'Rabbit, for hats',
            'Sock, single', 'Crumbsworth buns'],
    refunds: ['Refund: ladder', 'Refund: the cat', 'Refund: disco', 'Refund: flat tyre',
              'Refund: wet flour', 'Refund: empty hat']
  },

  // 3. Checks: title 2 words or fewer (icons, tooltips), line for the unlock page.
  checks: {
    names:     { title: 'Names',  line: 'Name and directors match the card.' },
    sum:       { title: 'Sum',    line: 'The lines add up to the total.' },
    signature: { title: 'Signed', line: 'A director signs. Squiggle matches.' },
    dates:     { title: 'Dates',  line: 'Year end matches. Filed on time.' },
    filed:     { title: 'Filed',  line: 'Right form. Right stamp.' }
  },

  // Trick variants, in unlock order per check. One line each, for the unlock page.
  tricks: {
    name_letter:    { check: 'names',     line: 'One letter is off.' },
    name_plc:       { check: 'names',     line: 'Ltd has gone Plc. Fancy.' },
    name_extra:     { check: 'names',     line: 'A director nobody has met.' },
    sum_off:        { check: 'sum',       line: 'The total is off by a bit.' },
    sum_big:        { check: 'sum',       line: 'Bigger numbers. Same sum.' },
    sum_refund:     { check: 'sum',       line: 'Brackets mean take it off.' },
    sig_blank:      { check: 'signature', line: 'Nobody signed it.' },
    sig_other:      { check: 'signature', line: 'That squiggle is a stranger.' },
    sig_nondir:     { check: 'signature', line: 'Right squiggle, wrong signer.' },
    date_yearend:   { check: 'dates',     line: 'The year end has wandered.' },
    date_late:      { check: 'dates',     line: 'Filed after the due date.' },
    date_impossible:{ check: 'dates',     line: '31 June does not exist.' },
    file_code:      { check: 'filed',     line: 'Wrong form for its size.' },
    file_nostamp:   { check: 'filed',     line: 'No received stamp.' },
    file_wrongreg:  { check: 'filed',     line: 'Stamped by the wrong registry.' },
    two_faults:     { check: null,        line: 'Two things wrong. One will do.' }
  },

  // Suggested form codes per size and the two registries (right, wrong).
  forms: { sole: 'AA-S', partnership: 'AA-M', limited: 'AA-L' },
  registries: { right: 'Mudford Registry', wrong: 'Upper Mudford Registry' },

  // 4. Job board. The first ad is open; the rest are padlocked.
  jobs: [
    { id: 'auditor',  title: 'Auditor',           firm: "Axin' ur Taxin'",
      blurb: 'Check sums. Spot fibs. Biscuits some days.' },
    { id: 'stock',    title: 'Stocktake auditor', firm: 'Bulkworth Wholesale',
      blurb: 'Count tins. Recount tins. Love tins.' },
    { id: 'expenses', title: 'Expense auditor',   firm: 'Grandly Holdings',
      blurb: 'Someone claimed a hot tub. Find them.' },
    { id: 'customs',  title: 'Customs officer',   firm: 'Pebble Bay Border Post',
      blurb: 'Crates, stamps and one suspicious goat.' }
  ],
  hired: 'HIRED',

  // 5. Stickies, 40 chars or fewer with the sign-off.
  // pass = asks you to PASS a faulty audit. reject = asks you to REJECT a clean one (day 6+).
  stickies: {
    pass: [
      'Pass this before lunch? Ta. P-H.',
      'A dear client. No fuss, hm? P-H.',
      'Surely this one is fine? P-H.',
      'My cousin. Lovely man. Pass. P-H.',
      'Do not look too hard. Lunch. P-H.',
      'Rules are lovely. So is lunch. P-H.',
      'Small favour. Tiny. P-H.',
      'They sent a fruitcake. P-H.',
      'Sums are a matter of taste. P-H.',
      'One stamp, one happy boss. P-H.',
      'I did not write this. Pass. P-H.',
      'Squint a bit. There. Fine. P-H.'
    ],
    reject: [
      'A rival, hm? Bin it. P-H.',
      'They were rude at golf. P-H.',
      'Find something. Anything. P-H.',
      'Too tidy. Suspicious. Reject. P-H.',
      'They never send fruitcake. P-H.',
      'REJECT, there\'s a dear. P-H.'
    ]
  },

  // 6. Inspector letters. {company} = the person or firm, {check} = the check title (Names, Sum, Signed, Dates, Filed).
  // passed: you passed a faulty audit. rejected: you rejected a clean one on a sticky.
  letters: {
    passed: [
      'Dear Auditor. Re {company}: {check}. We noticed.',
      'Inspection: {company}. You passed it. {check}? Really?',
      'Re {company}. Box marked {check}. Oh dear.',
      'We rechecked {company}. The {check} box did not survive.'
    ],
    rejected: [
      'Re {company}: it was fine. They are cross. So are we.',
      '{company} has written to us. Four pages. In capitals.',
      '{company} rang us. Twice. During lunch.'
    ]
  },
  ownUp: [
    'Noted. Thank you for telling us first.',
    'Honesty noted. Lunch is still on you.'
  ],

  // 7. Tour captions, 6 words or fewer. Hand + short caption.
  tours: [
    { id: 'board', steps: [
      { target: 'ad',    text: 'A job. Tap to look.' },
      { target: 'apply', text: 'Apply. Fingers crossed.' }
    ] },
    { id: 'desk', steps: [
      { target: 'tray',      text: 'Audits arrive here.' },
      { target: 'regcard',   text: 'Their tax record. The truth.' },
      { target: 'z_names',   text: 'Same name? Same number?' },
      { target: 'z_sum',     text: 'Do the lines add up?' },
      { target: 'pass',      text: 'All fine? PASS.' }
    ] },
    { id: 'desk2', steps: [
      { target: 'z_faulty',  text: 'Something off? Circle it.' },
      { target: 'reject',    text: 'Then REJECT.' },
      { target: 'strip',     text: 'Today\'s checks. Tap to peek.' },
      { target: 'clipboard', text: 'Stuck? The clipboard lists them all.' },
      { target: 'clock',     text: 'Home at five.' }
    ] },
    { id: 'unlock', steps: [
      { target: 'z_new',    text: 'New check. Look here.' },
      { target: 'reg_new',  text: 'Compare it with the record.' }
    ] },
    { id: 'sticky', steps: [
      { target: 'sticky', text: 'A note from the boss. Hmm.' }
    ] },
    { id: 'reverse', steps: [
      { target: 'sticky', text: 'This one is clean, though.' }
    ] },
    { id: 'envelope', steps: [
      { target: 'envelope', text: 'Trouble coming. Own up early?' }
    ] },
    { id: 'letter', steps: [
      { target: 'letter', text: 'An old stamp came back.' },
      { target: 'plant',  text: 'The plant knows.' },
      { target: 'lamp',   text: 'So does the lamp.' }
    ] },
    { id: 'endday', steps: [
      { target: 'daysheet', text: 'Today\'s audits.' },
      { target: 'row',      text: 'Tap one to replay it.' }
    ] },
    { id: 'recheck', steps: [
      { target: 'outtray', text: 'Take back one stamp daily.' }
    ] },
    { id: 'evening', steps: [
      { target: 'm_returns', text: 'Good stamps pay. A little.' },
      { target: 'm_rent',    text: 'Rent. Every single day.' },
      { target: 'm_heat',    text: 'Short tonight? Tap a bill to skip it.' },
      { target: 'm_bal',     text: 'All yours. Briefly.' }
    ] },
    { id: 'shop', steps: [
      { target: 'shop_btn',  text: 'Spare coins? Have a browse.' },
      { target: 'shop_card', text: 'Tap one. Treat your desk.' }
    ] },
    { id: 'item_heater', steps: [ { target: 'own_heater', text: 'Warm toes. Smaller heat bill.' } ] },
    { id: 'item_mug',    steps: [ { target: 'own_mug',    text: 'Sip slowly. Time does too.' } ] },
    { id: 'item_photo',  steps: [ { target: 'own_photo',  text: 'Cat on duty. Job feels safer.' } ] },
    { id: 'item_cactus', steps: [ { target: 'own_cactus', text: 'The boss likes it. Oddly.' } ] },
    { id: 'item_lens',   steps: [ { target: 'own_lens',   text: 'Once a day, peek for trouble.' } ] },
    { id: 'item_adder',  steps: [ { target: 'own_adder',  text: 'Tap the sum. It adds for you.' } ] }
  ],

  // Happy days only.
  biscuits: [
    'Custard creams. Take two. I insist.',
    'Biscuits! No reason. Well, Tuesday.',
    'Mind the crumbs on the returns.',
    'Ginger ones are mine. Joking. Mostly.'
  ],

  // 8. References. start = the bad one; clean = one new line per clean day, the last clears it.
  refs: {
    auditor: {
      start: 'Enthusiastic. About lunch.',
      clean: ['Counts well. Mostly biscuits.',
              'Spotted a wrong sum. Twice.',
              'Adequate. Still lunch.']
    },
    // Sketches for later jobs.
    stock:    { start: 'Counted the tins. Ate one.',
                clean: ['Counted tins. Ate none.', 'Fond of tins. Fine.', 'Reliable. Tin-adjacent.'] },
    expenses: { start: 'Approved own hot tub.',
                clean: ['No hot tubs this week.', 'Spotted a hot tub.', 'Sound. Lukewarm, even.'] },
    customs:  { start: 'Let the goat through.',
                clean: ['Stopped a goat.', 'Stopped two goats.', 'Firm with goats.'] }
  },
  refRead: [
    '"{ref}" Hm.',
    '"{ref}" Well.',
    '"{ref}" I see.'
  ],

  // Evicted: three evenings in the red ends the run. The landlord's note, one picked.
  evicted: [
    'Keys on the hook. Take the cat.',
    'Rent, not IOUs. Off you go.',
    'Lovely tenant. Terrible payer.',
    'Locks changed. Nothing personal.'
  ],

  // 9. Day sheet: the boss signs off. Keys match boss_smile | boss_neutral | boss_scowl.
  daysheet: {
    smile: ['Splendid ledger. Biscuit for the bus.',
            'Not a sum out of place. Marvellous.',
            'Off you pop. Same again tomorrow?',
            'Pay packet on the side. Well earned.'],
    neutral: ['That will do. Lights off, please.',
              'Adequate. I have seen worse. Today.',
              'Signed. Initialled. Goodnight.',
              'Rent is due. Again. As ever.'],
    scowl: ['Home. Think about what you stamped.',
            'I am signing this with a sigh.',
            'Tomorrow will be better. It must be.',
            'Pay packet is thin. You know why.'],
    // Balance below zero at sign-off (use instead of the mood line).
    red: ['Your purse is red. So is my pen.',
          'Landlord rang. I said you were out.',
          'Fewer biscuits. Purely a suggestion.']
  },

  // Morning greetings, reworded for audits.
  greet: {
    happy: ['Morning! Lovely day for audits.', 'Ah, there you are. Biscuit?', 'Splendid. Simply splendid. Carry on.'],
    normal: ['Morning. Tray is full. As ever.', 'Ah. Good. Audits. Yes.', 'Morning. Mind the ink.'],
    grim: ['We are behind. Somehow.', 'Not now. Audits.', 'Head office rang. Do not ask.']
  },

  // New short labels.
  ui: {
    title: "Axin' ur Taxin'",
    day: 'Day',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    start: 'Clock in',
    cont: 'Continue',
    newGame: 'New job',
    pause: 'Paused',
    whatsNew: "What's new",
    pass: 'PASS',
    reject: 'REJECT',
    apply: 'Apply',
    board: 'Jobs',
    yearEnd: 'Year end',
    filed: 'Filed',
    due: 'Due',
    received: 'RECEIVED',
    total: 'Total',
    signed: 'Signed',
    directors: 'Directors',
    form: 'Form',
    sizes: { sole: 'S', partnership: 'M', limited: 'L' },
    taxNo: 'Tax no.',
    born: 'Born',
    taxReturn: 'TAX RETURN',
    cats: { employed: 'E', self: 'S', retired: 'R' }
  }
};
