// Thai speed uses the standard five-character word, including spaces and marks.
// This keeps Thai passages comparable without relying on spaces between words.
var deckSpeedInterval = null;

function typingSpeedMetrics(typed, target, elapsedMs, attempts, correctAttempts) {
  var correct = 0;
  var targetChars = Array.from(target);
  Array.from(typed).forEach(function(char, index) {
    if (char === targetChars[index]) correct++;
  });
  var minutes = Math.max(elapsedMs, 1000) / 60000;
  return {
    correct: correct,
    wpm: Math.round(correct / 5 / minutes),
    cpm: Math.round(correct / minutes),
    rawWpm: Math.round((attempts || 0) / 5 / minutes),
    accuracy: attempts ? Math.round(correctAttempts / attempts * 100) : 100
  };
}

function stopDeckTypingSpeed() {
  clearInterval(deckSpeedInterval);
  deckSpeedInterval = null;
}

function updateDeckTypingSpeed() {
  var input = document.getElementById('typingInput');
  if (!typingState || !input || !document.getElementById('deckTypingWpm')) return;
  if (!typingState.speedStartedAt && input.value) {
    typingState.speedStartedAt = Date.now();
    deckSpeedInterval = setInterval(function() {
      if (!document.getElementById('studyView').classList.contains('active') || !document.getElementById('typingInput')) {
        stopDeckTypingSpeed();
        return;
      }
      updateDeckTypingSpeed();
    }, 250);
  }
  if (!typingState.speedStartedAt) return;
  var typed = input.value.normalize('NFC');
  var target = typingState.word.normalize('NFC');
  if (typed === target && !typingState.composing) {
    if (!typingState.speedFinishedAt) typingState.speedFinishedAt = Date.now();
  } else {
    typingState.speedFinishedAt = null;
  }
  var metrics = typingSpeedMetrics(typed, target, (typingState.speedFinishedAt || Date.now()) - typingState.speedStartedAt);
  document.getElementById('deckTypingWpm').textContent = metrics.wpm;
  document.getElementById('deckTypingCpm').textContent = metrics.cpm;
}

var THAI_TYPING_LESSONS = {
  home: {name:'Home row', row:2, note:'Rest your fingers on ฟ ห ก ด and ่ า ส ว. Practice the home row, including vowels and tone marks.'},
  upper: {name:'Upper row', row:1, note:'Reach up from the home row. Practice ๆ ไ ำ พ ะ ั ี ร น ย บ ล ฃ.'},
  lower: {name:'Lower row', row:3, note:'Reach down from the home row. Practice ผ ป แ อ ิ ื ท ม ใ ฝ.'},
  words: {name:'Word mix', note:'A fresh mix of everyday Thai words. Type the spaces between words too.'},
  paragraph: {name:'Thai paragraph', note:'Practice natural Thai paragraphs with vowels, tone marks, punctuation, and sentence spacing.'}
};

var THAI_TYPING_PARAGRAPHS = [
  'เช้าวันนี้อากาศสดใส ฉันตื่นแต่เช้าแล้วเดินออกไปซื้ออาหารที่ตลาดใกล้บ้าน ระหว่างทางมีนกร้องอยู่บนต้นไม้และมีลมพัดเบา ๆ หลังจากกลับถึงบ้าน ฉันกินข้าวกับครอบครัวก่อนเริ่มทำงาน ทุกคนพูดคุยและยิ้มให้กัน เป็นการเริ่มต้นวันที่เรียบง่ายและมีความสุข',
  'วันหยุดนี้เราวางแผนไปเที่ยวทะเลด้วยกัน เราเตรียมน้ำดื่ม อาหาร และเสื้อผ้าไว้ตั้งแต่เมื่อคืน เมื่อไปถึงชายหาด เด็ก ๆ วิ่งเล่นบนทราย ส่วนผู้ใหญ่นั่งพักใต้ร่มไม้ เสียงคลื่นและลมทะเลทำให้รู้สึกผ่อนคลาย ก่อนกลับบ้านเราช่วยกันเก็บขยะเพื่อให้ชายหาดสะอาด',
  'การฝึกพิมพ์ภาษาไทยทุกวันช่วยให้เราจำตำแหน่งของตัวอักษรได้ดีขึ้น ในช่วงแรกอาจพิมพ์ช้าและผิดบ้าง แต่เมื่อฝึกอย่างสม่ำเสมอเราจะคล่องขึ้น ลองวางนิ้วบนแป้นเหย้า มองข้อความบนหน้าจอ และพิมพ์อย่างใจเย็น ความถูกต้องจะช่วยให้ความเร็วเพิ่มขึ้นตามมา',
  'ห้องสมุดเป็นสถานที่เงียบสงบสำหรับอ่านหนังสือและเรียนรู้สิ่งใหม่ ฉันชอบเลือกหนังสือเกี่ยวกับธรรมชาติและการเดินทาง บางครั้งฉันนั่งอ่านอยู่ริมหน้าต่างจนลืมเวลา ก่อนกลับฉันยืมหนังสือสองเล่มและกล่าวขอบคุณเจ้าหน้าที่ การอ่านทำให้เราได้รู้จักโลกกว้างโดยไม่ต้องออกเดินทาง',
  'เย็นวันศุกร์พ่อกับแม่ช่วยกันทำอาหารในครัว ฉันล้างผักและจัดจานไว้บนโต๊ะ น้องสาวเตรียมน้ำดื่มให้ทุกคน วันนี้มีแกงจืด ไข่เจียว และผัดผักร้อน ๆ หลังอาหารเราช่วยกันล้างจานแล้วนั่งคุยเรื่องที่เกิดขึ้นในโรงเรียนและที่ทำงาน',
  'เมื่อฝนเริ่มตก ผู้คนต่างกางร่มและเดินหาที่หลบฝน ฉันนั่งอยู่ในร้านกาแฟเล็ก ๆ มองหยดน้ำที่ไหลลงมาตามกระจก กลิ่นกาแฟอุ่น ๆ ทำให้รู้สึกสบาย ฉันเปิดสมุดแล้วเขียนรายการสิ่งที่อยากทำในสัปดาห์หน้า ไม่นานฝนก็หยุดและท้องฟ้าเริ่มสว่างอีกครั้ง',
  'ต้นไม้ในสวนต้องการทั้งแสงแดด น้ำ และการดูแล เรารดน้ำในตอนเช้าและคอยเก็บใบไม้แห้งออกจากกระถาง เมื่อเห็นใบใหม่แตกออกมาก็รู้สึกภูมิใจ การปลูกต้นไม้สอนให้เรารู้จักอดทนและใส่ใจสิ่งเล็ก ๆ รอบตัว แม้มีพื้นที่ไม่มาก เราก็สร้างมุมสีเขียวได้'
];

var thaiTrainer = null;
var trainerInterval = null;
var trainerAudio = null;
var trainerAudioBuffers = {};
var trainerPreviousBodyOverflow = '';

function randomTypingItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function makeThaiTypingChunk(lesson) {
  var config = THAI_TYPING_LESSONS[lesson];
  if (typeof config.row === 'number') {
    var keys = THAI_KEY_ROWS[config.row].filter(function(key) { return !!key[2]; });
    var groups = [];
    // Isolate combining marks with spaces, so drills measure physical characters.
    for (var i = 0; i < 90; i++) groups.push(randomTypingItem(keys)[2]);
    return groups.join(' ');
  }
  if (lesson === 'paragraph') return randomTypingItem(THAI_TYPING_PARAGRAPHS);
  var pool = WORDS.filter(function(word) {
    return word.level <= 2 && /^[\u0E01-\u0E4E]{2,14}$/.test(word.word);
  });
  var words = [];
  for (var j = 0; j < 80; j++) words.push(randomTypingItem(pool).word);
  return words.join(' ');
}

function openThaiTyping() {
  if (!currentStudent || document.getElementById('thaiTrainer')) return;
  stopDeckTypingSpeed();
  var saved = currentStudent.typingPracticeSettings || {};
  thaiTrainer = {
    lesson: THAI_TYPING_LESSONS[saved.lesson] ? saved.lesson : 'home',
    duration: [0,60,120].indexOf(saved.duration) !== -1 ? saved.duration : 60,
    sound: ['off','clicky','thock'].indexOf(saved.sound) !== -1 ? saved.sound : 'clicky',
    status:'ready', shift:false, composing:false, pulses:{}, held:{}, returnFocus:document.activeElement
  };
  trainerPreviousBodyOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  var overlay = document.createElement('section');
  overlay.id = 'thaiTrainer';
  overlay.className = 'thai-trainer';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'trainerTitle');
  overlay.innerHTML = '<div class="trainer-shell"><header class="trainer-header"><div class="trainer-brand"><span class="trainer-brand-mark" lang="th" aria-hidden="true">ก</span><div><div class="trainer-eyebrow">Arn Thai · Practice</div><h1 id="trainerTitle">Thai typing</h1></div></div><button class="trainer-back" onclick="closeThaiTyping()">← Dashboard</button></header><div id="trainerWorkspace"></div></div>';
  document.body.appendChild(overlay);
  overlay.addEventListener('keydown', trapTrainerFocus);
  renderThaiTyping();
}

function trapTrainerFocus(event) {
  if (event.key !== 'Tab') return;
  var focusable = Array.from(document.getElementById('thaiTrainer').querySelectorAll('button:not(:disabled),select,textarea:not(:disabled)')).filter(function(el) { return el.offsetParent !== null; });
  if (event.shiftKey && document.activeElement === focusable[0]) {
    event.preventDefault(); focusable[focusable.length - 1].focus();
  } else if (!event.shiftKey && document.activeElement === focusable[focusable.length - 1]) {
    event.preventDefault(); focusable[0].focus();
  }
}

function closeThaiTyping() {
  if (!thaiTrainer) return;
  clearInterval(trainerInterval);
  Object.keys(thaiTrainer.pulses).forEach(function(code) { clearTimeout(thaiTrainer.pulses[code]); });
  var returnFocus = thaiTrainer.returnFocus;
  document.getElementById('thaiTrainer').remove();
  document.body.style.overflow = trainerPreviousBodyOverflow;
  thaiTrainer = null;
  renderDashboard();
  if (returnFocus && returnFocus.isConnected) returnFocus.focus({preventScroll:true});
}

function saveThaiTypingSettings() {
  currentStudent.typingPracticeSettings = {lesson:thaiTrainer.lesson, duration:thaiTrainer.duration, sound:thaiTrainer.sound};
  saveStudent(currentStudent);
}

function configureThaiTyping(kind, value) {
  if (!thaiTrainer || thaiTrainer.status === 'running') return;
  if (kind === 'lesson' && THAI_TYPING_LESSONS[value]) thaiTrainer.lesson = value;
  if (kind === 'duration' && [0,60,120].indexOf(value) !== -1) thaiTrainer.duration = value;
  saveThaiTypingSettings();
  renderThaiTyping();
}

function setThaiTypingSound(value) {
  if (!thaiTrainer || ['off','clicky','thock'].indexOf(value) === -1) return;
  thaiTrainer.sound = value;
  saveThaiTypingSettings();
  playThaiTypingSound();
}

function renderThaiTyping() {
  var s = thaiTrainer;
  if (!s) return;
  clearInterval(trainerInterval);
  Object.keys(s.pulses).forEach(function(code) { clearTimeout(s.pulses[code]); });
  Object.assign(s, {status:'ready', typed:'', passage:makeThaiTypingChunk(s.lesson), attempts:0, correctAttempts:0, startedAt:0, endedAt:0, shift:false, composing:false, pulses:{}, held:{}});
  var choices = Object.keys(THAI_TYPING_LESSONS).map(function(key) {
    return '<button class="trainer-choice" data-trainer-config="lesson" aria-pressed="' + (s.lesson === key) + '" onclick="configureThaiTyping(\'lesson\',\'' + key + '\')">' + THAI_TYPING_LESSONS[key].name + '</button>';
  }).join('');
  document.getElementById('trainerWorkspace').innerHTML =
    '<div class="trainer-controls"><div><span class="trainer-control-label" id="trainerPracticeLabel">Practice</span><div class="trainer-choices" role="group" aria-labelledby="trainerPracticeLabel">' + choices + '</div></div>' +
    '<div class="trainer-settings"><div><span class="trainer-control-label" id="trainerDurationLabel">Duration</span><div class="trainer-choices" role="group" aria-labelledby="trainerDurationLabel">' + [60,120,0].map(function(seconds) {
      return '<button class="trainer-choice" data-trainer-config="duration" aria-pressed="' + (s.duration === seconds) + '" onclick="configureThaiTyping(\'duration\',' + seconds + ')">' + (seconds ? seconds / 60 + ' min' : 'No time limit') + '</button>';
    }).join('') + '</div></div><div><label class="trainer-control-label" for="trainerSound">Key sound</label><select class="trainer-sound" id="trainerSound" onchange="setThaiTypingSound(this.value)">' + [['clicky','Clicky'],['thock','Thock'],['off','Mute']].map(function(pair) {
      return '<option value="' + pair[0] + '"' + (s.sound === pair[0] ? ' selected' : '') + '>' + pair[1] + '</option>';
    }).join('') + '</select></div></div></div>' +
    '<p class="trainer-lesson-note">' + THAI_TYPING_LESSONS[s.lesson].note + '</p>' +
    '<div class="trainer-metrics" aria-label="Live typing statistics"><div class="trainer-metric"><strong id="trainerWpm">0</strong><span>words / min</span></div><div class="trainer-metric"><strong id="trainerAccuracy">100%</strong><span>accuracy</span></div><div class="trainer-metric"><strong id="trainerCpm">0</strong><span>chars / min</span></div><div class="trainer-metric time"><strong id="trainerTime">' + formatTypingTime(s.duration) + '</strong><span>' + (s.duration ? 'remaining' : 'elapsed') + '</span></div></div>' +
    '<div class="trainer-timebar"><div class="trainer-timebar-fill" id="trainerTimebar" style="width:' + (s.duration ? 100 : 0) + '%"></div></div>' +
    '<div class="trainer-stage" id="trainerStage"><div class="trainer-passage" id="trainerPassage" aria-hidden="true" lang="th"></div><textarea class="trainer-input" id="trainerInput" lang="th" aria-label="Type the Thai passage" aria-describedby="trainerInstructions trainerTarget" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" rows="3"></textarea><div class="trainer-focus-hint">Click here to type · แตะเพื่อเริ่มพิมพ์</div></div>' +
    '<p class="trainer-sr-only" id="trainerTarget" lang="th">' + escapeStudyHtml(s.passage) + '</p>' +
    '<p class="trainer-status" id="trainerInstructions" role="status">Start typing to begin. ' + (s.duration ? '' : 'No time limit: finish the full passage at your own pace. ') + 'English keys also map to Thai Kedmanee. Tap the keyboard on mobile.</p>' +
    '<div class="trainer-actions"><button class="trainer-button" onclick="renderThaiTyping()" aria-label="Restart typing test">↻ Restart</button></div>' +
    renderTypingKeyboard('trainer') +
    '<p class="trainer-footnote">WPM = correct characters ÷ 5 ÷ minutes. Spaces, vowels, and tone marks count.<br>Accuracy includes corrected mistakes. ' + (s.duration ? 'The timer keeps running when you leave the typing area.' : 'Practice ends after the last character. The bar shows passage progress.') + '</p>';
  var input = document.getElementById('trainerInput');
  input.addEventListener('keydown', handleTrainerKeydown);
  input.addEventListener('input', handleTrainerInput);
  input.addEventListener('compositionstart', function() { thaiTrainer.composing = true; });
  input.addEventListener('compositionend', function() { thaiTrainer.composing = false; handleTrainerInput(); });
  input.addEventListener('beforeinput', function(event) {
    if (/paste|drop/i.test(event.inputType || '')) {
      event.preventDefault(); trainerStatus('Type the passage yourself. Pasting is disabled.');
    }
  });
  ['paste','drop'].forEach(function(name) {
    input.addEventListener(name, function(event) { event.preventDefault(); trainerStatus('Type the passage yourself. Pasting is disabled.'); });
  });
  input.addEventListener('click', renderTrainerPassage);
  input.addEventListener('keyup', function(event) { if (/Arrow|Home|End/.test(event.key)) renderTrainerPassage(); });
  var keyboard = document.getElementById('trainerKeyboard');
  keyboard.addEventListener('pointerdown', function(event) { if (event.target.closest('[data-key-code]')) event.preventDefault(); });
  keyboard.addEventListener('click', handleTrainerVirtualKey);
  if (typeof THAI_TYPING_LESSONS[s.lesson].row === 'number') {
    THAI_KEY_ROWS[THAI_TYPING_LESSONS[s.lesson].row].forEach(function(key) {
      var button = keyboard.querySelector('[data-key-code="' + key[0] + '"]');
      if (button && key[2]) button.classList.add('lesson-key');
    });
  }
  renderTrainerPassage();
  input.focus({preventScroll:true});
}

function trainerStatus(message) {
  var el = document.getElementById('trainerInstructions');
  if (el) el.textContent = message;
}

function formatTypingTime(seconds) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

function startThaiTypingClock() {
  var s = thaiTrainer;
  s.status = 'running';
  s.startedAt = Date.now();
  document.getElementById('trainerStage').classList.add('is-running');
  document.querySelectorAll('[data-trainer-config]').forEach(function(button) { button.disabled = true; });
  trainerStatus((s.duration ? 'Keep going.' : 'No time limit. Type the full passage to finish.') + ' Use Backspace to correct mistakes.');
  recordStudyActivity();
  trainerInterval = setInterval(updateThaiTypingClock, 100);
}

function updateThaiTypingClock() {
  var s = thaiTrainer;
  if (!s || s.status !== 'running') return;
  var elapsed = Date.now() - s.startedAt;
  if (s.duration && elapsed >= s.duration * 1000) { finishThaiTyping(); return; }
  var metrics = typingSpeedMetrics(s.typed, s.passage, elapsed, s.attempts, s.correctAttempts);
  document.getElementById('trainerWpm').textContent = metrics.wpm;
  document.getElementById('trainerAccuracy').textContent = metrics.accuracy + '%';
  document.getElementById('trainerCpm').textContent = metrics.cpm;
  document.getElementById('trainerTime').textContent = formatTypingTime(s.duration ? Math.ceil(s.duration - elapsed / 1000) : Math.floor(elapsed / 1000));
  document.getElementById('trainerTimebar').style.width = (s.duration ? (1 - elapsed / (s.duration * 1000)) * 100 : Math.min(s.typed.length / s.passage.length, 1) * 100) + '%';
}

function handleTrainerInput(event) {
  var s = thaiTrainer;
  if (!s || s.status === 'finished') return;
  var input = document.getElementById('trainerInput');
  if (s.status === 'running' && s.duration && Date.now() - s.startedAt >= s.duration * 1000) { finishThaiTyping(); return; }
  if (s.composing || (event && event.isComposing)) {
    if (!s.startedAt && input.value) startThaiTypingClock();
    return;
  }
  var value = input.value.normalize('NFC').replace(/[\r\n]/g, '');
  if (!s.duration) value = value.slice(0, s.passage.length);
  if (value === s.typed) return;
  if (!s.startedAt && value) startThaiTypingClock();
  var previous = s.typed;
  var start = 0;
  while (start < previous.length && start < value.length && previous[start] === value[start]) start++;
  var oldEnd = previous.length;
  var newEnd = value.length;
  while (oldEnd > start && newEnd > start && previous[oldEnd - 1] === value[newEnd - 1]) { oldEnd--; newEnd--; }
  for (var i = start; i < newEnd; i++) {
    s.attempts++;
    if (value[i] === s.passage[i]) s.correctAttempts++;
  }
  s.typed = value;
  if (input.value !== value) input.value = value;
  // Extend the stream before reaching its end; a fast typist still gets a full test.
  if (s.duration && s.passage.length - value.length < 150) {
    s.passage += ' ' + makeThaiTypingChunk(s.lesson);
    document.getElementById('trainerTarget').textContent = s.passage;
  }
  if (newEnd > start && Date.now() - (s.lastPhysicalAt || 0) > 80) playThaiTypingSound();
  var lastKey = findThaiKey(value[Math.max(0, newEnd - 1)]);
  if (lastKey && Date.now() - (s.lastPhysicalAt || 0) > 80) pulseTrainerKey(lastKey.code);
  if (!s.duration && value.length === s.passage.length) { finishThaiTyping(); return; }
  renderTrainerPassage();
  updateThaiTypingClock();
}

function renderTrainerPassage() {
  var s = thaiTrainer;
  var passage = document.getElementById('trainerPassage');
  if (!s || !passage) return;
  var input = document.getElementById('trainerInput');
  var caret = Math.min(input.selectionStart, s.typed.length);
  var rowDrill = typeof THAI_TYPING_LESSONS[s.lesson].row === 'number';
  var segments = !rowDrill && typeof Intl.Segmenter === 'function' ? Array.from(new Intl.Segmenter('th', {granularity:'grapheme'}).segment(s.passage)) : Array.from(s.passage).map(function(char, index) { return {segment:char,index:index}; });
  passage.innerHTML = segments.map(function(part) {
    var end = part.index + part.segment.length;
    var status = '';
    if (part.index < s.typed.length) {
      var typedPart = s.typed.slice(part.index, Math.min(end, s.typed.length));
      status = part.segment.indexOf(typedPart) !== 0 ? 'incorrect' : end <= s.typed.length ? 'correct' : 'partial';
    }
    var cursor = caret >= part.index && caret < end;
    // A dotted circle makes isolated row-drill tone marks and vowels legible.
    var text = part.segment;
    if (/^[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/.test(text)) text = '\u25CC' + text;
    return '<span class="trainer-letter ' + status + (cursor ? ' cursor' : '') + '">' + escapeStudyHtml(text) + '</span>';
  }).join('');
  var cursor = passage.querySelector('.cursor');
  if (cursor) passage.scrollTop = Math.max(0, cursor.offsetTop - parseFloat(getComputedStyle(passage).lineHeight));
  updateTrainerKeyboardHint(caret);
}

function updateTrainerKeyboardHint(caret) {
  var s = thaiTrainer;
  var keyboard = document.getElementById('trainerKeyboard');
  if (!keyboard) return;
  keyboard.querySelectorAll('.next-key').forEach(function(key) { key.classList.remove('next-key'); });
  var next = findThaiKey(s.passage[caret]);
  var hint = document.getElementById('trainerKeyboardHint');
  if (!next) { hint.textContent = 'Continue typing the passage above.'; return; }
  keyboard.querySelector('[data-key-code="' + next.code + '"]').classList.add('next-key');
  if (next.shift) keyboard.querySelectorAll('[data-key-code^="Shift"]').forEach(function(key) { key.classList.add('next-key'); });
  hint.innerHTML = 'Next: <span class="hint-char" lang="th">' + escapeStudyHtml(displayKeyboardChar(s.passage[caret] === ' ' ? 'space' : s.passage[caret])) + '</span> → <kbd>' + (next.shift ? 'Shift + ' : '') + escapeStudyHtml(next.label.split(' ')[0]) + '</kbd>';
}

function pulseTrainerKey(code, held) {
  if (!thaiTrainer) return;
  var key = document.querySelector('#trainerKeyboard [data-key-code="' + code + '"]');
  if (!key) return;
  clearTimeout(thaiTrainer.pulses[code]);
  key.classList.add('is-pressed');
  if (!held) thaiTrainer.pulses[code] = setTimeout(function() { key.classList.remove('is-pressed'); }, 130);
}

function updateTrainerShift(physicalShift) {
  if (!thaiTrainer) return;
  var shifted = !!(physicalShift || thaiTrainer.shift);
  var keyboard = document.getElementById('trainerKeyboard');
  if (!keyboard) return;
  keyboard.classList.toggle('shift-active', shifted);
  document.getElementById('trainerKeyboardLayer').textContent = shifted ? 'Shift · upper Thai characters' : 'Thai · Kedmanee';
  keyboard.querySelectorAll('[data-key-code^="Shift"]').forEach(function(key) {
    key.classList.toggle('shift-on', shifted);
    key.setAttribute('aria-pressed', String(shifted));
  });
}

function handleTrainerKeydown(event) {
  var s = thaiTrainer;
  if (!s || s.status === 'finished') return;
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') { event.preventDefault(); renderThaiTyping(); return; }
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  updateTrainerShift(event.shiftKey);
  pulseTrainerKey(event.code, true);
  s.held[event.code] = true;
  if (event.key === 'Escape') { event.preventDefault(); event.target.blur(); return; }
  if (event.key === 'Enter') { event.preventDefault(); return; }
  if (event.isComposing || s.composing || event.keyCode === 229) return;
  if (event.key.length === 1 || event.key === 'Backspace') {
    s.lastPhysicalAt = Date.now();
    playThaiTypingSound();
  }
  // Translate English physical keys, while leaving native Thai/IME input intact.
  var key = THAI_KEY_ROWS.flat().find(function(item) { return item[0] === event.code && item[2]; });
  if (key && event.key.length === 1 && !/[\u0E00-\u0E7F]/.test(event.key)) {
    event.preventDefault();
    insertTrainerText(key[event.shiftKey || s.shift ? 3 : 2]);
  }
}

function insertTrainerText(char, backspace) {
  var input = document.getElementById('trainerInput');
  if (!input || !thaiTrainer || thaiTrainer.status === 'finished' || thaiTrainer.composing) return;
  input.focus({preventScroll:true});
  var start = input.selectionStart;
  var end = input.selectionEnd;
  if (backspace && start === end) start = Math.max(0, start - 1);
  input.setRangeText(char, start, end, 'end');
  handleTrainerInput();
  if (thaiTrainer.shift && char) { thaiTrainer.shift = false; updateTrainerShift(false); }
}

function handleTrainerVirtualKey(event) {
  var button = event.target.closest('[data-key-code]');
  if (!button || !thaiTrainer || thaiTrainer.status === 'finished') return;
  var code = button.dataset.keyCode;
  if (button.getAttribute('aria-disabled') === 'true') return;
  pulseTrainerKey(code);
  if (code.indexOf('Shift') === 0) { thaiTrainer.shift = !thaiTrainer.shift; updateTrainerShift(false); return; }
  if (code === 'Enter') return;
  var input = document.getElementById('trainerInput');
  if (code === 'ArrowLeft' || code === 'ArrowRight') {
    input.focus({preventScroll:true});
    var caret = Math.max(0, Math.min(input.value.length, input.selectionStart + (code === 'ArrowLeft' ? -1 : 1)));
    input.setSelectionRange(caret, caret); renderTrainerPassage(); return;
  }
  var key = THAI_KEY_ROWS.flat().find(function(item) { return item[0] === code; });
  thaiTrainer.lastPhysicalAt = Date.now();
  playThaiTypingSound();
  if (code === 'Backspace') insertTrainerText('', true);
  else if (code === 'Space') insertTrainerText(' ');
  else if (key && key[2]) insertTrainerText(key[thaiTrainer.shift ? 3 : 2]);
}

function finishThaiTyping() {
  var s = thaiTrainer;
  if (!s || s.status !== 'running') return;
  clearInterval(trainerInterval);
  s.status = 'finished';
  s.endedAt = s.duration ? s.startedAt + s.duration * 1000 : Date.now();
  var elapsed = s.endedAt - s.startedAt;
  var metrics = typingSpeedMetrics(s.typed, s.passage, elapsed, s.attempts, s.correctAttempts);
  var bestKey = s.lesson + '_' + s.duration;
  var bests = currentStudent.typingPracticeBests || {};
  var previousBest = bests[bestKey];
  var isBest = !previousBest || metrics.wpm > previousBest.wpm;
  if (isBest) bests[bestKey] = {wpm:metrics.wpm, accuracy:metrics.accuracy, date:new Date().toISOString()};
  currentStudent.typingPracticeBests = bests;
  saveStudent(currentStudent);
  s.result = metrics;
  document.getElementById('trainerWorkspace').innerHTML = '<section class="trainer-result" aria-labelledby="trainerResultTitle"><div class="trainer-result-eyebrow">' + THAI_TYPING_LESSONS[s.lesson].name + ' · ' + (s.duration ? s.duration / 60 + ' minute test' : 'No time limit') + '</div><h2 id="trainerResultTitle" tabindex="-1">' + (isBest && metrics.wpm > 0 ? 'A new personal best.' : 'Practice complete.') + '</h2><p>' + (metrics.accuracy >= 95 ? 'Steady and accurate. Keep building your rhythm.' : 'Take your time with each character. Accuracy comes first.') + '</p><div class="trainer-result-stats"><div><strong>' + metrics.wpm + '</strong><span>words / min</span></div><div><strong>' + metrics.accuracy + '%</strong><span>accuracy</span></div><div><strong>' + metrics.cpm + '</strong><span>chars / min</span></div><div><strong>' + bests[bestKey].wpm + '</strong><span>personal best WPM</span></div></div><div class="trainer-result-details"><span>' + metrics.correct + ' correct characters</span><span>' + (s.attempts - s.correctAttempts) + ' incorrect keystrokes</span><span>' + metrics.rawWpm + ' raw WPM</span><span>' + formatTypingTime(Math.floor(elapsed / 1000)) + ' elapsed</span></div><p>WPM = correct characters ÷ 5 ÷ minutes. Accuracy includes mistakes you corrected.<br>Your best is saved for this student, practice type, and duration.</p><div class="trainer-actions"><button class="trainer-button primary" onclick="renderThaiTyping()">Try again →</button><button class="trainer-button" onclick="closeThaiTyping()">Back to dashboard</button></div></section>';
  document.getElementById('trainerResultTitle').focus({preventScroll:true});
}

function playThaiTypingSound() {
  if (!thaiTrainer || thaiTrainer.sound === 'off') return;
  try {
    var Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!trainerAudio) trainerAudio = new Audio();
    if (trainerAudio.state === 'suspended') trainerAudio.resume().catch(function() {});
    var thock = thaiTrainer.sound === 'thock';
    var duration = thock ? .085 : .035;
    var bufferKey = thock ? 'thock' : 'clicky';
    if (!trainerAudioBuffers[bufferKey]) {
      var buffer = trainerAudio.createBuffer(1, Math.ceil(trainerAudio.sampleRate * duration), trainerAudio.sampleRate);
      var data = buffer.getChannelData(0);
      var seed = 29;
      for (var i = 0; i < data.length; i++) {
        seed = (seed * 16807) % 2147483647;
        data[i] = (seed / 2147483647 * 2 - 1) * Math.exp(-i / (data.length * (thock ? .14 : .09)));
      }
      trainerAudioBuffers[bufferKey] = buffer;
    }
    var source = trainerAudio.createBufferSource();
    source.buffer = trainerAudioBuffers[bufferKey];
    var filter = trainerAudio.createBiquadFilter();
    filter.type = thock ? 'lowpass' : 'highpass';
    filter.frequency.value = thock ? 750 : 1800;
    var gain = trainerAudio.createGain();
    gain.gain.value = thock ? .55 : .16;
    source.connect(filter).connect(gain).connect(trainerAudio.destination);
    source.start();
    source.onended = function() { source.disconnect(); filter.disconnect(); gain.disconnect(); };
    if (thock) {
      var osc = trainerAudio.createOscillator();
      var envelope = trainerAudio.createGain();
      var now = trainerAudio.currentTime;
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + duration);
      envelope.gain.setValueAtTime(.15, now);
      envelope.gain.exponentialRampToValueAtTime(.001, now + duration);
      osc.connect(envelope).connect(trainerAudio.destination);
      osc.start(); osc.stop(now + duration);
      osc.onended = function() { osc.disconnect(); envelope.disconnect(); };
    }
  } catch (error) { /* Typing remains available if browser audio is unavailable. */ }
}

document.addEventListener('keyup', function(event) {
  if (!thaiTrainer) return;
  delete thaiTrainer.held[event.code];
  pulseTrainerKey(event.code);
  updateTrainerShift(event.shiftKey);
});
window.addEventListener('blur', function() {
  if (!thaiTrainer) return;
  thaiTrainer.held = {};
  document.querySelectorAll('#trainerKeyboard .is-pressed').forEach(function(key) { key.classList.remove('is-pressed'); });
  updateTrainerShift(false);
});
document.addEventListener('visibilitychange', updateThaiTypingClock);
