Vue.component('color-wheel-picker', {
  template: `
    <div class="color-wheel-container">
      <div class="color-wheel-wrapper" ref="wrapper" @mousedown="startDrag" @touchstart.prevent="startDrag">
        <canvas ref="canvas" width="180" height="180" class="color-wheel-canvas"></canvas>
        <div class="color-wheel-handle" :style="handleStyle"></div>
      </div>
      <div class="color-wheel-footer">
        <div class="wheel-color-dot" :style="{ backgroundColor: value }"></div>
        <span class="wheel-hash">#</span>
        <input type="text" :value="hexOnly" @input="onHexInput" class="wheel-hex-input" maxlength="6" spellcheck="false">
      </div>
    </div>
  `,
  props: {
    value: { type: String, default: '#FFFFFF' }
  },
  data() {
    return {
      isDragging: false,
      handleX: 90,
      handleY: 90
    };
  },
  computed: {
    hexOnly() {
      return (this.value || '#FFFFFF').replace('#', '').toUpperCase();
    },
    handleStyle() {
      return {
        left: `${this.handleX}px`,
        top: `${this.handleY}px`,
        backgroundColor: this.value
      };
    }
  },
  mounted() {
    this.$nextTick(() => {
      setTimeout(() => {
        this.drawWheel();
        this.updateHandleFromColor(this.value);
      }, 50);
    });
  },
  watch: {
    value(newVal) {
      if (!this.isDragging) {
        this.updateHandleFromColor(newVal);
      }
    }
  },
  methods: {
    drawWheel() {
      const canvas = this.$refs.canvas;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const width = canvas.width;
      const height = canvas.height;
      const radius = width / 2;
      ctx.clearRect(0, 0, width, height);

      // Dibujar Rueda HSL
      for (let angle = 0; angle < 360; angle += 1) {
        const startAngle = (angle - 1.5) * Math.PI / 180;
        const endAngle = (angle + 1.5) * Math.PI / 180;
        ctx.beginPath();
        ctx.moveTo(radius, radius);
        ctx.arc(radius, radius, radius - 4, startAngle, endAngle);
        ctx.closePath();

        const gradient = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius - 4);
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(1, `hsl(${angle}, 100%, 50%)`);
        ctx.fillStyle = gradient;
        ctx.fill();
      }

      // Anillo Exterior
      ctx.beginPath();
      ctx.arc(radius, radius, radius - 2, 0, Math.PI * 2);
      ctx.strokeStyle = '#27272a';
      ctx.lineWidth = 3;
      ctx.stroke();
    },
    startDrag(e) {
      this.isDragging = true;
      this.onDrag(e);
      window.addEventListener('mousemove', this.onDrag);
      window.addEventListener('mouseup', this.stopDrag);
      window.addEventListener('touchmove', this.onDrag);
      window.addEventListener('touchend', this.stopDrag);
    },
    onDrag(e) {
      if (!this.isDragging) return;
      const canvas = this.$refs.canvas;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const dx = x - centerX;
      const dy = y - centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const maxRadius = (rect.width / 2) - 6;
      const clampedDistance = Math.min(distance, maxRadius);
      const angle = Math.atan2(dy, dx);

      this.handleX = centerX + Math.cos(angle) * clampedDistance;
      this.handleY = centerY + Math.sin(angle) * clampedDistance;

      let deg = angle * (180 / Math.PI);
      if (deg < 0) deg += 360;

      const sat = (clampedDistance / maxRadius) * 100;
      const hexColor = this.hslToHex(deg, sat, 50);
      this.$emit('input', hexColor);
    },
    stopDrag() {
      if (this.isDragging) {
        this.isDragging = false;
        window.removeEventListener('mousemove', this.onDrag);
        window.removeEventListener('mouseup', this.stopDrag);
        window.removeEventListener('touchmove', this.onDrag);
        window.removeEventListener('touchend', this.stopDrag);
      }
    },
    updateHandleFromColor(hex) {
      if (!hex) return;
      const { h, s } = this.hexToHsl(hex);
      const canvas = this.$refs.canvas;
      if (!canvas) return;
      const radius = (canvas.width / 2) - 6;
      const rad = h * (Math.PI / 180);
      const dist = (s / 100) * radius;
      this.handleX = (canvas.width / 2) + Math.cos(rad) * dist;
      this.handleY = (canvas.height / 2) + Math.sin(rad) * dist;
    },
    onHexInput(e) {
      let val = e.target.value.trim().toUpperCase();
      if (/^[0-9A-F]{6}$/.test(val)) {
        this.$emit('input', '#' + val);
      }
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
    },
    hexToHsl(hex) {
      let c = (hex || '#FFFFFF').replace('#', '');
      if (c.length === 3) c = c.split('').map(x => x + x).join('');
      let r = parseInt(c.substring(0, 2), 16) / 255;
      let g = parseInt(c.substring(2, 4), 16) / 255;
      let b = parseInt(c.substring(4, 6), 16) / 255;
      let max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h = 0, s = 0, l = (max + min) / 2;
      if (max !== min) {
        let d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }
      return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
    }
  }
});
