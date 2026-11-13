local QBCore = exports['qb-core']:GetCoreObject()
local lastPrivateMessaged = {}

local function GetCharacterName(source)
    local Player = QBCore.Functions.GetPlayer(source)
    if Player and Player.PlayerData and Player.PlayerData.charinfo then
        return string.format('%s %s', Player.PlayerData.charinfo.firstname, Player.PlayerData.charinfo.lastname)
    end
    return GetPlayerName(source)
end

AddEventHandler('chatMessage', function(source, name, message)
	if string.sub(message, 1, 1) ~= "/" then
		local charName = GetCharacterName(source)
		local formattedMsg = string.format("OOC - %s (%s): %s", charName, source, message)
		TriggerClientEvent('zyra_chat:sendProximityMessage', -1, source, formattedMsg, { 128, 128, 128 })
	end
	CancelEvent()
end)

QBCore.Commands.Add('me', _U('me_help'), {{name = _U('me_param_name'), help = _U('me_param_help')}}, false, function(source, args)
	if source == 0 then return end
	local msg = table.concat(args, ' ')
	if msg == '' then return end
	local charName = GetCharacterName(source)
	TriggerClientEvent('zyra_chat:sendProximityMessage', -1, source, string.format("ME - %s (%s) %s", charName, source, msg), { 255, 0, 50 })
end)

QBCore.Commands.Add('do', _U('do_help'), {{name = _U('do_param_name'), help = _U('do_param_help')}}, false, function(source, args)
	if source == 0 then return end
	local msg = table.concat(args, ' ')
	if msg == '' then return end
	local charName = GetCharacterName(source)
	TriggerClientEvent('zyra_chat:sendProximityMessage', -1, source, string.format("DO - %s (%s) %s", charName, source, msg), { 0, 136, 255 })
end)

QBCore.Commands.Add('intentar', _U('try_help'), {{name = _U('try_param_name'), help = _U('try_param_help')}}, false, function(source, args)
	if source == 0 then return end
	local msg = table.concat(args, ' ')
	if msg == '' then return end
	local charName = GetCharacterName(source)
	local exito = math.random(1, 2) == 1
	local resStr = exito and _U('try_success') or _U('try_fail')
	TriggerClientEvent('zyra_chat:sendProximityMessage', -1, source, string.format("%s - %s (%s) %s %s %s", _U('try_title'), charName, source, _U('try_attempts'), msg, resStr), { 255, 165, 0 })
end)

QBCore.Commands.Add('yo', _U('yo_help'), {{name = _U('yo_param_name'), help = _U('yo_param_help')}}, false, function(source, args)
	if source == 0 then return end
	local msg = table.concat(args, ' ')
	if msg == '' then return end
	local charName = GetCharacterName(source)
	TriggerClientEvent('zyra_chat:sendProximityMessage', -1, source, string.format("YO - %s (%s): %s", charName, source, msg), { 155, 89, 182 })
end)

QBCore.Commands.Add('estado', _U('estado_help'), {{name = _U('estado_param_name'), help = _U('estado_param_help')}}, false, function(source, args)
	if source == 0 then return end
	local msg = table.concat(args, ' ')
	if msg == '' then return end
	local charName = GetCharacterName(source)
	TriggerClientEvent('zyra_chat:sendProximityMessage', -1, source, string.format("ESTADO - %s (%s): %s", charName, source, msg), { 52, 152, 219 })
end)

QBCore.Commands.Add('dados', _U('dados_help'), {}, false, function(source, args)
	if source == 0 then return end
	local dadoResult = math.random(1, 10)
	TriggerClientEvent('chat:addMessage', source, { args = { string.format(_U('dados_result'), dadoResult) }, color = { 204, 0, 204 } })
end)

QBCore.Commands.Add('suerte', _U('suerte_help'), {}, false, function(source, args)
	if source == 0 then return end
	local charName = GetCharacterName(source)
	local exito = math.random(1, 2) == 1
	local resStr = exito and _U('suerte_good') or _U('suerte_bad')
	TriggerClientEvent('zyra_chat:sendProximityMessage', -1, source, string.format("%s - %s (%s): %s", _U('suerte_title'), charName, source, resStr), { 46, 204, 113 })
end)

local function handleOOC(source, args)
	if source == 0 then return end
	local msg = table.concat(args, ' ')
	if msg == '' then return end
	local charName = GetCharacterName(source)
	TriggerClientEvent('zyra_chat:sendProximityMessage', -1, source, string.format("OOC - %s (%s): %s", charName, source, msg), { 128, 128, 128 })
end

QBCore.Commands.Add('ooc', _U('ooc_help'), {{name = _U('ooc_param_name'), help = _U('ooc_param_help')}}, false, handleOOC)
QBCore.Commands.Add('b', _U('ooc_help'), {{name = _U('ooc_param_name'), help = _U('ooc_param_help')}}, false, handleOOC)

QBCore.Commands.Add('twt', _U('twt_help'), {{name = _U('twt_param_name'), help = _U('twt_param_help')}}, false, function(source, args)
	if source == 0 then return end
	local msg = table.concat(args, ' ')
	if msg == '' then return end
	local charName = GetCharacterName(source)
	TriggerClientEvent('zyra_chat:sendProximityMessage', -1, source, string.format("TWT - %s (%s): %s", charName, source, msg), { 26, 86, 219 })
end)

QBCore.Commands.Add('anontwt', _U('anontwt_help'), {{name = _U('anontwt_param_name'), help = _U('anontwt_param_help')}}, false, function(source, args)
	if source == 0 then return end
	local msg = table.concat(args, ' ')
	if msg == '' then return end
	TriggerClientEvent('zyra_chat:sendProximityMessage', -1, source, string.format("ANONTWT: %s", msg), { 26, 86, 219 })
end)

QBCore.Commands.Add('t', _U('t_help'), {{name = _U('t_param_name'), help = _U('t_param_help')}}, false, function(source, args)
	if source == 0 then return end
	local msg = table.concat(args, ' ')
	if msg == '' then return end
	local charName = GetCharacterName(source)
	TriggerClientEvent('zyra_chat:sendProximityMessage', -1, source, string.format("%s %s: %s", charName, _U('says'), msg), { 255, 255, 255 })
end)

QBCore.Commands.Add('g', _U('g_help'), {{name = _U('g_param_name'), help = _U('g_param_help')}}, false, function(source, args)
	if source == 0 then return end
	local msg = table.concat(args, ' ')
	if msg == '' then return end
	local charName = GetCharacterName(source)
	TriggerClientEvent('zyra_chat:sendProximityMessage', -1, source, string.format("%s %s: %s!", charName, _U('shouts'), msg), { 255, 255, 255 })
end)

QBCore.Commands.Add('s', _U('s_help'), {{name = _U('s_param_name'), help = _U('s_param_help')}}, false, function(source, args)
	if source == 0 then return end
	local msg = table.concat(args, ' ')
	if msg == '' then return end
	local charName = GetCharacterName(source)
	TriggerClientEvent('zyra_chat:sendProximityMessage', -1, source, string.format("%s %s: %s", charName, _U('whispers'), msg), { 200, 200, 200 })
end)

local function handlePrivateMessage(source, args)
	if source == 0 then return end
	local targetId = tonumber(args[1])
	if targetId and args[2] then
		local msg = table.concat(args, ' ', 2)
		local target = QBCore.Functions.GetPlayer(targetId)
		if target then
			lastPrivateMessaged[targetId] = source
			lastPrivateMessaged[source] = targetId
			local senderName = GetPlayerName(source)
			local targetName = GetPlayerName(targetId)
			TriggerClientEvent('chat:addMessage', targetId, { args = { string.format(_U('pm_from'), senderName, source, msg) }, color = { 0, 140, 19 } })
			TriggerClientEvent('chat:addMessage', source, { args = { string.format(_U('pm_to'), targetName, targetId, msg) }, color = { 0, 140, 19 } })
		else
			TriggerClientEvent('QBCore:Notify', source, _U('player_offline'), "error")
		end
	end
end

QBCore.Commands.Add('msg', _U('pm_help'), {{name = _U('pm_id_name'), help = _U('pm_id_help')}, {name = _U('pm_msg_name'), help = _U('pm_msg_help')}}, false, handlePrivateMessage)
QBCore.Commands.Add('pm', _U('pm_help'), {{name = _U('pm_id_name'), help = _U('pm_id_help')}, {name = _U('pm_msg_name'), help = _U('pm_msg_help')}}, false, handlePrivateMessage)

QBCore.Commands.Add('r', _U('r_help'), {{name = _U('pm_msg_name'), help = _U('pm_msg_help')}}, false, function(source, args)
	if source == 0 then return end
	local lastId = lastPrivateMessaged[source]
	if lastId then
		local msg = table.concat(args, ' ')
		if msg == '' then return end
		local target = QBCore.Functions.GetPlayer(lastId)
		if target then
			local senderName = GetPlayerName(source)
			local targetName = GetPlayerName(lastId)
			TriggerClientEvent('chat:addMessage', lastId, { args = { string.format(_U('pm_from'), senderName, source, msg) }, color = { 0, 140, 19 } })
			TriggerClientEvent('chat:addMessage', source, { args = { string.format(_U('pm_to'), targetName, lastId, msg) }, color = { 0, 140, 19 } })
		else
			TriggerClientEvent('QBCore:Notify', source, _U('player_offline'), "error")
		end
	end
end)

QBCore.Commands.Add('ayuda', _U('ayuda_help'), {{name = _U('ayuda_param_name'), help = _U('ayuda_param_help')}}, false, function(source, args)
	if source == 0 then return end
	local msg = table.concat(args, ' ')
	local charName = GetCharacterName(source)
	TriggerClientEvent('chat:addMessage', -1, { args = { string.format("%s - %s (%s) %s", _U('ayuda_title'), charName, source, msg) }, color = { 255, 102, 0 } })
end)

QBCore.Commands.Add('reportar', _U('reportar_help'), {{name = _U('reportar_param_name'), help = _U('reportar_param_help')}}, false, function(source, args)
	if source == 0 then return end
	local msg = table.concat(args, ' ')
	local charName = GetCharacterName(source)
	TriggerClientEvent('chat:addMessage', source, { args = { string.format("%s - %s (%s) %s", _U('reportar_title'), charName, source, msg) }, color = { 231, 76, 60 } })
end)

QBCore.Commands.Add('id', _U('id_help'), {}, false, function(source, args)
	if source == 0 then return end
	TriggerClientEvent('chat:addMessage', source, { args = { string.format(_U('id_response'), source) }, color = { 255, 204, 0 } })
end)

local function sendPoliceAlert(source, title, msg)
	if source == 0 then return end
	if not msg or msg == '' then return end

	local Players = QBCore.Functions.GetQBPlayers()
	for _, v in pairs(Players) do
		if v and v.PlayerData and v.PlayerData.job and (v.PlayerData.job.name == "police" or v.PlayerData.job.type == "leo") and v.PlayerData.job.onduty then
			TriggerClientEvent('chat:addMessage', v.PlayerData.source, {
				args = { string.format("%s: %s", title, msg) },
				color = { 255, 50, 50 }
			})
		end
	end

	TriggerClientEvent('chat:addMessage', source, {
		args = { string.format("OOC - %s", _U('aviso_policia_confirmacion')) },
		color = { 128, 128, 128 }
	})
end

QBCore.Commands.Add('entorno', _U('entorno_help'), {{name = _U('entorno_param_name'), help = _U('entorno_param_help')}}, false, function(source, args)
	local msg = table.concat(args, ' ')
	sendPoliceAlert(source, 'ENTORNO', msg)
end)

QBCore.Commands.Add('forzar', _U('forzar_help'), {{name = _U('forzar_param_name'), help = _U('forzar_param_help')}}, false, function(source, args)
	local msg = table.concat(args, ' ')
	sendPoliceAlert(source, 'FORZAR', msg)
end)
