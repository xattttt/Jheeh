const albumGate = document.querySelector('#album-gate');
const albumTrigger = document.querySelector('#album-trigger');
const pinInput = document.querySelector('#album-pin');
const unlockButton = document.querySelector('#album-unlock');
const lockButton = document.querySelector('#album-lock');
const albumStatus = document.querySelector('#album-status');
const gallery = document.querySelector('#album-gallery');
const preview = document.querySelector('#album-preview');
const stage = document.querySelector('.album-stage');
const views = document.querySelector('.album-views');
const viewButtons = views.querySelectorAll('button');
const viewer = document.querySelector('#photo-viewer');
const viewerPhoto = document.querySelector('#viewer-photo');
const viewerClose = document.querySelector('#viewer-close');

albumGate.addEventListener('toggle', () => {
  if (albumGate.open) pinInput.focus();
});

viewButtons.forEach(button => {
  button.addEventListener('click', () => {
    stage.dataset.view = button.dataset.view;
    gallery.scrollTop = 0;
    viewButtons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
  });
});

viewer.addEventListener('close', () => viewerPhoto.removeAttribute('src'));
viewerClose.addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});

const likedPhotos = new Set();
const likesKey = 'jheeh-album-likes-v1';
try {
  for (const index of JSON.parse(localStorage.getItem(likesKey) ?? '[]')) likedPhotos.add(index);
} catch {
  // Likes remain available for this page when storage is unavailable.
}

function createLikeButton(index) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'photo-like';
  button.setAttribute('aria-label', `Curtir foto ${index + 1}`);
  button.title = 'Curtida neste navegador';
  function update() {
    const liked = likedPhotos.has(index);
    button.setAttribute('aria-pressed', String(liked));
    button.textContent = liked ? '♥ 1' : '♡ 0';
  }
  button.addEventListener('click', () => {
    if (likedPhotos.has(index)) likedPhotos.delete(index);
    else likedPhotos.add(index);
    try {
      localStorage.setItem(likesKey, JSON.stringify([...likedPhotos]));
    } catch {
      // Keep the current page's selection.
    }
    update();
  });
  update();
  return button;
}

async function decryptAlbum(pin, encrypted) {
  const pinKey = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']
  );
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: encrypted.slice(0, 16), iterations: 600000, hash: 'SHA-256' },
    pinKey, { name: 'AES-GCM', length: 256 }, false, ['decrypt']
  );
  const plaintext = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: encrypted.slice(16, 28) }, key, encrypted.slice(28)
  );
  return JSON.parse(new TextDecoder().decode(plaintext));
}

async function unlockAlbum() {
  if (unlockButton.disabled) return;
  const pin = pinInput.value.trim();
  if (!/^[0-9]{4}$/.test(pin)) {
    albumStatus.textContent = 'Digite os quatro números do PIN.';
    pinInput.focus();
    return;
  }
  unlockButton.disabled = true;
  albumStatus.textContent = 'Verificando o PIN…';

  try {
    if (!globalThis.crypto?.subtle) {
      albumStatus.textContent = 'Abra a página pelo link HTTPS do GitHub Pages para desbloquear o álbum.';
      return;
    }
    if (!globalThis.encryptedAlbum) {
      albumStatus.textContent = 'O arquivo do álbum não carregou. Recarregue a página e tente de novo.';
      return;
    }
    const bytes = atob(globalThis.encryptedAlbum);
    const encrypted = new Uint8Array(bytes.length);
    for (let index = 0; index < bytes.length; index++) encrypted[index] = bytes.charCodeAt(index);
    const photos = await decryptAlbum(pin, encrypted);
    gallery.replaceChildren(...photos.map((source, index) => {
      const photo = document.createElement('img');
      photo.src = source;
      photo.alt = `Foto ${index + 1} do álbum`;
      photo.decoding = 'async';
      const thumbnail = document.createElement('button');
      thumbnail.type = 'button';
      thumbnail.className = 'photo-thumbnail';
      thumbnail.setAttribute('aria-label', `Ampliar foto ${index + 1}`);
      thumbnail.append(photo);
      thumbnail.addEventListener('click', () => {
        viewerPhoto.src = photo.src;
        viewerPhoto.alt = photo.alt;
        viewer.showModal();
      });
      const tile = document.createElement('div');
      tile.className = 'photo-tile';
      tile.append(thumbnail, createLikeButton(index));
      return tile;
    }));
    gallery.hidden = false;
    views.hidden = false;
    preview.hidden = true;
    albumGate.hidden = true;
    albumGate.open = false;
    lockButton.hidden = false;
    lockButton.focus();
    albumStatus.textContent = '';
  } catch (error) {
    albumStatus.textContent = error.name === 'OperationError'
      ? 'O PIN não abriu o álbum. Confira os quatro números ou recarregue a página e tente de novo.'
      : 'O álbum está indisponível no momento.';
  } finally {
    pinInput.value = '';
    unlockButton.disabled = false;
    if (!albumGate.hidden && albumGate.open) pinInput.focus();
  }
}

unlockButton.addEventListener('click', unlockAlbum);
pinInput.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.isComposing) {
    event.preventDefault();
    unlockAlbum();
  }
});

lockButton.addEventListener('click', () => {
  gallery.replaceChildren();
  gallery.hidden = true;
  views.hidden = true;
  preview.hidden = false;
  lockButton.hidden = true;
  albumGate.hidden = false;
  albumStatus.textContent = '';
  albumTrigger.focus();
});
