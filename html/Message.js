Vue.component('message', {
  template: '#message_template',
  props: ['args', 'msgStyle'],
  computed: {
    textEscaped() {
      let str = this.args ? this.args.join(' ') : '';
      if (!str) return '';

      const isStyle2 = (this.msgStyle === 'style2');

      let borderColor = 'var(--chat-theme-color, #0084ff)';

      if (str.startsWith('ME -') || str.startsWith('[ME]')) borderColor = '#ff2a2a';
      else if (str.startsWith('DO -') || str.startsWith('[DO]')) borderColor = '#00a2ff';
      else if (str.startsWith('INTENTAR -') || str.startsWith('[TRY]')) borderColor = '#f59e0b';
      else if (str.startsWith('YO -')) borderColor = '#a855f7';
      else if (str.startsWith('ESTADO -')) borderColor = '#64748b';
      else if (str.startsWith('OOC') || str.startsWith('[OOC]') || str.startsWith('[OOP]')) borderColor = '#38bdf8';
      else if (str.startsWith('DADOS -') || str.startsWith('[DICES]')) borderColor = '#c026d3';
      else if (str.startsWith('SUERTE -')) borderColor = '#10b981';
      else if (str.startsWith('PEDIRID') || str.startsWith('[Request ID]')) borderColor = '#ef4444';
      else if (str.startsWith('AYUDA -') || str.startsWith('DUDA -')) borderColor = '#ff6a00';
      else if (str.startsWith('REPORTAR -') || str.startsWith('BUG -')) borderColor = '#ef4444';
      else if (str.startsWith('[3GS Chat]')) borderColor = '#0084ff';
      else if (str.startsWith('[Birdy]') || str.startsWith('TWT -') || str.startsWith('ANONTWT:')) borderColor = '#0284c7';

      let formattedText = str;

      if (!isStyle2) {
        // ESTILO 1: Reemplazar etiquetas entre corchetes [TAG] y prefijos por Badges
        formattedText = formattedText.replace(/\[([^\]]+)\]/g, (match, tagText) => {
          let tagLower = tagText.toLowerCase().trim();
          let badgeClass = 'badge-generic';
          if (tagLower === 'dices' || tagLower === 'dados') badgeClass = 'badge-dices';
          else if (tagLower === 'try' || tagLower === 'intentar') badgeClass = 'badge-try';
          else if (tagLower === 'oop' || tagLower === 'ooc') badgeClass = 'badge-ooc';
          else if (tagLower === 'request id' || tagLower === 'id') badgeClass = 'badge-request';
          else if (tagLower === 'birdy' || tagLower === 'twt') badgeClass = 'badge-birdy';
          else if (tagLower === '3gs chat') badgeClass = 'badge-3gs';
          else if (tagLower === 'info') badgeClass = 'badge-info';
          else if (tagLower.startsWith('id ')) badgeClass = 'badge-id';
          else if (tagLower.startsWith('@')) badgeClass = 'badge-mention';
          else if (tagLower === 'gsubi') badgeClass = 'badge-gsubi';

          return `<span class="chat-badge ${badgeClass}">${tagText}</span>`;
        });

        const prefixMap = [
          { prefix: 'ME -', tag: 'ME', class: 'badge-me' },
          { prefix: 'DO -', tag: 'DO', class: 'badge-do' },
          { prefix: 'INTENTAR -', tag: 'TRY', class: 'badge-try' },
          { prefix: 'OOC -', tag: 'OOC', class: 'badge-ooc' },
          { prefix: 'DADOS -', tag: 'DICES', class: 'badge-dices' },
          { prefix: 'SUERTE -', tag: 'LUCK', class: 'badge-suerte' },
          { prefix: 'TWT -', tag: '<i class="fab fa-twitter" style="margin-right:3px;"></i> Twitter', class: 'badge-birdy' },
          { prefix: 'ANONTWT:', tag: '<i class="fas fa-user-secret" style="margin-right:3px;"></i> AnonTWT', class: 'badge-birdy' },
          { prefix: 'REPORTAR -', tag: 'REPORT', class: 'badge-request' },
          { prefix: 'AYUDA -', tag: 'HELP', class: 'badge-info' }
        ];

        for (let p of prefixMap) {
          if (formattedText.startsWith(p.prefix)) {
            formattedText = `<span class="chat-badge ${p.class}">${p.tag}</span> ` + formattedText.slice(p.prefix.length);
            break;
          }
        }
      } else {
        if (formattedText.startsWith('TWT -')) {
          formattedText = '<i class="fab fa-twitter" style="margin-right:4px; color:#1da1f2;"></i>' + formattedText;
        } else if (formattedText.startsWith('ANONTWT:')) {
          formattedText = '<i class="fas fa-user-secret" style="margin-right:4px; color:#1da1f2;"></i>' + formattedText;
        }
      }

      // Resaltado de resultados (worked out well. / went wrong.)
      formattedText = formattedText.replace(/worked out well\./gi, '<span class="text-success">worked out well.</span>');
      formattedText = formattedText.replace(/went wrong\./gi, '<span class="text-fail">went wrong.</span>');

      const cardClass = isStyle2 ? 'chat-card chat-card-style2' : 'chat-card';

      return `<div class="${cardClass}" style="border-left: 4px solid ${borderColor}; color: #ffffff;">${formattedText}</div>`;
    }
  }
});
