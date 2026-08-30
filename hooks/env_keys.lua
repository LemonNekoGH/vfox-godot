--[[ Generated with https://github.com/TypeScriptToLua/TypeScriptToLua ]]
local ____exports = {}
local file = require("file")
PLUGIN.EnvKeys = function(self, ctx)
    return {{
        key = "PATH",
        value = file.join_path(ctx.path, "bin")
    }}
end
return ____exports
