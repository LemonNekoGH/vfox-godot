--[[ Generated with https://github.com/TypeScriptToLua/TypeScriptToLua ]]
local ____exports = {}
local ____platforms = require("lib.platforms")
local resolvePlatform = ____platforms.resolvePlatform
local function windowsStem(self, version, assetArch)
    return (("Godot_v" .. version.canonical) .. "_") .. assetArch
end
function ____exports.buildInstallPlan(self, version, os, arch)
    local platform = resolvePlatform(nil, os, arch)
    if platform.os == "darwin" then
        local app = version.variant == "mono" and "Godot_mono.app" or "Godot.app"
        local executable = {"Contents", "MacOS", "Godot"}
        local required = {executable}
        if version.variant == "mono" then
            required[#required + 1] = {"Contents", "Resources", "GodotSharp"}
        end
        return {
            platform = platform,
            required = required,
            moves = {{source = {"Contents"}, destination = {"payload", app, "Contents"}}},
            launcherTarget = {app, "Contents", "MacOS", "Godot"},
            launcherName = "godot"
        }
    end
    if platform.os == "linux" then
        local executable = (("Godot_v" .. version.canonical) .. "_linux.") .. platform.assetArch
        if version.variant == "standard" then
            return {
                platform = platform,
                required = {{executable}},
                moves = {{source = {executable}, destination = {"payload", executable}}},
                launcherTarget = {executable},
                launcherName = "godot"
            }
        end
        return {
            platform = platform,
            required = {{executable}, {"GodotSharp"}},
            moves = {{source = {executable}, destination = {"payload", executable}}, {source = {"GodotSharp"}, destination = {"payload", "GodotSharp"}}},
            launcherTarget = {executable},
            launcherName = "godot"
        }
    end
    local stem = windowsStem(nil, version, platform.assetArch)
    local gui = stem .. ".exe"
    local consoleExecutable = stem .. "_console.exe"
    if version.variant == "standard" then
        return {
            platform = platform,
            required = {{gui}, {consoleExecutable}},
            moves = {{source = {gui}, destination = {"payload", gui}}, {source = {consoleExecutable}, destination = {"payload", consoleExecutable}}},
            launcherTarget = {consoleExecutable},
            launcherName = "godot.cmd"
        }
    end
    return {
        platform = platform,
        required = {{gui}, {consoleExecutable}, {"GodotSharp"}},
        moves = {{source = {gui}, destination = {"payload", gui}}, {source = {consoleExecutable}, destination = {"payload", consoleExecutable}}, {source = {"GodotSharp"}, destination = {"payload", "GodotSharp"}}},
        launcherTarget = {consoleExecutable},
        launcherName = "godot.cmd"
    }
end
return ____exports
