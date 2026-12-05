local function safeString(value, maxLength)
    if value == nil then return nil end
    local text = tostring(value)
    if #text > maxLength then text = text:sub(1, maxLength) end
    return text
end

-- Server-side only. Do not expose Config.ServerToken to client scripts.
local function sendSyroLog(data)
    if not Config.Enabled then return end
    local payload = {
        category = safeString(data.category or 'general', 32),
        action = safeString(data.action or 'event', 64),
        actorName = safeString(data.actorName or 'Server', 80),
        actorId = safeString(data.actorId, 64),
        targetName = safeString(data.targetName, 80),
        targetId = safeString(data.targetId, 64),
        details = safeString(data.details, 2000)
    }

    PerformHttpRequest(
        Config.ApiUrl .. '/api/fivem/log',
        function(statusCode, body, headers)
            if statusCode ~= 201 then
                print(('[SYRO LOGS] API request failed: HTTP %s'):format(statusCode))
            end
        end,
        'POST',
        json.encode(payload),
        {
            ['Content-Type'] = 'application/json',
            ['x-syro-token'] = Config.ServerToken
        }
    )
end

-- Export for server-side admin resources:
-- exports['syro_logs']:Log({ category='staff', action='kick', actorName='Admin', targetName='Player', details='Reason' })
exports('Log', sendSyroLog)

-- Example server event for trusted server resources only.
RegisterNetEvent('syro_logs:server:log', function(data)
    -- Only server resources should trigger this event. Do not expose it through a client event.
    if source ~= 0 then return end
    if type(data) ~= 'table' then return end
    sendSyroLog(data)
end)

print('^2[SYRO LOGS] Resource loaded.^7')
