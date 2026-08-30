--[[ Generated with https://github.com/TypeScriptToLua/TypeScriptToLua ]]
-- Lua Library inline imports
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
local ____versions = require("lib.versions")
local compareNumericVersion = ____versions.compareNumericVersion
local parseVersion = ____versions.parseVersion
local function parseReleaseTag(self, tag)
    do
        local function ____catch(_reason)
            return true, nil
        end
        local ____try, ____hasReturned, ____returnValue = pcall(function()
            return true, parseVersion(nil, tag, false)
        end)
        if not ____try then
            ____hasReturned, ____returnValue = ____catch(____hasReturned)
        end
        if ____hasReturned then
            return ____returnValue
        end
    end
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
            local __continue12
            repeat
                if release.draft or seen[release.tag_name] then
                    __continue12 = true
                    break
                end
                local version = parseReleaseTag(nil, release.tag_name)
                if not version then
                    __continue12 = true
                    break
                end
                local isStable = version.channel == "stable"
                if release.prerelease == isStable then
                    __continue12 = true
                    break
                end
                seen[release.tag_name] = true
                local eligible = {release = release, version = version}
                if isStable then
                    stable[#stable + 1] = eligible
                else
                    previews[#previews + 1] = eligible
                end
                __continue12 = true
            until true
            if not __continue12 then
                break
            end
        end
    end
    __TS__ArraySort(
        stable,
        function(____, left, right) return compareNumericVersion(nil, left.version, right.version) end
    )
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
        result[#result + 1] = {version = item.version.tag}
        result[#result + 1] = {version = item.version.tag .. "_mono", note = ".NET"}
    end
    return result
end
return ____exports
