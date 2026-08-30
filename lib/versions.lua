--[[ Generated with https://github.com/TypeScriptToLua/TypeScriptToLua ]]
-- Lua Library inline imports
local function __TS__StringCharAt(self, pos)
    if pos ~= pos then
        pos = 0
    end
    if pos < 0 then
        return ""
    end
    return string.sub(self, pos + 1, pos + 1)
end

local function __TS__Number(value)
    local valueType = type(value)
    if valueType == "number" then
        return value
    elseif valueType == "string" then
        local numberValue = tonumber(value)
        if numberValue then
            return numberValue
        end
        if value == "Infinity" then
            return math.huge
        end
        if value == "-Infinity" then
            return -math.huge
        end
        local stringWithoutSpaces = string.gsub(value, "%s", "")
        if stringWithoutSpaces == "" then
            return 0
        end
        return 0 / 0
    elseif valueType == "boolean" then
        return value and 1 or 0
    else
        return 0 / 0
    end
end

local function __TS__StringStartsWith(self, searchString, position)
    if position == nil or position < 0 then
        position = 0
    end
    return string.sub(self, position + 1, #searchString + position) == searchString
end

local function __TS__StringSlice(self, start, ____end)
    if start == nil or start ~= start then
        start = 0
    end
    if ____end ~= ____end then
        ____end = 0
    end
    if start >= 0 then
        start = start + 1
    end
    if ____end ~= nil and ____end < 0 then
        ____end = ____end - 1
    end
    return string.sub(self, start, ____end)
end

local function __TS__StringEndsWith(self, searchString, endPosition)
    if endPosition == nil or endPosition > #self then
        endPosition = #self
    end
    return string.sub(self, endPosition - #searchString + 1, endPosition) == searchString
end

local __TS__StringSplit
do
    local sub = string.sub
    local find = string.find
    function __TS__StringSplit(source, separator, limit)
        if limit == nil then
            limit = 4294967295
        end
        if limit == 0 then
            return {}
        end
        local result = {}
        local resultIndex = 1
        if separator == nil or separator == "" then
            for i = 1, #source do
                result[resultIndex] = sub(source, i, i)
                resultIndex = resultIndex + 1
            end
        else
            local currentPos = 1
            while resultIndex <= limit do
                local startPos, endPos = find(source, separator, currentPos, true)
                if not startPos then
                    break
                end
                result[resultIndex] = sub(source, currentPos, startPos - 1)
                resultIndex = resultIndex + 1
                currentPos = endPos + 1
            end
            if resultIndex <= limit then
                result[resultIndex] = sub(source, currentPos)
            end
        end
        return result
    end
end
-- End of Lua Library inline imports
local ____exports = {}
local function parseDigits(self, text, allowZero, label)
    if #text == 0 or #text > 1 and string.sub(text, 1, 1) == "0" then
        error(("invalid-version: " .. label) .. " must not contain leading zeroes")
    end
    do
        local index = 0
        while index < #text do
            local character = __TS__StringCharAt(text, index)
            if character < "0" or character > "9" then
                error(("invalid-version: " .. label) .. " must be numeric")
            end
            index = index + 1
        end
    end
    local value = __TS__Number(text)
    if not allowZero and value == 0 then
        error(("invalid-version: " .. label) .. " must be positive")
    end
    return value
end
local function parseChannel(self, text)
    if text == "stable" then
        return {channel = "stable", previewIndex = 0}
    end
    local channels = {"dev", "beta", "rc"}
    for ____, channel in ipairs(channels) do
        if __TS__StringStartsWith(text, channel) then
            return {
                channel = channel,
                previewIndex = parseDigits(
                    nil,
                    __TS__StringSlice(text, #channel),
                    false,
                    "preview index"
                )
            }
        end
    end
    error("unsupported-channel: " .. text)
end
function ____exports.parseVersion(self, input, allowMono)
    if allowMono == nil then
        allowMono = true
    end
    local variant = __TS__StringEndsWith(input, "_mono") and "mono" or "standard"
    if not allowMono and variant == "mono" then
        error("invalid-version: release tags cannot contain _mono")
    end
    local tag = variant == "mono" and __TS__StringSlice(input, 0, -#"_mono") or input
    local dashParts = __TS__StringSplit(tag, "-")
    if #dashParts ~= 2 then
        error("invalid-version: " .. input)
    end
    local numberParts = __TS__StringSplit(dashParts[1], ".")
    if #numberParts ~= 2 and #numberParts ~= 3 then
        error("invalid-version: " .. input)
    end
    if numberParts[1] ~= "4" then
        error("invalid-version: only Godot 4 is supported")
    end
    local minor = parseDigits(nil, numberParts[2], true, "minor version")
    local patch = #numberParts == 3 and parseDigits(nil, numberParts[3], false, "patch version") or 0
    local parsedChannel = parseChannel(nil, dashParts[2])
    return {
        canonical = input,
        tag = tag,
        variant = variant,
        channel = parsedChannel.channel,
        minor = minor,
        patch = patch,
        previewIndex = parsedChannel.previewIndex
    }
end
function ____exports.compareNumericVersion(self, left, right)
    if left.minor ~= right.minor then
        return right.minor - left.minor
    end
    if left.patch ~= right.patch then
        return right.patch - left.patch
    end
    return right.previewIndex - left.previewIndex
end
return ____exports
