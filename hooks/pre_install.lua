--[[ Generated with https://github.com/TypeScriptToLua/TypeScriptToLua ]]
local ____exports = {}
local http = require("http")
local json = require("json")
local ____manifest = require("lib.manifest")
local manifestUrl = ____manifest.manifestUrl
local resolveManifestAsset = ____manifest.resolveManifestAsset
local ____platforms = require("lib.platforms")
local buildFilename = ____platforms.buildFilename
local resolvePlatform = ____platforms.resolvePlatform
local ____versions = require("lib.versions")
local resolveVersion = ____versions.resolveVersion
PLUGIN.PreInstall = function(self, ctx)
    local version = resolveVersion(nil, ctx.version)
    local platform = resolvePlatform(nil, RUNTIME.osType, RUNTIME.archType)
    local filename = buildFilename(nil, version, platform)
    local url = manifestUrl(nil, version.tag)
    local response = http.get({url = url})
    if response.status_code ~= 200 then
        error((("Godot manifest request failed with HTTP " .. tostring(response.status_code)) .. ": ") .. url)
    end
    local manifest = json.decode(response.body)
    return resolveManifestAsset(
        nil,
        version,
        platform,
        filename,
        manifest
    )
end
return ____exports
