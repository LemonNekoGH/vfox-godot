--[[ Generated with https://github.com/TypeScriptToLua/TypeScriptToLua ]]
-- Lua Library inline imports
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
local cmd = require("cmd")
local file = require("file")
local ____install_layout = require("lib.install_layout")
local buildInstallPlan = ____install_layout.buildInstallPlan
local ____versions = require("lib.versions")
local resolveVersion = ____versions.resolveVersion
local function join(self, root, parts)
    return file.join_path(
        root,
        unpack(parts)
    )
end
local function quotePosixShellArgument(self, value)
    return ("'" .. table.concat(
        __TS__StringSplit(value, "'"),
        "'\"'\"'"
    )) .. "'"
end
PLUGIN.PostInstall = function(self, ctx)
    local version = resolveVersion(nil, ctx.runtimeVersion)
    local plan = buildInstallPlan(nil, version, RUNTIME.osType, RUNTIME.archType)
    for ____, required in ipairs(plan.required) do
        local path = join(nil, ctx.rootPath, required)
        if not file.exists(path) then
            error("unexpected-archive-layout: missing " .. path)
        end
    end
    for ____, operation in ipairs(plan.moves) do
        file.move(
            join(nil, ctx.rootPath, operation.source),
            join(nil, ctx.rootPath, operation.destination)
        )
    end
    local temporaryLauncher = file.join_path(ctx.rootPath, ".godot-launcher.tmp")
    local handle = io.open(temporaryLauncher, "w")
    if not handle then
        error("unexpected-archive-layout: cannot create launcher in " .. ctx.rootPath)
    end
    if plan.platform.os == "windows" then
        local target = table.concat(plan.launcherTarget, "\\")
        handle:write(("@echo off\r\n\"%~dp0..\\payload\\" .. target) .. "\" %*\r\n@exit /b %errorlevel%\r\n")
    else
        local target = table.concat(plan.launcherTarget, "/")
        handle:write(("#!/bin/sh\n" .. "bin_dir=$(CDPATH= cd -P \"$(dirname \"$0\")\" && pwd)\n") .. ("exec \"$bin_dir/../payload/" .. target) .. "\" \"$@\"\n")
    end
    handle:close()
    local launcher = file.join_path(ctx.rootPath, "bin", plan.launcherName)
    file.move(temporaryLauncher, launcher)
    if plan.platform.os ~= "windows" then
        cmd.exec("chmod +x " .. quotePosixShellArgument(nil, launcher))
    end
end
return ____exports
