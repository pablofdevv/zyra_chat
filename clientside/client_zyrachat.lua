local chatInputActive = false
local chatInputActivating = false
local chatHidden = true
local chatLoaded = false

RegisterNetEvent('chatMessage')
RegisterNetEvent('chat:addTemplate')
RegisterNetEvent('chat:addMessage')
RegisterNetEvent('chat:addSuggestion')
RegisterNetEvent('chat:addSuggestions')
RegisterNetEvent('chat:removeSuggestion')
RegisterNetEvent('chat:clear')

AddEventHandler('chatMessage', function(author, color, text)
  local args = { text }
  if author ~= "" then table.insert(args, 1, author) end
  SendNUIMessage({ type = 'ON_MESSAGE', message = { color = color, multiline = true, args = args } })
end)

AddEventHandler('chat:addMessage', function(message)
  SendNUIMessage({ type = 'ON_MESSAGE', message = message })
end)

AddEventHandler('chat:addSuggestion', function(name, help, params)
  SendNUIMessage({ type = 'ON_SUGGESTION_ADD', suggestion = { name = name, help = help, params = params or nil } })
end)

AddEventHandler('chat:addSuggestions', function(suggestions)
  for _, suggestion in ipairs(suggestions) do
    SendNUIMessage({ type = 'ON_SUGGESTION_ADD', suggestion = suggestion })
  end
end)

AddEventHandler('chat:removeSuggestion', function(name)
  SendNUIMessage({ type = 'ON_SUGGESTION_REMOVE', name = name })
end)

AddEventHandler('chat:clear', function(name)
  SendNUIMessage({ type = 'ON_CLEAR' })
end)

RegisterCommand('openchat', function()
  if not chatInputActive then
    chatInputActive = true
    chatInputActivating = true

    local registeredCmds = GetRegisteredCommands()
    local suggestionsList = {}
    if registeredCmds then
      for _, cmd in ipairs(registeredCmds) do
        if cmd.name then
          table.insert(suggestionsList, {
            name = '/' .. cmd.name,
            help = 'Comando registrado (' .. cmd.name .. ')'
          })
        end
      end
    end

    SendNUIMessage({
      type = 'ON_SUGGESTIONS_SYNC',
      suggestions = suggestionsList
    })

    SendNUIMessage({ type = 'ON_OPEN' })
  end
end, false)

RegisterKeyMapping('openchat', 'Abrir Chat / Open Chat', 'keyboard', 'T')

RegisterNUICallback('chatResult', function(data, cb)
  chatInputActive = false
  chatInputActivating = false
  SetNuiFocus(false, false)

  if not data.canceled and data.message and data.message ~= '' then
    if data.message:sub(1, 1) == '/' then
      ExecuteCommand(data.message:sub(2))
    else
      TriggerServerEvent('_chat:messageEntered', GetPlayerName(PlayerId()), { 255, 255, 255 }, data.message)
    end
  end
  cb('ok')
end)

RegisterNUICallback('loaded', function(data, cb)
  TriggerServerEvent('chat:init')
  chatLoaded = true
  cb('ok')
end)

RegisterNUICallback('openKeybindings', function(data, cb)
  ActivateFrontendMenu(GetHashKey('FE_MENU_ISSUES'), false, -1)
  cb('ok')
end)

CreateThread(function()
  SetTextChatEnabled(false)
  SetNuiFocus(false, false)

  while true do
    Wait(0)
    if chatInputActivating then
      SetNuiFocus(true, true)
      chatInputActivating = false
    end
  end
end)
