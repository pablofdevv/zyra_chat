function post(url, data) {
  return fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
    },
    body: data
  }).catch(() => {});
}

window.APP = {
  template: '#app_template',
  data() {
    return {
      showInput: false,
      showWindow: false,
      showSettings: false,
      activeColorPicker: null,
      message: '',
      messages: [],
      backingSuggestions: [],
      history: [],
      historyIndex: -1,
      tempMessage: '',
      isDragging: false,
      dragOffset: { x: 0, y: 0 },
      modalPos: { x: 0, y: 0 },
      isInputDragging: false,
      inputDragOffset: { x: 0, y: 0 },
      isWindowDragging: false,
      windowDragOffset: { x: 0, y: 0 },
      selectedProfileSlot: 1,
      profiles: { 1: null, 2: null, 3: null, 4: null, 5: null },
      audioBuffer: null,
      audioCtx: null,
      colorOptions: [
        '#ffffff', '#00f0ff', '#ff007f', '#ff003c', '#ffb703',
        '#00ff66', '#ff80bf', '#9d4edd', '#c0c0c0', '#39ff14'
      ],
      settings: {
        brightness: 100,
        language: 'es',
        fontFamily: 'DM Sans',
        texture: 'scanlines',
        themeColor: '#0084ff',
        sendBtnColor: '#0084ff',
        chatOpacity: 92,
        msgBgOpacity: 71,
        fontStyleType: 'bold',
        chatScale: 'normal',
        chatPosition: 'top_left',
        messageStyle: 'style1',
        animatedBorders: false,
        windowPos: { left: 20, top: 25 },
        inputPos: { left: 20, top: 285 }
      }
    };
  },
  mounted() {
    this.initAudio();
    this.loadSavedSettings();
    this.loadSavedProfiles();
    post(`https://${GetParentResourceName()}/loaded`, JSON.stringify({}));
    window.addEventListener('message', (event) => {
      const item = event.data;
      if (item && item.type && this[item.type]) {
        this[item.type](item);
      }
    });
  },
  computed: {
    suggestions() { return this.backingSuggestions; },
    paletteGrid() {
      const colors = [
        '#ffffff', '#f4f4f5', '#e4e4e7', '#d4d4d8', '#a1a1aa', '#71717a', '#52525b', '#3f3f46', '#27272a', '#18181b', '#09090b', '#000000', '#ff0000', '#00ff00', '#0000ff', '#ffff00'
      ];
      const hues = [15, 30, 45, 60, 80, 110, 140, 165, 185, 200, 220, 245, 270, 295, 320, 345];
      const lightnesses = [88, 78, 68, 58, 48, 38, 28, 18];

      for (let l of lightnesses) {
        for (let h of hues) {
          colors.push(this.hslToHex(h, 85, l));
        }
      }
      return colors;
    },
    modalCardStyle() {
      if (this.modalPos.x !== 0 || this.modalPos.y !== 0) {
        return {
          position: 'fixed',
          left: `${this.modalPos.x}px`,
          top: `${this.modalPos.y}px`,
          margin: '0'
        };
      }
      return {};
    }
  },
  methods: {
    startDrag(e) {
      if (e.button !== 0) return;
      this.isDragging = true;
      const card = this.$refs.modalCard;
      if (card) {
        const rect = card.getBoundingClientRect();
        this.dragOffset.x = e.clientX - rect.left;
        this.dragOffset.y = e.clientY - rect.top;
      }
      window.addEventListener('mousemove', this.onDrag);
      window.addEventListener('mouseup', this.stopDrag);
    },
    onDrag(e) {
      if (!this.isDragging) return;
      const x = e.clientX - this.dragOffset.x;
      const y = e.clientY - this.dragOffset.y;
      this.modalPos = { x, y };
    },
    stopDrag() {
      this.isDragging = false;
      window.removeEventListener('mousemove', this.onDrag);
      window.removeEventListener('mouseup', this.stopDrag);
    },
    enableCustomMoveMode() {
      this.settings.chatPosition = 'custom';
      if (!this.settings.windowPos) {
        this.$set(this.settings, 'windowPos', { left: 20, top: 25 });
      }
      if (!this.settings.inputPos) {
        this.$set(this.settings, 'inputPos', { left: 20, top: 285 });
      }
      this.showInput = true;
      this.applySettings();
    },
    startInputDrag(e) {
      if (e.button !== 0) return;
      if (!this.showSettings || this.settings.chatPosition !== 'custom') return;
      this.isInputDragging = true;
      const el = document.querySelector('.chat-input');
      if (el) {
        const rect = el.getBoundingClientRect();
        this.inputDragOffset.x = e.clientX - rect.left;
        this.inputDragOffset.y = e.clientY - rect.top;
      }
      window.addEventListener('mousemove', this.onInputDrag);
      window.addEventListener('mouseup', this.stopInputDrag);
    },
    onInputDrag(e) {
      if (!this.isInputDragging) return;
      const x = Math.max(0, Math.min(window.innerWidth - 440, e.clientX - this.inputDragOffset.x));
      const y = Math.max(0, Math.min(window.innerHeight - 50, e.clientY - this.inputDragOffset.y));
      this.settings.chatPosition = 'custom';
      if (!this.settings.inputPos) {
        this.$set(this.settings, 'inputPos', { left: x, top: y });
      } else {
        this.settings.inputPos.left = x;
        this.settings.inputPos.top = y;
      }
      this.applySettings();
    },
    stopInputDrag() {
      if (this.isInputDragging) {
        this.isInputDragging = false;
        window.removeEventListener('mousemove', this.onInputDrag);
        window.removeEventListener('mouseup', this.stopInputDrag);
        this.saveSettings();
      }
    },
    startWindowDrag(e) {
      if (e.button !== 0) return;
      if (!this.showSettings || this.settings.chatPosition !== 'custom') return;
      this.isWindowDragging = true;
      const el = document.querySelector('.chat-window');
      if (el) {
        const rect = el.getBoundingClientRect();
        this.windowDragOffset.x = e.clientX - rect.left;
        this.windowDragOffset.y = e.clientY - rect.top;
      }
      window.addEventListener('mousemove', this.onWindowDrag);
      window.addEventListener('mouseup', this.stopWindowDrag);
    },
    onWindowDrag(e) {
      if (!this.isWindowDragging) return;
      const x = Math.max(0, Math.min(window.innerWidth - 440, e.clientX - this.windowDragOffset.x));
      const y = Math.max(0, Math.min(window.innerHeight - 260, e.clientY - this.windowDragOffset.y));
      this.settings.chatPosition = 'custom';
      if (!this.settings.windowPos) {
        this.$set(this.settings, 'windowPos', { left: x, top: y });
      } else {
        this.settings.windowPos.left = x;
        this.settings.windowPos.top = y;
      }
      this.applySettings();
    },
    stopWindowDrag() {
      if (this.isWindowDragging) {
        this.isWindowDragging = false;
        window.removeEventListener('mousemove', this.onWindowDrag);
        window.removeEventListener('mouseup', this.stopWindowDrag);
        this.saveSettings();
      }
    },
    loadSavedProfiles() {
      const savedProfiles = localStorage.getItem('zyra_chat_profiles_v2');
      if (savedProfiles) {
        try {
          this.profiles = Object.assign({}, this.profiles, JSON.parse(savedProfiles));
        } catch(e) {}
      }

      const defaultEstilo1 = {
        brightness: 100,
        language: 'es',
        fontFamily: 'DM Sans',
        texture: 'scanlines',
        themeColor: '#0084ff',
        sendBtnColor: '#0084ff',
        chatOpacity: 92,
        msgBgOpacity: 71,
        fontStyleType: 'bold',
        chatScale: 'normal',
        chatPosition: 'top_left',
        messageStyle: 'style1',
        windowPos: { left: 20, top: 25 },
        inputPos: { left: 20, top: 285 }
      };

      const defaultEstilo2 = {
        brightness: 100,
        language: 'es',
        fontFamily: 'DM Sans',
        texture: 'scanlines',
        themeColor: '#0084ff',
        sendBtnColor: '#0084ff',
        chatOpacity: 92,
        msgBgOpacity: 92,
        fontStyleType: 'bold',
        chatScale: 'normal',
        chatPosition: 'top_left',
        messageStyle: 'style2',
        windowPos: { left: 20, top: 25 },
        inputPos: { left: 20, top: 285 }
      };

      if (!this.profiles[1] || !this.profiles[1].settings) {
        this.profiles[1] = {
          name: 'estilo 1',
          savedAt: new Date().toISOString(),
          settings: defaultEstilo1
        };
      } else {
        this.profiles[1].name = 'estilo 1';
      }

      if (!this.profiles[2] || !this.profiles[2].settings) {
        this.profiles[2] = {
          name: 'estilo 2',
          savedAt: new Date().toISOString(),
          settings: defaultEstilo2
        };
      } else {
        this.profiles[2].name = 'estilo 2';
      }
      localStorage.setItem('zyra_chat_profiles_v2', JSON.stringify(this.profiles));
    },
    saveProfile(slot) {
      if (!slot || slot < 1 || slot > 5) return;
      const profileName = (slot === 1) ? 'estilo 1' : ((this.profiles[slot] && this.profiles[slot].name) ? this.profiles[slot].name : `Perfil ${slot}`);
      const profileData = {
        name: profileName,
        savedAt: new Date().toISOString(),
        settings: JSON.parse(JSON.stringify(this.settings))
      };
      this.$set(this.profiles, slot, profileData);
      localStorage.setItem('zyra_chat_profiles_v2', JSON.stringify(this.profiles));
      this.saveSettings();
    },
    initAudio() {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.audioCtx = new AudioCtx();
          fetch('pop.ogg')
            .then(res => res.arrayBuffer())
            .then(buf => this.audioCtx.decodeAudioData(buf))
            .then(decoded => {
              this.audioBuffer = decoded;
            })
            .catch(() => {});
        }
      } catch (e) {}
    },
    playSound() {
      try {
        if (this.audioCtx && this.audioBuffer) {
          if (this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
          }
          const source = this.audioCtx.createBufferSource();
          source.buffer = this.audioBuffer;
          const gainNode = this.audioCtx.createGain();
          gainNode.gain.value = 0.6;
          source.connect(gainNode);
          gainNode.connect(this.audioCtx.destination);
          source.start(0);
          return;
        }
      } catch (e) {}

      // Fallback 1: HTML5 Audio directo
      try {
        const resName = (typeof GetParentResourceName === 'function') ? GetParentResourceName() : 'zyra_chat';
        const audio = new Audio(`https://cfx-nui-${resName}/html/pop.ogg`);
        audio.volume = 0.6;
        const promise = audio.play();
        if (promise !== undefined) {
          promise.catch(() => {
            const elem = document.getElementById('popSound');
            if (elem) {
              elem.currentTime = 0;
              elem.volume = 0.6;
              elem.play().catch(() => {});
            }
          });
        }
      } catch (e) {}
    },
    toggleSettings() {
      this.showSettings = !this.showSettings;
      this.playSound();
    },
    loadProfile(slot) {
      if (!slot || !this.profiles[slot] || !this.profiles[slot].settings) return;
      this.settings = Object.assign({}, this.settings, JSON.parse(JSON.stringify(this.profiles[slot].settings)));
      this.applySettings(true);
    },
    loadSavedSettings() {
      const saved = localStorage.getItem('zyra_chat_settings');
      if (saved) {
        try {
          this.settings = Object.assign({}, this.settings, JSON.parse(saved));
        } catch(e) {}
      }
      this.settings.fontFamily = 'DM Sans';
      this.settings.fontStyleType = 'bold';
      this.settings.animatedBorders = false;
      this.applySettings(false);
    },
    saveSettings() {
      localStorage.setItem('zyra_chat_settings', JSON.stringify(this.settings));
      this.applySettings(true);
      this.showSettings = false;
    },
    resetDefaults() {
      this.settings = {
        brightness: 100,
        language: 'es',
        fontFamily: 'DM Sans',
        texture: 'scanlines',
        themeColor: '#0084ff',
        sendBtnColor: '#0084ff',
        chatOpacity: 92,
        msgBgOpacity: 71,
        fontStyleType: 'bold',
        chatScale: 'normal',
        chatPosition: 'top_left',
        messageStyle: 'style1',
        animatedBorders: false,
        windowPos: { left: 20, top: 25 },
        inputPos: { left: 20, top: 285 }
      };
      this.saveSettings();
    },
    selectColor(color) {
      this.settings.themeColor = color;
      this.applySettings(true);
    },
    applySettings(shouldPlaySound = false) {
      if (shouldPlaySound) {
        this.playSound();
      }
      const root = document.documentElement;
      const themeColor = this.settings.themeColor || '#ffffff';
      const sendBtnColor = this.settings.sendBtnColor || '#878787';

      root.style.setProperty('--chat-bg-opacity', ((this.settings.chatOpacity || 92) / 100).toString());
      root.style.setProperty('--chat-msg-bg-opacity', ((this.settings.msgBgOpacity !== undefined ? this.settings.msgBgOpacity : 71) / 100).toString());
      root.style.setProperty('--chat-theme-color', themeColor);
      root.style.setProperty('--chat-send-btn-color', sendBtnColor);

      // Si el color del botón de enviar es blanco o muy claro, poner el icono de enviar en negro
      const isWhiteSendBtn = sendBtnColor.toLowerCase() === '#ffffff' || sendBtnColor.toLowerCase() === '#fff';
      root.style.setProperty('--chat-send-icon-color', isWhiteSendBtn ? '#000000' : '#ffffff');

      // Calcular color hover transparente basado en el color seleccionado
      let hoverColor = 'rgba(0, 132, 255, 0.25)';
      if (themeColor.startsWith('#')) {
        let hex = themeColor.replace('#', '');
        if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        hoverColor = `rgba(${r}, ${g}, ${b}, 0.25)`;
      }
      root.style.setProperty('--chat-hover-color', hoverColor);

      root.style.setProperty('--chat-brightness', ((this.settings.brightness || 100) / 100).toString());
      if (this.settings.fontFamily) {
        root.style.setProperty('--chat-font-family', `'${this.settings.fontFamily}', 'Evogria', sans-serif`);
      }

      // Estilo de fuente (Negrita / Cursiva / Ambas)
      const fontType = this.settings.fontStyleType || 'bold_italic';
      let fw = '700', fs = 'normal';
      if (fontType === 'normal') { fw = '400'; fs = 'normal'; }
      else if (fontType === 'bold') { fw = '700'; fs = 'normal'; }
      else if (fontType === 'italic') { fw = '400'; fs = 'italic'; }
      else if (fontType === 'bold_italic') { fw = '800'; fs = 'italic'; }
      root.style.setProperty('--chat-font-weight', fw);
      root.style.setProperty('--chat-font-style', fs);

      // Escala del conjunto del chat
      const scale = this.settings.chatScale || 'normal';
      let fSize = '1.4vh', inputH = '40px', windowH = '250px';
      if (scale === 'small') { fSize = '1.2vh'; inputH = '34px'; windowH = '210px'; }
      else if (scale === 'normal') { fSize = '1.4vh'; inputH = '40px'; windowH = '250px'; }
      else if (scale === 'large') { fSize = '1.6vh'; inputH = '46px'; windowH = '290px'; }
      else if (scale === 'xlarge') { fSize = '1.8vh'; inputH = '52px'; windowH = '330px'; }
      root.style.setProperty('--chat-font-size', fSize);
      root.style.setProperty('--chat-input-height', inputH);
      root.style.setProperty('--chat-window-height', windowH);

      // Posición del chat en pantalla (Independiente)
      const pos = this.settings.chatPosition || 'top_left';
      let windowTop = '25px', inputTop = '285px', windowLeft = '20px', inputLeft = '20px';
      if (pos === 'top_left') { windowTop = '25px'; inputTop = '285px'; windowLeft = '20px'; inputLeft = '20px'; }
      else if (pos === 'mid_left') { windowTop = '30%'; inputTop = 'calc(30% + 260px)'; windowLeft = '20px'; inputLeft = '20px'; }
      else if (pos === 'bottom_left') { windowTop = '55%'; inputTop = 'calc(55% + 260px)'; windowLeft = '20px'; inputLeft = '20px'; }
      else if (pos === 'custom') {
        const wX = (this.settings.windowPos && this.settings.windowPos.left !== undefined) ? this.settings.windowPos.left : 20;
        const wY = (this.settings.windowPos && this.settings.windowPos.top !== undefined) ? this.settings.windowPos.top : 25;
        const iX = (this.settings.inputPos && this.settings.inputPos.left !== undefined) ? this.settings.inputPos.left : 20;
        const iY = (this.settings.inputPos && this.settings.inputPos.top !== undefined) ? this.settings.inputPos.top : 285;
        windowLeft = `${wX}px`;
        windowTop = `${wY}px`;
        inputLeft = `${iX}px`;
        inputTop = `${iY}px`;
      }
      root.style.setProperty('--chat-window-top', windowTop);
      root.style.setProperty('--chat-window-left', windowLeft);
      root.style.setProperty('--chat-input-top', inputTop);
      root.style.setProperty('--chat-input-left', inputLeft);

      if (this.settings.animatedBorders === false) {
        document.documentElement.classList.add('disable-border-beam');
      } else {
        document.documentElement.classList.remove('disable-border-beam');
      }
    },
    toggleSettings() {
      this.showSettings = !this.showSettings;
    },
    onSelectSuggestion(s) {
      if (s && s.name) {
        this.message = s.name + ' ';
        this.$nextTick(() => {
          if (this.$refs.input) {
            this.$refs.input.focus();
          }
        });
      }
    },
    ON_OPEN() {
      this.showInput = true;
      this.showWindow = true;
      if (!this.message || this.message.trim() === '') {
        this.message = '/';
      } else if (!this.message.startsWith('/')) {
        this.message = '/' + this.message;
      }
      this.$nextTick(() => {
        if (this.$refs.input) {
          this.$refs.input.focus();
          const len = this.message.length;
          try { this.$refs.input.setSelectionRange(len, len); } catch (e) {}
        }
      });
    },
    ON_MESSAGE({ message }) { 
      if (message) {
        this.messages.push(message); 
        if (this.messages.length > 100) {
          this.messages.splice(0, this.messages.length - 100);
        }
      }
    },
    ON_CLEAR() { this.messages = []; },
    ON_SUGGESTION_ADD({ suggestion }) { 
      if (suggestion && suggestion.name) {
        const exists = this.backingSuggestions.find(s => s.name === suggestion.name);
        if (!exists) {
          this.backingSuggestions.push(suggestion);
        }
      }
    },
    ON_SUGGESTIONS_SYNC({ suggestions }) {
      if (Array.isArray(suggestions)) {
        for (const sug of suggestions) {
          if (sug && sug.name) {
            const exists = this.backingSuggestions.find(s => s.name === sug.name);
            if (!exists) {
              this.backingSuggestions.push(sug);
            }
          }
        }
      }
    },
    ON_SUGGESTION_REMOVE({ name }) { 
      this.backingSuggestions = this.backingSuggestions.filter(s => s.name !== name); 
    },
    keyDown(e) {
      if (e.which === 38) { // FLECHA ARRIBA: Recuperar historial de mensajes enviados
        e.preventDefault();
        if (this.history.length > 0) {
          if (this.historyIndex === -1) {
            this.tempMessage = this.message;
            this.historyIndex = this.history.length - 1;
          } else if (this.historyIndex > 0) {
            this.historyIndex--;
          }
          this.message = this.history[this.historyIndex];
        }
      } else if (e.which === 40) { // FLECHA ABAJO: Avanzar en el historial
        e.preventDefault();
        if (this.historyIndex !== -1) {
          if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            this.message = this.history[this.historyIndex];
          } else {
            this.historyIndex = -1;
            this.message = this.tempMessage;
          }
        }
      } else if (e.which === 9) { // TECLA TAB: Autocompletar sugerencia
        e.preventDefault();
        const suggestionsComp = this.$refs.suggestions;
        if (suggestionsComp && suggestionsComp.currentSuggestions && suggestionsComp.currentSuggestions.length > 0) {
          const firstSug = suggestionsComp.currentSuggestions[0];
          if (firstSug && firstSug.name) {
            this.message = firstSug.name + ' ';
          }
        }
      }
    },
    send() {
      if (this.message !== '') {
        const trimmed = this.message.trim();
        if (trimmed !== '') {
          if (this.history.length === 0 || this.history[this.history.length - 1] !== this.message) {
            this.history.push(this.message);
            if (this.history.length > 50) this.history.shift();
          }
        }
        this.historyIndex = -1;
        this.tempMessage = '';
        post(`https://${GetParentResourceName()}/chatResult`, JSON.stringify({ message: this.message }));
        this.hideInput();
      } else {
        this.hideInput(true);
      }
    },
    hideInput(canceled = false) {
      this.showSettings = false;
      this.historyIndex = -1;
      this.tempMessage = '';
      post(`https://${GetParentResourceName()}/chatResult`, JSON.stringify({ canceled }));
      this.message = '';
      this.showInput = false;
    },
    hslToHex(h, s, l) {
      s /= 100;
      l /= 100;
      let c = (1 - Math.abs(2 * l - 1)) * s,
          x = c * (1 - Math.abs((h / 60) % 2 - 1)),
          m = l - c / 2,
          r = 0, g = 0, b = 0;
      if (0 <= h && h < 60) { r = c; g = x; b = 0; }
      else if (60 <= h && h < 120) { r = x; g = c; b = 0; }
      else if (120 <= h && h < 180) { r = 0; g = c; b = x; }
      else if (180 <= h && h < 240) { r = 0; g = x; b = c; }
      else if (240 <= h && h < 300) { r = x; g = 0; b = c; }
      else if (300 <= h && h < 360) { r = c; g = 0; b = x; }
      r = Math.round((r + m) * 255).toString(16).padStart(2, '0');
      g = Math.round((g + m) * 255).toString(16).padStart(2, '0');
      b = Math.round((b + m) * 255).toString(16).padStart(2, '0');
      return `#${r}${g}${b}`;
    }
  }
};
