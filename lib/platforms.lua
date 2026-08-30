--[[ Generated with https://github.com/TypeScriptToLua/TypeScriptToLua ]]
local ____exports = {}
local ARCHITECTURES = {linux = {amd64 = "x86_64", ["386"] = "x86_32", arm64 = "arm64", arm = "arm32"}, darwin = {amd64 = "universal", arm64 = "universal"}, windows = {amd64 = "win64", ["386"] = "win32", arm64 = "windows_arm64"}}
function ____exports.resolvePlatform(self, os, arch)
    if os ~= "linux" and os ~= "darwin" and os ~= "windows" then
        error("unsupported-platform: " .. os)
    end
    local assetArch = ARCHITECTURES[os][arch]
    if not assetArch then
        error((("unsupported-architecture: " .. os) .. "/") .. arch)
    end
    return {os = os, arch = arch, assetArch = assetArch}
end
local function platformTail(self, platform, variant)
    if platform.os == "darwin" then
        return "_macos.universal.zip"
    end
    if platform.os == "linux" then
        local separator = variant == "mono" and "_" or "."
        return (("_linux" .. separator) .. platform.assetArch) .. ".zip"
    end
    local executable = variant == "standard" and ".exe" or ""
    return (("_" .. platform.assetArch) .. executable) .. ".zip"
end
function ____exports.buildFilename(self, version, platform)
    return ("Godot_v" .. version.canonical) .. platformTail(nil, platform, version.variant)
end
return ____exports
