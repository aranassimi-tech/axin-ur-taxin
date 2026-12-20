// All words for Axin' ur Taxin'. Wren (Writer).
// Contract: see CLAUDE.md, "AX.CONTENT".
window.AX = window.AX || {};
window.AX.CONTENT = {
  // 10 rules, one per day. title max 18 chars, line max 60.
  rules: {
    pets:      { title: 'No pet dependents', line: 'Pets are family. They are not dependents.' },
    snacks:    { title: 'Snacks are snacks', line: 'Snacks are not a business cost, however vital.' },
    car:       { title: 'One car only',      line: 'One car per claim. You can only drive one at once.' },
    name:      { title: 'Name matches ID',   line: 'The name on the form must match the ID card.' },
    address:   { title: 'Address matches',   line: 'The address must match the ID card, door number too.' },
    total:     { title: 'Totals add up',     line: 'The lines must add up to the total. Do the sum.' },
    late:      { title: 'Late is late',      line: 'Filed after the deadline? Back it goes.' },
    grace:     { title: 'Grace slip',        line: 'One day late is fine, if a grace slip is attached.' },
    morale:    { title: 'No morale claims',  line: 'Nothing "for morale". Morale is not deductible.' },
    signature: { title: 'Sign here',         line: 'No signature, no stamp. A doodle does not count.' }
  },

  // flavour also says how they look, for Mira's portraits.
  taxpayers: [
    { id: 'tuck', name: 'Mr. Fennimore Tuck', face: 'tuck', kinds: ['expense'],
      flavour: 'Small, round, tweed flat cap, grey tufts, very cross. Still claims his pigeon. "What do you meaaan!"' },
    { id: 'crumb', name: 'Crumbsworth Bakery', face: '1', kinds: ['expense', 'sum'],
      flavour: 'A bakery, not a person. Pink awning, bread-loaf sign. Deducts "morale buns" every week.' },
    { id: 'vance', name: 'Vance Oduya', face: '2', kinds: ['expense', 'deadline'],
      flavour: 'Driving instructor. Tall, neat moustache, mirrored shades. Owns four cars, for reasons.' },
    { id: 'pip', name: 'Pip Lindqvist', face: '3', kinds: ['address', 'deadline'],
      flavour: 'Student. Messy blue hair, huge headphones, hoodie. Has moved flat three times this term.' },
    { id: 'marg', name: 'Margery Bloom', face: '4', kinds: ['sum', 'expense'],
      flavour: 'Retired teacher. White bun, round glasses on a chain, cardigan. Does sums in green pen.' },
    { id: 'rex', name: 'Rex Harlowe', face: '5', kinds: ['address', 'sum'],
      flavour: 'Street magician. Slicked black hair, top hat, sparkly waistcoat. Numbers vanish. So do signatures.' },
    { id: 'juno', name: 'Juno Patel', face: '6', kinds: ['deadline', 'address'],
      flavour: 'Busy nurse. Dark ponytail, teal scrubs, tired eyes, kind face. Always files at 23:59.' },
    { id: 'gord', name: 'Gordy McNab', face: '7', kinds: ['expense', 'deadline', 'sum'],
      flavour: 'Gardener. Ginger beard, bobble hat, muddy cheek. Runs on biscuits and good intentions.' }
  ],

  // Expense line labels. ok = allowed; the rest break that rule.
  // car: each is fine alone, two on one claim break the rule.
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
             'Team morale disco', 'Morale scented candle']
  },

  // Mr. Pemberton-Hale's sticky notes. Fussy, never direct.
  stickies: [
    'Could this one sail through before lunch? Ta. P-H.',
    'I wonder if this needs much looking at. Before lunch? P-H.',
    'A dear friend of my cousin. No fuss, hm? P-H.',
    'This one has waited ever so patiently. Before lunch? P-H.',
    'Not saying anything. Just a note. A green note. P-H.',
    'Rules are lovely. So is lunch. P-H.',
    'Perhaps the stamp could go the happy way? P-H.',
    'I did not write this. But if I had: before lunch. P-H.',
    'Small favour. Tiny. Practically invisible. P-H.',
    'One stamp, one lunch, one happy boss. P-H.'
  ],

  // Morning greetings and end-of-day sign-offs by mood.
  greet: {
    happy: ['Morning! Lovely day for forms.',
            'Ah, there you are. Biscuit?',
            'Splendid. Simply splendid. Carry on.'],
    normal: ['Morning. Tray is full. As ever.',
             'Ah. Good. Forms. Yes.',
             'Morning. Mind the stapler.'],
    grim: ['We are behind. Somehow.',
           'Not now. Forms.',
           'Head office rang. Do not ask.']
  },
  bye: {
    happy: ['Smashing work. Off you pop.',
            'Take a biscuit for the bus.',
            'What a day. Same again tomorrow?'],
    normal: ['That will do. See you tomorrow.',
             'Lights off on your way out.',
             'Adequate. Goodnight.'],
    grim: ['Home. Think about what you stamped.',
           'Tomorrow will be better. It must be.',
           'Go. Before I find another form.']
  },

  // Happy days only.
  biscuits: [
    'Custard creams. Take two. I insist.',
    'Biscuits! No reason. Well, Tuesday.',
    'Mind the crumbs on the ledger.',
    'The ginger ones are mine. Joking. Mostly.'
  ],

  // New boss reads the bad reference aloud on day one.
  refRead: [
    'Your reference says, "{ref}" Hm.',
    '"{ref}" Well. We all like lunch.',
    'I see. "{ref}" Let us begin, then.'
  ],

  refs: {
    start: 'Enthusiastic. About lunch.',
    mid: ['Enthusiastic. About lunch. Also forms.',
          'Enthusiastic. About forms. Then lunch.'],
    cleared: 'Adequate. Still lunch.',
    spare: ['Punctual. For biscuits.',
            'Reliable. Near the kettle.']
  },

  // Audit letters. {form} = the form, {rule} = the rule title.
  letters: [
    'Dear Clerk, re: {form}. It broke "{rule}". We noticed.',
    'Audit notice. {form}. Rule: {rule}. Please do better.',
    'A small matter: {form}, "{rule}". Not small, actually.',
    'Re {form}: someone forgot "{rule}". It was you.'
  ],

  // The only teaching text. Short steps; target = what the hand points at.
  tours: [
    { id: 'desk', steps: [
      { target: 'tray',     text: 'Your in-tray. Tap it for the next form.' },
      { target: 'card',     text: 'Check each row on the form.' },
      { target: 'rulebook', text: 'The rulebook. Today you have two rules.' },
      { target: 'row',      text: 'Something wrong? Tap the row to flag it.' },
      { target: 'stamps',   text: 'Flagged? RETURN. All fine? APPROVE.' },
      { target: 'clock',    text: 'Home at five. Quick is good.' },
      { target: 'envelope', text: 'An envelope here means trouble is coming.' }
    ] },
    { id: 'sticky', steps: [
      { target: 'sticky', text: 'A note from Mr. Pemberton-Hale. Your call.' }
    ] },
    { id: 'endday', steps: [
      { target: 'ledger', text: 'How today went.' },
      { target: 'plant',  text: 'Keep an eye on the plant.' }
    ] },
    { id: 'envelope', steps: [
      { target: 'envelope', text: 'Something is coming. Tap to own up early.' }
    ] },
    { id: 'audit', steps: [
      { target: 'letter', text: 'An old stamp came back.' },
      { target: 'plant',  text: 'The plant knows.' },
      { target: 'lamp',   text: 'So does the lamp.' }
    ] },
    { id: 'recheck', steps: [
      { target: 'outtray', text: 'Once a day, take back your last stamp.' }
    ] }
  ],

  ui: {
    title: "Axin' ur Taxin'",
    approve: 'APPROVE',
    ret: 'RETURN',
    day: 'Day',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    start: 'Clock in',
    cont: 'Continue',
    newGame: 'New job',
    home: 'Home',
    newJob: 'Find a new job',
    fired: 'Fired',
    pause: 'Paused',
    resume: 'Back to work',
    sound: 'Sound',
    music: 'Music',
    replayTours: 'Replay tours',
    whatsNew: "What's new",
    ownUp: 'Own up',
    recheck: 'Recheck',
    yes: 'Yes',
    no: 'No',
    total: 'Total',
    filed: 'Filed',
    deadline: 'Due',
    grace: 'Grace slip',
    signature: 'Signed',
    name: 'Name',
    address: 'Address'
  }
};
