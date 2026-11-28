const presence = document.querySelector('#presence');
const presenceText = document.querySelector('#presence-text');
const presenceNotification = document.querySelector('#presence-notification');
const endpoint = 'https://api.xatblog.net/onlinecheck/361623973';
const presenceLabels = {
  online: 'Online no xat',
  offline: 'Offline no xat',
  unknown: 'Presença indisponível',
};

async function refreshPresence() {
  let state = 'unknown';
  try {
    const response = await fetch(endpoint, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (response.ok) {
      const { status } = await response.json();
      if (status === 'online' || status === 'offline') state = status;
    }
  } catch {
    // A failed lookup does not establish that the profile is offline.
  }
  presence.dataset.state = state;
  presence.title = presenceLabels[state];
  presenceText.textContent = presenceLabels[state];
  const messages = {
    online: 'Jheeh está online no xat agora.',
    offline: 'Jheeh está offline no momento.',
    unknown: 'Não foi possível verificar se Jheeh está online.',
  };
  presenceNotification.textContent = messages[state];
}

refreshPresence();
setInterval(refreshPresence, 60000);
