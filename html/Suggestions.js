Vue.component('suggestions', {
  template: '#suggestions_template',
  props: ['message', 'suggestions'],
  computed: {
    currentSuggestions() {
      if (!this.message || this.message === '') return [];
      return this.suggestions.filter(s => s.name && s.name.toLowerCase().startsWith(this.message.toLowerCase())).slice(0, 5);
    }
  },
  methods: {
    selectSuggestion(s) {
      this.$emit('select', s);
    },
    getVariantClass(name) {
      if (!name) return 'shimmer-theme';
      const cmd = name.toLowerCase();
      if (cmd.startsWith('/me')) return 'shimmer-pink';
      if (cmd.startsWith('/do')) return 'shimmer-blue';
      if (cmd.startsWith('/intentar') || cmd.startsWith('/try')) return 'shimmer-amber';
      if (cmd.startsWith('/ooc') || cmd.startsWith('/b')) return 'shimmer-purple';
      if (cmd.startsWith('/ayuda') || cmd.startsWith('/help')) return 'shimmer-emerald';
      if (cmd.startsWith('/report') || cmd.startsWith('/bug')) return 'shimmer-red';
      if (cmd.startsWith('/twt') || cmd.startsWith('/anontwt')) return 'shimmer-sky';
      return 'shimmer-theme';
    }
  }
});
