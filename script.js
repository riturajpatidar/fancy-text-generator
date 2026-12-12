const textInput = document.getElementById("textInput");
const clearBtn = document.getElementById("clearBtn");
const surpriseBtn = document.getElementById("surpriseBtn");
const randomDecorBtn = document.getElementById("randomDecorBtn");
const copyAllBtn = document.getElementById("copyAllBtn");
const results = document.getElementById("results");
const charCount = document.getElementById("charCount");
const wordCount = document.getElementById("wordCount");
const visibleCount = document.getElementById("visibleCount");
const favCount = document.getElementById("favCount");
const styleSearch = document.getElementById("styleSearch");
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const toast = document.getElementById("toast");

let activeCategory = "all";
let searchQuery = "";
let toastTimer = null;
let favorites = new Set(JSON.parse(localStorage.getItem("fancytext_favorites") || "[]"));

// --------------------------------------------------
// Grapheme helper (keeps Hindi matras intact!)
// --------------------------------------------------
const segmenter = typeof Intl !== "undefined" && Intl.Segmenter
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;

function splitGraphemes(str) {
    if (segmenter) {
        return Array.from(segmenter.segment(str), s => s.segment);
    }
    return Array.from(str);
}

// --------------------------------------------------
// Base Character Sets
// --------------------------------------------------
const normalUpper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const normalLower = "abcdefghijklmnopqrstuvwxyz";
const normalDigits = "0123456789";

function mapAlphabet(text, upperStr, lowerStr, digitStr = null) {
    const upper = upperStr ? Array.from(upperStr) : null;
    const lower = lowerStr ? Array.from(lowerStr) : null;
    const digits = digitStr ? Array.from(digitStr) : null;

    let result = "";
    for (const ch of text) {
        if (upper) {
            const uIdx = normalUpper.indexOf(ch);
            if (uIdx !== -1) { result += upper[uIdx]; continue; }
        }
        if (lower) {
            const lIdx = normalLower.indexOf(ch);
            if (lIdx !== -1) { result += lower[lIdx]; continue; }
        }
        if (digits) {
            const dIdx = normalDigits.indexOf(ch);
            if (dIdx !== -1) { result += digits[dIdx]; continue; }
        }
        result += ch;
    }
    return result;
}

// --------------------------------------------------
// Individual Unicode Converters
// --------------------------------------------------
const smallCapsMap = {
    a: "ᴀ", b: "ʙ", c: "ᴄ", d: "ᴅ", e: "ᴇ", f: "ꜰ", g: "ɢ", h: "ʜ", i: "ɪ",
    j: "ᴊ", k: "ᴋ", l: "ʟ", m: "ᴍ", n: "ɴ", o: "ᴏ", p: "ᴘ", q: "ǫ", r: "ʀ",
    s: "ѕ", t: "ᴛ", u: "ᴜ", v: "ᴠ", w: "ᴡ", x: "x", y: "ʏ", z: "ᴢ"
};

function smallCaps(text) {
    return Array.from(text).map(ch => smallCapsMap[ch.toLowerCase()] || ch).join("");
}

const superscriptMap = {
    a: "ᵃ", b: "ᵇ", c: "ᶜ", d: "ᵈ", e: "ᵉ", f: "ᶠ", g: "ᵍ", h: "ʰ", i: "ⁱ",
    j: "ʲ", k: "ᵏ", l: "ˡ", m: "ᵐ", n: "ⁿ", o: "ᵒ", p: "ᵖ", q: "ᵠ", r: "ʳ",
    s: "ˢ", t: "ᵗ", u: "ᵘ", v: "ᵛ", w: "ʷ", x: "ˣ", y: "ʸ", z: "ᶻ",
    A: "ᴬ", B: "ᴮ", C: "ᶜ", D: "ᴰ", E: "ᴱ", F: "ᶠ", G: "ᴳ", H: "ᴴ", I: "ᴵ",
    J: "ᴶ", K: "ᴷ", L: "ᴸ", M: "ᴹ", N: "ᴺ", O: "ᴼ", P: "ᴾ", Q: "ᵠ", R: "ᴿ",
    S: "ˢ", T: "ᵀ", U: "ᵁ", V: "ⱽ", W: "ᵂ", X: "ˣ", Y: "ʸ", Z: "ᶻ",
    "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹"
};

function superscript(text) {
    return Array.from(text).map(ch => superscriptMap[ch] || ch).join("");
}

const upsideDownMap = {
    a: "ɐ", b: "q", c: "ɔ", d: "p", e: "ǝ", f: "ɟ", g: "ƃ", h: "ɥ", i: "ᴉ",
    j: "ɾ", k: "ʞ", l: "l", m: "ɯ", n: "u", o: "o", p: "d", q: "b", r: "ɹ",
    s: "s", t: "ʇ", u: "n", v: "ʌ", w: "ʍ", x: "x", y: "ʎ", z: "z",
    A: "∀", B: "𐐒", C: "Ɔ", D: "ᗡ", E: "Ǝ", F: "Ⅎ", G: "פ", H: "H", I: "I",
    J: "ſ", K: "ʞ", L: "˥", M: "W", N: "N", O: "O", P: "Ԁ", Q: "Ό", R: "ᴚ",
    S: "S", T: "┴", U: "∩", V: "Λ", W: "M", X: "X", Y: "⅄", Z: "Z",
    "0": "0", "1": "Ɩ", "2": "ᄅ", "3": "Ɛ", "4": "ㄣ", "5": "ϛ", "6": "9", "7": "ㄥ", "8": "8", "9": "6",
    "!": "¡", "?": "¿", ".": "˙", ",": "'", "'": ",", "(": ")", ")": "(", "[": "]", "]": "["
};

function upsideDown(text) {
    return splitGraphemes(text)
        .reverse()
        .map(ch => upsideDownMap[ch] || ch)
        .join("");
}

function fullWidth(text) {
    let result = "";
    for (const ch of text) {
        const code = ch.charCodeAt(0);
        if (code >= 33 && code <= 126) {
            result += String.fromCharCode(code + 65248);
        } else if (ch === " ") {
            result += "　";
        } else {
            result += ch;
        }
    }
    return result;
}

function addCombining(text, mark) {
    return splitGraphemes(text)
        .map(g => (/\s/.test(g) ? g : g + mark))
        .join("");
}

function boxedLetters(text) {
    return splitGraphemes(text)
        .map(g => (/\s/.test(g) ? g : `[̲̅${g}]`))
        .join("");
}

function zalgoText(text) {
    const upMarks = ["\u030d", "\u030e", "\u0304", "\u0305", "\u033f", "\u0311"];
    const midMarks = ["\u0315", "\u031b", "\u0340", "\u0341", "\u0358"];
    const downMarks = ["\u0316", "\u0317", "\u0318", "\u0319", "\u032c", "\u032d"];

    return splitGraphemes(text)
        .map((g, idx) => {
            if (/\s/.test(g)) return g;
            return (
                g +
                upMarks[idx % upMarks.length] +
                midMarks[(idx * 2) % midMarks.length] +
                downMarks[(idx * 3) % downMarks.length]
            );
        })
        .join("");
}

function spacedText(text, spacer = " ") {
    return splitGraphemes(text)
        .map(g => (g === " " ? "  " : g))
        .join(spacer);
}

// --------------------------------------------------
// Style Registry (40+ Stylish Fonts, Effects & Frames)
// --------------------------------------------------
const STYLE_DEFS = [
    // --- STYLISH UNICODE FONTS ---
    {
        id: "bold-serif",
        name: "Bold Serif",
        category: "fonts",
        accent: "#7c3aed",
        transform: t => mapAlphabet(
            t,
            "𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙",
            "𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳",
            "𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗"
        )
    },
    {
        id: "italic-serif",
        name: "Italic Serif",
        category: "fonts",
        accent: "#2563eb",
        transform: t => mapAlphabet(
            t,
            "𝐴𝐵𝐶𝐷𝐸𝐹𝐺𝐻𝐼𝐽𝐾𝐿𝑀𝑁𝑂𝑃𝑄𝑅𝑆𝑇𝑈𝑉𝑊𝑋𝑌𝑍",
            "𝑎𝑏𝑐𝑑𝑒𝑓𝑔ℎ𝑖𝑗𝑘𝑙𝑚𝑛𝑜𝑝𝑞𝑟𝑠𝑡𝑢𝑣𝑤𝑥𝑦𝑧"
        )
    },
    {
        id: "bold-italic",
        name: "Bold Italic",
        category: "fonts",
        accent: "#db2777",
        transform: t => mapAlphabet(
            t,
            "𝑨𝑩𝑪𝑫𝑬𝑭𝑮𝑯𝑰𝑱𝑲𝑳𝑴𝑵𝑶𝑷𝑸𝑹𝑺𝑻𝑼𝑽𝑾𝑿𝒀𝒁",
            "𝒂𝒃𝒄𝒅𝒆𝒇𝒈𝒉𝒊𝒋𝒌𝒍𝒎𝒏𝒐𝒑𝒒𝒓𝒔𝒕𝒖𝒗𝒘𝒙𝒚𝒛"
        )
    },
    {
        id: "sans-bold",
        name: "Sans Bold",
        category: "fonts",
        accent: "#4f46e5",
        transform: t => mapAlphabet(
            t,
            "𝗔𝗕𝗖𝗗𝗘𝗙𝗚𝗛𝗜𝗝𝗞𝗟𝗠𝗡𝗢𝗣𝗤𝗥𝗦𝗧𝗨𝗩𝗪𝗫𝗬𝗭",
            "𝗮𝗯𝗰𝗱𝗲𝗳𝗴𝗵𝗶𝗷𝗸𝗹𝗺𝗻𝗼𝗽𝗾𝗿𝘀𝘁𝘂𝘃𝘄𝘅𝘆𝘇",
            "𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵"
        )
    },
    {
        id: "sans-bold-italic",
        name: "Sans Bold Italic",
        category: "fonts",
        accent: "#0891b2",
        transform: t => mapAlphabet(
            t,
            "𝘼𝘽𝘾𝘿𝙀𝙁𝙂𝙃𝙄𝙅𝙆𝙇𝙈𝙉𝙊𝙋𝙌𝙍𝙎𝙏𝙐𝙑𝙒𝙓𝙔𝙕",
            "𝙖𝙗𝙘𝙙𝙚𝙛𝙜𝙝𝙞𝙟𝙠𝙡𝙢𝙣𝙤𝙥𝙦𝙧𝙨𝙩𝙪𝙫𝙬𝙭𝙮𝙯"
        )
    },
    {
        id: "script",
        name: "Cursive Script",
        category: "fonts",
        accent: "#be185d",
        transform: t => mapAlphabet(
            t,
            "𝒜ℬ𝒞𝒟ℰℱ𝒢ℋℐ𝒥𝒦ℒℳ𝒩𝒪𝒫𝒬ℛ𝒮𝒯𝒰𝒱𝒲𝒳𝒴𝒵",
            "𝒶𝒷𝒸𝒹ℯ𝒻ℊ𝒽𝒾𝒿𝓀𝓁𝓂𝓃ℴ𝓅𝓆𝓇𝓈𝓉𝓊𝓋𝓌𝓍𝓎𝓏"
        )
    },
    {
        id: "bold-script",
        name: "Bold Cursive",
        category: "fonts",
        accent: "#9333ea",
        transform: t => mapAlphabet(
            t,
            "𝓐𝓑𝓒𝓓𝓔𝓕𝓖𝓗𝓘𝓙𝓚𝓛𝓜𝓝𝓞𝓟𝓠𝓡𝓢𝓣𝓤𝓥𝓦𝓧𝓨𝓩",
            "𝓪𝓫𝓬𝓭𝓮𝓯𝓰𝓱𝓲𝓳𝓴𝓵𝓶𝓷𝓸𝓹𝓺𝓻𝓼𝓽𝓾𝓿𝔀𝔁𝔂𝔃"
        )
    },
    {
        id: "fraktur",
        name: "Gothic Fraktur",
        category: "fonts",
        accent: "#334155",
        transform: t => mapAlphabet(
            t,
            "𝔄𝔅ℭ𝔇𝔈𝔉𝔊ℌℑ𝔍𝔎𝔏𝔐𝔑𝔒𝔓𝔔ℜ𝔖𝔗𝔘𝔙𝔚𝔛𝔜ℨ",
            "𝔞𝔟𝔠𝔡𝔢𝔣𝔤𝔥𝔦𝔧𝔨𝔩𝔪𝔫𝔬𝔭𝔮𝔯𝔰𝔱𝔲𝔳𝔴𝔵𝔶𝔷"
        )
    },
    {
        id: "bold-fraktur",
        name: "Royal Gothic",
        category: "fonts",
        accent: "#b91c1c",
        transform: t => mapAlphabet(
            t,
            "𝕬𝕭𝕮𝕯𝕰𝕱𝕲𝕳𝕴𝕵𝕶𝕷𝕸𝕹𝕺𝕻𝕼𝕽𝕾𝕿𝖀𝖁𝖂𝖃𝖄𝖅",
            "𝖆𝖇𝖈𝖉𝖊𝖋𝖌𝖍𝖎𝖏𝖐𝖑𝖒𝖓𝖔𝖕𝖖𝖗𝖘𝖙𝖚𝖛𝖜𝖝𝖞𝖟"
        )
    },
    {
        id: "double-struck",
        name: "Double Struck",
        category: "fonts",
        accent: "#0284c7",
        transform: t => mapAlphabet(
            t,
            "𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ",
            "𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫",
            "𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡"
        )
    },
    {
        id: "monospace",
        name: "Typewriter Mono",
        category: "fonts",
        accent: "#0d9488",
        transform: t => mapAlphabet(
            t,
            "𝙰𝙱𝙲𝙳𝙴𝙵𝙶𝙷𝙸𝙹𝙺𝙻𝙼𝙽𝙾𝙿𝚀𝚁𝚂𝚃𝚄𝚅𝚆𝚇𝚈𝚉",
            "𝚊𝚋𝚌𝚍𝚎𝚏𝚐𝚑𝚒𝚓𝚔𝚕𝚖𝚗𝚘𝚙𝚚𝚛𝚜𝚝𝚞𝚟𝚠𝚡𝚢𝚣",
            "𝟶𝟷𝟸𝟹𝟺𝟻𝟼𝟽𝟾𝟿"
        )
    },
    {
        id: "small-caps",
        name: "Small Caps",
        category: "fonts",
        accent: "#d97706",
        transform: smallCaps
    },
    {
        id: "circled",
        name: "Bubble Light",
        category: "fonts",
        accent: "#16a34a",
        transform: t => mapAlphabet(
            t,
            "ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏ",
            "ⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ",
            "⓪①②③④⑤⑥⑦⑧⑨"
        )
    },
    {
        id: "dark-circled",
        name: "Bubble Dark",
        category: "fonts",
        accent: "#1e293b",
        transform: t => mapAlphabet(
            t.toUpperCase(),
            "🅐🅑🅒🅓🅔🅕🅖🅗🅘🅙🅚🅛🅜🅝🅞🅟🅠🅡🅢🅣🅤🅥🅦🅧🅨🅩",
            null,
            "⓿❶❷❸❹❺❻❼❽❾"
        )
    },
    {
        id: "squared",
        name: "Squared Light",
        category: "fonts",
        accent: "#0369a1",
        transform: t => mapAlphabet(
            t.toUpperCase(),
            "🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉",
            null
        )
    },
    {
        id: "dark-squared",
        name: "Squared Solid",
        category: "fonts",
        accent: "#e11d48",
        transform: t => mapAlphabet(
            t.toUpperCase(),
            "🅰🅱🅲🅳🅴🅵🅶🅷🅸🅹🅺🅻🅼🅽🅾🅿🆀🆁🆂🆃🆄🆅🆆🆇🆈🆉",
            null
        )
    },
    {
        id: "parenthesized",
        name: "Parenthesized",
        category: "fonts",
        accent: "#7e22ce",
        transform: t => mapAlphabet(
            t,
            "🄐🄑🄒🄓🄔🄕🄖🄗🄘🄙🄚🄛🄜🄝🄞🄟🄠🄡🄢🄣🄤🄥🄦🄧🄨🄩",
            "⒜⒝⒞⒟⒠⒡⒢⒣⒤⒥⒦⒧⒨⒩⒪⒫⒬⒭⒮⒯⒰⒱⒲⒳⒴⒵",
            "0⑴⑵⑶⑷⑸⑹⑺⑻⑼"
        )
    },
    {
        id: "fullwidth",
        name: "Vaporwave Wide",
        category: "fonts",
        accent: "#ec4899",
        transform: fullWidth
    },
    {
        id: "superscript",
        name: "Tiny Superscript",
        category: "fonts",
        accent: "#0ea5e9",
        transform: superscript
    },

    // --- EFFECTS & GLITCH (Work on English + Hindi) ---
    {
        id: "strikethrough",
        name: "Strikethrough",
        category: "effects",
        hindiFriendly: true,
        accent: "#6366f1",
        transform: t => addCombining(t, "\u0336")
    },
    {
        id: "double-underline",
        name: "Double Underline",
        category: "effects",
        hindiFriendly: true,
        accent: "#059669",
        transform: t => addCombining(t, "\u0333")
    },
    {
        id: "wavy-tilde",
        name: "Wavy Strike",
        category: "effects",
        hindiFriendly: true,
        accent: "#c026d3",
        transform: t => addCombining(t, "\u0334")
    },
    {
        id: "slash-through",
        name: "Slash Cut",
        category: "effects",
        hindiFriendly: true,
        accent: "#ea580c",
        transform: t => addCombining(t, "\u0337")
    },
    {
        id: "boxed-cyber",
        name: "Cyber Boxed",
        category: "effects",
        hindiFriendly: true,
        accent: "#0284c7",
        transform: boxedLetters
    },
    {
        id: "zalgo-glitch",
        name: "Glitch / Zalgo",
        category: "effects",
        hindiFriendly: true,
        accent: "#dc2626",
        transform: zalgoText
    },
    {
        id: "upside-down",
        name: "Upside Down",
        category: "effects",
        accent: "#7c3aed",
        transform: upsideDown
    },
    {
        id: "aesthetic-spaced",
        name: "Spaced Out",
        category: "effects",
        hindiFriendly: true,
        accent: "#db2777",
        transform: t => spacedText(t, " ")
    },
    {
        id: "dot-spaced",
        name: "Dot Rhythm",
        category: "effects",
        hindiFriendly: true,
        accent: "#2563eb",
        transform: t => spacedText(t, "•")
    },
    {
        id: "clap-words",
        name: "Clap Emphasis",
        category: "effects",
        hindiFriendly: true,
        accent: "#f59e0b",
        transform: t => t.trim().split(/\s+/).join(" 👏 ")
    },

    // --- DECORATED AESTHETIC FRAMES (English + Hindi friendly) ---
    {
        id: "royal-wings",
        name: "Royal Wings",
        category: "decorated",
        hindiFriendly: true,
        accent: "#9333ea",
        transform: t => `꧁༺ ${t} ༻꧂`
    },
    {
        id: "gamer-wings",
        name: "Pro Gamer Tag",
        category: "decorated",
        hindiFriendly: true,
        accent: "#ef4444",
        transform: t => `꧁༒☬ ${t} ☬༒꧂`
    },
    {
        id: "japanese-brackets",
        name: "Manga Frame",
        category: "decorated",
        hindiFriendly: true,
        accent: "#047857",
        transform: t => `『 ${t} 』`
    },
    {
        id: "bold-brackets",
        name: "Bold Bracket",
        category: "decorated",
        hindiFriendly: true,
        accent: "#dc2626",
        transform: t => `【 ${t} 】`
    },
    {
        id: "sparkles-aesthetic",
        name: "Sparkle Aura",
        category: "decorated",
        hindiFriendly: true,
        accent: "#ec4899",
        transform: t => `✧･ﾟ: *✧･ﾟ:* ${t} *:･ﾟ✧*:･ﾟ✧`
    },
    {
        id: "moon-aura",
        name: "Moon & Orbit",
        category: "decorated",
        hindiFriendly: true,
        accent: "#4f46e5",
        transform: t => `☾⋆｡𖦹°✩ ${t} ✩°｡𖦹⋆☽`
    },
    {
        id: "starlight-border",
        name: "Starlight",
        category: "decorated",
        hindiFriendly: true,
        accent: "#0369a1",
        transform: t => `✦•┈๑⋅⋯ ${t} ⋯⋅๑┈•✦`
    },
    {
        id: "floral-bloom",
        name: "Floral Bloom",
        category: "decorated",
        hindiFriendly: true,
        accent: "#e11d48",
        transform: t => `❀˖° ${t} °˖❀`
    },
    {
        id: "lotus-grace",
        name: "Desi Lotus",
        category: "decorated",
        hindiFriendly: true,
        accent: "#f97316",
        transform: t => `🪷 ༺ ${t} ༻ 🪷`
    },
    {
        id: "ribbon-bow",
        name: "Coquette Bow",
        category: "decorated",
        hindiFriendly: true,
        accent: "#f43f5e",
        transform: t => `୨ৎ ${t} ୨ৎ`
    },
    {
        id: "diamond-luxe",
        name: "Diamond Luxe",
        category: "decorated",
        hindiFriendly: true,
        accent: "#ca8a04",
        transform: t => `❖ ═══ ${t} ═══ ❖`
    },
    {
        id: "arrow-shot",
        name: "Arrow Shot",
        category: "decorated",
        hindiFriendly: true,
        accent: "#0f766e",
        transform: t => `»——( ${t} )——>`
    },
    {
        id: "heart-glow",
        name: "Heart Glow",
        category: "decorated",
        hindiFriendly: true,
        accent: "#be185d",
        transform: t => `♡₊˚ ・₊✧ ${t} ✧₊・ ˚₊♡`
    },
    {
        id: "crown-king",
        name: "Crown Royalty",
        category: "decorated",
        hindiFriendly: true,
        accent: "#eab308",
        transform: t => `👑 ꧁ ${t} ꧂ 👑`
    }
];

// --------------------------------------------------
// Theme Setup
// --------------------------------------------------
function initTheme() {
    const saved = localStorage.getItem("fancytext_theme") || "light";
    document.documentElement.setAttribute("data-theme", saved);
    themeIcon.textContent = saved === "dark" ? "☀️" : "🌙";
}

themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("fancytext_theme", next);
    themeIcon.textContent = next === "dark" ? "☀️" : "🌙";
});

// --------------------------------------------------
// Toast & Clipboard Helper
// --------------------------------------------------
function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2000);
}

async function copyText(str, onSuccess) {
    try {
        await navigator.clipboard.writeText(str);
        if (onSuccess) onSuccess();
    } catch {
        // Fallback for non-HTTPS file:// previews
        const helper = document.createElement("textarea");
        helper.value = str;
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
        if (onSuccess) onSuccess();
    }
}

// --------------------------------------------------
// Favorites Persistence
// --------------------------------------------------
function toggleFavorite(styleId) {
    if (favorites.has(styleId)) {
        favorites.delete(styleId);
        showToast("Removed from favorites");
    } else {
        favorites.add(styleId);
        showToast("Added to favorites ❤️");
    }
    localStorage.setItem("fancytext_favorites", JSON.stringify([...favorites]));
    displayResults();
}

// --------------------------------------------------
// Stats & Filtering
// --------------------------------------------------
function updateStats() {
    const value = textInput.value;
    const chars = value.length;
    const words = value.trim() === "" ? 0 : value.trim().split(/\s+/).length;

    charCount.textContent = `${chars} ${chars === 1 ? "char" : "chars"}`;
    wordCount.textContent = `${words} ${words === 1 ? "word" : "words"}`;
    favCount.textContent = favorites.size;
}

function getFilteredStyles() {
    return STYLE_DEFS.filter(style => {
        if (activeCategory === "favorites" && !favorites.has(style.id)) return false;
        if (activeCategory === "hindi" && !style.hindiFriendly) return false;
        if (
            activeCategory !== "all" &&
            activeCategory !== "favorites" &&
            activeCategory !== "hindi" &&
            style.category !== activeCategory
        ) {
            return false;
        }
        if (searchQuery && !style.name.toLowerCase().includes(searchQuery)) {
            return false;
        }
        return true;
    });
}

// --------------------------------------------------
// Render Results
// --------------------------------------------------
function displayResults() {
    updateStats();

    const rawText = textInput.value;
    const filtered = getFilteredStyles();
    visibleCount.textContent = filtered.length;

    if (rawText.trim() === "") {
        results.innerHTML = `
            <div class="empty-message">
                ✨ Start typing above (or click an example) to unlock ${STYLE_DEFS.length}+ fancy text styles!
            </div>
        `;
        return;
    }

    if (filtered.length === 0) {
        results.innerHTML = `
            <div class="empty-message">
                No styles match your current filter. Try switching categories or clearing the search!
            </div>
        `;
        return;
    }

    results.innerHTML = "";

    filtered.forEach(style => {
        const outputText = style.transform(rawText);
        const isFav = favorites.has(style.id);

        const card = document.createElement("article");
        card.className = "text-card";
        card.style.setProperty("--card-accent", style.accent);

        const cardTop = document.createElement("div");
        cardTop.className = "card-top";

        const label = document.createElement("span");
        label.className = "style-name";
        label.textContent = style.name;

        const actions = document.createElement("div");
        actions.className = "card-actions";

        const favBtn = document.createElement("button");
        favBtn.type = "button";
        favBtn.className = `fav-btn ${isFav ? "is-fav" : ""}`;
        favBtn.title = isFav ? "Remove favorite" : "Save to favorites";
        favBtn.textContent = isFav ? "❤️" : "🤍";
        favBtn.addEventListener("click", () => toggleFavorite(style.id));

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "copy-btn";
        copyBtn.textContent = "Copy";

        const triggerCopy = () => {
            copyText(outputText, () => {
                copyBtn.textContent = "Copied ✓";
                copyBtn.classList.add("copied");
                showToast(`Copied "${style.name}"!`);
                setTimeout(() => {
                    copyBtn.textContent = "Copy";
                    copyBtn.classList.remove("copied");
                }, 1300);
            });
        };

        copyBtn.addEventListener("click", triggerCopy);

        actions.appendChild(favBtn);
        actions.appendChild(copyBtn);
        cardTop.appendChild(label);
        cardTop.appendChild(actions);

        const fancyText = document.createElement("div");
        fancyText.className = "fancy-text";
        fancyText.textContent = outputText;
        fancyText.title = "Click to copy";
        fancyText.addEventListener("click", triggerCopy);

        card.appendChild(cardTop);
        card.appendChild(fancyText);
        results.appendChild(card);
    });
}

// --------------------------------------------------
// Event Listeners
// --------------------------------------------------
copyAllBtn.addEventListener("click", () => {
    const rawText = textInput.value;
    if (rawText.trim() === "") {
        showToast("Type some text first!");
        return;
    }

    const filtered = getFilteredStyles();
    if (filtered.length === 0) return;

    const allText = filtered
        .map(s => `${s.name}: ${s.transform(rawText)}`)
        .join("\n");

    copyText(allText, () => {
        copyAllBtn.textContent = "Copied All ✓";
        showToast(`Copied ${filtered.length} styles to clipboard!`);
        setTimeout(() => {
            copyAllBtn.textContent = "📋 Copy All Styles";
        }, 1400);
    });
});

randomDecorBtn.addEventListener("click", () => {
    const rawText = textInput.value;
    if (rawText.trim() === "") {
        showToast("Type some text first!");
        return;
    }
    const pick = STYLE_DEFS[Math.floor(Math.random() * STYLE_DEFS.length)];
    const output = pick.transform(rawText);
    copyText(output, () => {
        showToast(`Copied random style: ${pick.name} 🎲`);
    });
});

clearBtn.addEventListener("click", () => {
    textInput.value = "";
    displayResults();
    textInput.focus();
});

const surpriseExamples = [
    "Hello World",
    "Good Morning",
    "Aesthetic Vibes",
    "Best Friends Forever",
    "Dream Big 2026",
    "Gamer Legend",
    "नमस्ते दुनिया",
    "जय हिंद",
    "खुश रहो हमेशा",
    "शुभ रात्रि"
];

surpriseBtn.addEventListener("click", () => {
    const pick = surpriseExamples[Math.floor(Math.random() * surpriseExamples.length)];
    textInput.value = pick;
    displayResults();
});

document.querySelectorAll(".example-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        textInput.value = btn.dataset.text;
        displayResults();
        textInput.focus();
    });
});

document.querySelectorAll(".filter-tab").forEach(tab => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".filter-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        activeCategory = tab.dataset.category;
        displayResults();
    });
});

styleSearch.addEventListener("input", e => {
    searchQuery = e.target.value.trim().toLowerCase();
    displayResults();
});

textInput.addEventListener("input", displayResults);

// --------------------------------------------------
// Initialize
// --------------------------------------------------
initTheme();
displayResults();
