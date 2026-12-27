'use strict';

window.createAllaFamily = function ({app,esc,shuffle,load,save,say,numInfo,russianPronunciation}) {
  const {words,people,categories,pinyinFor} = window.allaFamilyData({shuffle,numInfo});
  const modes = categories.flatMap(category => category.tasks.flatMap(([, , modes]) => modes));
  const allTasks = new Map(modes.flatMap(mode => mode.tasks.map(task => [task.id,task])));
  const progressKey = 'family-progress-v1';
  const progress = load(progressKey,null) || {seen:{},errors:{},transcript:true};
  let categoryIndex = 0;
  let round;
  let view = 'home';

  const button = (label,action,value='',classes='',attrs='') =>
    '<button type="button" class="btn ' + classes + '" data-action="' + action + '" data-value="' +
    esc(value) + '" ' + attrs + '>' + label + '</button>';
  const isChinese = text => /\p{Script=Han}/u.test(text);
  const readRussian = hz => russianPronunciation({id:'shop3-family',hz,py:pinyinFor(hz)},true);
  const hanzi = text => '<span class="fam-cn" lang="zh-CN">' + esc(text) + '</span>';
  const reading = text => progress.transcript ? '<span class="fam-ru" lang="ru">' + esc(readRussian(text)) + '</span>' : '';
  const chinese = (text,showReading = true) =>
    '<span class="fam-writing">' + hanzi(text) + (showReading ? reading(text) : '') + '</span>';
  const audioButtons = (text, label = 'Послушать') => text ?
    '<div class="fam-actions">' + button('♪ ' + label,'audio',text) + button('Медленнее','slow',text) + '</div>' : '';
  const storedErrors = () => Object.keys(progress.errors).filter(id => allTasks.has(id));
  const update = () => save(progressKey,progress);

  function render(content, subtitle='') {
    const keepScroll = app.dataset.familyView === view && view === 'task';
    app.dataset.familyView = view;
    app.classList.remove('full');
    app.innerHTML = '<section class="wrap fam"><nav class="fam-nav" aria-label="Навигация">' +
      (view === 'home' ? '<a class="btn" href="#lesson=shop">К магазину и числам</a>' :
        button('К заданиям','home')) + (subtitle ? '<span>' + esc(subtitle) + '</span>' : '') +
      '</nav>' + content + '</section>';
    app.querySelector('.fam').onclick = onClick;
    if (!keepScroll) window.scrollTo(0,0);
    const form = app.querySelector('.fam-reading');
    if (form) form.onsubmit = event => {
      event.preventDefault();
      const value = new FormData(form).get('reading');
      if (!value.trim()) return;
      const task = current();
      const allowed = [readRussian(task.word.hz),task.word.reading,...(task.word.spellings || [])];
      finish(allowed.some(reading => readingKey(reading) === readingKey(value)),value);
    };
  }

  function readingKey(value) {
    return value.normalize('NFD').toLowerCase().replace(/[\s\p{Pd}\u0300\u0301\u0302\u0304\u030c]/gu,'').normalize('NFC');
  }

  function portrait(person, small=false) {
    const column = person.portrait % 5;
    const row = Math.floor(person.portrait / 5);
    return '<span role="img" aria-label="' + esc(person.ru) + '" class="fam-portrait' +
      (small ? ' fam-portrait-small' : '') + '" style="--pic-x:' + column * 25 + '%;--pic-y:' + row * 100 + '%"></span>';
  }

  function house(residents, options = {}) {
    const interactive = options.interactive;
    const floorToPerson = new Map(residents.map(([person,floor]) => [floor,person]));
    const levels = Array.from({length:15},(_,index) => {
      const floor = 15 - index;
      const person = floorToPerson.get(floor);
      const marked = person && person.id === options.highlight;
      const content = '<span>' + floor + '</span>' + (person ? portrait(person,true) + '<span class="fam-floor-name">' +
        (interactive ? esc(person.ru) : chinese(person.hz)) + '</span>' : '<span class="fam-window" aria-hidden="true"></span>');
      const classes = 'fam-floor' + (marked ? ' fam-highlight' : '');
      return interactive ? button(content,'floor',floor,classes,'aria-label="' + floor + '-й этаж' +
        (person ? ', ' + esc(person.ru) : '') + '"' + (options.disabled ? ' disabled' : '')) :
        '<div class="' + classes + '">' + content + '</div>';
    }).join('');
    return '<div class="fam-house" aria-label="Дом, 15 этажей">' + levels + '</div>';
  }

  function media(item) {
    if (!item) return '';
    if (item.house) return house(item.house,item);
    const {person,movement,icons,profile,action,stats} = item;
    if (movement) {
      const direction = {upstairs:'top',downstairs:'bottom',goUp:'up',goDown:'down'}[movement.id];
      const travelling = direction === 'up' || direction === 'down';
      return '<div class="fam-stairs fam-stairs-' + direction + '" role="img" aria-label="' +
        esc(person.ru + '. ' + movement.ru) + '"><span aria-hidden="true" class="fam-step step-one"></span>' +
        '<span aria-hidden="true" class="fam-step step-two"></span><span aria-hidden="true" class="fam-step step-three"></span>' +
        '<span aria-hidden="true" class="fam-stair-person">' + portrait(person) + '</span>' +
        (travelling ? '<span class="fam-direction" aria-hidden="true">' + (direction === 'up' ? '↗' : '↙') + '</span>' : '') +
        '</div>' + (action ? '<small class="fam-action-caption">' + esc(action) + '</small>' : '');
    }
    const goods = icons ? '<span class="fam-icons">' + icons.map(item =>
      '<span role="img" aria-label="' + esc(item.ru) + '">' + item.icon + '</span>').join('') + '</span>' : '';
    const characteristics = stats ? '<span class="fam-stats">' + stats.map(item => '<span>' + esc(item) + '</span>').join('') + '</span>' : '';
    const ageTag = person?.detail?.endsWith('тебя.') && !stats ?
      '<span class="fam-age-tag">' + esc(person.detail.slice(0,-1)) + '</span>' : '';
    const profileDetails = profile ? '<span class="fam-profile">' + chinese(person.name) +
      '<span>' + person.age + ' лет</span></span>' : '';
    return '<span class="fam-media">' + goods + portrait(person) + ageTag + profileDetails +
      (action ? '<small class="fam-action-caption">' + esc(action) + '</small>' : '') + characteristics + '</span>';
  }

  function home() {
    round = null;
    view = 'home';
    const errors = storedErrors().length;
    const active = categories[categoryIndex];
    render('<h1>Моя семья ' + chinese('家人') + '</h1><div class="fam-actions">' +
      button('Открыть словарь','dictionary') +
      button('Повторить мои ошибки' + (errors ? ' · ' + errors : ''),'review','',errors ? 'primary' : '',
        errors ? '' : 'disabled') +
      '</div><label class="fam-toggle"><input type="checkbox" data-action="transcript" ' +
      (progress.transcript ? 'checked' : '') + '> Русская транскрипция</label>' +
      '<div class="fam-categories" aria-label="Категории упражнений">' +
      categories.map((item,index) => button(esc(item.title),'category',index,'',
        'aria-pressed="' + (index === categoryIndex) + '"')).join('') + '</div>' +
      '<div class="fam-activities">' + active.tasks.map(([title,summary,modes],index) => {
        const done = modes.flatMap(mode => mode.tasks).filter(task => progress.seen[task.id] && !progress.errors[task.id]).length;
        return button('<strong>' + esc(title) + '</strong><small>' + esc(summary) + '</small>' +
          (done ? '<small>Получилось заданий · ' + done + '</small>' : ''),'exercise',index,'fam-card');
      }).join('') + '</div>');
  }

  function dictionary() {
    view = 'dictionary';
    const cards = list => list.map(word => '<article class="panel fam-dict-card">' +
      (word.name ? media({person:word}) : media({person:people[1],movement:word})) +
      '<div><div class="fam-dict-title">' + chinese(word.hz) + '<strong>' + esc(word.ru) + '</strong></div>' +
      '<div class="fam-pron">' + esc(word.py) + '</div>' +
      (word.detail ? '<p class="note">' + esc(word.detail) + '</p>' : '') + audioButtons(word.hz) +
      '</div></article>').join('');
    render('<h1>Словарь семьи</h1><p class="note">Тебе 15 лет. Братья и сёстры старше или младше тебя.</p>' +
      '<h2>Родственники</h2>' + cards(people) + '<h2>Лестница</h2>' +
      cards(words.filter(word => !word.name)) +
      (progress.transcript ? '<p class="note">Русская транскрипция приблизительно передаёт китайское произношение.</p>' : ''));
  }

  function modePicker(index) {
    const [title,summary,available] = categories[categoryIndex].tasks[index];
    if (available.length === 1) {
      start(available[0],title);
      return;
    }
    view = 'modes';
    render('<h1>' + esc(title) + '</h1><p class="note">' + esc(summary) + '</p><div class="fam-activities">' +
      available.map(mode => button('<strong>' + esc(mode.label) + '</strong>','mode',mode.id,'fam-card')).join('') + '</div>');
  }

  function chooseRound({tasks,requiredCount = tasks.length}, size) {
    const unseen = task => !progress.seen[task.id] && !progress.errors[task.id];
    const group = condition => shuffle(tasks.filter(condition));
    return [
      ...shuffle(tasks.slice(0,requiredCount).filter(unseen)),
      ...shuffle(tasks.slice(requiredCount).filter(unseen)),
      ...group(task => progress.errors[task.id]),
      ...group(task => progress.seen[task.id] && !progress.errors[task.id])
    ].slice(0,size);
  }

  function start(mode,title) {
    const tasks = chooseRound(mode,6);
    round = {
      title, mode:mode.id, queue:tasks, initial:tasks.length, index:0, firstCorrect:0, redo:[],
      placements:{}, reviewing:false
    };
    if (mode.board) {
      round.board = {left:shuffle(tasks),right:shuffle(tasks),matched:new Set(),wrong:new Set()};
      showBoard();
    } else showTask(true);
  }

  function review() {
    const tasks = shuffle(storedErrors()).slice(0,6).map(id => allTasks.get(id));
    if (!tasks.length) return home();
    round = {title:'Повторить мои ошибки',queue:tasks,initial:tasks.length,index:0,firstCorrect:0,
      redo:[],placements:{},reviewing:true};
    showTask(true);
  }

  function record(task,correct) {
    progress.seen[task.id] = true;
    if (!correct) {
      progress.errors[task.id] = true;
      if (round.index < round.initial && !round.redo.includes(task)) round.redo.push(task);
    } else if (round.index < round.initial) delete progress.errors[task.id];
    update();
  }

  function showBoard() {
    view = 'board';
    const board = round.board;
    const card = (task,side) => {
      const {variant,word} = task;
      const matched = board.matched.has(task.id);
      const selected = board[side + 'Selected'] === task.id;
      let content = chinese(word.hz,variant !== 'sound' || matched);
      if (side === 'right' && variant === 'ru') content = esc(word.ru);
      if (side === 'right' && variant === 'picture') content = media(task.media);
      if (side === 'left' && variant === 'sound') content = '♪ Звук ' + (board.left.indexOf(task) + 1);
      return '<div class="fam-pair-cell">' +
        button(content,'pair-'+side,task.id,'fam-pair-tile' + (matched ? ' fam-matched' : '') +
          (board.invalid?.[side] === task.id ? ' fam-invalid' : ''),
          'aria-pressed="' + selected + '"' +
          (matched ? ' disabled' : '')) +
        (!matched && side === 'left' && variant === 'sound' ? button('Медленнее','slow',word.hz,'fam-pair-slow') : '') +
        '</div>';
    };
    render('<h1>' + esc(round.title) + '</h1><p class="note">' + esc(round.queue[0].title) +
      '</p><div class="fam-pair-feedback" role="status">' +
      (board.feedback ? esc(board.feedback) : 'Выбери две карточки.') +
      '</div><div class="fam-pairs"><div>' + board.left.map(task => card(task,'left')).join('') +
      '</div><div>' + board.right.map(task => card(task,'right')).join('') + '</div></div>' +
      (board.matched.size === round.initial ? button(round.redo.length ? 'Повторить ошибки' : 'Итоги раунда','board-done','','primary') : ''),
      board.matched.size + ' из ' + round.initial);
  }

  function pickPair(id,side) {
    const board = round.board;
    if (board.matched.has(id)) return;
    board.invalid = null;
    const key = side + 'Selected';
    board[key] = board[key] === id ? null : id;
    const selectedTask = allTasks.get(id);
    if (side === 'left' && selectedTask.variant === 'sound' && board[key] && !board.rightSelected) {
      say(selectedTask.answer,true);
    }
    if (board.leftSelected && board.rightSelected) {
      const target = allTasks.get(board.leftSelected);
      if (board.leftSelected === board.rightSelected) {
        board.feedback = 'Правильно. ' + target.explanation;
        board.matched.add(id);
        if (!board.wrong.has(id)) {
          record(target,true);
          round.firstCorrect++;
        }
        say(target.answer,true);
      } else {
        board.invalid = {left:board.leftSelected,right:board.rightSelected};
        const other = allTasks.get(board.rightSelected).word;
        board.feedback = target.word.hz + ' — «' + target.word.ru.toLowerCase() +
          '». Справа выбрано «' + other.ru.toLowerCase() + '».';
        board.wrong.add(target.id);
        record(target,false);
      }
      board.leftSelected = board.rightSelected = null;
    }
    showBoard();
  }

  const stripPunctuation = value => value.replace(/[\s。？！？，、,.!?]/gu,'');
  const current = () => round.queue[round.index];
  function pairReplay(task) {
    const candidates = [task.word, ...shuffle(words.filter(word => word !== task.word)).slice(0,3)];
    const mediaFor = word => word.name ? {person:word} : {person:people[1],movement:word};
    return { ...task, kind:'choice',
      title:task.variant === 'sound' ? 'Выбери иероглифы' : task.variant === 'ru' ? 'Выбери перевод' : 'Выбери картинку',
      audio:task.variant === 'sound' ? task.word.hz : '',
      visibleWord:task.variant === 'sound' ? '' : task.word.hz,
      options:shuffle(candidates).map(word => ({value:word.hz,label:task.variant === 'ru' ? word.ru :
        task.variant === 'sound' ? word.hz : '',media:task.variant === 'picture' ? mediaFor(word) : null,
        detail:word.hz + ' — «' + word.ru.toLowerCase() + '»'}))
    };
  }

  function showTask(reset=false) {
    view = 'task';
    const original = current();
    if (reset) {
      round.task = original.kind === 'pair' ? pairReplay(original) : original;
      const task = round.task;
      round.staged = null;
      round.selected = [];
      round.groups = task.groups?.map(group => ({...group,options:shuffle(group.options)}));
      round.tiles = task.tokens ? shuffle(task.tokens.map((token,index) => ({token,index}))) : [];
      if (round.tiles.length > 1 && round.tiles.map(item => item.token).join('') === task.tokens.join('')) {
        const first = round.tiles.findIndex(item => item.token !== round.tiles[0].token);
        if (first > 0) [round.tiles[0],round.tiles[first]] = [round.tiles[first],round.tiles[0]];
      }
      round.result = null;
      round.revealed = false;
      round.answered = {};
    }
    const task = round.task;
    const result = round.result;
    const showChoicesReading = Boolean(result || !task.audio || isChinese(task.title));
    const prefix = round.index >= round.initial ? 'Повторение · ' + (round.index-round.initial+1) + ' из ' + round.redo.length :
      (round.index+1) + ' из ' + round.initial;
    let body = '';
    if (task.visibleWord) body += '<div class="fam-target">' + chinese(task.visibleWord) + '</div>';
    if (task.media) body += media(task.media);
    if (task.name) body += button('♪ Послушать имя','audio',task.name);
    if (task.audio) body += audioButtons(task.audio);

    if (task.kind === 'choice') {
      body += '<div class="fam-options">' + task.options.map((item,index) => {
        const chosen = result?.given === item.value;
        const state = result ? (item.value === task.answer ? ' fam-matched' : chosen ? ' fam-invalid' : '') : '';
        return button(media(item.media) + (isChinese(item.label) ? chinese(item.label,showChoicesReading) : esc(item.label)),
          'option',index,'fam-option'+state,result ? 'disabled' : '');
      }).join('') + '</div>';
    }

    if (task.kind === 'tiles') {
      if (round.groups) {
        body += '<div class="fam-groups">' + round.groups.map((group,index) =>
          '<div><strong>' + esc(group.label) + '</strong><div class="fam-actions">' +
          group.options.map(token => button(chinese(token),'group',index + ':' + token,'',
            'aria-pressed="' + (round.selected[index] === token) + '"' + (result ? ' disabled' : ''))).join('') +
          '</div></div>').join('') + '</div>';
      } else {
        const tile = (item,action) => button(chinese(item.token),action,item.index,'',result ? 'disabled' : '');
        body += '<div class="fam-assembled" aria-label="Твой ответ">' +
          (round.selected.map(index => tile(round.tiles.find(item => item.index === index),'untile')).join('') ||
            '<span class="note">Нажми на карточки по порядку.</span>') + '</div><div class="fam-actions">' +
          round.tiles.filter(item => !round.selected.includes(item.index)).map(item => tile(item,'tile')).join('') + '</div>';
      }
      const full = round.groups ? round.groups.every((_,index) => Boolean(round.selected[index])) :
        round.selected.length === task.tokens.length;
      if (!result) body += button('Проверить','check','','primary',full ? '' : 'disabled');
    }

    if (task.kind === 'read' && !result) {
      body += '<p class="note">Напиши китайское слово русскими буквами.</p>' +
        '<form class="fam-reading"><label class="sr-only" for="family-reading">Твой ответ</label>' +
        '<input type="text" id="family-reading" name="reading" autocomplete="off" autocapitalize="none" ' +
        'spellcheck="false" placeholder="Напиши, как произносится" required>' +
        '<div class="fam-actions"><button class="btn primary">Проверить</button>' +
        button('Не помню','forget') + '</div></form>';
    }

    if (task.kind === 'story') {
      body += task.questions.map((question,index) => '<fieldset class="fam-question"><legend>' +
        esc(question.title) + '</legend><div class="fam-actions">' +
        question.options.map((value,optionIndex) => button(isChinese(value) ? chinese(value,Boolean(result)) : esc(value),
          'story',index+':'+optionIndex, result ? (value === question.answer ? 'fam-matched' :
            value === round.answered[index] ? 'fam-invalid' : '') : '',
          'aria-pressed="' + (round.answered[index] === value) + '"' + (result ? ' disabled' : ''))).join('') +
        '</div></fieldset>').join('');
      if (!result) body += button('Проверить','story-check','','primary',
        Object.keys(round.answered).length === task.questions.length ? '' : 'disabled');
    }

    if (task.kind === 'self' && !result) {
      body += round.revealed ? answerHtml(task) + '<div class="fam-actions">' +
        button('Сказала правильно','self-right','','primary') + button('Нужно повторить','self-wrong') + '</div>' :
        button('Показать ответ','reveal','','primary');
    }

    if (task.kind === 'building') {
      const occupants = task.residents.filter(([person]) => round.placements[person.id]).map(([person]) =>
        [person,round.placements[person.id]]);
      body += '<div class="fam-building">' +
        house(occupants,{interactive:true,disabled:!!result || !round.staged,highlight:task.person.id}) +
        '<div class="fam-residents" aria-label="Родственники">' + task.residents.map(([person]) =>
          button(portrait(person,true) + esc(person.ru),'resident',person.id,'fam-resident',
            'aria-pressed="' + (round.staged === person.id) + '"' + (result ? ' disabled' : ''))).join('') + '</div></div>';
    }

    if (result) {
      body += '<div class="fam-feedback' + (result.correct ? ' fam-matched' : ' fam-invalid') + '" role="status">' +
        (result.correct ? 'Правильно!' : 'Добавлено в повторение.') +
        (!result.correct && task.kind === 'read' && result.given ? ' Твой ответ: ' + esc(result.given) : '') +
        '</div>' + answerHtml(task) + button('Дальше','next','','primary');
    }
    render('<h1>' + esc(round.title) + '</h1><article class="panel fam-task"><h2>' +
      (isChinese(task.title) ? chinese(task.title) : esc(task.title)) +
      '</h2>' + body + '</article>',prefix);
    if (reset) {
      window.scrollTo(0,0);
      if (task.audio) say(task.audio,true);
    }
  }

  function answerHtml(task) {
    const result = round.result;
    const wrongChoice = result && !result.correct &&
      (task.options?.find(option => option.value === result.given)?.detail ||
        (task.kind === 'building' ? result.given : ''));
    return '<div class="fam-answer"><div class="fam-target">' + chinese(task.answer) + '</div>' +
      (task.word ? '<div>' + esc(task.word.py) + '</div>' : '') +
      '<div class="fam-explanation">' +
      (wrongChoice ? '<p>Твой выбор — ' + esc(wrongChoice) + '.</p>' : '') +
      '<p>' + esc(task.explanation) + '</p></div>' +
      audioButtons(task.answer) + '</div>';
  }

  function finish(correct,given) {
    if (round.result) return;
    const task = current();
    round.result = {correct,given};
    record(task,correct);
    if (correct && round.index < round.initial) round.firstCorrect++;
    showTask();
    app.querySelector('[data-action=next]').scrollIntoView({block:'nearest'});
    if (correct) say(task.answer,true);
  }

  function next() {
    round.index++;
    if (round.index === round.initial) round.queue.push(...round.redo);
    if (round.index < round.queue.length) showTask(true);
    else summary();
  }

  function summary() {
    view = 'summary';
    const pending = storedErrors().length;
    render('<h1>Раунд закончен</h1><div class="panel"><p>С первого раза получилось ' +
      round.firstCorrect + ' из ' + round.initial + '.</p>' +
      (round.redo.length ? '<p>Заданий разобрали ещё раз · ' + round.redo.length + '.</p>' : '') +
      '<div class="fam-actions">' + button('К заданиям','home','','primary') +
      (pending ? button('Повторить мои ошибки · '+pending,'review') : '') + '</div></div>');
  }

  function onClick(event) {
    const control = event.target.closest('[data-action]');
    if (!control) return;
    const {action,value} = control.dataset;
    if (action === 'audio' || action === 'slow') {
      say(value,true,action === 'slow' ? .72 : 1);
      return;
    }
    switch (action) {
      case 'home': return home();
      case 'dictionary': return dictionary();
      case 'review': return review();
      case 'transcript':
        progress.transcript = control.checked;
        return update();
      case 'category':
        categoryIndex = Number(value);
        return home();
      case 'exercise': return modePicker(Number(value));
      case 'mode': {
        const mode = modes.find(item => item.id === value);
        const [title] = categories[categoryIndex].tasks.find(([, , list]) => list.includes(mode));
        return start(mode,title);
      }
      case 'pair-left': return pickPair(value,'left');
      case 'pair-right': return pickPair(value,'right');
      case 'board-done':
        round.index = round.initial - 1;
        round.board = null;
        return next();
      case 'next': return next();
    }
    if (round.result) return;
    const task = round.task;
    switch (action) {
      case 'option': {
        const selected = task.options[Number(value)].value;
        return finish(selected === task.answer,selected);
      }
      case 'tile':
        round.selected.push(Number(value));
        return showTask();
      case 'untile':
        round.selected = round.selected.filter(index => index !== Number(value));
        return showTask();
      case 'group': {
        const [index,token] = value.split(':');
        round.selected[index] = token;
        return showTask();
      }
      case 'check': {
        const given = (round.groups ? round.selected : round.selected.map(index =>
          round.tiles.find(item => item.index === index).token)).join('');
        return finish(given === stripPunctuation(task.answer),given);
      }
      case 'forget': return finish(false,'');
      case 'story': {
        const [index,optionIndex] = value.split(':').map(Number);
        round.answered[index] = task.questions[index].options[optionIndex];
        return showTask();
      }
      case 'story-check': return finish(task.questions.every((question,index) =>
        round.answered[index] === question.answer));
      case 'reveal':
        round.revealed = true;
        showTask();
        return say(task.answer,true);
      case 'self-right': return finish(true);
      case 'self-wrong': return finish(false);
      case 'resident':
        round.staged = value;
        return showTask();
      case 'floor': {
        if (!round.staged) return;
        const correct = round.staged === task.person.id && Number(value) === task.floor;
        round.placements[task.person.id] = task.floor;
        const person = task.residents.find(([person]) => person.id === round.staged)[0];
        return finish(correct,person.ru.toLowerCase() + ' и ' + value + '-й этаж');
      }
    }
  }

  return {home};
};
