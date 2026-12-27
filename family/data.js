'use strict';

window.allaFamilyData = function ({shuffle, numInfo}) {
  const people = [
    ['dad','爸爸','bàba','ба ба','Папа','大卫','dàwèi',48],
    ['mom','妈妈','māma','ма ма','Мама','安娜','ānnà',45],
    ['grandpa','爷爷','yéye','йе йе','Дедушка','老王','lǎowáng',78,'По отцовской линии.',['е е']],
    ['grandma','奶奶','nǎinai','най най','Бабушка','小兰','xiǎolán',75,'По отцовской линии.'],
    ['uncle','叔叔','shūshu','шу шу','Дядя','小刚','xiǎogāng',40,'Младший брат отца.'],
    ['aunt','阿姨','āyí','а йи','Тётя','小芳','xiǎofāng',38,'Так также обращаются к взрослой женщине, например к помощнице по дому.',['а и']],
    ['olderBrother','哥哥','gēge','гэ гэ','Старший брат','小明','xiǎomíng',18,'Старше тебя.',['ге ге']],
    ['youngerBrother','弟弟','dìdi','ди ди','Младший брат','小东','xiǎodōng',12,'Младше тебя.'],
    ['olderSister','姐姐','jiějie','цзе цзе','Старшая сестра','小美','xiǎoměi',20,'Старше тебя.',['дзе дзе']],
    ['youngerSister','妹妹','mèimei','мэй мэй','Младшая сестра','小丽','xiǎolì',10,'Младше тебя.',['мей мей']]
  ].map(([id,hz,py,reading,ru,name,namePy,age,detail,spellings], portrait) => ({
    id,hz,py,reading,ru,name,namePy,age,detail,spellings,portrait
  }));
  const stairs = [
    ['upstairs','楼上','lóushàng','лоу шан','Наверху, этажом выше'],
    ['downstairs','楼下','lóuxià','лоу ся','Внизу, этажом ниже'],
    ['goUp','上楼','shàng lóu','шан лоу','Подниматься наверх'],
    ['goDown','下楼','xià lóu','ся лоу','Спускаться вниз']
  ].map(([id,hz,py,reading,ru]) => ({id,hz,py,reading,ru}));
  const words = [...people, ...stairs];
  const readings = new Map([
    ...words.map(({hz,py}) => [hz,py]),
    ...people.map(({name,namePy}) => [name,namePy]),
    ...Object.entries({
      家人:'jiārén', 公园:'gōngyuán', 超市:'chāoshì', 洗手间:'xǐshǒujiān',
      中国:'zhōngguó', 广州:'guǎngzhōu', 西瓜:'xīguā', 牛奶:'niúnǎi',
      纸巾:'zhǐjīn', 生蚝:'shēngháo', 这个:'zhège', 那个:'nèige',
      我们:'wǒmen', 你们:'nǐmen', 他们:'tāmen', 哪里:'nǎli', 什么:'shénme',
      名字:'míngzi', 中文:'zhōngwén', 演员:'yǎnyuán', 喜欢:'xǐhuan', 星期天:'xīngqītiān',
      我:'wǒ', 你:'nǐ', 他:'tā', 她:'tā', 这:'zhè', 是:'shì', 谁:'shéi', 的:'de', 吗:'ma',
      家:'jiā', 在:'zài', 住:'zhù', 楼:'lóu', 叫:'jiào', 多:'duō', 大:'dà', 几:'jǐ',
      想:'xiǎng', 去:'qù', 买:'mǎi', 吃:'chī', 喝:'hē', 和:'hé', 水:'shuǐ', 书:'shū',
      会:'huì', 说:'shuō', 岁:'suì', 零:'líng', 一:'yī', 二:'èr', 三:'sān',
      四:'sì', 五:'wǔ', 六:'liù', 七:'qī', 八:'bā', 九:'jiǔ', 十:'shí'
    })
  ]);
  const readingWords = [...readings.keys()].sort((a,b) => b.length - a.length);
  const punctuation = {'。':'.','，':',','、':',','？':'?','！':'!'};

  function pinyinFor(text) {
    return text.replace(/\p{Script=Han}+/gu, phrase => {
      const parts = [];
      for (let index = 0; index < phrase.length;) {
        const word = readingWords.find(word => phrase.startsWith(word,index)) || phrase[index];
        parts.push(readings.get(word) || word);
        index += word.length;
      }
      return parts.join(' ');
    }).replace(/[。？，、！]/gu, mark => punctuation[mark] + ' ').trim();
  }
  const [dad,mom,grandpa,grandma,uncle,aunt,olderBrother,youngerBrother,olderSister,youngerSister] = people;
  const [upstairs,downstairs,goUp,goDown] = stairs;
  const [home,park,shop,wc,china,floor6,guangzhou] = [
    ['家','🏠','Дом'],['公园','🌳','Парк'],['超市','🛒','Супермаркет'],
    ['洗手间','🚻','Туалет'],['中国','🇨🇳','Китай'],['六楼','🏢','6-й этаж'],['广州','🏙️','Гуанчжоу']
  ].map(([hz,icon,ru]) => ({hz,icon,ru}));
  const [melon,milk,tissues,water,book,oysters,thisOne,thatOne] = [
    ['西瓜','🍉','Арбуз'],['牛奶','🥛','Молоко'],['纸巾','🧻','Салфетки'],
    ['水','💧','Вода'],['书','📖','Книга'],['生蚝','🦪','Устрицы'],
    ['这个','🟢','Вот это'],['那个','🔵','Вон то']
  ].map(([hz,icon,ru]) => ({hz,icon,ru}));

  const n = value => numInfo(value).hz;
  const pict = person => ({person});
  const stair = (movement, person = mom) => ({movement, person});
  const scene = (person, place, action = 'Находится') =>
    place.icon ? {person, icons:[place], action} : {...stair(place,person), action};
  const option = (value, label = value, media, detail) => ({value,label,media,detail});
  const meaning = word => word.hz + ' — «' + word.ru.toLowerCase() + '»';
  const ageClue = age => n(age) + ' — «' + age + '». 岁 после числа означает «лет».';
  const floorClue = (person,floor) => meaning(person) + '. ' + n(floor) + '楼 — ' +
    floor + '-й этаж. 住在 означает «живёт».';
  const placeClue = (person,place) => meaning(person) + '. 在 указывает, где находится человек. ' +
    place.hz + ' — «' + place.ru + '».';
  const stairClue = movement => meaning(movement) + '. ' +
    (movement === upstairs || movement === downstairs
      ? '楼 стоит в начале. Речь о месте, где находится человек.'
      : '上 или 下 стоит в начале и показывает, в какую сторону движется человек.');
  const kinshipClue = person => {
    const relation = meaning(person) + '.';
    if ([olderSister,youngerSister].includes(person)) {
      return relation + ' Тебе 15, а ей ' + person.age + ', поэтому она ' + person.detail.toLowerCase();
    }
    if ([olderBrother,youngerBrother].includes(person)) {
      return relation + ' Тебе 15, а ему ' + person.age + ', поэтому он ' + person.detail.toLowerCase();
    }
    return relation + (person.detail ? ' ' + person.detail : '');
  };
  const sample = (items, current, count = 3) => shuffle(items.filter(item => item !== current)).slice(0, count);
  const choices = (items, target, make) => shuffle([target, ...sample(items,target)]).map(make);
  const quiz = (title, answer, options, extra = {}) =>
    ({kind:'choice',title,answer,options,...extra});
  const build = (title, tokens, extra = {}) => ({
    kind:'tiles',title,tokens,answer:tokens.join('') + (extra.end ?? '。'),...extra
  });
  const mode = (id,label,tasks,extra = {}) => ({
    id,label,tasks:tasks.map((task,index) => ({id:id + ':' + (task.key ?? index),...task})),...extra
  });

  const matching = ['ru','picture','sound'].map((variant,index) => {
    const label = ['Иероглифы и перевод','Иероглифы и картинки','Озвучка и иероглифы'][index];
    return mode('pairs-'+variant,label,words.map(word => ({
      kind:'pair',title:label,variant,word,answer:word.hz,key:word.id,
      media: word.name ? pict(word) : stair(word),
      explanation:word.name ? kinshipClue(word) : stairClue(word)
    })),{board:true});
  });

  const who = [
    mode('who-answer','Картинка → предложение',people.map(person => {
      const answer = item => '这是我' + item.hz + '。';
      return quiz('这是谁？',answer(person),choices(people,person,item => option(
        answer(item),answer(item),null,meaning(item))),{
        media:pict(person),audio:'这是谁？',explanation:kinshipClue(person)
      });
    })),
    mode('who-hear','Звук → картинка',people.map(person => {
      const answer = '这是我' + person.hz + '。';
      return quiz('Кого назвали?',answer,choices(people,person,item => option(
        '这是我' + item.hz + '。','',pict(item),meaning(item))),{
        audio:answer,explanation:kinshipClue(person)
      });
    }))
  ];

  const pronouns = [
    ['我',['Мой','Моя']],['你',['Твой','Твоя']],['他',['Его','Его']],['她',['Её','Её']],
    ['我们',['Наш','Наша']],['你们',['Ваш','Ваша']],['他们',['Их','Их']]
  ];
  const [i,you,he,she,we,youAll,they] = pronouns;
  const feminine = new Set([mom,grandma,aunt,olderSister,youngerSister]);
  const requiredPossessives = [
    [i,mom],[you,dad],[he,grandpa],[she,grandma],[i,olderBrother],[you,youngerBrother],
    [she,olderSister],[he,youngerSister],[i,uncle],[you,aunt],[we,mom],[they,dad],[youAll,grandma],[he,olderSister]
  ];
  const allPossessives = [
    ...requiredPossessives,
    ...pronouns.flatMap(pronoun => people.filter(person =>
      !requiredPossessives.some(([who,relative]) => who === pronoun && relative === person))
      .map(person => [pronoun,person]))
  ];
  const possessives = mode('possess','Местоимение и родственник',allPossessives.map(([pronoun,person]) =>
    build(pronoun[1][Number(feminine.has(person))] + ' ' + person.ru.toLowerCase(),[pronoun[0],person.hz],{
      end:'',explanation:'Сначала ' + pronoun[0] + ' («' +
        pronoun[1][Number(feminine.has(person))].toLowerCase() + '»), затем ' + meaning(person) +
        '. С близкими родственниками обычно можно опустить 的.',
      groups:[
        {label:'Чей?',options:[pronoun,...sample(pronouns,pronoun)].map(item => item[0])},
        {label:'Кто?',options:[person,...sample(people,person)].map(item => item.hz)}
      ]
    })
  ),{requiredCount:requiredPossessives.length});

  const reading = mode('reading','Русскими буквами',words.map(word => ({
    kind:'read', title:word.ru, answer:word.hz, word, key:word.id,
    explanation:meaning(word) + '. Прослушай слово и повтори оба слога.'
  })));

  const nameAnswers = [
    [youngerBrother,'你弟弟','我弟弟'],[youngerBrother,'弟弟','他'],[grandma,'你的奶奶','我奶奶'],
    [olderSister,'你姐姐','我姐姐'],[dad,'你爸爸','我爸爸'],[aunt,'你的阿姨','我阿姨'],
    [uncle,'你的叔叔','我叔叔'],[mom,'你妈妈','我妈妈']
  ].map(([person,question,subject]) => build(question + '叫什么名字？',[subject,'叫',person.name],{
    audio:question + '叫什么名字？',media:{person,profile:true},name:person.name,
    explanation:'叫什么名字？ означает «Как зовут?». В ответе после 叫 ставим имя ' + person.name + '.'
  }));
  const ageAnswers = [olderBrother,youngerBrother,youngerSister,mom,grandpa,dad,aunt,olderSister,uncle,grandma]
    .map((person,index) => {
      const question = (index % 3 === 2 ? '你的' : '你') + person.hz + '多大？';
      return build(question,['我' + person.hz,n(person.age),'岁'],{
        audio:question,media:{person,profile:true},name:person.name,
        explanation:'多大？ здесь означает «Сколько лет?». ' + ageClue(person.age)
      });
    });
  const formQuestions = [
    ['Как зовут её старшего брата？','她',olderBrother,true],['Как зовут твою маму？','你',mom,true],
    ['Как зовут его папу？','他',dad,true],['Как зовут её младшую сестру？','她',youngerSister,true],
    ['Сколько лет твоему дедушке？','你',grandpa,false],['Сколько лет его старшей сестре？','他',olderSister,false],
    ['Сколько лет её младшему брату？','她',youngerBrother,false]
  ].map(([ru,subject,person,isName]) => build(ru.replace('？','?'),[
    subject,person.hz,...(isName ? ['叫','什么','名字'] : ['多大'])
  ],{end:'？',explanation:'Сначала называем родственника. ' +
    (isName ? '叫什么名字？ означает «Как зовут?».': '多大？ означает «Сколько лет?».')}));
  const names = [
    mode('name-answer','Ответь на вопрос',nameAnswers.flatMap((task,index) =>
      [task,ageAnswers[index]]).concat(ageAnswers.slice(nameAnswers.length))),
    mode('name-ask','Задай вопрос',formQuestions)
  ];

  const listenKin = allPossessives.slice(0,requiredPossessives.length).map(([pronoun,person],index) => {
    const audio = pronoun[0] + person.hz;
    const label = (p,r) => p[1][Number(feminine.has(r))] + ' ' + r.ru.toLowerCase();
    const otherPronoun = pronoun === you ? i : you;
    const close = new Map([[olderSister,[youngerSister,olderBrother]],[youngerSister,[olderSister,youngerBrother]],
      [olderBrother,[youngerBrother,olderSister]],[youngerBrother,[olderBrother,youngerSister]]]);
    const wrong = close.get(person) || sample(people,person,2);
    return quiz('Кого назвали?', audio, shuffle([
      option(audio,label(pronoun,person)),
      option('relative',label(pronoun,wrong[0])),
      option('pronoun',label(otherPronoun,person)),
      option('second-relative',label(pronoun,wrong[1]))
    ]),{audio,key:index,explanation:pronoun[0] + ' здесь означает «' +
      pronoun[1][Number(feminine.has(person))].toLowerCase() + '». ' + meaning(person) + '.'});
  });
  const listenAge = people.map(person => {
    const audio = '我' + person.hz + n(person.age) + '岁。';
    const distractors = person === olderBrother ? [80,28,16] :
      [person.age + 2,person.age + 10,person.age - 1];
    return quiz('Сколько лет?',audio,shuffle([option(audio,person.age), ...distractors.map(age =>
      option(String(age)))]),{audio,explanation:ageClue(person.age)});
  });
  const storyData = [
    [youngerSister,'我妹妹叫小丽。她十岁。','Как зовут младшую сестру？',[youngerSister.name,olderSister.name,grandma.name],'叫小丽 — «зовут Сяо Ли».'],
    [olderBrother,'我哥哥叫小明。他十八岁。','Как зовут старшего брата？',[olderBrother.name,youngerBrother.name,uncle.name],'叫小明 — «зовут Сяо Мин».'],
    [dad,'我爸爸四十八岁。他住在广州。','Где живёт папа？',['В Гуанчжоу','В Пекине','В Москве'],'住在广州 — «живёт в Гуанчжоу».'],
    [grandma,'我奶奶七十五岁。她喜欢中国。','Какая страна нравится бабушке？',['Китай','Россия','Ещё не знает'],'喜欢中国 — «любит Китай».'],
    [olderSister,'我姐姐二十岁。她会说中文。','На каком языке она умеет говорить？',['На китайском','На русском','На английском'],'会说中文 — «умеет говорить по-китайски».'],
    [youngerBrother,'我弟弟十二岁。他在家。','Где сейчас младший брат？',['Дома','В парке','В супермаркете'],'在家 — «дома».'],
    [uncle,'我叔叔四十岁。他是演员。','Кем работает дядя？',['Актёр','Учитель','Студент'],'是演员 — «актёр».'],
    [mom,'我妈妈叫安娜。她喜欢喝牛奶。','Что любит пить мама？',['Молоко','Воду','Чай'],'喜欢喝牛奶 — «любит пить молоко».']
  ];
  const story = storyData.map(([person,audio,question,options,clue]) => ({
    kind:'story',title:'Послушай рассказ и ответь на два вопроса',audio,answer:audio,
    explanation:clue + ' ' + (person === mom ? '叫安娜 — «зовут Анна».' : n(person.age) + '岁 — ' + person.age + ' лет.'),
    questions:[
      {title:question.replace('？','?'),options:shuffle([...options]),answer:options[0]},
      person === mom
        ? {title:'Как зовут маму?',options:shuffle([mom.name,aunt.name,grandma.name]),answer:mom.name}
        : {title:'Сколько лет?',options:shuffle([person.age,person.age + 2,person.age === 10 ? 20 : person.age - 1]),answer:person.age}
    ]
  }));
  const listening = [
    mode('listen-kin','Услышь родственника',listenKin),mode('listen-age','Услышь возраст',listenAge),
    mode('listen-story','Послушай рассказ',story)
  ];

  const places = [
    [grandma,home,'我'],[grandpa,park,'我'],[uncle,shop,'他'],[aunt,wc,'我'],
    [olderBrother,china,'我'],[youngerBrother,floor6,'你'],[olderSister,upstairs,'我'],
    [youngerSister,downstairs,'我'],[youngerSister,wc,'她'],[mom,downstairs,'我']
  ];
  const where = [
    mode('where-answer','Ответь, где находится персонаж',places.map(([person,place,pronoun]) => {
      const question = (pronoun === '我' ? '你' : pronoun === '你' ? '我' : pronoun) + person.hz + '在哪里？';
      return build(question,[pronoun + person.hz,'在',place.hz],{
        media:scene(person,place,''),audio:question,explanation:placeClue(person,place)
      });
    })),
    mode('where-hear','Звук → место',places.map(([person,place,pronoun]) => {
      const answer = pronoun + person.hz + '在' + place.hz + '。';
      const alternatives = shuffle([...new Set(places.map(([,location]) => location))].filter(item => item !== place)).slice(0,2);
      return quiz('Где находится родственник?',answer,shuffle([
        option(answer,'',scene(person,place,'')),
        ...alternatives.map((location,index) => option('place-'+index,'',scene(person,location,''),location.ru)),
        option('person','',scene(sample(people,person,1)[0],place,''))
      ]),{audio:answer,explanation:placeClue(person,place)});
    }))
  ];

  const stairSentence = movement => '我妈妈' + (stairs.indexOf(movement) < 2 ? '在' : '') + movement.hz + '。';
  const stairTasks = [
    ['Моя бабушка наверху.', ['我奶奶','在','楼上']],
    ['Мой дедушка внизу.', ['我爷爷','在','楼下']],
    ['Мой старший брат хочет подняться наверх.', ['我哥哥','想','上楼']],
    ['Моя младшая сестра хочет спуститься вниз.', ['我妹妹','想','下楼']],
    ['Твоя мама наверху?', ['你妈妈','在','楼上','吗'],'？'],
    ['Твой папа хочет спуститься?', ['你爸爸','想','下楼','吗'],'？']
  ].map(([ru,tokens,end]) => build(ru,tokens,{
    end:end || '。',
    explanation:stairClue(stairs.find(item => item.hz === tokens[2])) +
      (end ? ' Частица 吗 в конце делает фразу вопросом.' : '')
  }));
  const staircase = [
    mode('stairs-hear','Звук → лестница', [mom,grandma].flatMap(person => stairs.map(movement =>
      quiz('Выбери картинку',movement.hz,choices(stairs,movement,item =>
        option(item.hz,'',stair(item,person),meaning(item))),{
          audio:movement.hz,explanation:stairClue(movement)
        })
    ))),
    mode('stairs-read','Лестница → предложение',[mom,dad].flatMap(person => stairs.map(movement => {
      const sentence = value => stairSentence(value).replace(mom.hz,person.hz);
      return quiz('Что на картинке?',sentence(movement),choices(stairs,movement,item =>
        option(sentence(item),sentence(item),null,meaning(item))),{
        media:stair(movement,person),explanation:stairClue(movement)
      });
    }))),
    mode('stairs-build','Собери предложение',stairTasks)
  ];

  const residents = [[grandma,3],[grandpa,6],[olderBrother,12],[youngerSister,8],[uncle,15],[olderSister,2],[youngerBrother,10]];
  const floors = [
    mode('floor-listen','Рассели родственников',residents.map(([person,floor]) => {
      const answer = '我' + person.hz + '住在' + n(floor) + '楼。';
      return {kind:'building',title:'Выбери родственника и нажми на этаж',audio:answer,answer,person,floor,residents,
        explanation:floorClue(person,floor)};
    })),
    mode('floor-build','Ответь, на каком этаже живёт',residents.map(([person,floor]) => {
      const question = '你' + person.hz + '住在几楼？';
      return build(question,['我' + person.hz,'住','在',n(floor) + '楼'],{
        audio:question,media:{house:residents,highlight:person.id},explanation:floorClue(person,floor)
      });
    }))
  ];

  const shopTask = (person,goods,prefix) => build('Что хочет купить ' + person.ru.toLowerCase() + '?',[
    prefix + person.hz,'想','买',...goods.flatMap((item,index) => index ? ['和',item.hz] : [item.hz])
  ],{media:{person,icons:goods,action:'Хочет купить'},
    explanation:'Сначала называем ' + person.hz + ' («' + person.ru.toLowerCase() +
      '»), потом ставим 想买 («хочет купить»). ' + goods.map(meaning).join(', ') + '.' +
      (goods.length > 1 ? ' 和 соединяет два товара, как «и».' : '')
  });
  const shopTwo = [
    [mom,[water,milk]],[youngerBrother,[book,tissues]],[olderSister,[melon,oysters]],
    [dad,[milk,book]],[grandma,[water,melon]],[uncle,[milk,tissues]]
  ];
  const shopping = [
    mode('shop-one','Один товар',[[grandma,melon],[grandpa,milk],[uncle,tissues],[aunt,water],
      [olderBrother,book],[olderSister,oysters]].map(([person,good]) => shopTask(person,[good],''))),
    mode('shop-two','Два товара',shopTwo.map(([person,goods]) => shopTask(person,goods,'我')))
  ];

  const scenesData = [
    [olderBrother,shop,'想去','Хочет пойти',park,youngerBrother,grandpa,'我的'],
    [youngerSister,park,'想去','Хочет пойти',shop,olderSister,aunt],
    [olderSister,milk,'想买','Хочет купить',water,youngerSister,mom],
    [youngerBrother,downstairs,'在','Находится',upstairs,olderBrother,dad],
    [olderBrother,goUp,'想','Хочет',goDown,youngerBrother,grandpa],
    [dad,guangzhou,'住在','Живёт',china,uncle,grandpa],
    [grandma,shop,'在','Находится',park,grandpa,mom],
    [grandpa,goDown,'想','Хочет',goUp,grandma,dad],
    [mom,thisOne,'想买','Хочет купить',thatOne,aunt,grandma],
    [uncle,thatOne,'想买','Хочет купить',thisOne,dad,grandpa]
  ];
  const pictures = mode('listen-scene','Узнай всю фразу',scenesData.map((
    [person,place,verb,action,otherPlace,otherPerson,thirdPerson,subject = '我']
  ) => {
    const audio = subject + person.hz + verb + place.hz + '。';
    return quiz('Выбери картинку к фразе',audio,shuffle([
      option(audio,'',scene(person,place,action)),
      option('place','',scene(person,otherPlace,action)),
      option('person','',scene(otherPerson,place,action)),
      option('third','',scene(thirdPerson,place,action))
    ]),{audio,explanation:meaning(person) + '. ' + verb + ' — «' + action.toLowerCase() +
      '». ' + place.hz + ' — «' + place.ru + '».'});
  }));

  const detectiveSets = [
    [[grandma,75,3,melon],[grandpa,78,6,milk],[uncle,45,8,melon],[aunt,45,3,milk]],
    [[mom,45,3,milk],[dad,45,6,water],[aunt,38,3,milk],[uncle,40,8,melon]],
    [[olderBrother,18,3,milk],[youngerBrother,12,6,water],[olderSister,18,6,water],[youngerSister,10,6,milk]],
    [[olderBrother,18,12,water],[youngerBrother,12,10,milk],[olderSister,20,12,milk],[youngerSister,12,12,milk]],
    [[grandma,75,8,melon],[mom,45,3,milk],[aunt,38,8,melon],[dad,45,8,melon]],
    [[grandpa,78,6,milk],[dad,48,6,melon],[grandma,78,6,water],[uncle,40,8,milk]]
  ];
  const detective = mode('detective','Кто подходит под все подсказки?',detectiveSets.map((table,index) => {
    const target = table[[3,0,2,3,3,0][index]];
    const [relative,age,floor,good] = target;
    const verb = good === melon ? '吃' : '喝';
    const audio = n(age) + '岁。住在' + n(floor) + '楼。喜欢' + verb + good.hz + '。是谁？';
    return quiz('Найди человека по трём подсказкам',audio,shuffle(table).map(([person,years,level,item]) =>
      option(person === relative ? audio : person.id,'',{person,stats:[years + ' лет',level + '-й этаж',item.icon]},
        person.ru + ', ' + years + ' лет, ' + level + '-й этаж, любит ' + item.ru.toLowerCase())),{
        audio,explanation:relative.ru + ' подходит по всем подсказкам. ' +
          n(age) + '岁 — ' + age + ' лет, ' + n(floor) + '楼 — ' + floor + '-й этаж. ' +
          good.hz + ' — «' + good.ru.toLowerCase() + '».'
      });
  }));

  const speaking = mode('speaking','Скажи вслух',[
    ['Это моя старшая сестра.','这是我姐姐。','这是 — «это», а 我姐姐 — «моя старшая сестра».'],
    ['Как зовут твоего дедушку?','你爷爷叫什么名字？','Сначала 你爷爷 («твой дедушка»), потом 叫什么名字？ («Как зовут?»).'],
    ['Моему старшему брату 18 лет.','我哥哥十八岁。','十八 — «восемнадцать». 岁 после числа означает «лет».'],
    ['Сколько лет твоей младшей сестре?','你妹妹多大？','你妹妹 — «твоя младшая сестра», 多大？ здесь означает «Сколько лет?».'],
    ['Моя бабушка дома.','我奶奶在家。','在 связывает человека и место. 在家 означает «дома».'],
    ['Мой папа живёт в Гуанчжоу.','我爸爸住在广州。','住在 означает «жить в». После него ставим место — 广州.'],
    ['Его старший брат живёт на шестом этаже.','他哥哥住在六楼。','他哥哥 — «его старший брат». 六楼 — шестой этаж.'],
    ['Её мама наверху.','她妈妈在楼上。','她妈妈 — «её мама». 在楼上 означает «наверху».'],
    ['Моя младшая сестра хочет спуститься вниз.','我妹妹想下楼。','想 значит «хочет», 下楼 — «спуститься вниз».'],
    ['Мой дедушка хочет подняться наверх.','我爷爷想上楼。','想 значит «хочет», 上楼 — «подняться наверх».'],
    ['Твоя мама в супермаркете?','你妈妈在超市吗？','在超市 означает «в супермаркете». 吗 в конце делает фразу вопросом.'],
    ['Где твой младший брат?','你弟弟在哪里？','你弟弟 — «твой младший брат». 在哪里？ спрашивает, где он находится.'],
    ['Моя старшая сестра хочет купить книгу.','我姐姐想买书。','想买 — «хочет купить», 书 — «книга». Товар ставим после 买.'],
    ['Мой дядя говорит по-китайски.','我叔叔说中文。','说中文 означает «говорить по-китайски».'],
    ['Моя тётя любит Китай.','我阿姨喜欢中国。','喜欢 означает «любит» или «нравится». После него ставим 中国 — «Китай».'],
    ['Моя бабушка хочет купить воду и молоко.','我奶奶想买水和牛奶。','想买 — «хочет купить». 和 соединяет 水 («вода») и 牛奶 («молоко»).'],
    ['На каком этаже живёт твоя старшая сестра?','你姐姐住在几楼？','几楼？ спрашивает о номере этажа. 住在 означает «живёт».'],
    ['Мой папа хочет купить вот это.','我爸爸想买这个。','想买 — «хочет купить», 这个 — «вот это».'],
    ['Его младшая сестра хочет пойти в парк.','他妹妹想去公园。','他妹妹 — «его младшая сестра». 想去公园 означает «хочет пойти в парк».'],
    ['В воскресенье мы с мамой хотим пойти в супермаркет.','星期天我和妈妈想去超市。','Сначала ставим время 星期天 («в воскресенье»), затем 我和妈妈 («мы с мамой»).'],
    ['Мой младший брат хочет купить молоко.','我弟弟想买牛奶。','我弟弟 — «мой младший брат», 想买牛奶 — «хочет купить молоко».']
  ].map(([title,answer,explanation]) => ({kind:'self',title,answer,explanation})));

  const categories = [
    {title:'Учу слова',tasks:[
      ['Найди пару','Сопоставь перевод, картинку или звук с иероглифами.',matching],
      ['Кто это?','Узнай родственника по картинке или на слух.',who],
      ['Чей родственник?','Соедини местоимение и название родственника.',[possessives]],
      ['Напиши, как произносится','Вспомни китайское слово и напиши его русскими буквами.',[reading]]
    ]},
    {title:'Составляю предложения',tasks:[
      ['Как зовут? Сколько лет?','Ответь по карточке персонажа или задай вопрос.',names],
      ['Где мои родственники?','Потренируй предложения с 在.',where],
      ['Наверху или вниз?','Различай место и движение по лестнице.',staircase],
      ['Кто что хочет купить?','Собери предложение об одном или двух товарах.',shopping]
    ]},
    {title:'Слушаю и понимаю',tasks:[
      ['Аудирование','Узнай родственника, возраст или послушай рассказ.',listening],
      ['Кто на каком этаже живёт?','Рассели семью или собери ответ по картинке дома.',floors],
      ['Послушай и выбери картинку','Найди сцену, которая соответствует всей фразе.',[pictures]]
    ]},
    {title:'Играю и говорю',tasks:[
      ['Детектив','Выбери персонажа по возрасту, этажу и любимой еде.',[detective]],
      ['Скажи сама','Переведи вслух и сравни с примером.',[speaking]]
    ]}
  ];
  return {words,people,categories,pinyinFor};
};
