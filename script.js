const textInput = document.getElementById("textInput");
const clearBtn = document.getElementById("clearBtn");
const surpriseBtn = document.getElementById("surpriseBtn");
const copyAllBtn = document.getElementById("copyAllBtn");
const results = document.getElementById("results");
const charCount = document.getElementById("charCount");


// --------------------------------------------------
// Normal characters
// --------------------------------------------------

const normalUpper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const normalLower = "abcdefghijklmnopqrstuvwxyz";


// --------------------------------------------------
// Unicode character sets
// --------------------------------------------------

const boldUpper = Array.from(
    "𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙"
);

const boldLower = Array.from(
    "𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳"
);

const italicUpper = Array.from(
    "𝐴𝐵𝐶𝐷𝐸𝐹𝐺𝐻𝐼𝐽𝐾𝐿𝑀𝑁𝑂𝑃𝑄𝑅𝑆𝑇𝑈𝑉𝑊𝑋𝑌𝑍"
);

const italicLower = Array.from(
    "𝑎𝑏𝑐𝑑𝑒𝑓𝑔𝒉𝑖𝑗𝑘𝑙𝑚𝑛𝑜𝑝𝑞𝑟𝑠𝑡𝑢𝑣𝑤𝑥𝑦𝑧"
);

const boldItalicUpper = Array.from(
    "𝑨𝑩𝑪𝑫𝑬𝑭𝑮𝑯𝑰𝑱𝑲𝑳𝑴𝑵𝑶𝑷𝑸𝑹𝑺𝑻𝑼𝑽𝑾𝑿𝒀𝒁"
);

const boldItalicLower = Array.from(
    "𝒂𝒃𝒄𝒅𝒆𝒇𝒈𝒉𝒊𝒋𝒌𝒍𝒎𝒏𝒐𝒑𝒒𝒓𝒔𝒕𝒖𝒗𝒘𝒙𝒚𝒛"
);

const monoUpper = Array.from(
    "𝙰𝙱𝙲𝙳𝙴𝙵𝙶𝙷𝙸𝙹𝙺𝙻𝙼𝙽𝙾𝙿𝚀𝚁𝚂𝚃𝚄𝚅𝚆𝚇𝚈𝚉"
);

const monoLower = Array.from(
    "𝚊𝚋𝚌𝚍𝚎𝚏𝚐𝚑𝚒𝚓𝚔𝚕𝚖𝚗𝚘𝚙𝚚𝚛𝚜𝚝𝚞𝚟𝚠𝚡𝚢𝚣"
);

const doubleUpper = Array.from(
    "𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ"
);

const doubleLower = Array.from(
    "𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫"
);


// --------------------------------------------------
// Generic converter
// --------------------------------------------------

function convertText(text, upperStyle, lowerStyle) {

    const upper = Array.from(upperStyle);
    const lower = Array.from(lowerStyle);

    let result = "";

    for (const character of text) {

        const upperIndex =
            normalUpper.indexOf(character);

        if (upperIndex !== -1) {

            result += upper[upperIndex];

            continue;
        }


        const lowerIndex =
            normalLower.indexOf(character);

        if (lowerIndex !== -1) {

            result += lower[lowerIndex];

            continue;
        }


        result += character;
    }

    return result;
}


// --------------------------------------------------
// Styles
// --------------------------------------------------

function bold(text) {

    return convertText(
        text,
        boldUpper,
        boldLower
    );
}


function italic(text) {

    return convertText(
        text,
        italicUpper,
        italicLower
    );
}


function boldItalic(text) {

    return convertText(
        text,
        boldItalicUpper,
        boldItalicLower
    );
}


function monospace(text) {

    return convertText(
        text,
        monoUpper,
        monoLower
    );
}


function doubleText(text) {

    return convertText(
        text,
        doubleUpper,
        doubleLower
    );
}


// --------------------------------------------------
// Circled text
// --------------------------------------------------

function circledText(text) {

    const upper = Array.from(
        "ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏ"
    );

    const lower = Array.from(
        "ⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ"
    );

    const numbers = Array.from(
        "⓪①②③④⑤⑥⑦⑧⑨"
    );

    let result = "";

    for (const character of text) {

        const upperIndex =
            normalUpper.indexOf(character);

        if (upperIndex !== -1) {

            result += upper[upperIndex];

            continue;
        }


        const lowerIndex =
            normalLower.indexOf(character);

        if (lowerIndex !== -1) {

            result += lower[lowerIndex];

            continue;
        }


        const numberIndex =
            "0123456789".indexOf(character);

        if (numberIndex !== -1) {

            result += numbers[numberIndex];

            continue;
        }


        result += character;
    }

    return result;
}


// --------------------------------------------------
// Small caps
// --------------------------------------------------

function smallCapsText(text) {

    const smallCaps = {

        a: "ᴀ",
        b: "ʙ",
        c: "ᴄ",
        d: "ᴅ",
        e: "ᴇ",
        f: "ꜰ",
        g: "ɢ",
        h: "ʜ",
        i: "ɪ",
        j: "ᴊ",
        k: "ᴋ",
        l: "ʟ",
        m: "ᴍ",
        n: "ɴ",
        o: "ᴏ",
        p: "ᴘ",
        q: "ǫ",
        r: "ʀ",
        s: "ѕ",
        t: "ᴛ",
        u: "ᴜ",
        v: "ᴠ",
        w: "ᴡ",
        x: "x",
        y: "ʏ",
        z: "ᴢ"

    };

    let result = "";

    for (const character of text) {

        const lower =
            character.toLowerCase();

        result +=
            smallCaps[lower] || character;
    }

    return result;
}


// --------------------------------------------------
// Full width
// --------------------------------------------------

function fullWidth(text) {

    let result = "";

    for (const character of text) {

        const code =
            character.charCodeAt(0);

        if (code >= 33 && code <= 126) {

            result += String.fromCharCode(
                code + 65248
            );

        } else if (character === " ") {

            result += "　";

        } else {

            result += character;
        }
    }

    return result;
}


// --------------------------------------------------
// Strike-through
// --------------------------------------------------

function strikeThrough(text) {

    return [...text]
        .map(character => {

            if (character === " ") {
                return character;
            }

            return character + "\u0336";
        })
        .join("");
}


// --------------------------------------------------
// Generate all styles
// --------------------------------------------------

function generateStyles(text) {

    return [

        bold(text),

        italic(text),

        boldItalic(text),

        monospace(text),

        doubleText(text),

        circledText(text),

        fullWidth(text),

        smallCapsText(text),

        strikeThrough(text),


        // Decorative styles
        `꧁ ${text} ꧂`,

        `『 ${text} 』`,

        `【 ${text} 】`,

        `★ ${text} ★`,

        `✦ ${text} ✦`,

        `♡ ${text} ♡`,

        `✧ ${text} ✧`,

        `❖ ${text} ❖`,

        `☾ ${text} ☽`,

        `ღ ${text} ღ`

    ];
}


// --------------------------------------------------
// Update character counter
// --------------------------------------------------

function updateCharacterCount() {

    const length = textInput.value.length;

    charCount.textContent =
        `${length} character${length === 1 ? "" : "s"}`;
}


// --------------------------------------------------
// Display results
// --------------------------------------------------

function displayResults() {

    updateCharacterCount();

    const text = textInput.value;


    if (text.trim() === "") {

        results.innerHTML = `
            <div class="empty-message">
                ✨ Your fancy text will appear here
            </div>
        `;

        return;
    }


    const styles =
        generateStyles(text);

    results.innerHTML = "";


    styles.forEach(styleText => {

        const card =
            document.createElement("div");

        card.className =
            "text-card";


        const fancyText =
            document.createElement("div");

        fancyText.className =
            "fancy-text";

        fancyText.textContent =
            styleText;


        const copyButton =
            document.createElement("button");

        copyButton.className =
            "copy-btn";

        copyButton.textContent =
            "Copy";


        copyButton.addEventListener(
            "click",
            async () => {

                try {

                    await navigator.clipboard.writeText(
                        styleText
                    );

                    copyButton.textContent =
                        "Copied ✓";


                    setTimeout(() => {

                        copyButton.textContent =
                            "Copy";

                    }, 1200);

                } catch (error) {

                    alert(
                        "Copy failed. Please copy manually."
                    );
                }
            }
        );


        card.appendChild(fancyText);

        card.appendChild(copyButton);

        results.appendChild(card);

    });
}


// --------------------------------------------------
// Copy everything
// --------------------------------------------------

copyAllBtn.addEventListener(
    "click",
    async () => {

        const text =
            textInput.value;

        if (text.trim() === "") {
            return;
        }


        const styles =
            generateStyles(text);


        const allText =
            styles.join("\n");


        try {

            await navigator.clipboard.writeText(
                allText
            );

            copyAllBtn.textContent =
                "Copied All ✓";


            setTimeout(() => {

                copyAllBtn.textContent =
                    "📋 Copy All";

            }, 1400);

        } catch (error) {

            alert(
                "Copy failed. Please copy manually."
            );
        }
    }
);


// --------------------------------------------------
// Clear
// --------------------------------------------------

clearBtn.addEventListener(
    "click",
    () => {

        textInput.value = "";

        displayResults();

        textInput.focus();
    }
);


// --------------------------------------------------
// Surprise Me
// --------------------------------------------------

const examples = [

    "Hello World",

    "Good Morning",

    "Have a Nice Day",

    "Best Friends",

    "Dream Big ✨",

    "Good Vibes Only",

    "नमस्ते दुनिया",

    "जय हिंद",

    "खुश रहो हमेशा",

    "Welcome Home"

];


surpriseBtn.addEventListener(
    "click",
    () => {

        const randomIndex =
            Math.floor(
                Math.random() * examples.length
            );


        textInput.value =
            examples[randomIndex];


        displayResults();
    }
);


// --------------------------------------------------
// Example buttons
// --------------------------------------------------

document
    .querySelectorAll(".example-btn")
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                textInput.value =
                    button.dataset.text;

                displayResults();

                textInput.focus();
            }
        );

    });


// --------------------------------------------------
// Live generation
// --------------------------------------------------

textInput.addEventListener(
    "input",
    displayResults
);


// --------------------------------------------------
// Initial state
// --------------------------------------------------

displayResults();