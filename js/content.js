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

  // Tax return line labels for private people (build 7 expense items): ok = plain lines, the rest are the funny ones.
  items: {
    ok: ['Printer ink', 'Work boots', 'Train ticket', 'Laptop repair', 'Desk chair',
         'Phone bill', 'Office rent', 'Seed trays', 'Flour, 25 kg', 'Hi-vis vest',
         'Stapler (heavy duty)', 'Accounting course', 'Ladder', 'Van insurance'],
    pets: ['Pigeon (dependent)', 'Hamster school fees', 'Goldfish, part-time', 'Cat (emotional advisor)',
           'Dog, junior partner', 'Tortoise pension', 'Parrot (receptionist)'],
    snacks: ['Crisps (research)', 'Biscuits, bulk', 'Midnight toast', 'Emergency fudge',
             'Brain jelly beans', 'Crackers (client use)', 'Cake, for focus'],
    car: ['Car: hatchback', 'Car: estate', 'Car: the red one', 'Car: spare', 'Car: convertible',
          'Car: for Sundays'],
    morale: ['Morale buns', 'Morale balloons', 'Morale nap', 'Morale karaoke', 'Morale hot tub',
             'Team morale disco', 'Morale scented candle', 'Buns, Crumbsworth Bakery']
  },

  // Private returns: form per category, the tax office's received stamp (right, wrong).
  // DRAFT by Theo for Wren to reword: person versions of the check and trick lines.
  returnForms: { employed: 'TR-E', self: 'TR-S', retired: 'TR-R' },
  offices: { right: 'Mudford Tax Office', wrong: 'Upper Mudford Tax Office' },
  checksPerson: {
    names:     { title: 'Names',  line: 'Name and tax number match the card.' },
    sum:       { title: 'Sum',    line: 'The lines add up to the total.' },
    signature: { title: 'Signed', line: 'They sign it. Squiggle matches.' },
    dates:     { title: 'Dates',  line: 'Birthday matches. Filed on time.' },
    filed:     { title: 'Filed',  line: 'Right form. Right stamp.' }
  },
  tricksPerson: {
    name_plc:      { check: 'names',     line: 'One digit of the tax number is off.' },
    name_extra:    { check: 'names',     line: 'Somebody else has joined the return.' },
    sig_nondir:    { check: 'signature', line: 'Right squiggle, wrong signer.' },
    date_yearend:  { check: 'dates',     line: 'The birthday has wandered.' },
    file_code:     { check: 'filed',     line: 'Wrong form for their work.' },
    file_wrongreg: { check: 'filed',     line: 'Stamped by the wrong tax office.' }
  },

  // People who are on no registry card: the extra director, the non-director signer.
  strangers: ['Barry Notonit', 'Cousin Clive', 'D. Fishy', 'A. Nonymous', 'Mrs. Whoever', 'Gary (no surname)'],

  // 2. Ledger line labels. Plain lines, then the funny ones, then refunds (shown in brackets).
  ledger: {
    plain: ['Flour, 25 kg', 'Van insurance', 'Printer ink', 'Shop rent', 'Work boots',
            'Stapler (heavy duty)', 'Hi-vis vest', 'Phone bill', 'Thread, assorted', 'Ladder, one',
            'Kettle descaler', 'Electricity'],
    funny: ['Pigeon (dependent)', 'Cat (emotional advisor)', 'Parrot (receptionist)', 'Goldfish, part-time',
            'Dog, junior partner', 'Morale buns', 'Morale nap', 'Team morale disco', 'Biscuits, bulk',
            'Emergency fudge', 'Crisps (research)', 'Cake, for focus', 'Umbrella for the umbrella',
            'Glitter (magic, mostly)', 'Spare spare key', 'Tea, strategic reserve', 'Rabbit, for hats',
            'Sock, single', 'Buns, Crumbsworth Bakery'],
    refunds: ['Refund: wrong ladder', 'Refund: returned cat', 'Refund: unused disco', 'Refund: flat tyre',
              'Refund: soggy flour', 'Refund: hat, no rabbit']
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
      'My cousin\'s firm. Green stamp. P-H.',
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
      'Red stamp, there\'s a dear. P-H.'
    ]
  },

  // 6. Inspector letters. {company} = the firm, {check} = the check title.
  // passed: you passed a faulty audit. rejected: you rejected a clean one on a sticky.
  letters: {
    passed: [
      'Dear Auditor, re: {company}. {check} was wrong. We noticed.',
      'Inspection: {company}. You passed it. {check}? Really?',
      'Re {company}: a small matter of {check}. Not small.',
      'We rechecked {company}. {check} did not survive.'
    ],
    rejected: [
      'Re {company}: it was fine. They are cross. So are we.',
      '{company} has written to us. Four pages. In capitals.'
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
      { target: 'regcard',   text: 'The registry card. The truth.' },
      { target: 'z_names',   text: 'Names match the card?' },
      { target: 'z_sum',     text: 'Do the lines add up?' },
      { target: 'pass',      text: 'All fine? PASS.' }
    ] },
    { id: 'desk2', steps: [
      { target: 'z_faulty',  text: 'Wrong? Tap where.' },
      { target: 'reject',    text: 'Then REJECT.' },
      { target: 'strip',     text: 'Today\'s checks. Tap to peek.' },
      { target: 'clipboard', text: 'All the checks. Clipboard.' },
      { target: 'clock',     text: 'Home at five.' }
    ] },
    { id: 'unlock', steps: [
      { target: 'z_new',    text: 'New check. Look here.' },
      { target: 'reg_new',  text: 'Compare it with this.' }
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
    ] }
  ],

  // Happy days only.
  biscuits: [
    'Custard creams. Take two. I insist.',
    'Biscuits! No reason. Well, Tuesday.',
    'Mind the crumbs on the ledger.',
    'The ginger ones are mine. Joking. Mostly.'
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
    'Your reference says, "{ref}" Hm.',
    '"{ref}" Well. We all like lunch.',
    'I see. "{ref}" Let us begin, then.'
  ],

  // 9. Day sheet: the boss signs off. Keys match boss_smile | boss_neutral | boss_scowl.
  daysheet: {
    smile: ['Splendid ledger. Biscuit for the bus.',
            'Not a sum out of place. Marvellous.',
            'Off you pop. Same again tomorrow?'],
    neutral: ['That will do. Lights off, please.',
              'Adequate. I have seen worse. Today.',
              'Signed. Initialled. Goodnight.'],
    scowl: ['Home. Think about what you stamped.',
            'I am signing this with a sigh.',
            'Tomorrow will be better. It must be.']
  },

  // Morning greetings, reworded for audits.
  greet: {
    happy: ['Morning! Lovely day for audits.', 'Ah, there you are. Biscuit?', 'Splendid. Simply splendid. Carry on.'],
    normal: ['Morning. Tray is full. As ever.', 'Ah. Good. Audits. Yes.', 'Morning. Mind the stapler.'],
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
