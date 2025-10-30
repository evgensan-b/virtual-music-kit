document.addEventListener("DOMContentLoaded", function () {
  document.body.className = 'app-music-kit';

  const header = document.createElement('header');
  header.className = 'header';
  document.body.appendChild(header);

  const title = document.createElement('h1');
  title.textContent = 'Virtual Piano';
  title.className = 'header__title'
  header.appendChild(title);

  const main = document.createElement('main');
  main.className = 'main';
  document.body.appendChild(main);

  const keyboard = createKeyboard();
  main.appendChild(keyboard);

  const sequencer = createSequencer();
  main.appendChild(sequencer);

  const footer = createFooter();
  document.body.appendChild(footer);
});

const notes = [
  { key: 'A', sound: 'assets/sounds/sound_C.mp3', label: 'C' },
  { key: 'S', sound: 'assets/sounds/sound_D.mp3', label: 'D' },
  { key: 'D', sound: 'assets/sounds/sound_E.mp3', label: 'E' },
  { key: 'F', sound: 'assets/sounds/sound_F.mp3', label: 'F' },
  { key: 'G', sound: 'assets/sounds/sound_G.mp3', label: 'G' },
  { key: 'H', sound: 'assets/sounds/sound_A.mp3', label: 'A' },
  { key: 'J', sound: 'assets/sounds/sound_B.mp3', label: 'B' }
];

function createPianoKey(note) {
  const keyElement = document.createElement('div');
  keyElement.className = 'piano-key';
  keyElement.dataset.key = note.key;
  keyElement.dataset.sound = note.sound;

  const keyLabel = document.createElement('div');
  keyLabel.className = 'key-label';
  keyLabel.textContent = note.label;

  const keyHotkey = document.createElement('div');
  keyHotkey.className = 'key-hotkey';
  keyHotkey.textContent = note.key;

  const editBtn = document.createElement('button');
  editBtn.className = 'edit-btn';
  editBtn.textContent = '✎';

  keyElement.appendChild(keyLabel);
  keyElement.appendChild(keyHotkey);
  keyElement.appendChild(editBtn);

  return keyElement;
}

function createKeyboard() {
  const keyboard = document.createElement('div');
  keyboard.className = 'keyboard';
    
  notes.forEach(note => {
    const key = createPianoKey(note);
    keyboard.appendChild(key);
  });
    
  return keyboard;
}

function createSequencer() {
  const sequencer = document.createElement('div');
  sequencer.className = 'sequencer';

  const sequenceInput = document.createElement('input');
  sequenceInput.type = 'text';
  sequenceInput.className = 'sequence-input';
  sequenceInput.placeholder = 'Type sequence (e.g.: ASDFGHJ)';
  sequenceInput.maxLength = 14;

  const playBtn = document.createElement('button');
  playBtn.className = 'play-btn';
  playBtn.textContent = 'Play Sequence';

  sequencer.appendChild(sequenceInput);
  sequencer.appendChild(playBtn);

  return sequencer;
}

function createFooter() {
  const footer = document.createElement('footer');
  footer.className = 'footer';

  const githubLink = document.createElement('a');
  githubLink.href = 'https://github.com/evgensan-b';
  githubLink.target = '_blank';
  githubLink.className = 'footer__link';

  const githubIcon = document.createElement('img');
  githubIcon.src = 'assets/images/github-icon.svg';
  githubIcon.alt = 'GitHub';
  githubIcon.className = 'footer__icon';

  githubLink.appendChild(githubIcon);

  const rssLink = document.createElement('a');
  rssLink.href = 'https://rs.school/courses/javascript-ru';
  rssLink.target = '_blank';
  rssLink.className = 'footer__link';

  const yearSpan = document.createElement('span');
  yearSpan.className = 'footer__year';
  yearSpan.textContent = '2025';

  const rssIcon = document.createElement('img');
  rssIcon.src = 'assets/images/rss-icon.svg';
  rssIcon.alt = 'RS School';
  rssIcon.className = 'footer__icon';

  rssLink.appendChild(rssIcon);

  footer.appendChild(githubLink);
  footer.appendChild(yearSpan);
  footer.appendChild(rssLink);
  
  return footer;
}