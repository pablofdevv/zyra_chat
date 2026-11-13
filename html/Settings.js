Vue.component('personalizacion-modal', {
    template: '#personalizacion_template',
    props: {
        initialSettings: {
            type: Object,
            default: () => ({
                brightness: 100,
                language: 'es',
                fontFamily: 'Evogria Italic',
                texture: 'scanlines',
                themeColor: '#0084ff',
                titleSize: 'standard',
                fontWeight: 'bold',
                headerAlign: 'left',
                headerBorder: 'solid',
                subtitleStyle: 'show',
                cardShadow: 'neon',
                iconSize: 'normal',
                chatOpacity: 92
            })
        }
    },
    data() {
        return {
            localSettings: JSON.parse(JSON.stringify(this.initialSettings)),
            colorOptions: [
                '#ffffff', '#00f0ff', '#ff007f', '#ff003c', '#ffb703',
                '#00ff66', '#ff80bf', '#9d4edd', '#c0c0c0', '#39ff14'
            ]
        };
    },
    watch: {
        initialSettings: {
            deep: true,
            handler(val) {
                this.localSettings = JSON.parse(JSON.stringify(val));
            }
        }
    },
    methods: {
        close() {
            this.$emit('close');
        },
        save() {
            localStorage.setItem('zyra_chat_settings', JSON.stringify(this.localSettings));
            this.$emit('save', JSON.parse(JSON.stringify(this.localSettings)));
            this.close();
        },
        resetDefaults() {
            this.localSettings = {
                brightness: 100,
                language: 'es',
                fontFamily: 'Evogria Italic',
                texture: 'scanlines',
                themeColor: '#0084ff',
                titleSize: 'standard',
                fontWeight: 'bold',
                headerAlign: 'left',
                headerBorder: 'solid',
                subtitleStyle: 'show',
                cardShadow: 'neon',
                iconSize: 'normal',
                chatOpacity: 92
            };
            this.save();
        },
        selectColor(color) {
            this.localSettings.themeColor = color;
        }
    }
});
