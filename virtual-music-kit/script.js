const audioElements = {};
let editInput = null;
let currentEditingKey = null;
const AVAILABLE_SOUNDS_COUNT = 7;
const MAX_SEQUENCE_LENGTH = AVAILABLE_SOUNDS_COUNT * 2;
let isEditingMode = false;
let isPlayingSequence = false;
let isKeyProcessing = false;

function preloadSounds() {
  notes.forEach(note => {
    if (note.sound) {
      const audio = new Audio(note.sound);
      audio.preload = 'auto';
      audioElements[note.key] = audio;
    }
  });
}

document.addEventListener("DOMContentLoaded", function () {
  document.body.className = 'app-music-kit';

  preloadSounds();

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

  document.addEventListener('keydown', handleKeyDown);
  document.addEventListener('keyup', handleKeyUp);
});

const notes = [
  { key: 'A', sound: 'assets/sounds/sound_C.mp3', label: 'C', position: 0 },
  { key: 'S', sound: 'assets/sounds/sound_D.mp3', label: 'D', position: 1 },
  { key: 'D', sound: 'assets/sounds/sound_E.mp3', label: 'E', position: 2 },
  { key: 'F', sound: 'assets/sounds/sound_F.mp3', label: 'F', position: 3 },
  { key: 'G', sound: 'assets/sounds/sound_G.mp3', label: 'G', position: 4 },
  { key: 'H', sound: 'assets/sounds/sound_A.mp3', label: 'A', position: 5 },
  { key: 'J', sound: 'assets/sounds/sound_B.mp3', label: 'B', position: 6 },
    
  { type: 'black', position: 0.5 },
  { type: 'black', position: 1.5 },
  { type: 'black', position: 3.5 },
  { type: 'black', position: 4.5 },
  { type: 'black', position: 5.5 }
];

function createPianoKey(note) {
  const keyElement = document.createElement('div');

  if (note.type === 'black') {
    keyElement.className = 'piano-key black-key';
  } else {
    keyElement.className = 'piano-key';
  }

  keyElement.dataset.position = note.position;
  
  if (note.key) {
    keyElement.dataset.key = note.key;
  }

  if (note.sound) {
    keyElement.dataset.sound = note.sound;
  }

  const keyLabel = document.createElement('div');
  keyLabel.className = 'key-label';
  keyLabel.textContent = note.label || '';

  const keyHotkey = document.createElement('div');
  keyHotkey.className = 'key-hotkey';
  keyHotkey.textContent = note.key || '';

  const editBtn = document.createElement('button');
  editBtn.className = 'edit-btn';
  editBtn.textContent = '✎';

  if (note.type === 'black') {
    editBtn.style.display = 'none';
  } else {
    editBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      showEditInput(keyElement, note.key);
    });
  }

  keyElement.appendChild(keyLabel);
  keyElement.appendChild(keyHotkey);
  keyElement.appendChild(editBtn);

  if (note.key) {
    keyElement.addEventListener('mousedown', (event) => {
      if (isPlayingSequence || isEditingMode || event.target.classList.contains('edit-btn')) {
        return
      }
      if (isEditingMode) {
        return;
      }

      event.preventDefault();
      playSound(note.key);
    });
  }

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

  const inputContainer = document.createElement('div');
  inputContainer.className = 'input-container';

  const sequenceInput = document.createElement('input');
  sequenceInput.type = 'text';
  sequenceInput.className = 'sequence-input';
  
  const allowedKeys = getAllowedKeys().split('').join(' ');
  sequenceInput.placeholder = 'Enter sequence (e.g.: ' + allowedKeys + ')';
  sequenceInput.maxLength = MAX_SEQUENCE_LENGTH;

  const clearBtn = document.createElement('button');
  clearBtn.className = 'clear-btn';
  clearBtn.innerHTML = '×';

  const playBtn = document.createElement('button');
  playBtn.className = 'play-btn';
  playBtn.textContent = 'Play Sequence';

  playBtn.addEventListener('click', () => {
    const sequenceInput = document.querySelector('.sequence-input');
    if (sequenceInput && sequenceInput.value && !isPlayingSequence) {
      playSequence(sequenceInput.value);
    }
  });

  sequenceInput.addEventListener('input', function(event) {
    handleSequenceInput(event);
    updateClearButtonVisibility(this, clearBtn);
  });

  clearBtn.addEventListener('click', () => {
    sequenceInput.value = '';
    sequenceInput.focus();
    updateClearButtonVisibility(sequenceInput, clearBtn);
    updateInputValidation(sequenceInput, '');
  });

  inputContainer.appendChild(sequenceInput);
  inputContainer.appendChild(clearBtn);
  sequencer.appendChild(inputContainer);
  sequencer.appendChild(playBtn);

  updateClearButtonVisibility(sequenceInput, clearBtn);

  return sequencer;
}

function updateClearButtonVisibility(input, clearBtn) {
  if (input.value.length > 0) {
    clearBtn.style.display = 'block';
  } else {
    clearBtn.style.display = 'none';
  }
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

function playSound(key) {
  if (isEditingMode) {
    return;
  }

  const audio = audioElements[key];
  if (audio) {
    audio.currentTime = 0;
    audio.pause();
    audio.play().catch(error => {
      console.log('Audio play error:', error);
    });
  }
}

function handleKeyDown(event) {
  if (event.target.classList.contains('sequence-input')) {
    return;
  }

  if (isEditingMode || isPlayingSequence || isKeyProcessing) {
    return;
  }

  if (event.repeat) {
    return;
  };
    
  const normalizedKey = normalizeKey(event.key);
  if (!/^[A-Z]$/.test(normalizedKey)) return;
    
  const note = notes.find(n => n.key === normalizedKey);
  if (note && note.key) {
    isKeyProcessing = true;
    event.preventDefault();
    playSound(normalizedKey);
        
    const keyElement = document.querySelector(`[data-key="${normalizedKey}"]`);
    if (keyElement) {
      activateKey(keyElement);
    }

    setTimeout(() => {
      isKeyProcessing = false;
    }, 300);
  }
}

function handleKeyUp(event) {
  if (event.target.classList.contains('sequence-input')) {
    return;
  }
  
  if (isEditingMode) {
    return;
  }

  const normalizedKey = normalizeKey(event.key);
  if (!/^[A-Z]$/.test(normalizedKey)) return;
    
  const note = notes.find(n => n.key === normalizedKey);
  if (note && note.key) {
    const keyElement = document.querySelector(`[data-key="${normalizedKey}"]`);
    if (keyElement) {
      deactivateKey(keyElement);
    }
  }
}

function activateKey(keyElement) {
  keyElement.classList.add('active');
}

function deactivateKey(keyElement) {
  keyElement.classList.remove('active');
}

function showEditInput(keyElement, currentKey) {
  if (editInput) {
    return
  };
  
  isEditingMode = true;

  currentEditingKey = keyElement;
    
  editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.className = 'edit-input';
  editInput.maxLength = 1;
  editInput.value = currentKey;
    
  const rect = keyElement.getBoundingClientRect();
  editInput.style.position = 'fixed';
  editInput.style.left = (rect.left + rect.width / 2 - 20) + 'px';
  editInput.style.top = (rect.top - 50) + 'px';
  editInput.style.width = '40px';
  editInput.style.zIndex = '1000';
    
  editInput.addEventListener('keydown', handleEditInputKeydown);
    
  editInput.addEventListener('input', function() {
    this.value = this.value.toUpperCase();
  });
    
  document.body.appendChild(editInput);
  editInput.focus();
  editInput.select();
}

function handleEditInputKeydown(event) {
  if (event.key === 'Enter') {
    event.preventDefault();
    confirmEdit();
  }
}

function handleEditInput(event) {
  editInput.value = editInput.value.toUpperCase();
    
  if (editInput.value.length > 1) {
    editInput.value = editInput.value.charAt(0);
  }
}

function confirmEdit() {
  if (!editInput || !currentEditingKey) return;
    
  const newKey = editInput.value.toUpperCase();
  const oldKey = currentEditingKey.dataset.key;
    
  if (newKey === oldKey) {
    hideEditInput();
    return;
  }
    
  if (!isValidKey(newKey)) {
    alert('Please enter a valid English letter (A-Z)');
    return;
  }
    
  if (!isKeyAvailable(newKey, oldKey)) {
    alert('This key is already assigned to another sound!');
    return;
  }

  updateKeyAssignment(oldKey, newKey);
  hideEditInput();
}

function hideEditInput() {
  if (editInput) {
    editInput.remove();
    editInput = null;
  }
  currentEditingKey = null;
  isEditingMode = false;
}

function isValidKey(key) {
  return /^[A-Z]$/.test(key);
}

function isKeyAvailable(newKey, oldKey) {
  if (newKey === oldKey) return true;
    
  const existingNote = notes.find(n => n.key === newKey);
  if (existingNote) {
    return false;
  }

  return true;
}

function updateKeyboardHandlers() {
  document.removeEventListener('keydown', handleKeyDown);
  document.addEventListener('keydown', handleKeyDown);
}

function updateKeyAssignment(oldKey, newKey) {
  const noteIndex = notes.findIndex(n => n.key === oldKey);
  if (noteIndex !== -1) {
    notes[noteIndex].key = newKey;
  }

  const keyElement = currentEditingKey;
  keyElement.dataset.key = newKey;

  const keyHotkey = keyElement.querySelector('.key-hotkey');
  keyHotkey.textContent = newKey;

  if (audioElements[oldKey]) {
    audioElements[newKey] = audioElements[oldKey];
    delete audioElements[oldKey];
  }

  updateKeyboardHandlers();
  updateSequenceInputPlaceholder();
}

function normalizeKey(key) {
  const upperKey = key.toUpperCase();
  const ruToEn = {
    'Ф': 'A', 'И': 'B', 'С': 'C', 'В': 'D', 'У': 'E',
    'А': 'F', 'П': 'G', 'Р': 'H', 'Ш': 'I', 'О': 'J',
    'Л': 'K', 'Д': 'L', 'Ь': 'M', 'Т': 'N', 'Щ': 'O',
    'З': 'P', 'Й': 'Q', 'К': 'R', 'Ы': 'S', 'Е': 'T',
    'Г': 'U', 'М': 'V', 'Ц': 'W', 'Ч': 'X', 'Н': 'Y',
    'Я': 'Z'
  };
    
  const normalizedKey = ruToEn[upperKey] || upperKey;
    
  return normalizedKey;
}

function handleSequenceInput(event) {
  const input = event.target;
  const originalValue = input.value;
  const allowedKeys = getAllowedKeys();
  let filteredValue = '';

  for (let i = 0; i < originalValue.length; i += 1) {
    const char = originalValue[i];

    if (allowedKeys.includes(char.toUpperCase())) {
      filteredValue += char;
    }
  }
  
  if (filteredValue.length > MAX_SEQUENCE_LENGTH) {
    filteredValue = filteredValue.substring(0, MAX_SEQUENCE_LENGTH);
  }
  
  input.value = filteredValue;
  updateInputValidation(input, filteredValue);
}

function updateInputValidation(input, value) {
  input.classList.remove('valid', 'invalid');
  
  if (value.length > 0) {
    input.classList.add('valid');
  }
}

function handleSequenceKeyDown(event) {
  const allowedKeys = [
    'Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 
    'Tab', 'Home', 'End', 'Enter'
  ];
  
  if (/^[a-zA-Z]$/.test(event.key)) {
    const normalizedKey = normalizeKey(event.key).toUpperCase();
    const note = notes.find(n => n.key === normalizedKey && n.sound);
    
    if (!note) {
      event.preventDefault();
      return;
    }
  }
  else if (!allowedKeys.includes(event.key)) {
    event.preventDefault();
  }
}

function getAllowedKeys() {
  return notes
    .filter(note => note.key && note.sound)
    .map(note => note.key)
    .join('')
    .toUpperCase();
}

function updateSequenceInputPlaceholder() {
  const sequenceInput = document.querySelector('.sequence-input');
  if (sequenceInput) {
    const allowedKeys = getAllowedKeys().split('').join(' ');
    sequenceInput.placeholder = 'Enter sequence (e.g.: ' + allowedKeys + ')';
  }
}

async function playSequence(sequence) {
  if (isPlayingSequence) return;
  
  isPlayingSequence = true;
  disableInteractions(true);
  
  const sequenceText = sequence.toUpperCase();
  
  for (let i = 0; i < sequenceText.length; i++) {
    const key = sequenceText[i];
    
    const note = notes.find(n => n.key === key && n.sound);
    if (!note) continue;
    
    playSound(key);
    
    const keyElement = document.querySelector(`[data-key="${key}"]`);
    if (keyElement) {
      keyElement.classList.add('active');
      
      setTimeout(() => {
        keyElement.classList.remove('active');
      }, 300);
    }
    
    if (i < sequenceText.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 400));
    }
  }
  
  setTimeout(() => {
    isPlayingSequence = false;
    disableInteractions(false);
  }, 500);
}

function disableInteractions(disabled) {
  const sequenceInput = document.querySelector('.sequence-input');
  const playBtn = document.querySelector('.play-btn');
  const clearBtn = document.querySelector('.clear-btn');
  const editButtons = document.querySelectorAll('.edit-btn');
  
  if (sequenceInput) {
    sequenceInput.disabled = disabled;
    sequenceInput.classList.toggle('disabled', disabled);
  }
  
  if (playBtn) {
    playBtn.disabled = disabled;
    playBtn.classList.toggle('disabled', disabled);
  }
  
  if (clearBtn) {
    clearBtn.disabled = disabled;
    clearBtn.style.display = disabled ? 'none' : (sequenceInput.value ? 'block' : 'none');
  }
  
  editButtons.forEach(btn => {
    btn.disabled = disabled;
    btn.classList.toggle('disabled', disabled);
  });
  
  document.body.classList.toggle('playback-mode', disabled);
}