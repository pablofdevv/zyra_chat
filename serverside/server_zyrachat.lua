RegisterNetEvent('_chat:messageEntered')
AddEventHandler('_chat:messageEntered', function(author, color, message)
    if not message or message == '' then return end
    TriggerEvent('chatMessage', source, author, message)
end)
