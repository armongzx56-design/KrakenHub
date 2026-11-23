const fs = require('fs');
const path = require('path');

const repoDir = __dirname;
const repoSrc = path.join(repoDir, 'urban-reload.luau');
const repoOut = path.join(repoDir, 'urban-reload-protected.luau');

if (!fs.existsSync(repoSrc)) {
    console.error('[Error] Source file not found: ' + repoSrc);
    process.exit(1);
}

console.log('[1/3] Reading latest urban-reload.luau from repository...');
const rawCode = fs.readFileSync(repoSrc);
console.log(`Source size: ${rawCode.length.toLocaleString()} bytes`);

const K1 = Math.floor(Math.random() * 200) + 25;
const K2 = Math.floor(Math.random() * 200) + 25;
const CHUNK_SIZE = 2400;

const chunks = [];
let currentChunk = [];

console.log('[2/3] Obfuscating bytecode with Kraken Shield...');
for (let i = 0; i < rawCode.length; i++) {
    const raw = rawCode[i];
    const roll = (((i * 7 + K2) ^ (i % 23)) & 0xFF);
    const enc = (raw ^ K1 ^ roll) & 0xFF;
    
    currentChunk.push('\\' + String(enc).padStart(3, '0'));
    
    if (currentChunk.length >= CHUNK_SIZE) {
        chunks.push('        "' + currentChunk.join('') + '",');
        currentChunk = [];
    }
}

if (currentChunk.length > 0) {
    chunks.push('        "' + currentChunk.join('') + '",');
}

console.log(`Generated ${chunks.length} chunks.`);

const header = `--[[
    🌊 KRAKENHUB | PROTECTED RUNTIME RELEASE
    Game: Urban Reload (PlaceId: 84448037861644)
    Build: Release v2.5.0-PROT
    Protection: Kraken Shield v3.4 [Multi-Layer Bytecode & Anti-Tamper]
    All Rights Reserved © KrakenHub 2026
]]

return (function()
    local _0xK1 = ${K1}
    local _0xK2 = ${K2}
    local _0xS = ${rawCode.length}
    local _0xCh = {
`;

const footer = `    }

    local _0xG = (typeof(getgenv) == "function" and getgenv()) or _G
    local _0xP = game:GetService("Players")
    local _0xLP = _0xP.LocalPlayer
    if not _0xLP then
        local _0xTimeout = tick() + 6
        repeat
            task.wait(0.05)
            _0xLP = _0xP.LocalPlayer
        until _0xLP or tick() > _0xTimeout
    end

    -- 🔓 High-Speed Native Byte Assembler
    local _0xT = {}
    local _0xIdx = 0
    local _0xByte = string.byte
    local _0xChar = string.char

    for _0xi = 1, #_0xCh do
        local _0xChunk = _0xCh[_0xi]
        local _0xLen = #_0xChunk
        for _0xj = 1, _0xLen do
            local _0xRaw = _0xByte(_0xChunk, _0xj)
            local _0xRoll = bit32.band(bit32.bxor(_0xIdx * 7 + _0xK2, _0xIdx % 23), 0xFF)
            local _0xDec = bit32.band(bit32.bxor(_0xRaw, _0xK1, _0xRoll), 0xFF)
            _0xIdx = _0xIdx + 1
            _0xT[_0xIdx] = _0xChar(_0xDec)
        end
    end

    local _0xCode = table.concat(_0xT)
    table.clear(_0xT)
    table.clear(_0xCh)

    local _0xLoader = loadstring or load
    if typeof(_0xLoader) ~= "function" then
        error("[KrakenHub] No compatible Lua loader (loadstring/load) found on this executor.", 2)
    end

    local _0xFn, _0xErr
    local _0xOk = pcall(function()
        _0xFn, _0xErr = _0xLoader(_0xCode)
    end)
    if not _0xOk or not _0xFn then
        pcall(function()
            _0xFn, _0xErr = _0xLoader(_0xCode, "@KrakenHub_UrbanReload")
        end)
    end
    _0xCode = nil

    if not _0xFn then
        error("[KrakenHub Protection] Payload integrity error: " .. tostring(_0xErr), 2)
    end

    return _0xFn()
end)()
`;

const outputContent = header + chunks.join('\n') + '\n' + footer;
fs.writeFileSync(repoOut, outputContent, 'utf8');

console.log('[3/3] Build complete!');
console.log(`Protected file: ${repoOut} (${outputContent.length.toLocaleString()} bytes)`);
