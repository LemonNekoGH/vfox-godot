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

local function __TS__ArraySort(self, compareFn)
    if compareFn ~= nil then
        table.sort(
            self,
            function(a, b) return compareFn(nil, a, b) < 0 end
        )
    else
        table.sort(self)
    end
    return self
end

local function __TS__CountVarargs(...)
    return select("#", ...)
end

local function __TS__SparseArrayNew(...)
    local sparseArray = {...}
    sparseArray.sparseLength = __TS__CountVarargs(...)
    return sparseArray
end

local function __TS__SparseArrayPush(sparseArray, ...)
    local args = {...}
    local argsLen = __TS__CountVarargs(...)
    local listLen = sparseArray.sparseLength
    for i = 1, argsLen do
        sparseArray[listLen + i] = args[i]
    end
    sparseArray.sparseLength = listLen + argsLen
end

local function __TS__SparseArraySpread(sparseArray)
    local _unpack = unpack or table.unpack
    return _unpack(sparseArray, 1, sparseArray.sparseLength)
end
-- End of Lua Library inline imports
local ____exports = {}
local function isCanonicalNumber(self, value, allowZero)
    if #value == 0 or #value > 1 and string.sub(value, 1, 1) == "0" then
        return false
    end
    do
        local index = 0
        while index < #value do
            local character = __TS__StringCharAt(value, index)
            if character < "0" or character > "9" then
                return false
            end
            index = index + 1
        end
    end
    return allowZero or value ~= "0"
end
local function releaseChannel(self, tag)
    local parts = __TS__StringSplit(tag, "-")
    if #parts ~= 2 then
        return nil
    end
    local numbers = __TS__StringSplit(parts[1], ".")
    if #numbers ~= 2 and #numbers ~= 3 or numbers[1] ~= "4" or not isCanonicalNumber(nil, numbers[2], true) or #numbers == 3 and not isCanonicalNumber(nil, numbers[3], false) then
        return nil
    end
    if parts[2] == "stable" then
        return "stable"
    end
    for ____, preview in ipairs({"dev", "beta", "rc"}) do
        if __TS__StringStartsWith(parts[2], preview) and isCanonicalNumber(
            nil,
            __TS__StringSlice(parts[2], #preview),
            false
        ) then
            return "preview"
        end
    end
    return nil
end
function ____exports.releasePageUrl(self, page)
    return "https://api.github.com/repos/godotengine/godot-builds/releases?per_page=100&page=" .. tostring(page)
end
function ____exports.discoverReleases(self, fetchPage)
    local releases = {}
    do
        local page = 1
        while true do
            local current = fetchPage(nil, page)
            if #current == 0 then
                break
            end
            for ____, release in ipairs(current) do
                releases[#releases + 1] = release
            end
            page = page + 1
        end
    end
    local seen = {}
    local stable = {}
    local previews = {}
    for ____, release in ipairs(releases) do
        do
            local __continue21
            repeat
                if release.draft or seen[release.tag_name] then
                    __continue21 = true
                    break
                end
                local channel = releaseChannel(nil, release.tag_name)
                if not channel then
                    __continue21 = true
                    break
                end
                local isStable = channel == "stable"
                if release.prerelease == isStable then
                    __continue21 = true
                    break
                end
                seen[release.tag_name] = true
                local eligible = {release = release, tag = release.tag_name}
                if isStable then
                    stable[#stable + 1] = eligible
                else
                    previews[#previews + 1] = eligible
                end
                __continue21 = true
            until true
            if not __continue21 then
                break
            end
        end
    end
    __TS__ArraySort(
        previews,
        function(____, left, right)
            if left.release.published_at ~= right.release.published_at then
                return left.release.published_at > right.release.published_at and -1 or 1
            end
            if left.release.tag_name == right.release.tag_name then
                return 0
            end
            return left.release.tag_name > right.release.tag_name and -1 or 1
        end
    )
    local result = {}
    local ____array_0 = __TS__SparseArrayNew(unpack(stable))
    __TS__SparseArrayPush(
        ____array_0,
        unpack(previews)
    )
    for ____, item in ipairs({__TS__SparseArraySpread(____array_0)}) do
        result[#result + 1] = {version = item.tag}
        result[#result + 1] = {version = item.tag .. "_mono", note = ".NET"}
    end
    return result
end
return ____exports
