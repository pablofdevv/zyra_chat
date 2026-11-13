fx_version 'cerulean'
game 'gta5'

author 'Zyra Chat'
description 'Sistema de Chat Roleplay - Posicionamiento Pacific Standard & Letras Blancas'
version '1.0.6'

ui_page 'html/index.html'

client_scripts {
    'locales/zyra.lua',
    'configs/config.lua',
    'clientside/client_zyrachat.lua',
    'clientside/client_commands_zyrachat.lua'
}

server_scripts {
    'locales/zyra.lua',
    'configs/config.lua',
    'serverside/server_zyrachat.lua',
    'serverside/server_commands_zyrachat.lua'
}

files {
    'html/index.html',
    'html/index.css',
    'html/config.js',
    'html/config.default.js',
    'html/Message.js',
    'html/Suggestions.js',
    'html/Settings.js',
    'html/App.js',
    'html/pop.ogg',
    'html/fonts/Evogria.otf',
    'html/fonts/Evogria_italic.otf'
}

dependencies {
    'qb-core'
}
