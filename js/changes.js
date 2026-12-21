// Axin' ur Taxin': what's new, shown when you tap the version text. One entry per build (commit count on main once
// pushed), newest first. Start each line with Added, Fixed, Changed or Removed. Keep lines short.
window.AX = window.AX || {};
window.AX.CHANGES = [
  { b: 24, d: '2026-12-21', items: [
    'Changed: wrong totals turn up more often and are off by more',
    'Changed: the boss judges your day by how many you got right, not one slip'
  ] },
  { b: 23, d: '2026-12-21', items: [
    'Fixed: the evening sheet shows at most three red dots'
  ] },
  { b: 22, d: '2026-12-21', items: [
    'Added: when evicted, pick one desk item to keep',
    'Changed: rent is 10 a day',
    'Changed: after an eviction you start the next job with 0 coins',
    'Changed: fired on a third red evening shows the fired screen; the red streak follows you',
    'Changed: the shop is on the evening sheet every evening from day 1',
    'Changed: the magnifier marks faults in amber',
    'Changed: an inspector letter costs more job security',
    'Changed: the magnifier button is full size',
    'Changed: a vaguer photo hint',
    'Removed: the biscuit tin'
  ] },
  { b: 21, d: '2026-12-21', items: [
    'Added: tap your mug for a sip',
    'Fixed: bought items show at an even size on the evening sheet',
    'Fixed: an item you cannot afford no longer looks see-through when tapped',
    'Fixed: a long evening sheet scrolls instead of pushing its buttons off screen'
  ] },
  { b: 20, d: '2026-12-21', items: [
    'Added: a shop on the evening sheet with six desk items to buy',
    'Added: heater (cheaper heat), mug (slower clock), cat photo (safer job), cactus (happier boss)',
    'Added: magnifier, once a day it shows if part of a return is right or wrong',
    'Added: adding machine, prints the true total on the sum',
    'Added: bought items go in your box if you are fired, but the landlord keeps them if you are evicted',
    'Added: a shop tour and a short tour for each new item'
  ] },
  { b: 19, d: '2026-12-21', items: [
    'Changed: a skipped bill comes back doubled the next evening and cannot be skipped again',
    'Added: skip heat and the window frosts over, with less time per return the next day',
    'Added: skip food and your tummy rumbles, costing a little job security',
    'Added: skip cat food and the cat sulks, costing a little job security'
  ] },
  { b: 18, d: '2026-12-21', items: [
    'Added: an evening pay sheet with your wage, rent, heat, food and cat food',
    'Added: tap heat, food or cat food to skip that bill for the night',
    'Added: three evenings in the red and you are evicted',
    'Added: your coins show on the job board',
    'Added: a tally of returns handled today, next to the pause button',
    'Added: an evening tour and boss lines about pay and rent',
    'Changed: the desk is redrawn at one scale and holds only things you use'
  ] },
  { b: 17, d: '2026-12-21', items: [
    'Changed: tap the plant or lamp for a little wobble',
    'Changed: on day 1 the boss greets you after the tour'
  ] },
  { b: 16, d: '2026-12-21', items: [
    'Fixed: the boss\'s bubble no longer hides an open sticky note',
    'Changed: the boss\'s lines are shorter so they fit the bubble'
  ] },
  { b: 15, d: '2026-12-21', items: [
    'Changed: a work day lasts 2 minutes',
    'Changed: sums start with two small numbers and grow harder over the days',
    'Changed: the boss greets you from day 2, so the first tour is clear',
    'Changed: an open sticky note and the boss\'s bubble sit on the door, so the clock, plant and lamp stay in view',
    'Fixed: the same item twice on one return',
    'Fixed: two taxpayers with the same name'
  ] },
  { b: 14, d: '2026-12-21', items: [
    'Fixed: the job ad shows as a full card again instead of a yellow bar'
  ] },
  { b: 13, d: '2026-12-21', items: [
    'Changed: circling a mistake draws a red ring like a pen stroke',
    'Changed: the HIRED stamp slams down with a splash of ink'
  ] },
  { b: 12, d: '2026-12-21', items: [
    'Added: hundreds of new taxpayers, each with their own face',
    'Changed: nobody comes back for at least 10 days',
    'Changed: ledger lines fit each person\'s work',
    'Changed: the boss\'s plant and lamp sit on the window sill, in view while you work',
    'Added: new icons for the checks, real signatures and job board icons',
    'Added: a photo of your cat on the desk',
    'Changed: words tidied for tax returns; item names no longer get cut off',
    'Changed: a mistake costs more, and late days bring more double mistakes',
    'Fixed: the boss\'s greeting no longer hides behind the return',
    'Fixed: long names wrap instead of running into the label',
    'Fixed: a bigger Apply button',
    'Fixed: an open sticky note no longer covers the pause button',
    'Fixed: the office name on the stamp is readable'
  ] },
  { b: 11, d: '2026-12-20', items: [
    'Changed: a clearer font, so letters and numbers no longer look alike',
    'Added: a job board; apply for a job to start',
    'Changed: you are now an auditor at Axin\' ur Taxin\', checking people\'s tax returns',
    'Added: a record card to check each return against: names, dates, sum, form and signature',
    'Added: checks unlock over the first days, and new tricks keep turning up',
    'Added: circle what is wrong, then REJECT; tap it again to take the circle back',
    'Added: some sticky notes now ask you to reject a return that is fine',
    'Added: a new office, with a clipboard of checks and an adding machine',
    'Changed: inspector letters name the check that failed',
    'Changed: tap a day sheet row to see the return again, with the mistake lit up',
    'Changed: leftover returns cost less, and a clean day pays a little more',
    'Removed: the rulebook, ID cards and addresses',
    'Changed: old saves start fresh on the job board'
  ] },
  { b: 7, d: '2026-12-20', items: [
    'Added: sounds for stamps, paper, the rulebook, sticky notes, the clock and the end of the day',
    'Added: a sound button in the pause menu',
    'Added: a row of rule icons above the stamps; tap one to read the rule',
    'Added: stamps thud, forms fly in and out of the trays, and sticky notes slap on',
    'Changed: the next form opens by itself after you stamp one',
    'Changed: the desk is bigger and closer',
    'Changed: the audit envelope leans in front of the in-tray',
    'Changed: the ledger only lists the forms you handled',
    'Fixed: tapping the in-tray could open the audit envelope by mistake',
    'Fixed: the biscuit tin could steal taps meant for the trays',
    'Fixed: small buttons and sticky note text are bigger'
  ] },
  { b: 6, d: '2026-12-20', items: [
    'Changed: a clean day now means no mistakes and no bent rules; leftover forms no longer spoil it',
    'Changed: leftover forms cost less, and never more than a set amount a day',
    'Changed: new forms arrive sooner, so the tray always looks full',
    'Changed: the boss no longer scowls at leftover forms when he signs off the day'
  ] },
  { b: 5, d: '2026-12-20', items: [
    'Changed: the in-tray never runs dry; there are always more forms than time',
    'Added: a new office wall at every new job',
    'Added: the plant and the lamp go into your box when you are fired',
    'Changed: Crumbsworth is now a bakery, not a person',
    'Changed: owning up costs more, and mistakes cost a little more',
    'Changed: happy-boss days bring no sticky notes, but audits land in full',
    'Fixed: owning up when it gets you fired froze the next job',
    'Fixed: the ID card covered the name and address on the form',
    'Fixed: the rulebook tab on the form was hard to reach',
    'Fixed: the number 5 was hard to read',
    'Fixed: a stamp in the last second before five was lost',
    'Fixed: props looked too bright at night and on the fired screen',
    'Changed: the wobbly lamp stays lit, so it reads differently from the flickering one'
  ] },
  { b: 4, d: '2026-12-20', items: [
    'Added First playable: a day at the desk stamping forms APPROVE or RETURN',
    'Added a rulebook that grows by one rule a day, ten in all',
    'Added four kinds of form: expense claims, address checks, sums and late forms',
    'Added sticky notes from Mr. Pemberton-Hale, and audits that land 1 to 3 days after a bend',
    'Added the plant and the lamp, which show how safe your job is',
    'Added Recheck (take back your last stamp, once a day) and Own up (open the envelope early)',
    'Added the end-of-day ledger, getting fired, and the bad reference at your next job',
    'Added tours on first play'
  ] }
];
