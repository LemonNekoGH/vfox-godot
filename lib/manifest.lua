--[[ Generated with https://github.com/TypeScriptToLua/TypeScriptToLua ]]
-- Lua Library inline imports
local function __TS__ArrayFind(self, predicate, thisArg)
    for i = 1, #self do
        local elem = self[i]
        if predicate(thisArg, elem, i - 1, self) then
            return elem
        end
    end
    return nil
end
-- End of Lua Library inline imports
local ____exports = {}
function ____exports.manifestUrl(self, tag)
    return ((("https://raw.githubusercontent.com/godotengine/godot-builds/" .. tag) .. "/releases/godot-") .. tag) .. ".json"
end
function ____exports.resolveManifestAsset(self, version, platform, expectedFilename, manifest)
    local asset = __TS__ArrayFind(
        manifest.files,
        function(____, file) return file.filename == expectedFilename end
    )
    if not asset then
        error((((("asset-not-found: Godot release " .. version.tag) .. " (") .. version.variant) .. ", ") .. (((platform.os .. "/") .. platform.arch) .. ") does not contain ") .. expectedFilename)
    end
    return {version = version.canonical, url = (("https://github.com/godotengine/godot-builds/releases/download/" .. version.tag) .. "/") .. expectedFilename, sha512 = asset.checksum}
end
return ____exports
