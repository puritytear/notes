const form = document.querySelector('form');
const input = document.querySelector('textarea');
const list = document.querySelector('ol');
const error = document.querySelector('#error');
const key = 'notes:entries:v1';

function showError(message) {
  error.textContent = message;
  error.hidden = false;
}

function readNotes() {
  return JSON.parse(localStorage.getItem(key) || '[]');
}

function render() {
  try {
    const notes = readNotes();
    const items = notes.map(note => {
      const item = document.createElement('li');
      const body = document.createElement('p');
      body.textContent = note.text;
      const time = document.createElement('time');
      time.dateTime = note.created;
      time.textContent = new Date(note.created).toLocaleString(undefined, {
        dateStyle: 'medium', timeStyle: 'short'
      });
      item.append(body, time);
      return item;
    });
    list.replaceChildren(...items);
    document.querySelector('output').value = notes.length;
    document.querySelector('#empty').hidden = notes.length > 0;
    error.hidden = true;
  } catch {
    showError('Cannot read your notes. Check your browser storage settings.');
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }
  try {
    const notes = readNotes();
    notes.unshift({text, created: new Date().toISOString()});
    localStorage.setItem(key, JSON.stringify(notes));
  } catch {
    showError('Could not save this note. Check available browser storage and try again.');
    return;
  }
  input.value = '';
  render();
  input.focus();
});

input.addEventListener('keydown', event => {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    form.requestSubmit();
  }
});

function updateConnection() {
  document.querySelector('#offline').hidden = navigator.onLine;
}

window.addEventListener('storage', render);
window.addEventListener('online', updateConnection);
window.addEventListener('offline', updateConnection);
render();
updateConnection();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    showError('Offline access is unavailable. Reload when connected.');
  });
}
