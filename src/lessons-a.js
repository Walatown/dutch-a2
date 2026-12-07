// Lessons, weeks 1–4: plain explanations, examples with English, verbs, pitfall, translation and own-sentence tasks.
// Pattern rows: parts split by |, a part ending in * is a verb (blue), ^ a linking or question word (orange).
// tr: [English, Dutch, accepted alternatives]. build: extra sentence-building items [Dutch, English, alternatives].
// oen: English for the existing sentence-building items, in order.

export const LA = {
  1: {
    intro: 'In Dutch you make a question by moving the verb. There is no extra word like English “do” (Do you work here?). This week you learn the two question patterns and the question words.',
    steps: [
      {
        t: 'Yes/no question: the verb jumps to the front',
        x: 'Take a normal sentence and swap the person and the verb. That is all.',
        pat: [['Je|werkt*|hier.', 'You work here. (a statement)'], ['Werk*|je|hier?', 'Do you work here? (a question)']],
        ex: [['Werk je hier al lang?', 'Have you worked here long?'], ['Heb je een vraag?', 'Do you have a question?'], ['Is de manager er vandaag?', 'Is the manager in today?']],
      },
      {
        t: 'Question word first, then the verb',
        x: 'Start with the question word (wat = what, waar = where). The verb comes right after it, then the person.',
        pat: [['Waar^|woon*|je?', 'Where do you live?'], ['Wat^|doe*|je|op je werk?', 'What do you do at work?'], ['Hoe lang^|werk*|je|hier al?', 'How long have you worked here?']],
        ex: [['Wanneer begint de vergadering?', 'When does the meeting start?'], ['Wie is je manager?', 'Who is your manager?'], ['Waarom wil je hier werken?', 'Why do you want to work here?']],
      },
      {
        t: 'Which: welk or welke?',
        x: 'Look at the noun. welk goes with het-words, welke with de-words and with plurals.',
        ex: [['Bij welk bedrijf werk je?', 'Which company do you work for? (het bedrijf → welk)'], ['Op welke afdeling werk je?', 'Which department do you work in? (de afdeling → welke)'], ['Welke collega’s ken je al?', 'Which colleagues do you already know? (plural → welke)']],
      },
    ],
    verbs: [
      ['werken', 'to work', 'ik werk · jij werkt · werk jij?'],
      ['wonen', 'to live (somewhere)', 'ik woon · jij woont · woon jij?'],
      ['doen', 'to do', 'ik doe · jij doet · doe jij?'],
      ['studeren', 'to study', 'ik studeer · jij studeert · studeer jij?'],
      ['beginnen', 'to start', 'ik begin · jij begint · begin jij?'],
      ['hebben', 'to have', 'ik heb · jij hebt · heb jij?'],
      ['zijn', 'to be', 'ik ben · jij bent · ben jij?'],
    ],
    fix: {
      t: 'Verb endings: jij werkt, but werk jij?',
      x: 'With jij or je the verb normally gets -t: jij werkt (you work). In a question jij comes after the verb, and then the -t disappears: werk jij? This only happens with jij and je. With hij (he) or zij (she) the -t stays.',
      pairs: [['Werkt jij hier?', 'Werk jij hier?', 'Do you work here?'], ['Woont je in Utrecht?', 'Woon je in Utrecht?', 'Do you live in Utrecht?'], ['Werk hij hier?', 'Werkt hij hier?', 'Does he work here?']],
      tip: 'Is the next word je or jij? Then drop the -t. A verb whose stem itself ends in t keeps it: zit je? (zitten, to sit), eet je? (eten, to eat).',
    },
    tr: [
      ['Do you work here?', 'Werk je hier?', ['Werk jij hier?']],
      ['Where do you live?', 'Waar woon je?', ['Waar woon jij?']],
      ['What do you study?', 'Wat studeer je?', ['Wat studeer jij?']],
      ['How long have you worked here?', 'Hoe lang werk je hier al?', ['Hoe lang werk jij hier al?']],
      ['Which department do you work in?', 'Op welke afdeling werk je?', ['Op welke afdeling werk jij?', 'Bij welke afdeling werk je?']],
      ['When does the meeting start?', 'Wanneer begint de vergadering?', []],
      ['Does he work from home?', 'Werkt hij thuis?', ['Werkt hij vanuit huis?']],
      ['Who is your manager?', 'Wie is je manager?', ['Wie is jouw manager?']],
    ],
    build: [
      ['Werk je vandaag thuis?', 'Are you working from home today?', ['Werk je thuis vandaag?']],
      ['Hoe lang woon je al in Nederland?', 'How long have you lived in the Netherlands?', []],
      ['Bij welk bedrijf werkt je partner?', 'Which company does your partner work for?', []],
    ],
    oen: ['What do you do at work?', 'Since when have you lived in the Netherlands?', 'Which study programme did you do?'],
    own: [
      { p: 'Ask a new colleague three yes/no questions.', use: 'Verb first: Werk je …? Heb je …? Ben je …?', model: 'Werk je hier al lang? Heb je ook in het buitenland gewerkt? Ben je morgen op kantoor?' },
      { p: 'Ask three questions with a question word.', use: 'wat, waar, hoe lang, waarom', model: 'Wat doe je precies? Waar woon je? Hoe lang werk je hier al?' },
      { p: 'Ask which team or project someone works on.', use: 'welk or welke', model: 'Aan welk project werk je? In welk team zit je?' },
      { p: 'Answer the question “Wat doe je en waar werk je?”.', use: 'Ik ben … · Ik werk bij …', model: 'Ik ben UX-designer. Ik werk bij een klein bedrijf.' },
    ],
  },

  2: {
    intro: 'Modal verbs say what you can, want, have to or may do: kunnen (can), willen (to want), moeten (to have to), mogen (to be allowed to). They work together with a second verb, and that second verb goes all the way to the end of the sentence.',
    steps: [
      {
        t: 'Two verbs: the modal 2nd, the other verb at the end',
        x: 'The modal verb takes 2nd place and changes with the person (ik moet, wij moeten). The second verb stays in its basic form, the infinitive (maken = to make), and goes to the very end.',
        k: ['who', 'modal: 2nd', 'the rest', 'verb: last'],
        pat: [['Ik|moet*|het ontwerp|maken*.', 'I have to make the design.'], ['Ik|kan*|je morgen|bellen*.', 'I can call you tomorrow.'], ['We|willen*|vrijdag graag|thuiswerken*.', 'We would like to work from home on Friday.']],
        ex: [['Ik moet om negen uur beginnen.', 'I have to start at nine.'], ['Ik wil meer Nederlands spreken.', 'I want to speak more Dutch.'], ['Mag ik het raam opendoen?', 'May I open the window?']],
      },
      {
        t: 'Everything else goes in the middle',
        x: 'Time, place, the thing you do, and small words like ook, graag or niet all go between the two verbs. Think of a sandwich: the two verbs are the bread, the rest is the filling.',
        ex: [['Ik moet vandaag nog twee e-mails sturen.', 'I still have to send two emails today.'], ['Ik kan morgen niet komen.', 'I can’t come tomorrow.'], ['Je mag hier niet parkeren.', 'You are not allowed to park here.']],
      },
      {
        t: 'Start with a time word? The modal stays 2nd',
        x: 'If you start with vandaag (today), morgen (tomorrow) or another word, the modal still comes 2nd. The person (ik, we) moves behind it. The other verb still goes last.',
        k: ['time word', 'modal: 2nd', 'person + rest', 'verb: last'],
        pat: [['Vandaag|moet*|ik het ontwerp|maken*.', 'Today I have to make the design.'], ['Morgen|kan*|ik je|bellen*.', 'Tomorrow I can call you.']],
        ex: [['Vrijdag wil ik thuiswerken.', 'On Friday I want to work from home.'], ['Om tien uur moet ik bij de klant zijn.', 'At ten I have to be at the client’s.']],
      },
      {
        t: 'In a question: modal first, and the -t drops',
        x: 'As in week 1, the verb goes first in a yes/no question, and kunt becomes kun before je, wilt becomes wil.',
        pat: [['Kun*|je me morgen|helpen*?', 'Can you help me tomorrow?'], ['Wil*|je een koffie|hebben*?', 'Would you like a coffee?']],
        ex: [['Moet ik het vandaag afmaken?', 'Do I have to finish it today?'], ['Mag ik iets vragen?', 'May I ask something?']],
      },
      {
        t: 'graag, liever, het liefst: what you like',
        x: 'Put graag after the verb to say you like doing something. liever = rather, het liefst = most of all.',
        ex: [['Ik werk graag thuis.', 'I like working from home.'], ['Ik werk liever op kantoor.', 'I’d rather work at the office.'], ['Ik werk het liefst ’s ochtends.', 'I like working in the morning best.'], ['Ik wil graag een koffie.', 'I’d like a coffee.']],
      },
    ],
    verbs: [
      ['kunnen', 'can, to be able to', 'ik kan · jij kunt · kun jij? · wij kunnen'],
      ['willen', 'to want', 'ik wil · jij wilt · wil jij? · wij willen'],
      ['moeten', 'to have to, must', 'ik moet · jij moet · moet jij? · wij moeten'],
      ['mogen', 'may, to be allowed to', 'ik mag · jij mag · mag jij? · wij mogen'],
      ['maken', 'to make', 'Ik moet het ontwerp maken.'],
      ['afmaken', 'to finish', 'Ik moet het vandaag afmaken.'],
      ['opleveren', 'to deliver (a project)', 'We moeten het vrijdag opleveren.'],
      ['bespreken', 'to discuss', 'Kunnen we het morgen bespreken?'],
      ['aanpassen', 'to adjust, to change', 'Ik wil de kleur aanpassen.'],
    ],
    fix: {
      t: 'Word order: the verb sandwich',
      x: 'In Lithuanian and in English the two verbs stand together: I have to make. In Dutch they are split. The modal goes 2nd, the second verb goes to the very end, and everything else goes in between.',
      pairs: [['Ik moet maken het ontwerp.', 'Ik moet het ontwerp maken.', 'I have to make the design.'], ['Ik kan helpen je morgen.', 'Ik kan je morgen helpen.', 'I can help you tomorrow.'], ['Vandaag ik moet thuiswerken.', 'Vandaag moet ik thuiswerken.', 'Today I have to work from home.']],
      tip: 'Check every sentence with two verbs: is the second verb the very last word? If not, move it to the end.',
    },
    tr: [
      ['I have to make the design.', 'Ik moet het ontwerp maken.', []],
      ['Can you help me tomorrow?', 'Kun je me morgen helpen?', ['Kan je me morgen helpen?', 'Kun jij me morgen helpen?', 'Kun je mij morgen helpen?']],
      ['I want to work from home on Friday.', 'Ik wil vrijdag thuiswerken.', ['Vrijdag wil ik thuiswerken.', 'Ik wil op vrijdag thuiswerken.', 'Op vrijdag wil ik thuiswerken.']],
      ['May I ask something?', 'Mag ik iets vragen?', []],
      ['We have to deliver it on time.', 'We moeten het op tijd opleveren.', ['Wij moeten het op tijd opleveren.']],
      ['Today I have to finish the design.', 'Vandaag moet ik het ontwerp afmaken.', ['Ik moet vandaag het ontwerp afmaken.', 'Ik moet het ontwerp vandaag afmaken.']],
      ['I like working from home.', 'Ik werk graag thuis.', []],
      ['I’d rather start early.', 'Ik begin liever vroeg.', []],
    ],
    build: [
      ['Ik kan de planning morgen aanpassen.', 'I can adjust the planning tomorrow.', ['Ik kan morgen de planning aanpassen.']],
      ['Vandaag moet ik de feedback bespreken.', 'Today I have to discuss the feedback.', ['Ik moet vandaag de feedback bespreken.']],
      ['Mag ik vrijdag thuiswerken?', 'May I work from home on Friday?', []],
    ],
    oen: ['I have to make a design today.', 'Can you help me tomorrow?', 'I would like to work from home tomorrow.'],
    own: [
      { p: 'Say three things you have to do at work this week.', use: 'Ik moet … + verb at the end', model: 'Ik moet het ontwerp afmaken. Ik moet de feedback bespreken. Ik moet vrijdag een presentatie geven.' },
      { p: 'Say what you can do well, and what you can’t do yet.', use: 'Ik kan … · Ik kan nog niet …', model: 'Ik kan goed ontwerpen. Ik kan nog niet goed Nederlands spreken.' },
      { p: 'Ask your manager if you may work from home on Friday.', use: 'Mag ik …?', model: 'Mag ik vrijdag thuiswerken?' },
      { p: 'Start with a time word: say what you want to do tomorrow.', use: 'Morgen wil ik …', model: 'Morgen wil ik de app testen.' },
    ],
  },

  3: {
    intro: 'Short sentences are good Dutch. This week you learn five small words that link two short sentences: en (and), maar (but), want (because), of (or) and dus (so). After these words the order stays normal. You also practise the perfectum (Ik heb gewerkt = I worked, I have worked) so you can say it fast.',
    steps: [
      {
        t: 'Five linking words, normal order after them',
        x: 'en, maar, want, of and dus join two full sentences. After the linking word you just start a normal sentence: person, then verb.',
        pat: [['Ik blijf thuis,|want^|ik|ben*|moe.', 'I’m staying home, because I’m tired.'], ['Het was leuk,|maar^|het|was*|druk.', 'It was nice, but it was busy.']],
        ex: [['Ik heb gekookt en daarna hebben we een film gekeken.', 'I cooked and after that we watched a film.'], ['Wil je thee of koffie?', 'Do you want tea or coffee?'], ['Het was koud, dus ik ben thuisgebleven.', 'It was cold, so I stayed home.']],
      },
      {
        t: 'dus: two orders are fine',
        x: 'After dus (so) you can keep the normal order or put the verb first. Both are correct.',
        ex: [['Het was koud, dus ik ben thuisgebleven.', 'It was cold, so I stayed home.'], ['Het was koud, dus ben ik thuisgebleven.', 'It was cold, so I stayed home.']],
      },
      {
        t: 'Perfectum: heb or ben 2nd, the ge-word at the end',
        x: 'To say what you did: hebben (to have) or zijn (to be) in 2nd place, and the past participle (gewerkt, gegeten) at the very end. It is the same sandwich as with modal verbs.',
        k: ['who / when', 'heb / ben: 2nd', 'the rest', 'ge-word: last'],
        pat: [['Ik|heb*|zaterdag lang|uitgeslapen*.', 'I slept in late on Saturday.'], ['Zondag|zijn*|we naar mijn ouders|gegaan*.', 'On Sunday we went to my parents’.']],
        ex: [['Ik heb met vrienden gegeten.', 'I had dinner with friends.'], ['We zijn naar de stad gefietst.', 'We cycled into town.'], ['Wat heb je gedaan?', 'What did you do?']],
      },
      {
        t: 'Speak in short pieces',
        x: 'You freeze because you plan the whole sentence first. Say one short sentence, then a linking word, then the next one. Dutch speakers do the same.',
        ex: [['Het was leuk. Maar ik ben moe.', 'It was nice. But I’m tired.'], ['Ik heb uitgeslapen, en daarna heb ik gesport.', 'I slept in, and after that I did some sport.']],
      },
    ],
    verbs: [
      ['uitslapen', 'to sleep in', 'ik slaap uit · ik heb uitgeslapen'],
      ['koken', 'to cook', 'ik kook · ik heb gekookt'],
      ['eten', 'to eat', 'ik eet · ik heb gegeten'],
      ['gaan', 'to go', 'ik ga · ik ben gegaan'],
      ['blijven', 'to stay', 'ik blijf · ik ben gebleven'],
      ['fietsen', 'to cycle', 'ik heb gefietst · ik ben naar huis gefietst'],
      ['kijken', 'to watch, to look', 'ik kijk · ik heb gekeken'],
      ['doen', 'to do', 'ik doe · ik heb gedaan'],
    ],
    fix: {
      t: 'Verb endings in the perfectum: -t or -d?',
      x: 'Regular verbs make the ge-word like this: ge + stem + t or d. The stem is the verb without -en (werken → werk). Is the last letter of the stem t, k, f, s, ch or p? Add -t. Otherwise add -d.',
      pairs: [['Ik heb gewerkd.', 'Ik heb gewerkt.', 'I worked. (werk ends in k → -t)'], ['Ik heb in Spanje gewoont.', 'Ik heb in Spanje gewoond.', 'I lived in Spain. (woon ends in n → -d)'], ['Ik heb gekookd.', 'Ik heb gekookt.', 'I cooked. (kook ends in k → -t)']],
      tip: 'Remember the letters with the word ’t kofschip: t, k, f, s, ch, p. Irregular verbs you learn as words: gegaan, gegeten, gezien, gedaan, geweest.',
    },
    tr: [
      ['How was your weekend?', 'Hoe was je weekend?', ['Hoe was jouw weekend?']],
      ['It was nice, but busy.', 'Het was leuk, maar druk.', ['Het was gezellig, maar druk.']],
      ['I slept in.', 'Ik heb uitgeslapen.', []],
      ['I’m staying home, because I’m tired.', 'Ik blijf thuis, want ik ben moe.', ['Ik blijf thuis, omdat ik moe ben.']],
      ['We went to my parents.', 'We zijn naar mijn ouders gegaan.', ['Wij zijn naar mijn ouders gegaan.']],
      ['Do you want tea or coffee?', 'Wil je thee of koffie?', ['Wil jij thee of koffie?']],
      ['It was cold, so I stayed home.', 'Het was koud, dus ik ben thuisgebleven.', ['Het was koud, dus ben ik thuisgebleven.', 'Het was koud, dus ik bleef thuis.']],
      ['What did you do on Saturday?', 'Wat heb je zaterdag gedaan?', ['Wat heb je op zaterdag gedaan?', 'Wat heb jij zaterdag gedaan?']],
    ],
    build: [
      ['Het was gezellig, maar ik ben moe.', 'It was fun, but I’m tired.', []],
      ['Zaterdag heb ik lang uitgeslapen.', 'On Saturday I slept in late.', ['Ik heb zaterdag lang uitgeslapen.']],
      ['Wil je thee of koffie?', 'Do you want tea or coffee?', ['Wil je koffie of thee?']],
    ],
    oen: ['I’m tired, because I slept badly.', 'At the weekend I had dinner with friends.', 'It was fun, but it was also busy.'],
    own: [
      { p: 'Tell a colleague about your weekend in three short sentences.', use: 'Ik heb … · Ik ben … · en, maar', model: 'Ik heb lang uitgeslapen. Zaterdag ben ik naar de markt gegaan. Het was leuk, maar druk.' },
      { p: 'Say why you stayed home or went out.', use: 'want', model: 'Ik ben thuisgebleven, want ik was verkouden.' },
      { p: 'Ask a colleague two questions about their weekend.', use: 'Wat heb je …? Ben je …?', model: 'Wat heb je dit weekend gedaan? Ben je nog weggeweest?' },
      { p: 'Say your plans for the holidays.', use: 'Met kerst ga ik … · want / dus', model: 'Met kerst ga ik naar mijn familie, dus ik ben een week weg.' },
    ],
  },

  4: {
    intro: 'Dutch has two words for “the”: de and het. About two out of three nouns are de-words. There is no rule that always works, but word endings give good clues. This week is light: learn the clues, then practise.',
    steps: [
      {
        t: 'Not sure? Guess de',
        x: 'de is used for most nouns and for every plural. With no clue at all, de is right about two times out of three.',
        ex: [['de vergadering', 'the meeting'], ['de collega’s', 'the colleagues (plural: always de)'], ['de computer', 'the computer']],
      },
      {
        t: 'Always het: -je, -um, -ment, and verbs used as nouns',
        x: 'Small things with -je are always het. Words ending in -um or -ment are het. A verb used as a noun is het: het eten (the food, the eating).',
        ex: [['het kopje', 'the cup'], ['het document', 'the document'], ['het museum', 'the museum'], ['het eten', 'the food']],
      },
      {
        t: 'Often het: words that start with ge-, be- or ver-',
        x: 'Many words that start with ge-, be- or ver- are het. Not when they end in -ing, and not when they are a person.',
        ex: [['het gesprek', 'the conversation'], ['het begin', 'the beginning'], ['het verhaal', 'the story'], ['de vergadering', 'the meeting (ends in -ing → de)']],
      },
      {
        t: 'Always de: people, -ing, -heid, -tie, -teit',
        x: 'People are de. Words that end in -ing, -heid, -tie or -teit are de.',
        ex: [['de gebruiker', 'the user'], ['de oplossing', 'the solution'], ['de mogelijkheid', 'the possibility'], ['de informatie', 'the information']],
      },
    ],
    verbs: [
      ['vieren', 'to celebrate', 'We vieren oud en nieuw.'],
      ['wensen', 'to wish', 'Ik wens je een fijne kerst.'],
      ['beginnen', 'to start', 'Het nieuwe jaar begint goed.'],
      ['gebeuren', 'to happen', 'Wat is er gebeurd?'],
    ],
    fix: {
      t: 'Why de or het matters later',
      x: 'The article decides other words too: which (welk / welke), this (dit / deze) and our (ons / onze). Learn every noun with its article and these words come for free.',
      pairs: [['welke bedrijf', 'welk bedrijf', 'which company (het bedrijf)'], ['deze bestand', 'dit bestand', 'this file (het bestand)'], ['ons afdeling', 'onze afdeling', 'our department (de afdeling)']],
      tip: 'Say every new noun with its article out loud, three times: de vergadering, de vergadering, de vergadering.',
    },
    tr: [
      ['The meeting is at ten.', 'De vergadering is om tien uur.', []],
      ['The conversation was good.', 'Het gesprek was goed.', []],
      ['The document is ready.', 'Het document is klaar.', []],
      ['Where is the information?', 'Waar is de informatie?', []],
      ['The building is big.', 'Het gebouw is groot.', []],
      ['The solution is simple.', 'De oplossing is simpel.', ['De oplossing is eenvoudig.', 'De oplossing is makkelijk.']],
      ['Happy New Year!', 'Gelukkig nieuwjaar!', ['Gelukkig nieuw jaar!']],
      ['Did you have a nice Christmas?', 'Heb je een fijne kerst gehad?', ['Heb jij een fijne kerst gehad?', 'Heb je een leuke kerst gehad?']],
    ],
    build: [
      ['Het verhaal van de gebruiker is belangrijk.', 'The user’s story is important.', []],
      ['De betaling is gisteren gelukt.', 'The payment went through yesterday.', []],
      ['Het begin van het jaar is druk.', 'The start of the year is busy.', []],
    ],
    oen: ['The conversation with the manager was good.', 'The meeting started at ten.'],
    own: [
      { p: 'Write three sentences about your office. Use the right article for every noun.', use: 'de … · het …', model: 'Het gebouw is groot. De keuken is op de eerste verdieping. Het kantoor heeft veel ramen.' },
      { p: 'Describe your desk at work.', use: 'de or het for each noun', model: 'Mijn bureau staat bij het raam. De laptop is nieuw, maar het scherm is oud.' },
      { p: 'Wish a colleague a happy new year and ask about their holidays.', use: 'Gelukkig nieuwjaar · Heb je …?', model: 'Gelukkig nieuwjaar! Heb je een fijne vakantie gehad?' },
      { p: 'Say what you did on New Year’s Eve.', use: 'Met oud en nieuw heb ik …', model: 'Met oud en nieuw heb ik met vrienden naar het vuurwerk gekeken.' },
    ],
  },
}
