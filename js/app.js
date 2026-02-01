/**
 * Flower's Files — Red Privada
 * Solo HTML, CSS, JS — Firebase + Catbox
 */

(function () {
  'use strict';

  // ========== Firebase ==========
  const firebaseConfig = {
    apiKey: 'AIzaSyB08ajGWougtj-70WWeqdH2ArxLVh-FfO8',
    authDomain: 'flowerscloud.firebaseapp.com',
    projectId: 'flowerscloud',
    storageBucket: 'flowerscloud.firebasestorage.app',
    messagingSenderId: '275941395780',
    appId: '1:275941395780:web:3db57a3816d7411dba9b11'
  };

  firebase.initializeApp(firebaseConfig);
  const auth = firebase.auth();
  const db = firebase.firestore();

  const FILES_PER_RANK = 25;
  const RANKS = [
    { id: 0, key: 'novato', labelEs: 'Novato', labelEn: 'Rookie' },
    { id: 1, key: 'premium', labelEs: 'Premium', labelEn: 'Premium' },
    { id: 2, key: 'experto', labelEs: 'Experto', labelEn: 'Expert' },
    { id: 3, key: 'hacker', labelEs: 'Hacker', labelEn: 'Hacker' },
    { id: 4, key: 'developer', labelEs: 'Developer', labelEn: 'Developer' },
    { id: 5, key: 'extradev', labelEs: 'Extra Dev', labelEn: 'Extra Dev' },
    { id: 6, key: 'admin', labelEs: 'Admin', labelEn: 'Admin' },
    { id: 7, key: 'megadev', labelEs: 'MEGA DEVELOPER', labelEn: 'MEGA DEVELOPER' },
    { id: 8, key: 'superco', labelEs: 'SUPER CO OWNER', labelEn: 'SUPER CO OWNER' },
    { id: 9, key: 'owner', labelEs: 'OWNER', labelEn: 'OWNER' }
  ];

  function getRankByUploadCount(count) {
    const index = Math.min(Math.floor(count / FILES_PER_RANK), RANKS.length - 1);
    return RANKS[index];
  }

  // ========== i18n ==========
  const translations = {
    es: {
      gateway_subtitle: 'Puerta de Enlace — Acceso al Sistema',
      placeholder_password: 'Contraseña',
      placeholder_nickname: 'Apodo (visible en el sistema)',
      btn_enter: 'Entrar al Sistema',
      btn_register: 'Registrar Cuenta',
      tagline: 'Centro de Datos Global',
      files_count: 'archivos',
      btn_logout: 'Salir',
      btn_upload: '+ Subir Archivo',
      feed_title: '◆ Almacenamiento Inteligente',
      nexus_title: '◆ El Nexo',
      nexus_subtitle: 'Chat en tiempo real',
      chat_placeholder: 'Escribe un mensaje...',
      btn_send: 'Enviar',
      settings_title: 'Ajustes',
      settings_language: 'Idioma',
      settings_session: 'Control de Sesión',
      settings_session_hint: 'Tu rango y nombre se guardan en la nube. Salir cierra la sesión de forma segura.',
      feed_empty: 'Ningún archivo aún. Sube el primero.',
      uploading: 'Subiendo...',
      rank: 'Rango',
      by: 'por',
      at: 'a las'
    },
    en: {
      gateway_subtitle: 'Gateway — System Access',
      placeholder_password: 'Password',
      placeholder_nickname: 'Nickname (visible in system)',
      btn_enter: 'Enter System',
      btn_register: 'Register Account',
      tagline: 'Global Data Center',
      files_count: 'files',
      btn_logout: 'Logout',
      btn_upload: '+ Upload File',
      feed_title: '◆ Smart Storage',
      nexus_title: '◆ The Nexus',
      nexus_subtitle: 'Real-time chat',
      chat_placeholder: 'Type a message...',
      btn_send: 'Send',
      settings_title: 'Settings',
      settings_language: 'Language',
      settings_session: 'Session Control',
      settings_session_hint: 'Your rank and name are saved in the cloud. Logging out closes your session securely.',
      feed_empty: 'No files yet. Upload the first one.',
      uploading: 'Uploading...',
      rank: 'Rank',
      by: 'by',
      at: 'at'
    }
  };

  let currentLang = localStorage.getItem('flowers_lang') || 'es';

  function t(key) {
    return translations[currentLang][key] ?? translations.es[key] ?? key;
  }

  function applyLanguage() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      if (translations[currentLang] && translations[currentLang][key]) {
        el.textContent = translations[currentLang][key];
      }
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-placeholder');
      if (translations[currentLang] && translations[currentLang][key]) {
        el.placeholder = translations[currentLang][key];
      }
    });
    document.documentElement.lang = currentLang;
    // Actualizar contador de archivos si está visible
    const userCountEl = document.getElementById('user-files-count');
    if (userCountEl && typeof window.updateUserFilesCount === 'function') {
      window.updateUserFilesCount();
    }
    // Actualizar badge de rango
    const badgeEl = document.getElementById('user-badge');
    if (badgeEl && typeof window.refreshUserBadge === 'function') {
      window.refreshUserBadge();
    }
  }

  function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('flowers_lang', lang);
    document.querySelectorAll('.btn-lang').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });
    applyLanguage();
  }

  // ========== DOM ==========
  const loginSection = document.getElementById('login-section');
  const appMain = document.getElementById('app-main');
  const loginForm = document.getElementById('login-form');
  const btnRegister = document.getElementById('btn-register');
  const loginError = document.getElementById('login-error');
  const btnLogout = document.getElementById('btn-logout');
  const btnSettings = document.getElementById('btn-settings');
  const settingsOverlay = document.getElementById('settings-overlay');
  const settingsClose = document.getElementById('settings-close');
  const btnLogoutSettings = document.getElementById('btn-logout-settings');
  const fileInput = document.getElementById('file-input');
  const btnUpload = document.getElementById('btn-upload');
  const filesList = document.getElementById('files-list');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  const chatMessages = document.getElementById('chat-messages');

  let currentUserProfile = null;

  // ========== Auth ==========
  function showLogin() {
    loginSection.classList.remove('hidden');
    appMain.classList.add('hidden');
  }

  function showApp() {
    loginSection.classList.add('hidden');
    appMain.classList.remove('hidden');
  }

  function showError(msg) {
    loginError.textContent = msg || '';
  }

  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const nickname = document.getElementById('login-nickname').value.trim() || email.split('@')[0];
    showError('');
    auth.signInWithEmailAndPassword(email, password)
      .then(function () {
        return saveOrUpdateUserProfile(auth.currentUser.uid, nickname);
      })
      .then(function () {
        showApp();
        loadCurrentUserProfile();
        subscribeFiles();
        subscribeChat();
      })
      .catch(function (err) {
        showError(err.message || 'Error al entrar');
      });
  });

  btnRegister.addEventListener('click', function () {
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const nickname = document.getElementById('login-nickname').value.trim() || email.split('@')[0];
    if (!email || !password) {
      showError(currentLang === 'es' ? 'Correo y contraseña requeridos.' : 'Email and password required.');
      return;
    }
    showError('');
    auth.createUserWithEmailAndPassword(email, password)
      .then(function () {
        return saveOrUpdateUserProfile(auth.currentUser.uid, nickname);
      })
      .then(function () {
        showApp();
        loadCurrentUserProfile();
        subscribeFiles();
        subscribeChat();
      })
      .catch(function (err) {
        showError(err.message || 'Error al registrar');
      });
  });

  function saveOrUpdateUserProfile(uid, nickname) {
    const ref = db.collection('users').doc(uid);
    return ref.get().then(function (snap) {
      if (snap.exists) {
        return ref.update({ nickname: nickname, updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
      }
      return ref.set({
        nickname: nickname,
        uploadCount: 0,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    });
  }

  function loadCurrentUserProfile() {
    const uid = auth.currentUser && auth.currentUser.uid;
    if (!uid) return;
    db.collection('users').doc(uid).get().then(function (snap) {
      currentUserProfile = snap.exists ? snap.data() : { nickname: auth.currentUser.email.split('@')[0], uploadCount: 0 };
      currentUserProfile.uploadCount = currentUserProfile.uploadCount || 0;
      window.updateUserFilesCount = updateUserFilesCount;
      window.refreshUserBadge = refreshUserBadge;
      updateUserFilesCount();
      refreshUserBadge();
      document.getElementById('user-name').textContent = currentUserProfile.nickname || '—';
    }).catch(function () {
      currentUserProfile = { nickname: auth.currentUser.email.split('@')[0], uploadCount: 0 };
      document.getElementById('user-name').textContent = currentUserProfile.nickname || '—';
    });
  }

  function updateUserFilesCount() {
    const count = currentUserProfile ? currentUserProfile.uploadCount : 0;
    const el = document.getElementById('user-files-count');
    if (el) el.textContent = count + ' ' + t('files_count');
  }

  function refreshUserBadge() {
    const count = currentUserProfile ? currentUserProfile.uploadCount : 0;
    const rank = getRankByUploadCount(count);
    const label = currentLang === 'es' ? rank.labelEs : rank.labelEn;
    const badge = document.getElementById('user-badge');
    if (!badge) return;
    badge.textContent = label;
    badge.dataset.rank = rank.id;
    badge.className = 'badge badge--' + rank.key;
  }

  function logout() {
    auth.signOut();
    currentUserProfile = null;
    showLogin();
    showError('');
    if (settingsOverlay) settingsOverlay.classList.add('hidden');
  }

  btnLogout.addEventListener('click', logout);
  btnLogoutSettings.addEventListener('click', function () {
    settingsOverlay.classList.add('hidden');
    logout();
  });

  // ========== Ajustes ==========
  btnSettings.addEventListener('click', function () {
    settingsOverlay.classList.remove('hidden');
  });

  settingsClose.addEventListener('click', function () {
    settingsOverlay.classList.add('hidden');
  });

  settingsOverlay.addEventListener('click', function (e) {
    if (e.target === settingsOverlay) settingsOverlay.classList.add('hidden');
  });

  document.querySelectorAll('.btn-lang').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setLanguage(btn.getAttribute('data-lang'));
    });
  });

  // ========== Catbox upload ==========
  const CATBOX_API = 'https://catbox.moe/user/api.php';

  function uploadToCatbox(file) {
    return new Promise(function (resolve, reject) {
      const form = new FormData();
      form.append('reqtype', 'fileupload');
      form.append('fileToUpload', file);
      const xhr = new XMLHttpRequest();
      xhr.open('POST', CATBOX_API);
      xhr.onload = function () {
        if (xhr.status !== 200) {
          reject(new Error('Upload failed: ' + xhr.status));
          return;
        }
        const url = xhr.responseText.trim();
        if (url.indexOf('http') === 0) {
          resolve(url);
        } else {
          reject(new Error(url || 'Upload failed'));
        }
      };
      xhr.onerror = function () {
        reject(new Error('Network error'));
      };
      xhr.send(form);
    });
  }

  function addFileToFeed(name, url, userId, nickname) {
    return db.collection('files').add({
      name: name,
      url: url,
      userId: userId,
      nickname: nickname || 'Anónimo',
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  }

  function incrementUserUploadCount(uid) {
    const ref = db.collection('users').doc(uid);
    return ref.update({
      uploadCount: firebase.firestore.FieldValue.increment(1),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  }

  btnUpload.addEventListener('click', function () {
    fileInput.click();
  });

  fileInput.addEventListener('change', function () {
    const files = Array.from(fileInput.files || []);
    fileInput.value = '';
    if (!auth.currentUser || !files.length) return;
    const uid = auth.currentUser.uid;
    const nickname = (currentUserProfile && currentUserProfile.nickname) || auth.currentUser.email.split('@')[0];

    files.forEach(function (file) {
      const row = document.createElement('li');
      row.className = 'feed__uploading';
      row.textContent = file.name + ' — ' + t('uploading');
      filesList.insertBefore(row, filesList.firstChild);

      uploadToCatbox(file)
        .then(function (url) {
          return addFileToFeed(file.name, url, uid, nickname).then(function () {
            return incrementUserUploadCount(uid);
          });
        })
        .then(function () {
          loadCurrentUserProfile();
          row.remove();
        })
        .catch(function (err) {
          row.textContent = file.name + ' — Error: ' + (err.message || 'Fail');
          row.style.color = '#ff2d92';
          setTimeout(function () {
            row.remove();
          }, 4000);
        });
    });
  });

  // ========== Feed (lista global) ==========
  function subscribeFiles() {
    db.collection('files').orderBy('createdAt', 'desc').limit(200).onSnapshot(function (snap) {
      const empty = document.createElement('li');
      empty.className = 'feed__empty';
      empty.textContent = t('feed_empty');
      empty.id = 'feed-empty-msg';

      const list = document.getElementById('files-list');
      const existingEmpty = list.querySelector('#feed-empty-msg');
      if (existingEmpty) existingEmpty.remove();

      const items = list.querySelectorAll('.feed__item');
      items.forEach(function (el) {
        el.remove();
      });

      if (snap.empty) {
        list.appendChild(empty);
        return;
      }

      snap.docs.forEach(function (doc) {
        const d = doc.data();
        const createdAt = d.createdAt && d.createdAt.toDate ? d.createdAt.toDate() : new Date();
        const dateStr = createdAt.toLocaleString(currentLang === 'es' ? 'es-ES' : 'en-US', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        const li = document.createElement('li');
        li.className = 'feed__item';
        li.innerHTML =
          '<div class="feed__item-info">' +
          '<div class="feed__item-name">' + escapeHtml(d.name) + '</div>' +
          '<div class="feed__item-meta">' + t('by') + ' ' + escapeHtml(d.nickname) + ' — ' + dateStr + '</div>' +
          '</div>' +
          '<div class="feed__item-actions">' +
          '<a href="' + escapeHtml(d.url) + '" target="_blank" rel="noopener">' + (currentLang === 'es' ? 'Descargar' : 'Download') + '</a>' +
          '</div>';
        list.appendChild(li);
      });
    });
  }

  function escapeHtml(s) {
    if (s == null) return '';
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  // ========== Chat (Nexo) ==========
  function subscribeChat() {
    db.collection('chat').orderBy('createdAt', 'desc').limit(100).onSnapshot(function (snap) {
      const list = document.getElementById('chat-messages');
      list.innerHTML = '';
      const docs = snap.docs.slice().reverse();
      docs.forEach(function (doc) {
        const d = doc.data();
        const createdAt = d.createdAt && d.createdAt.toDate ? d.createdAt.toDate() : new Date();
        const timeStr = createdAt.toLocaleTimeString(currentLang === 'es' ? 'es-ES' : 'en-US', {
          hour: '2-digit',
          minute: '2-digit'
        });
        const li = document.createElement('li');
        li.className = 'nexus__msg';
        li.innerHTML =
          '<span class="nexus__msg-user">' + escapeHtml(d.nickname || d.userId || '?') + '</span>' +
          '<span class="nexus__msg-text">' + escapeHtml(d.text || '') + '</span> ' +
          '<span style="color:var(--gray);font-size:10px">' + timeStr + '</span>';
        list.appendChild(li);
      });
      list.scrollTop = list.scrollHeight;
    });
  }

  chatForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const text = (chatInput && chatInput.value || '').trim();
    if (!text || !auth.currentUser) return;
    const uid = auth.currentUser.uid;
    const nickname = (currentUserProfile && currentUserProfile.nickname) || auth.currentUser.email.split('@')[0];
    db.collection('chat').add({
      userId: uid,
      nickname: nickname,
      text: text,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }).then(function () {
      chatInput.value = '';
    }).catch(function () {});
  });

  // ========== Auth state ==========
  auth.onAuthStateChanged(function (user) {
    if (user) {
      showApp();
      loadCurrentUserProfile();
      subscribeFiles();
      subscribeChat();
    } else {
      showLogin();
    }
  });

  // ========== Idioma inicial ==========
  setLanguage(currentLang);
})();
