--[[ Generated with https://github.com/TypeScriptToLua/TypeScriptToLua ]]
local ____exports = {}
local http = require("http")
local json = require("json")
local ____releases = require("lib.releases")
local discoverReleases = ____releases.discoverReleases
local releasePageUrl = ____releases.releasePageUrl
PLUGIN.Available = function(self, _ctx)
    return discoverReleases(
        nil,
        function(____, page)
            local url = releasePageUrl(nil, page)
            local response = http.get({url = url, headers = {Accept = "application/vnd.github+json", ["User-Agent"] = "vfox-godot", ["X-GitHub-Api-Version"] = "2022-11-28"}})
            if response.status_code ~= 200 then
                error((("GitHub Releases request failed with HTTP " .. tostring(response.status_code)) .. ": ") .. url)
            end
            return json.decode(response.body)
        end
    )
end
return ____exports
