// All impressions use one ink. Knockouts in the engravings let the paper show through.
const line = (d, width = 3) => `<path d="${d}" stroke-width="${width}"/>`;
const ink = d => `<path d="${d}" fill="currentColor" fill-rule="evenodd" stroke="none"/>`;
const disk = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
const ring = (x, y, r, w) => `<circle cx="${x}" cy="${y}" r="${r}" stroke-width="${w}"/>`;
const at = (x, y, art, scale = 1) => `<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
const star = (x, y, scale) => at(x, y, ink("M0-7 2-2.3 7-2 3 1.5 4.5 6.5 0 3.7-4.5 6.5-3 1.5-7-2-2-2.3Z"), scale);
const gull = (x, y, scale) => at(x, y, line("M-8-2Q-3-3 0 2Q2-3 8-4", 2.5), scale);
const water = line("M40 116h22m6 0h27m8 0h16M56 122h16m7 0h23", 2.5);

// A die-cut rosette with round teeth. A single path keeps it crisp at small sizes.
function rosette() {
  const teeth = 24;
  let d = "M80 7";
  for (let i = 1; i <= teeth; i++) {
    const angle = 2 * Math.PI * i / teeth;
    d += `A11 11 0 0 1 ${(80 + 73 * Math.sin(angle)).toFixed(1)} ${(80 - 73 * Math.cos(angle)).toFixed(1)}`;
  }
  return line(d + "Z", 3.5) + ring(80, 80, 68.5, 2);
}

const frames = {
  round: ring(80, 80, 76, 4.5) + ring(80, 80, 69.5, 1.8),
  rosette: rosette(),
  arch: line("M7 131V78a73 73 0 0 1 146 0v53l-22 21H29Z", 4.5)
    + line("M14 128V78a66 66 0 0 1 132 0v50l-18 17H32Z", 1.8),
  octagon: line("M37 9h86l32 32v78l-32 32H37L5 119V41Z", 4.5)
    + line("M40 16h80l28 28v72l-28 28H40l-28-28V44Z", 1.8),
  ticket: line("M25 10h110a20 20 0 0 0 20 20v100a20 20 0 0 0-20 20H25a20 20 0 0 0-20-20V30A20 20 0 0 0 25 10Z", 4.5)
    + line("M31 17h98q3 15 19 19v88q-16 4-19 19H31q-3-15-19-19V36q16-4 19-19Z", 1.8),
};

// Place caps individually on a circular baseline, avoiding document-global textPath IDs.
function lettering(name, frame) {
  const safe = name.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  if (frame === "octagon" || frame === "ticket") {
    const width = Math.min(96, name.length * 17);
    return `<text x="80" y="41" text-anchor="middle" font-size="21" letter-spacing="1" textLength="${width}" lengthAdjust="spacingAndGlyphs">${safe}</text>`
      + line("M23 48h46m22 0h46", 2) + ink("M73 48l7-3 7 3-7 3Z");
  }
  const size = name.length > 10 ? 16.5 : 21;
  const widths = { " ": 0.32, I: 0.28, L: 0.61, F: 0.61, T: 0.61, O: 0.78, G: 0.78, W: 0.94 };
  const advances = [...name].map(c => (widths[c] || 0.7) * size);
  const radius = frame === "arch" ? 45 : name.length > 10 ? 49 : 47;
  const length = advances.reduce((a, b) => a + b, 0);
  const spacing = Math.min(4, (radius * 3.1 - length) / Math.max(1, advances.length - 1));
  const arc = (length + spacing * (advances.length - 1)) / radius;
  let angle = -arc / 2;
  const x = [], y = [], rotation = [];
  for (const advance of advances) {
    const a = angle + advance / (2 * radius);
    x.push((80 + radius * Math.sin(a) - advance / 2 * Math.cos(a)).toFixed(1));
    y.push((80 - radius * Math.cos(a) - advance / 2 * Math.sin(a)).toFixed(1));
    rotation.push((a * 180 / Math.PI).toFixed(1));
    angle += (advance + spacing) / radius;
  }
  const side = 56 * Math.sin(arc / 2 + 0.23);
  const base = 80 - 56 * Math.cos(arc / 2 + 0.23);
  return `<text x="${x.join(" ")}" y="${y.join(" ")}" rotate="${rotation.join(" ")}" font-size="${size}">${safe}</text>`
    + star(80 - side, base, 0.75) + star(80 + side, base, 0.75);
}

const marks = {
  // Vancouver's white sails on the harbour, with the North Shore mountains beyond.
  // Makati · a curved tower over the avenue.
  rio: ["ticket",line("M32 98q12-4 20-32t20-10q9 12 10 28q6 0 9-12q9-31 19 0l13 26M35 105q11-8 22 0t22 0t22 0t22 0M60 115q11-6 22 0t22 0",3)+disk(85,48,6)],
  kyoto: ["ticket",line("M80 41v7M33 80Q80 17 127 80Q80 91 33 80ZM80 48L57 83M80 48l23 35M80 48v69M112 95v12m-6-6h12",3)+disk(50,53,4)],
  bali: ["ticket",line("M38 94q42 11 84-2l-14 14H54ZM78 93V42L48 85l30-3M85 52l26 33-26-3ZM33 115q11-6 22 0t22 0t22 0t22 0",3)+disk(108,55,8)],
  cusco: ["ticket",line("M32 102l24-32 11 12 21-39 37 59M39 110h82M53 102h19v-8h15v-8h13M80 59l9 8 7-9M63 117h36",3)+disk(52,52,7)],
  makati: ["ticket",
    line("M32 111h96M39 108V76l18-6v38M62 109V52q14-9 30 0v56M63 61q14-8 28 0M63 71q14-8 28 0M63 81q14-8 28 0M63 91q14-8 28 0M75 49v59M99 108V67h17v41m-9-42V52M43 117h28m16 0h25",3)
    +disk(49,52,6)],
  // A rose grows out of the spine of an open book.
  barcelona: ["rosette",
    line("M80 94Q62 82 37 86V112Q62 107 80 120Q101 107 123 112V86Q98 82 80 94V120M30 91V118Q56 113 77 125H83Q104 113 130 118V91M80 96V72M81 84Q84 70 102 71Q92 85 81 84M78 82Q66 68 53 72Q59 82 78 82",3)
    +ink("M80 71Q57 68 60 49Q69 50 74 56Q66 41 81 41Q99 41 86 56Q94 48 101 49Q101 67 80 71Z")],
  // Banqiao Station's two wings and curved entrance under a sound wave.
  newtaipei: ["ticket",
    line("M31 114H129M38 108V68L71 62V94M122 108V68L89 62V94M71 69H89M47 74V89M55 72V89M63 70V89M97 70V89M105 72V89M113 74V89M61 109V97Q80 89 99 97V109ZM70 108V99M80 108V97M90 108V99M49 55H63L68 47L74 59L80 39L86 57L92 49L96 55H111",3)],
  // A painted soup bowl, sea swells and rising steam.
  naha: ["rosette",
    line("M40 78Q80 88 120 78Q116 103 91 110L89 116H71L69 110Q44 103 40 78ZM40 78Q80 69 120 78M52 91q8-9 16 0t16 0t16 0q5-5 10-4M65 67c8-9-9-9 0-19M81 67c8-9-9-9 0-23M96 67c8-9-9-9 0-19",3)
    + disk(80,103,3)+line("M52 122h56",2)],
  // A watchtower between autumn ridges.
  beijing: ["ticket",
    line("M25 98L47 76l13 9m40 0 12-12 23 22M30 104l18-12 13 4m38-1 15-6 17 13M28 113h104M54 115l10-39h32l10 39M61 76V58h8v6h7v-6h8v6h7v-6h8v18ZM61 82h38M71 113V99a9 9 0 0118 0v14",3)
    +disk(48,61,6)+gull(113,56,.8)],
  vancouver: ["ticket",
    line("M26 91l24-29 10 10 17-18 20 25 10-11 26 24M28 109h104M31 103h98",3)
    + ink("M35 101V91h90v10ZM41 90V70l15 20ZM59 90V65l15 25ZM77 90V65l15 25ZM95 90V70l15 20Z")
    + line("M34 100h92M47 108v-7m22 7v-7m22 7v-7m22 7v-7",2.5)+water],
  // An umbrella beneath the ironwork of a French Quarter gallery.
  prague: ["ticket",
    line("M36 110h88M36 101h88M43 100V70h22v30M41 70l13-24 13 24M54 46v-6M49 78v6m10-6v6M50 100v-7q4-8 8 0v7M69 100V84l8-15 8 15v16M98 100V75l7-19 7 19v25M105 57V46M94 75h22M40 119q12-20 24 0m3 0q12-20 24 0m3 0q12-20 24 0",3)],
  marrakech: ["rosette",
    line("M39 116h82M46 112V64l5 4 5-4 5 4 5-4v48M47 73h18M50 106h12M55 65V51m-5 5h10M51 75v14l10-11v13M52 98h8",3)
    +disk(55,46,3)+line("M71 113V83l21-14 23 14v30M79 113v-10q-4-12 14-21 17 9 13 21v10",3)
    +ink("M92 89l7 9-7 9-7-9Z")+line("M45 121h70M87 60l5-6 5 6-5 6Z",2.5)],
  venice: ["arch",
    line("M27 94Q80 44 133 94M28 98Q80 57 132 98M39 84v6m13-14v6m14-11v5m14-7v5m14-3v5m14 0v6m13 2v6M65 66v-9l15-8 15 8v9M74 65v-7h12v7",3)
    +ink("M42 96q8 11 32 10h19q16-1 21-12l3-11 4 3-4 12q-6 16-28 17H71Q51 114 42 96ZM61 104l7-10h17l9 10Z")
    +line("M114 89h8m-9 4h8M37 118h20m10 3h23m7-2h22",2.6)],
  cdmx: ["rosette",
    line("M39 116h82M43 110h74M48 108V85h64v23M44 84h72L80 72ZM58 77q1-21 22-21t22 21M71 72q1-15 9-16 9 1 9 16M80 55v-6",3)
    +line("M56 88v20m8-20v20m32-20v20m8-20v20",3)
    +ink("M72 110V98a8 8 0 0 1 16 0v12Z")+disk(80,81,2.8)+star(80,51,.65)],
  nola: ["arch",
    line("M28 60h104M28 65h104M34 66v52m92-52v52M34 90q0-23 23-23m69 23q0-23-23-23",3)
    +ring(44,75,5,2.5)+ring(116,75,5,2.5)
    +ink("M43 102q7-27 37-27t37 27q-10-8-19 0-18-8-36 0-9-8-19 0ZM76 79q-13 4-16 18l4-1q2-9 12-17ZM84 79q10 8 12 17l4 1Q97 83 84 79Z")
    +line("M80 72v6m0 16v20a7 7 0 0 0 14 0M36 122h23m42 0h23",3.5)],
  // Galata Tower and a passing ferry on the Golden Horn.
  istanbul: ["round",
    ink("M43 72l14-25 14 25zM47 78h20v25H47zM51 81v7h4v-7zM59 81v7h4v-7z")
    +line("M57 42v7M42 75h30M29 104h41M71 111h46l13-10H63zM73 99v-9h42v9M81 91v-8h24v8M92 82v-9h6v9",3)
    +gull(88,59,1)+gull(110,70,.84)+water],
  // A fork-tailed swallow over tram 28.
  lisbon: ["round",
    ink("M78 50q-2-7-13-12 13 1 17 8 7-9 20-10-12 6-16 14l7 7-12-4-10 6z")
    +line("M41 118h77M43 109h74l-6-42H49ZM45 88h70M65 68v19M95 68v19M44 62h71M52 110l-4 9m60-9 4 9",3.6)
    +disk(80,98,6)+line("M54 98h10m32 0h10M55 124h50",2.5)],
  // Bellows of a bandoneon under the dressmaker's crescent.
  baires: ["round",
    ink("M88 42a13 13 0 1 0 6 18 11 11 0 0 1-6-18Z")
    +star(101,55,.63)
    +line("M32 70l21 4-6 37-20-7zM128 70l-21 4 6 37 20-7zM53 75q27 12 54 0M47 110q33 16 66 0",3.4)
    +Array.from({length:7},(_,n)=>line(`M${59+n*7} ${80-Math.abs(n-3)}l${n-3} 34`,2.6)).join("")
    +[0,1,2].map(n=>disk(42-1.5*n,81+9*n,2)+disk(118+1.5*n,81+9*n,2)).join("")],
  // Liberty holding the torch above New York Harbor.
  nyc: ["ticket",
    ink("M28 113V85h9v-9h8v37h4V94h9v19h40V77h5V66h4V53h3v13h4v11h5v36h4V91h11v24H28Z")
    + line("M94 120h24M39 120h47M71 78 57 56M57 56V49M51 50h11M62 81l-8-24",3.3)
    + ink("M57 49c-9-5 2-10 0-16 10 10 6 15 0 16ZM60 112l5-35 9-5h8l7 9 7-4-3 17h-5l5 18Zm9-3h4l4-24Zm10 0h4l-1-18Z")
    + disk(77,66,6)
    + line("M67 67l-8-3m10-2-7-7m12 4-2-10m7 10 3-10m2 13 8-8m-5 12 9-3M68 66q9-7 18 0",2.7)],

  // Eiffel Tower above the Seine.
  paris: ["rosette",
    star(47,70,.82) + star(113,70,.82)
    + ink("M78 46h4v10h3q1 37 29 58H99a20 20 0 0 0-38 0H46q28-21 29-58h3Z M80 68l-6 22h12Z")
    + line("M73 57h14M69 80h22M60 97h40M40 114h80",3.4)
    + line("M48 119h24m6 0h33M61 124h37",2.2)],

  // Westminster, seen across the Thames.
  coffee: ["round",
    line("M35 110h90M80 40v9M70 61h20M69 69h22M69 93h22")
    + ink("M71 59l4-5 5-11 5 11 4 5ZM72 63h16v4H72Z")
    + ink("M68 70h24v22H68ZM71 81a9 9 0 1 0 18 0 9 9 0 1 0-18 0Z")
    + line("M80 75v6l4 2", 2.5)
    + ink("M70 95h20v15H70Zm5 2v11h3V97Zm7 0v11h3V97Z")
    + line("M39 108V91l4-8 4 8v17M47 96h13m0 12V86l4-8 1 5v25M96 108V89l4-9 4 9v19M104 95h16v13")
    + line("M51 101v6m5-6v6m53-6v6m6-6v6M36 77h18m-12-6h16", 2.2)
    + gull(109, 71, 1) + gull(99, 58, 0.7) + water],

  // The stacked bamboo sections of Taipei 101 above the hills.
  taipei: ["arch",
    line("M80 41v11M76 51h8v5h-8Z", 2.6)
    + Array.from({ length: 8 }, (_, i) => at(80, 56 + 6 * i, ink("M-11 0h22L9 4.5H-9Z"))).join("")
    + ink("M71 104h18l5 16H66Zm5 2-2 14h3l1-14Zm7 0 1 14h3l-2-14Z")
    + line("M25 121h110M32 119V97h12v22m0-16h11V86h9v20M96 106V91h12v13h9v-7h10v22")
    + ink("M50 120v-10h12v10Zm49 0v-10h12v10Z")
    + line("M23 92q11-15 17-12l11 6M96 83l14-12 27 19M35 107h4m-4 6h4m80-6h4m-4 6h4", 2.3)
    + disk(53, 67, 7) + gull(104, 57, 0.85)],

  // Oriental Pearl Tower, Shanghai Tower and the trapezoid of the World Financial Center.
  shanghai: ["rosette",
    line("M35 110h90M63 45v12M60 69v9m6-9v9M58 96l-8 14m13-12v12m5-14 8 14", 3.5)
    + disk(63, 62, 6) + ring(63, 87, 9.5, 3.5)
    + ink("M57 87a6 6 0 0 0 12 0Z")
    + line("M79 108q9-22 5-55l11-5q11 32 4 60M88 60q9 18-2 47", 3.3)
    + ink("M90 108q9-21 5-41 7 24 1 41ZM106 110V70h11l7 40Zm2-36 1 8h8l-2-8Z")
    + line("M37 107V88h10v14m0-14V77", 3)
    + gull(45, 68, 0.65) + water],

  // Marina Bay Sands and the Singapore Flyer.
  singapore: ["ticket",
    ring(115, 79, 18, 3.5) + disk(115, 79, 3)
    + line("M115 62v34M98 79h34M103 67l24 24M103 91l24-24M103 109l12-30 12 30", 2)
    + ink("M21 67q31-10 77-7-4 12-17 12H36Q24 72 21 67Z")
    + ink("M34 74h13q-7 20 0 36H28q7-20 6-36ZM53 74h13q-6 19 1 36H48q7-22 5-36ZM72 74h13q-4 20 4 36H69q6-19 3-36ZM37 78h2.5l-3 26H34Zm18 0h2.5l-2 26H53Zm20 0h2.5v26H75Z")
    + line("M21 110h118M24 116h22m67 0h23M52 117h28m7 0h19M60 123h36", 2.7)],

  // The tiled eaves and three portals of Gwanghwamun.
  seoul: ["octagon",
    ink("M41 64q19 2 25-8h28q6 10 25 8l-8 7H49ZM63 64h34v2.5H63ZM27 79q23 5 35-5v4h36v-4q12 10 35 5l-11 9H38ZM54 82h52v2.5H54Z")
    + line("M56 71v8m11-8v7m13-7v7m13-7v7m11-7v8M44 89v10m10-10v10m11-10v10m10-10v10m10-10v10m10-10v10m11-10v10m10-10v10")
    + ink("M34 99h92l6 23H28Zm10 23h14v-9a7 7 0 0 0-14 0Zm27 0h18v-10a9 9 0 0 0-18 0Zm31 0h14v-9a7 7 0 0 0-14 0Z")
    + line("M28 123h104M24 73h15m82 0h15M61 56h38", 2.6)],

  // Golden Gate Bridge.
  sf: ["round",
    line("M38 110h84M34 99h92M34 103h92", 2.6)
    + ink("M47 49h4v5h7v-5h4v61H47Zm4 10v9h7v-9Zm0 14v9h7v-9Zm0 14v10h7V87ZM98 49h4v5h7v-5h4v61H98Zm4 10v9h7v-9Zm0 14v9h7v-9Zm0 14v10h7V87Z")
    + line("M34 87Q46 70 49 55M60 55Q80 116 100 55M111 55q4 17 15 32")
    + line("M40 79v19m26-26v26m7-15v15m7-12v12m7-15v15m7-26v26m26-19v19", 2)
    + disk(80, 54, 9) + water],

  // The stepped silhouette of Burj Khalifa and a creek dhow.
  dubai: ["arch",
    line("M85 41v19M81 66V54h4", 2.5)
    + ink("M71 114V86h4v-9h4V65h4V56h5v17h4v9h4v15h5v17Zm11-45v41h3V69Zm8 19v22h3V88Z")
    + line("M28 114h106M34 100q5-25 25-33v33M57 60v7m-8 32 6-26", 3.5)
    + ink("M25 103l22 3 21-4-8 10H31ZM108 114v-14h8V86h6v28Zm17 0V97h7v17Z")
    + disk(110, 70, 8) + line("M41 121h18m7 0h26m6 0h22", 2.4)],

  // Tokyo Tower, Mount Fuji and a rising sun.
  tokyo: ["rosette",
    line("M80 40v11M76 51h8M78 52Q75 95 52 118m30-66q3 43 26 66M62 118q18-34 36 0", 3.7)
    + line("M74 66l12 13M86 66 74 79M69 86l19 14M91 86l-19 14M66 93l9 9m19-9-9 9", 2.4)
    + ink("M74 61h12v5H74ZM65 79h30v7H65ZM47 115h17v5H47Zm49 0h17v5H96Z")
    + line("M25 103q12-4 24-25h8l5 7M42 89l9 2 5-4 5 5M98 98h33m-24 6h19M41 120h78", 2.6)
    + disk(111, 75, 11)],

  // Victoria Harbour, Bank of China Tower and a Star Ferry.
  hk: ["arch",
    line("M38 94V77l9-5v18m7-7V55l22 14v14m-22-28V50m6 9V47m-6 9 22 27m-22 0 16-17")
    + line("M85 83V60l6-6 6 6v23m-6-20v19M105 88V76h9v13m0-7h8v13", 3.4)
    + line("M55 90h50m-45 0v8m10-8v8m10-8v8m10-8v8m10-8v8M44 98h72", 3.2)
    + ink("M35 101l21 3h48l21-3-12 12H47Z")
    + line("M22 118h22m8 0h34m8 0h44M58 124h46", 2.6)
    + gull(111, 66, 0.7)],

  // Römerberg's three stepped gables.
  frankfurt: ["round",
    line("M38 114V89h6v-7h6v-7h5v7h5v7h5m0 25V72h5v-8h6v-8h8v8h6v8h5v42m0-25h5v-7h5v-7h5v7h6v7h6v25M34 114h92", 3.5)
    + ring(80, 78, 5.5, 3)
    + ink("M70 89h5v7h-5Zm8 0h4v7h-4Zm7 0h5v7h-5ZM45 92h5v6h-5Zm9 0h5v6h-5Zm47 0h5v6h-5Zm9 0h5v6h-5Z")
    + ink("M46 114v-7a6 6 0 0 1 12 0v7Zm27 0v-8a7 7 0 0 1 14 0v8Zm29 0v-7a6 6 0 0 1 12 0v7Z")
    + gull(54, 63, 0.7) + line("M52 121h56", 2.5)],

  // The pinnacles and Gothic portals of the Duomo.
  milan: ["ticket",
    line("M24 122h112M29 116V76m17 40V68m16 48V61m18 7V55m18 61V61m16 48V68m17 48V76M25 116h110")
    + ink("M25 91l17-10V70l4-8 4 8v7l8-5v-7l4-10 4 10v5l14-9 14 9v-5l4-10 4 10v7l8 5v-7l4-8 4 8v11l17 10v5L80 67 25 96Z")
    + ink("M42 77h8v6h-8ZM110 77h8v6h-8Z")
    + ring(80, 81, 6.5, 3) + disk(80, 81, 2.4)
    + ink("M34 116v-12l4-6 4 6v12Zm16 0V99l4-6 4 6v17Zm21 0v-14l9-10 9 10v14Zm31 0V99l4-6 4 6v17Zm16 0v-12l4-6 4 6v12Z")
    + line("M54 84v3m52-3v3M65 99l15-14 15 14", 2.5)],

  // The lattice of the Spring Bamboo tower above Shenzhen Bay.
  shenzhen: ["round",
    line("M34 111h92M61 110Q54 73 80 42q26 31 19 68Z", 3.7)
    + line("M80 45q-22 27 15 65M80 45q22 27-15 65M67 63q-7 19 16 47M93 63q7 19-16 47M61 83l9 21m29-21-9 21", 2.5)
    + ink("M35 110V90h9v20Zm13 0V80h6v30Zm57 0V84l11-7v33Zm14 0V93h6v17Z")
    + star(47, 65, 0.85) + star(109, 62, 0.7) + water],

  // Sydney Opera House, its sails overlapping above the quay.
  sydney: ["rosette",
    line("M32 108h96M37 102h84", 3.8)
    + ink("M39 99Q36 84 25 79q22-4 35 20ZM47 77Q43 68 43 59q24 1 35 23-8 5-12 17-6-15-19-22ZM64 61q-3-7-4-15 29 4 39 25l-17 8q-8-13-18-18ZM48 64q16 6 23 17l-3 3q-5-10-20-20ZM66 51q15 5 25 18l-4 2q-8-12-21-20Z")
    + ink("M72 99q8-22 43-29-13 8-18 29ZM102 99q6-16 33-15-10 6-13 15ZM80 95q8-13 23-18-12 8-18 18Z")
    + disk(107, 60, 7) + water],

  // The suspended galleries of MASP on Avenida Paulista.
  saopaulo: ["octagon",
    line("M27 121h106M28 113h13m77 0h12M59 109h42M50 115h60", 2.6)
    + ink("M29 69h102v51h-7V75H36v45h-7ZM40 66h7v53h-7Zm73 0h7v53h-7Z")
    + ink("M22 79h116v24H22Zm6 5v11h10V84Zm94 0v11h10V84ZM50 84v11h7V84Zm11 0v11h7V84Zm11 0v11h7V84Zm11 0v11h7V84Zm11 0v11h7V84Zm11 0v11h5V84Z")
    + line("M52 62h23m9 0h16M75 57h17", 2.4)],

  // The two tapering towers and their shared skybridge.
  kl: ["octagon",
    [60,100].map(x=>at(x,0,
      ink("M-12 113V85h3V72h3V60h3v-8h6v8h3v12h3v13h3v28ZM-8 90h16v3H-8ZM-8 98h16v3H-8ZM-8 106h16v3H-8ZM-5 78H5v3H-5Z")
      +line("M0 52V42",3))).join("")
    +line("M69 84H91M71 98L80 84 89 98M38 114H122M48 121H112",3)+star(80,57,.84)],
  // Rovaniemi · the twin lights on the Lumberjack's Candle Bridge.
  rovaniemi: ["round",
    star(102,55,.82)+star(117,68,.52)+star(44,73,.6)
    + ink("M61 61h6v48h-6zM71 61h6v48h-6zM61 58q-3-7 3-13 6 6 3 13zM71 58q-3-6 3-11 6 5 3 11z")
    + line("M29 101h102M63 68L30 98M63 76L42 98M63 84L53 98M75 67L130 98M75 72L117 98M75 78L104 98M75 84L91 98",2.6)
    + line("M42 109h13m28 0h34M65 114h9",2.5)+water],

  // Table Mountain, Lion's Head and the waterfront.
  capetown: ["arch",
    disk(104, 64, 9) + gull(50, 66, 0.85)
    + line("M26 104L42 82l12 14 9-25 33 1 6 12 8 2 21 18M24 109h112", 3.6)
    + ink("M29 108l13-20 6 13-6-3-2 10Zm23 0 15-32h7l-8 20 1-11-7 23Zm18 0 7-32h5l-2 27-3-12-2 17Zm13 0 3-32h7l10 32-7-11-4 11-3-21-2 20Zm21 0-5-17 10 8-1-7 18 16Z")
    + line("M29 116h22m6 0h43m8 0h20M47 122h24m8 0h31", 2.6)],
};

const globe = ring(80, 88, 31, 4)
  + line("M49 88h62M54 72q26 10 52 0M54 104q26-10 52 0M80 57c-22 18-22 44 0 62 22-18 22-44 0-62Z");

export function cityStamp(city) {
  const [frame, engraving] = Object.hasOwn(marks, city.lesson) ? marks[city.lesson] : ["ticket", globe];
  const name = city.lesson === "rio" ? "RIO" : city.lesson === "cusco" ? "CUSCO" : city.lesson === "makati" ? "MAKATI" : city.lesson === "sf" ? "SAN FRANCISCO" : city.lesson === "hk" ? "HONG KONG" : city.en.toUpperCase();
  const foot = frame === "round" || frame === "rosette"
    ? star(80, 135, 0.95) + disk(65, 133, 2.5) + disk(95, 133, 2.5)
    : star(80, 134, 0.85) + line("M42 134h26m24 0h26", 2.5);
  return `<svg class="city-stamp" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
    ${frames[frame]}${engraving}${foot}
    <g font-family="Arial, Helvetica, sans-serif" font-weight="700" letter-spacing="0" fill="currentColor" stroke-width=".65">${lettering(name, frame)}</g>
  </svg>`;
}
