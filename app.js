/* Cucina di casa 1.10 */
(function () {
'use strict';
/* Cucina di casa: lettura degli ingredienti (quantità, nome, reparto) e stima di kcal e macro.
   Valori per 100 g di parte edibile: tabelle CREA 2019 (alimentinutrizione.it) per gli ingredienti principali;
   dove CREA non c'è, banca dati svizzera USAV o USDA. Carboidrati disponibili come li riporta CREA. */
const NUTRI = (function () {
  // [espressione, nome, reparto, kcal, P, C, G, peso di un pezzo in g, giorni di conservazione, dove, base di dispensa]
  const A = { V: 'Frutta e verdura', C: 'Carne', P: 'Pesce', L: 'Latticini e uova', S: 'Salumi e formaggi', F: 'Pane e forno', R: 'Pasta, riso e cereali', K: 'Conserve e legumi', Z: 'Surgelati', D: 'Condimenti e spezie', B: 'Dolci e colazione', W: 'Bevande', X: 'Altro' };
  const T = [
    // condimenti e base
    ['burro d.arachidi|burro di arachidi|peanut butter', "Burro d'arachidi", 'B', 625, 24.9, 8.0, 53.7, 0, 180, 'dispensa'],
    ['tahin', 'Tahina', 'D', 600, 18, 20, 54, 0, 180, 'dispensa'],
    ['maionese|mayo', 'Maionese', 'D', 742, 1.1, 0.5, 81.7, 0, 60, 'frigo'],
    ['latte di cocco|coconut milk', 'Latte di cocco', 'K', 190, 1.8, 3, 19.5, 0, 365, 'dispensa'],
    ['panna fresca|panna da montare|panna montata|whipping|heavy cream', 'Panna fresca', 'L', 337, 2.3, 3.4, 35, 0, 7, 'frigo'],
    ['panna', 'Panna', 'L', 233, 2.7, 4.0, 23.0, 0, 7, 'frigo'],
    ['olio di semi|olio di arachid', 'Olio di semi', 'D', 899, 0, 0, 99.9, 0, 365, 'dispensa', 1],
    ['olio di sesamo', 'Olio di sesamo', 'D', 899, 0, 0, 99.9, 0, 365, 'dispensa'],
    ['olio|\\bevo\\b|e\\.v\\.o', 'Olio extravergine', 'D', 899, 0, 0, 99.9, 0, 365, 'dispensa', 1],
    ['noce di burro', 'Burro', 'L', 758, 0.8, 1.1, 83.4, 10, 30, 'frigo'],
    ['burro', 'Burro', 'L', 758, 0.8, 1.1, 83.4, 0, 30, 'frigo'],
    ['strutto', 'Strutto', 'D', 900, 0, 0, 99, 0, 90, 'frigo'],
    // latticini e uova
    ['yogurt greco|skyr', 'Yogurt greco', 'L', 51, 9.0, 4.0, 0, 125, 14, 'frigo'],
    ['yogurt', 'Yogurt', 'L', 66, 3.8, 4.3, 3.9, 125, 14, 'frigo'],
    ['ricotta salata', 'Ricotta salata', 'S', 300, 20, 0, 24, 0, 30, 'frigo'],
    ['ricotta', 'Ricotta', 'L', 146, 8.8, 3.5, 10.9, 250, 5, 'frigo'],
    ['mozzarella di bufala|bufala', 'Mozzarella di bufala', 'L', 280, 17, 0.5, 24, 125, 4, 'frigo'],
    ['mozzarella|fiordilatte|fior di latte', 'Mozzarella', 'L', 253, 18.7, 0.7, 19.5, 125, 5, 'frigo'],
    ['burrata|stracciatella', 'Burrata', 'L', 330, 14, 1, 30, 125, 4, 'frigo'],
    ['parmigiano|grana', 'Parmigiano', 'S', 397, 32.4, 0, 29.7, 0, 60, 'frigo'],
    ['pecorino', 'Pecorino', 'S', 409, 26.0, 1.8, 33.1, 0, 60, 'frigo'],
    ['feta|formaggio greco|formaggio bianco greco|formaggio a pasta bianca', 'Feta', 'S', 250, 15.6, 1.5, 20.2, 0, 14, 'frigo'],
    ['mascarpone', 'Mascarpone', 'L', 453, 7.6, 0, 47, 0, 7, 'frigo'],
    ['stracchino|squacquerone|crescenza', 'Squacquerone o stracchino', 'L', 300, 18, 2, 24, 0, 5, 'frigo'],
    ['casera|gorgonzola|scamorza|provola|fontina|emmental|asiago|caprino|formaggio|cheese', 'Formaggio', 'S', 340, 23, 1, 27, 0, 21, 'frigo'],
    ['latte intero|whole milk', 'Latte intero', 'L', 64, 3.3, 4.9, 3.6, 0, 7, 'frigo'],
    ['latte', 'Latte', 'L', 46, 3.5, 5.0, 1.5, 0, 7, 'frigo'],
    ['tuorl', 'Uova', 'L', 320, 16, 0.5, 28, 18, 21, 'frigo'],
    ['album', 'Albume', 'L', 44, 10.5, 0.3, 0.1, 33, 7, 'frigo'],
    ['uov|\\begg|nitamago', 'Uova', 'L', 128, 12.4, 0.5, 8.7, 55, 21, 'frigo'],
    // farine e amidi
    ['farina di ceci', 'Farina di ceci', 'R', 360, 21, 50, 6, 0, 180, 'dispensa'],
    ['farina di mais|polenta', 'Farina di mais', 'R', 341, 8.7, 73.5, 2.7, 0, 180, 'dispensa'],
    ['fecola|amido|maizena|corn ?starch', 'Amido di mais', 'R', 328, 0.3, 87.0, 0, 0, 365, 'dispensa'],
    ['manitoba', 'Farina manitoba', 'R', 345, 13, 70, 1.5, 0, 180, 'dispensa'],
    ['farina|semola|flour', 'Farina', 'R', 323, 11.0, 71.6, 0.7, 0, 180, 'dispensa'],
    ['pangrattato|pan grattato|pane grattugiato|panko|breadcrumb', 'Pangrattato', 'F', 357, 10.1, 77.8, 2.1, 0, 180, 'dispensa'],
    ['lievito alimentare', 'Lievito alimentare', 'D', 350, 45, 35, 5, 0, 365, 'dispensa'],
    // pane
    ['piadin', 'Piadine', 'F', 320, 8, 52, 10, 120, 20, 'dispensa'],
    ['tortill', 'Tortillas', 'F', 300, 8, 50, 7, 60, 20, 'dispensa'],
    ['naan', 'Pane naan', 'F', 290, 9, 50, 6, 90, 7, 'dispensa'],
    ['pita', 'Pane pita', 'F', 275, 9, 55, 1.5, 70, 7, 'dispensa'],
    ['pane da tramezzino|pancarr|pan carr|tramezzin', 'Pane da tramezzino', 'F', 265, 8, 49, 4, 25, 10, 'dispensa'],
    ['frisell', 'Friselle', 'F', 380, 11, 75, 3, 40, 90, 'dispensa'],
    ['crackers|grissini|tarall', 'Crackers e grissini', 'F', 430, 10, 70, 12, 0, 90, 'dispensa'],
    ['pane|baguette|ciabatta|bao|panin|bun', 'Pane', 'F', 268, 8.1, 59.5, 0.5, 30, 3, 'dispensa'],
    // pasta e cereali
    ['spaghetti di soia|vermicelli di riso|spaghetti di riso|glass noodle', 'Spaghetti di soia', 'R', 350, 0.2, 86, 0.1, 0, 365, 'dispensa'],
    ['gnocchett', 'Gnocchetti', 'R', 341, 13.5, 72.7, 1.2, 0, 365, 'dispensa'],
    ['gnocch', 'Gnocchi', 'R', 164, 3.9, 37.9, 0.3, 0, 20, 'frigo'],
    ['tagliatell|pappardell|fettuccin', 'Tagliatelle', 'R', 346, 13.0, 71.0, 2.4, 0, 365, 'dispensa'],
    ['tagliolin', 'Tagliolini', 'R', 346, 13.0, 71.0, 2.4, 0, 365, 'dispensa'],
    ['lasagn', 'Lasagne', 'R', 346, 13.0, 71.0, 2.4, 0, 365, 'dispensa'],
    ['udon', 'Udon', 'R', 140, 3.5, 30, 0.4, 0, 180, 'dispensa'],
    ['noodle|soba|ramen|yakisoba|mian|mien', 'Noodles', 'R', 350, 10, 74, 1.5, 0, 365, 'dispensa'],
    ['spaghett', 'Spaghetti', 'R', 341, 13.5, 72.7, 1.2, 0, 365, 'dispensa'],
    ['linguin', 'Linguine', 'R', 341, 13.5, 72.7, 1.2, 0, 365, 'dispensa'],
    ['bucatin', 'Bucatini', 'R', 341, 13.5, 72.7, 1.2, 0, 365, 'dispensa'],
    ['fusill', 'Fusilli', 'R', 341, 13.5, 72.7, 1.2, 0, 365, 'dispensa'],
    ['penne', 'Penne', 'R', 341, 13.5, 72.7, 1.2, 0, 365, 'dispensa'],
    ['rigaton', 'Rigatoni', 'R', 341, 13.5, 72.7, 1.2, 0, 365, 'dispensa'],
    ['farfall', 'Farfalle', 'R', 341, 13.5, 72.7, 1.2, 0, 365, 'dispensa'],
    ['strozzapret', 'Strozzapreti', 'R', 341, 13.5, 72.7, 1.2, 0, 365, 'dispensa'],
    ['calamarat', 'Calamarata', 'R', 341, 13.5, 72.7, 1.2, 0, 365, 'dispensa'],
    ['zite|ziti\\b', 'Ziti', 'R', 341, 13.5, 72.7, 1.2, 0, 365, 'dispensa'],
    ['busiat|trofie|orecchiett|pacche|paccher|mezze maniche|sedanin|caserecc|tubett|ditalin|conchigli|maccheron|trenne|maltagliat|tortiglion|garganell|cavatell|mafald|anellin|stellin|ruote|eliche|radiator', 'Pasta corta', 'R', 341, 13.5, 72.7, 1.2, 0, 365, 'dispensa'],
    ['pasta', 'Pasta', 'R', 341, 13.5, 72.7, 1.2, 0, 365, 'dispensa'],
    ['cous ?cous|bulgur', 'Cous cous', 'R', 361, 13.7, 76.5, 1.1, 0, 365, 'dispensa'],
    ['farro', 'Farro', 'R', 353, 14.6, 69.3, 2.4, 0, 365, 'dispensa'],
    ['orzo', 'Orzo', 'R', 335, 10, 70, 1.5, 0, 365, 'dispensa'],
    ['quinoa', 'Quinoa', 'R', 368, 14, 64, 6, 0, 365, 'dispensa'],
    ['avena', "Fiocchi d'avena", 'B', 375, 13, 60, 7, 0, 365, 'dispensa'],
    ['riso cotto|riso.*giorno prima|riso.*giorno fa', 'Riso', 'R', 130, 2.7, 28, 0.3, 0, 2, 'frigo'],
    ['riso|rice', 'Riso', 'R', 334, 6.7, 80.4, 0.4, 0, 365, 'dispensa'],
    // legumi
    ['ceci.*secch|ceci secch', 'Ceci secchi', 'K', 343, 20.9, 46.9, 6.3, 0, 365, 'dispensa'],
    ['(fagiol|cannellin|borlott).*secch', 'Fagioli secchi', 'K', 314, 23.4, 45.5, 1.6, 0, 365, 'dispensa'],
    ['lenticch.*(secch|decorticat)', 'Lenticchie secche', 'K', 319, 22.7, 51.1, 1.0, 0, 365, 'dispensa'],
    ['hummus', 'Hummus', 'L', 250, 7, 14, 18, 0, 7, 'frigo'],
    ['ceci|chickpea', 'Ceci', 'K', 111, 6.7, 13.9, 2.3, 0, 730, 'dispensa'],
    ['cannellin', 'Fagioli cannellini', 'K', 86, 6.0, 12.5, 0.6, 0, 730, 'dispensa'],
    ['borlott', 'Fagioli borlotti', 'K', 95, 6.5, 14, 0.5, 0, 730, 'dispensa'],
    ['fagiolin|taccole', 'Fagiolini', 'V', 25, 2, 4, 0.1, 0, 5, 'frigo'],
    ['fagiol|beans|legumi', 'Fagioli', 'K', 86, 6.0, 12.5, 0.6, 0, 730, 'dispensa'],
    ['lenticch', 'Lenticchie', 'K', 109, 6.9, 16.3, 0.4, 0, 730, 'dispensa'],
    ['piselli|peas', 'Piselli', 'Z', 70, 5, 9, 0.4, 0, 180, 'freezer'],
    ['fave\\b', 'Fave', 'Z', 70, 5, 9, 0.4, 0, 180, 'freezer'],
    ['edamame', 'Edamame', 'Z', 120, 11, 9, 5, 0, 180, 'freezer'],
    ['tofu', 'Tofu', 'L', 120, 13, 2, 7, 0, 10, 'frigo'],
    ['tempeh', 'Tempeh', 'L', 190, 19, 9, 11, 0, 10, 'frigo'],
    ['seitan', 'Seitan', 'L', 120, 21, 4, 2, 0, 10, 'frigo'],
    // carne
    ['pollo arrosto', 'Pollo arrosto', 'C', 167, 25, 0, 6.5, 0, 2, 'frigo'],
    ['petto di pollo|\\bpoll[oi]\\b|chicken(?!\\s+thigh)', 'Pollo', 'C', 100, 23.3, 0, 0.8, 0, 2, 'frigo'],
    ['sovracosc|cosce|coscia|thigh', 'Cosce di pollo', 'C', 132, 18.7, 0, 6.3, 100, 2, 'frigo'],
    ['tacchino', 'Tacchino', 'C', 107, 24.0, 0, 1.2, 0, 2, 'frigo'],
    ['guancial', 'Guanciale', 'S', 650, 10, 0, 68, 0, 30, 'frigo'],
    ['pancetta arrotolata', 'Pancetta arrotolata', 'S', 530, 15.1, 0, 52.2, 0, 21, 'frigo'],
    ['pancetta|bacon', 'Pancetta', 'S', 337, 20.9, 0, 28.1, 0, 21, 'frigo'],
    ['salsicc|luganega', 'Salsiccia', 'C', 304, 15.4, 0.6, 26.7, 100, 3, 'frigo'],
    ['speck', 'Speck', 'S', 299, 30.7, 1.2, 19.1, 0, 21, 'frigo'],
    ['gambuccio|prosciutto crudo|crudo', 'Prosciutto crudo', 'S', 235, 27.8, 0.1, 13.7, 0, 7, 'frigo'],
    ['bresaola', 'Bresaola', 'S', 166, 32.4, 0.4, 3.9, 0, 7, 'frigo'],
    ['mortadella', 'Mortadella', 'S', 305, 15.7, 0.8, 26.6, 0, 7, 'frigo'],
    ['prosciutto|cotto\\b|ham', 'Prosciutto cotto', 'S', 138, 15.7, 1.7, 7.6, 0, 7, 'frigo'],
    ['macinat|trita|carne trita|hamburger|burger', 'Macinato', 'C', 154, 21.6, 0, 7.5, 0, 1, 'frigo'],
    ['agnello|costolett', 'Agnello', 'C', 159, 20.0, 0, 8.8, 0, 2, 'frigo'],
    ['coniglio', 'Coniglio', 'C', 140, 21, 0, 6, 0, 2, 'frigo'],
    ['tripp|foiolo', 'Trippa', 'C', 100, 15, 0, 4, 0, 2, 'frigo'],
    ['fegato', 'Fegato', 'C', 140, 20, 4, 4, 0, 1, 'frigo'],
    ['maiale|lonza|spalla(?! di (?:manzo|bovino|vitell\\w*|agnello))|coppa|capocollo|suino|pork', 'Maiale', 'C', 146, 20.7, 0, 7.0, 0, 2, 'frigo'],
    ['manzo|vitello|bovin|filetto(?! di (acciug|alic|sgombr|merluzz|pesce|salmon|tonno|branzin|orata))|scamone|girello|polpa di manzo|spezzatino|roast|beef|reale|cappello', 'Manzo', 'C', 132, 20.3, 0, 5.7, 0, 2, 'frigo'],
    // pesce
    ['seppi', 'Seppie', 'P', 72, 14.0, 0.7, 1.5, 0, 1, 'frigo'],
    ['calamar|totan', 'Calamari', 'P', 68, 12.6, 0.6, 1.7, 0, 1, 'frigo'],
    ['moscardin|polpo|polpi', 'Polpo', 'P', 57, 10.6, 1.4, 1.0, 800, 1, 'frigo'],
    ['gamber|mazzancoll|scampi|shrimp|prawn', 'Gamberi', 'P', 71, 13.6, 2.9, 0.6, 0, 1, 'frigo'],
    ['canocch|cicale', 'Canocchie', 'P', 70, 15, 0.5, 1, 0, 1, 'frigo'],
    ['cozze', 'Cozze', 'P', 84, 11.7, 3.4, 2.7, 0, 1, 'frigo'],
    ['vongol', 'Vongole', 'P', 65, 9.8, 3.9, 1.2, 0, 1, 'frigo'],
    ['baccal|bacalhau', 'Baccalà', 'P', 95, 21.6, 0, 1.0, 0, 3, 'frigo'],
    ['merluzz|nasello|\\bcod\\b', 'Merluzzo', 'P', 71, 17.0, 0, 0.3, 0, 1, 'frigo'],
    ['branzin|orata|spigola', 'Branzino', 'P', 100, 19, 0, 3, 250, 1, 'frigo'],
    ['salmon', 'Salmone', 'P', 185, 18.4, 1.0, 12.0, 0, 1, 'frigo'],
    ['tonno fresco', 'Tonno fresco', 'P', 110, 23, 0, 1, 0, 1, 'frigo'],
    ['tonno (in scatola |sgocciolato )?al naturale|tonno naturale', 'Tonno al naturale', 'K', 103, 24.0, 0, 0.8, 0, 730, 'dispensa'],
    ['tonno|tuna', 'Tonno in scatola', 'K', 192, 25.2, 0, 10.1, 0, 730, 'dispensa'],
    ['sgombr\\w*\\s+(?:sott.?olio|all.?olio|in olio|in scatola|in salamoia)', 'Sgombro in scatola', 'K', 177, 19.3, 0, 11.1, 0, 730, 'dispensa'],
    ['sgombr', 'Sgombro', 'P', 170, 17.0, 0.5, 11.1, 150, 1, 'frigo'],
    ['acciug.*olio|alici.*olio|alicetta', "Acciughe sott'olio", 'K', 200, 25, 0, 11, 4, 180, 'dispensa'],
    ['acciug|alici|anchov', 'Acciughe', 'P', 95, 16, 1.5, 2.6, 4, 1, 'frigo'],
    ['sard', 'Sarde', 'P', 130, 20, 1.5, 4.5, 0, 1, 'frigo'],
    ['pesce spada|spada', 'Pesce spada', 'P', 110, 17, 1, 4, 0, 1, 'frigo'],
    ['razza', 'Razza', 'P', 90, 20, 0, 1, 0, 1, 'frigo'],
    // pomodoro
    ['concentrato|tomato paste', 'Concentrato di pomodoro', 'K', 80, 4, 13, 0.5, 0, 365, 'dispensa'],
    ['passata|polpa di pomodoro|salsa di pomodoro|sugo di pomodoro', 'Passata di pomodoro', 'K', 21, 1.3, 3.0, 0.2, 0, 365, 'dispensa'],
    ['pomodori pelati|pelat|pomodori in scatola|datterini in succo|datterini gialli', 'Pomodori pelati', 'K', 22, 1.2, 3.0, 0.5, 0, 730, 'dispensa'],
    ['pomodori secchi', 'Pomodori secchi', 'K', 250, 14, 43, 3, 0, 365, 'dispensa'],
    ['pomodor|datterin|ciliegin|tomato', 'Pomodori', 'V', 20, 1, 3.5, 0.2, 120, 7, 'dispensa'],
    // verdura
    ['patat[ae] dolc|batat|sweet potato', 'Patate dolci', 'V', 86, 1.6, 20, 0.1, 250, 21, 'dispensa'],
    ['patate al forno|patate arrosto', 'Patate al forno', 'V', 140, 2.5, 22, 5, 0, 2, 'frigo'],
    ['patat|potato', 'Patate', 'V', 72, 2.0, 16.0, 0.1, 200, 30, 'dispensa'],
    ['zucchin', 'Zucchine', 'V', 15, 1.3, 1.4, 0.1, 200, 6, 'frigo'],
    ['melanzan', 'Melanzane', 'V', 20, 1, 2.6, 0.1, 300, 6, 'frigo'],
    ['friggitell', 'Friggitelli', 'V', 25, 1, 4.2, 0.3, 30, 6, 'frigo'],
    ['peperoncin', 'Peperoncino', 'D', 0, 0, 0, 0, 0, 365, 'dispensa', 1],
    ['peperon', 'Peperoni', 'V', 25, 1, 4.2, 0.3, 200, 7, 'frigo'],
    ['cipollott|spring onion|erba cipollina', 'Cipollotti', 'V', 30, 1, 6, 0.1, 30, 7, 'frigo'],
    ['scalogn', 'Scalogno', 'V', 33, 1, 7, 0.1, 30, 30, 'dispensa'],
    ['porr', 'Porri', 'V', 33, 1, 7, 0.1, 150, 10, 'frigo'],
    ['cipoll|onion', 'Cipolle', 'V', 28, 1.0, 5.7, 0.1, 120, 30, 'dispensa'],
    ['carot', 'Carote', 'V', 41, 1.1, 7.6, 0.2, 80, 14, 'frigo'],
    ['sedano rapa', 'Sedano rapa', 'V', 30, 1.5, 5, 0.3, 500, 14, 'frigo'],
    ['sedan|celery', 'Sedano', 'V', 16, 0.7, 2.5, 0.1, 50, 10, 'frigo'],
    ['fiori di zucc', 'Fiori di zucca', 'V', 15, 1, 2, 0.1, 20, 2, 'frigo'],
    ['zucca|pumpkin|squash', 'Zucca', 'V', 29, 1.1, 3.5, 0.1, 1200, 30, 'dispensa'],
    ['topinambur', 'Topinambur', 'V', 70, 2, 16, 0.1, 0, 10, 'frigo'],
    ['barbabietol|rapa rossa', 'Barbabietole', 'V', 40, 1.5, 8, 0.1, 100, 7, 'frigo'],
    ['carciof', 'Carciofi', 'V', 30, 3, 3, 0.2, 80, 5, 'frigo'],
    ['finocch|fennel', 'Finocchi', 'V', 15, 1.2, 1.5, 0, 250, 7, 'frigo'],
    ['fung|champignon|cardoncell|porcin|finferl|shiitake|pioppin|mushroom', 'Funghi', 'V', 25, 3, 1.5, 0.3, 0, 4, 'frigo'],
    ['cavolfior', 'Cavolfiore', 'V', 25, 2, 5, 0.3, 800, 7, 'frigo'],
    ['broccol|cime di rapa|friariell', 'Broccoli', 'V', 28, 3, 3, 0.3, 400, 5, 'frigo'],
    ['cavolo nero', 'Cavolo nero', 'V', 30, 3, 3, 0.5, 300, 5, 'frigo'],
    ['verza', 'Verza', 'V', 25, 2, 4, 0.1, 800, 10, 'frigo'],
    ['cavolo viola|cavolo rosso|cappuccio rosso', 'Cavolo viola', 'V', 28, 1.5, 5, 0.2, 800, 14, 'frigo'],
    ['cavolo|cappuccio|pak ?choi|bok choy', 'Cavolo cappuccio', 'V', 25, 1.5, 4, 0.1, 800, 14, 'frigo'],
    ['spinac', 'Spinaci', 'V', 23, 3, 2, 0.4, 0, 3, 'frigo'],
    ['biet|catalogna|cicori', 'Bietole o cicoria', 'V', 20, 2, 2.5, 0.3, 0, 4, 'frigo'],
    ['scarol|indivia', 'Scarola', 'V', 17, 1.3, 2, 0.2, 400, 5, 'frigo'],
    ['radicchi', 'Radicchio', 'V', 20, 1.4, 2.5, 0.2, 250, 7, 'frigo'],
    ['rucola', 'Rucola', 'V', 25, 2.6, 2, 0.7, 0, 4, 'frigo'],
    ['lattuga|insalata|misticanza|valeriana|songino|lollo|agretti|germogli', 'Insalata', 'V', 18, 1.5, 2.5, 0.2, 0, 4, 'frigo'],
    ['asparag', 'Asparagi', 'V', 25, 3, 3, 0.2, 0, 4, 'frigo'],
    ['cetriolini', "Cetriolini sott'aceto", 'K', 15, 0.5, 2.5, 0, 15, 180, 'dispensa'],
    ['cetriol', 'Cetrioli', 'V', 15, 0.7, 3, 0.1, 200, 7, 'frigo'],
    ['ravanell', 'Ravanelli', 'V', 15, 0.7, 3, 0.1, 0, 7, 'frigo'],
    ['mais', 'Mais', 'K', 85, 3, 17, 1.2, 0, 730, 'dispensa'],
    ['avocado', 'Avocado', 'V', 144, 1.8, 0.8, 14.2, 140, 4, 'dispensa'],
    ['olive', 'Olive', 'K', 148, 0.8, 1.0, 15.0, 4, 180, 'dispensa'],
    ['capper', 'Capperi', 'K', 0, 0, 0, 0, 0, 365, 'dispensa'],
    ['aglio|garlic', 'Aglio', 'V', 0, 0, 0, 0, 0, 30, 'dispensa', 1],
    ['zenzero|ginger', 'Zenzero', 'V', 0, 0, 0, 0, 0, 21, 'frigo'],
    ['limon|lemon', 'Limoni', 'V', 0, 0, 0, 0, 0, 21, 'frigo'],
    ['\\blime\\b', 'Lime', 'V', 0, 0, 0, 0, 0, 21, 'frigo'],
    ['prezzemol|basilic|coriandol|aneto|menta|maggiorana|erbe aromatiche|erbe fresche', 'Erbe fresche', 'V', 0, 0, 0, 0, 0, 5, 'frigo'],
    ['rosmarin|salvia|timo|alloro|ginepro', 'Erbe aromatiche', 'V', 0, 0, 0, 0, 0, 14, 'frigo', 1],
    // frutta
    ['succo di limone|succo di lime', 'Limoni', 'V', 0, 0, 0, 0, 0, 21, 'frigo'],
    ['succo d.arancia|arance|arancia|orange', 'Arance', 'V', 45, 0.8, 9.5, 0.2, 150, 21, 'dispensa'],
    ['mandarin', 'Mandarini', 'V', 53, 0.8, 12, 0.3, 80, 14, 'dispensa'],
    ['\\bmel[ae]\\b|apple', 'Mele', 'V', 52, 0.3, 12.5, 0.2, 150, 30, 'dispensa'],
    ['\\bper[ae]\\b', 'Pere', 'V', 55, 0.4, 13, 0.1, 150, 10, 'dispensa'],
    ['banan', 'Banane', 'V', 89, 1.1, 21, 0.3, 110, 5, 'dispensa'],
    ['dattero|datteri|\\bdates', 'Datteri', 'B', 305, 2.5, 69.0, 0.5, 10, 180, 'dispensa'],
    ['uvett|uva passa|uva sultanina|raisin', 'Uvetta', 'B', 293, 1.9, 72.0, 0.6, 0, 180, 'dispensa'],
    ['albicocch', 'Albicocche', 'V', 48, 1.4, 11, 0.4, 40, 5, 'dispensa'],
    ['melograno', 'Melograno', 'V', 70, 1.5, 15, 1, 250, 14, 'dispensa'],
    ['mirtill|lampon|frutti di bosco|fragol|berr', 'Frutti di bosco', 'Z', 45, 1, 9, 0.3, 0, 180, 'freezer'],
    ['pesch', 'Pesche', 'V', 40, 0.9, 9, 0.2, 150, 5, 'dispensa'],
    ['ananas', 'Ananas', 'V', 50, 0.5, 12, 0.1, 0, 7, 'dispensa'],
    ['fich', 'Fichi', 'V', 70, 0.9, 16, 0.3, 50, 3, 'frigo'],
    ['castagn', 'Castagne', 'V', 198, 2.9, 42.4, 1.5, 0, 10, 'dispensa'],
    // frutta secca e semi
    ['noci|walnut|gherigli', 'Noci', 'B', 702, 14.3, 5.1, 68.1, 4.5, 180, 'dispensa'],
    ['mandorl|almond', 'Mandorle', 'B', 628, 22.0, 4.6, 55.3, 1.2, 180, 'dispensa'],
    ['nocciol|hazel', 'Nocciole', 'B', 671, 13.8, 6.1, 64.1, 1.4, 180, 'dispensa'],
    ['pinol|pine nut', 'Pinoli', 'B', 604, 31.9, 4.0, 50.3, 0, 180, 'dispensa'],
    ['pistacch', 'Pistacchi', 'B', 580, 20.3, 17.6, 45.4, 0, 180, 'dispensa'],
    ['arachid|peanut', 'Arachidi', 'B', 600, 26.0, 11.2, 48.5, 0, 180, 'dispensa'],
    ['anacard|cashew', 'Anacardi', 'B', 593, 18.2, 26.6, 45.2, 0, 180, 'dispensa'],
    ['semi di cumino|semi di finocchio|semi di coriandolo', 'Spezie', 'D', 0, 0, 0, 0, 0, 365, 'dispensa', 1],
    ['sesamo|sesame', 'Semi di sesamo', 'B', 589, 17.7, 11.7, 49.8, 0, 180, 'dispensa'],
    ['semi|\\bchia\\b|\\blino\\b', 'Semi', 'B', 500, 20, 10, 35, 0, 180, 'dispensa'],
    ['cocco', 'Cocco', 'B', 660, 7, 6, 65, 0, 180, 'dispensa'],
    // dolci
    ['zucchero a velo', 'Zucchero a velo', 'B', 392, 0, 100, 0, 0, 730, 'dispensa'],
    ['zuccher|sugar', 'Zucchero', 'B', 392, 0, 100, 0, 0, 730, 'dispensa', 1],
    ['miele|honey', 'Miele', 'B', 304, 0.6, 80.3, 0, 0, 730, 'dispensa'],
    ['sciropp|agave|maple|melassa', 'Sciroppo', 'B', 260, 0, 67, 0, 0, 365, 'dispensa'],
    ['cioccolat|chocolate', 'Cioccolato', 'B', 531, 6.6, 49.7, 33.6, 0, 365, 'dispensa'],
    ['cacao|cocoa', 'Cacao amaro', 'B', 360, 20, 12, 22, 0, 365, 'dispensa'],
    ['marmellat|confettur', 'Marmellata', 'B', 250, 0, 60, 0, 0, 30, 'frigo'],
    // salse
    ['salsa di soia|\\bsoia\\b|tamari|\\bsoy', 'Salsa di soia', 'D', 60, 8, 6, 0, 0, 365, 'dispensa'],
    ['miso', 'Miso', 'D', 200, 12, 26, 6, 0, 180, 'frigo'],
    ['gochujang|doubanjiang|pasta di peperoncino|sriracha|harissa|chili crisp|olio di peperoncino|salsa piccante|hot sauce|tabasco', 'Salsa piccante', 'D', 150, 2, 25, 4, 0, 180, 'frigo'],
    ['ketchup|barbecue|bbq|hoisin|teriyaki|agrodolce|worcester|ostrica|oyster|malto', 'Salse', 'D', 150, 1, 30, 0.5, 0, 180, 'frigo'],
    ['mirin', 'Mirin', 'D', 240, 0, 43, 0, 0, 365, 'dispensa'],
    ['senape|mustard', 'Senape', 'D', 70, 4, 5, 4, 0, 180, 'frigo'],
    ['aceto|vinegar', 'Aceto', 'D', 0, 0, 0, 0, 0, 730, 'dispensa', 1],
    ['vino|wine|sake|marsala|porto\\b|cognac|brandy|rum\\b|grappa|liquore|kirsch', 'Vino', 'W', 0, 0, 0, 0, 0, 30, 'dispensa'],
    ['birra|beer', 'Birra', 'W', 0, 0, 0, 0, 0, 180, 'dispensa'],
    ['brodo|broth|stock|dashi|dado', 'Brodo o dado', 'D', 0, 0, 0, 0, 0, 365, 'dispensa', 1],
    ['lievito|yeast|bicarbonato|cremor', 'Lievito', 'D', 0, 0, 0, 0, 0, 30, 'frigo'],
    ['colatura|bottarga|caviale', 'Colatura o bottarga', 'D', 0, 0, 0, 0, 0, 365, 'dispensa'],
    ['\\bsale\\b|\\bsalt\\b', 'Sale', 'D', 0, 0, 0, 0, 0, 3650, 'dispensa', 1],
    ['\\bpepe\\b|pepper', 'Pepe', 'D', 0, 0, 0, 0, 0, 3650, 'dispensa', 1],
    ['spezi|paprika|paprica|anice|anici|oregano|tartufo|cumino|curry|curcuma|cannella|noce moscata|chiodi di garofano|garam|ras el|sumac|za.atar|zafferano|anice|cardamomo|origano|vaniglia|vanillina|psillio|fumo liquido|benishoga|katsuob|kombu|alga|nori|wakame|gelatina|aroma|essenza', 'Spezie', 'D', 0, 0, 0, 0, 0, 365, 'dispensa', 1],
    ['acqua|water|ghiaccio', 'Acqua', 'W', 0, 0, 0, 0, 0, 0, 'dispensa', 1]
  ];
  const FOODS = T.map((r, i) => ({ i, rx: new RegExp(r[0], 'i'), n: r[1], a: A[r[2]], k: r[3], P: r[4], C: r[5], F: r[6], pw: r[7], d: r[8], loc: r[9], base: !!r[10] }));
  /* ricerca per nome: alcune righe condividono il nome (tuorlo/uova, riso cotto/riso, noce di burro/burro).
     Vale l'ultima, che è la voce generica: scadenza, posto e peso del pezzo sono quelli del prodotto che compri. */
  const BY_NAME = new Map(); for (const f of FOODS) BY_NAME.set(f.n, f);
  const byName = n => BY_NAME.get(n);
  const UNITS = [
    [/^(kg|chilogramm\w*)\.?/i, 'g', 1000], [/^(g|gr|grammi|grammo|gram|grams|grm)\.?(?=\s|$|\d|[^a-zà-ù])/i, 'g', 1],
    [/^(ml|millilitri)\.?/i, 'ml', 1], [/^cl\b\.?/i, 'ml', 10], [/^dl\b\.?/i, 'ml', 100], [/^(l|litr[oi]|liter\w*)\b\.?/i, 'ml', 1000],
    [/^(cucchiain\w*|tsp|teaspoons?)\b/i, 'cucchiaino', 5], [/^(cucchiai\w*|cucchiaio|tbsp|tablespoons?)\b/i, 'cucchiaio', 12],
    [/^(tazz\w*|cups?)\b/i, 'tazza', 200], [/^(bicchier\w*)\b/i, 'bicchiere', 150], [/^(manciat\w*)\b/i, 'manciata', 30],
    [/^(pizzic\w*|presa)\b/i, 'pizzico', 0.5], [/^(spicch\w*)\b/i, 'spicchio', 5], [/^(fett\w*)\b/i, 'fetta', 30],
    [/^(foglie|foglia)\b/i, 'foglia', 0], [/^(ramett\w*|mazzett\w*|mazz\w*|ciuff\w*)\b/i, 'mazzetto', 0], [/^(coste?|gamb\w*)\b/i, 'costa', 50],
    [/^(cesp\w*)\b/i, 'cespo', 300], [/^(pz|pezz\w*)\b\.?/i, 'pz', null], [/^(vasett\w*|confezion\w*|scatolett\w*|scatol\w*|lattin\w*|barattol\w*)\b/i, 'confezione', 240],
    [/^(bustin\w*)\b/i, 'bustina', 7], [/^(cm)\b/i, 'cm', 3]
  ];
  // parte edibile (CREA): molluschi e crostacei col guscio e verdure contate a pezzi
  const EP = { Cozze: 0.32, Vongole: 0.25, Gamberi: 0.45, Seppie: 0.5, Calamari: 0.65, Polpo: 0.9 };
  const EPZ = { Patate: 0.83, Cipolle: 0.83, Carote: 0.95, Zucca: 0.81, Olive: 0.84 };
  const CLEAN = /sgusciat|pulit|polpa|\bcode\b|senza guscio|surgelat|abbattut|filett|anelli/;
  // grammi in un cucchiaio raso/colmo di casa, per tipo di ingrediente (il cucchiaino è circa 2,5 volte meno)
  const SPOON = { Burro: 10, Parmigiano: 6, Pecorino: 6, Formaggio: 6, Pangrattato: 8, Farina: 10, 'Farina di mais': 10, 'Farina di ceci': 10, 'Amido di mais': 8, Zucchero: 12, 'Zucchero a velo': 8,
    'Cacao amaro': 8, Miele: 20, Marmellata: 20, "Burro d'arachidi": 16, Tahina: 15, 'Concentrato di pomodoro': 15, Maionese: 15, Senape: 10, 'Salsa di soia': 15, Mandorle: 8, Semi: 8, 'Semi di sesamo': 8,
    Uvetta: 12, Pinoli: 10, Yogurt: 15, 'Yogurt greco': 15, Panna: 15, 'Panna fresca': 15, Latte: 15, 'Latte intero': 15, Ricotta: 20, Mascarpone: 20, "Fiocchi d'avena": 8, Riso: 15, 'Cous cous': 12 };
  const NUMW = { un: 1, uno: 1, una: 1, "un'": 1, mezzo: 0.5, mezza: 0.5, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9, dieci: 10, meta: 0.5, 'metà': 0.5, qualche: 2, alcuni: 3, alcune: 3 };
  const FR = { '½': 0.5, '⅓': 1 / 3, '¼': 0.25, '¾': 0.75, '⅔': 2 / 3 };
  function num(s) {
    s = s.trim();
    for (const k in FR) s = s.split(k).join(' ' + FR[k]);
    s = s.trim();
    let m = s.match(/^(\d+(?:[.,]\d+)?)(?:\s+(\d)\/(\d))?\s*(?:\/\s*(\d+))?\s*(?:(?:-|o)\s*\d+(?:[.,]\d+)?)?/);
    if (m && m[0].trim()) {
      let a = parseFloat(m[1].replace(',', '.'));
      if (m[2]) a += (+m[2]) / (+m[3]);
      if (m[4]) a = a / (+m[4]);
      return [a, s.slice(m[0].length)];
    }
    m = s.match(/^(?:(un'|un|uno|una|mezzo|mezza|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|qualche|alcuni|alcune)\b|(metà|meta)(?=\s))/i);
    if (m) return [NUMW[(m[1] || m[2]).toLowerCase()], s.slice(m[0].length)];
    return [null, s];
  }
  function food(s) {
    let best = null;
    for (const f of FOODS) {
      const m = s.match(f.rx);
      if (m) { const key = [m.index, -(m[0].length), f.i]; if (!best || key[0] < best[0][0] || (key[0] === best[0][0] && (key[1] < best[0][1] || (key[1] === best[0][1] && key[2] < best[0][2])))) best = [key, f]; }
    }
    return best ? best[1] : null;
  }
  const HDR = /^(per |ingredienti|condimenti|for |preparazione|occorrente|per la |per il |per i |per le )/i;
  function clean(s) {
    return s.replace(/\(.*?\)/g, ' ').replace(/\b(q\.?\s?b\.?|quanto basta|a piacere|to taste|facoltativ\w*|opzionale)\b/gi, ' ')
      .replace(/[()]/g, ' ').replace(/^[\s:,.\-*•·]+|[\s:,.\-*•·]+$/g, '').replace(/^(di|del|della|dei|degli|delle)\s+/i, '').replace(/^d['’]\s*/i, '').replace(/\s+/g, ' ').trim();
  }
  /* Legge una riga di ingredienti: {t, q, u, uf (fattore in g), n, key, g, a, base, loc, d} */
  function parse(line, servings) {
    const t = String(line || '').trim();
    let s = t.replace(/^[\-*•·]+\s*/, '').replace(/\s+/g, ' ');
    const low = s.toLowerCase();
    if (!s || /^\W*$/.test(s) || /^\(.*\)$/.test(s) || /^\+?\s*q\.?b/i.test(low) || /^ingredienti\b/i.test(low) || /^(per|x)\s+\d+\s*(persone|porzioni|pezzi|focacce|person)/i.test(low)
      || (HDR.test(low) && !/\d/.test(low)) || (s.length > 3 && s === s.toUpperCase() && !/\d/.test(s) && !/[a-zà-ù]/.test(s)) || (s.length > 80 && !/^\d/.test(s))) return { t, hdr: true };
    const qb = /q\.?\s?b\.?|quanto basta|a piacere|to taste/i.test(low);
    const opt = /facoltativ|opzional/i.test(low);
    let q = null, u = null, uf = null, rest = s;
    let [a, r] = num(s);
    if (a !== null) {
      r = r.trim(); rest = r;
      for (const [rx, un, f] of UNITS) { const m = r.match(rx); if (m) { q = a; u = un; uf = f; rest = r.slice(m[0].length); break; } }
      if (u === null) { q = a; u = 'pz'; uf = null; }
    } else {
      let m = s.match(/(\d+(?:[.,]\d+)?)\s*(kg|g|gr|grammi|ml|cl|dl|l|cucchiai\w*|cucchiain\w*|pz|pezzi)?\.?\s*\)?\s*[;.]?\s*$/i)
        || s.match(/[:(\-]\s*(\d+(?:[.,]\d+)?)\s*(kg|g|gr|grammi|ml|cl|dl|l|cucchiai\w*|cucchiain\w*|pz)?\b/i)
        || s.match(/(\d+(?:[.,]\d+)?)\s*(kg|g|gr|grammi|ml|cl|dl|l)\b/i);
      if (m) {
        q = parseFloat(m[1].replace(',', '.'));
        const us = (m[2] || '').toLowerCase();
        u = 'g'; uf = 1;
        if (us) { for (const [rx, un, f] of UNITS) { if (rx.test(us)) { u = un; uf = f; break; } } }
        else if (q < 10) { u = 'pz'; uf = null; }
        rest = (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).trim();
      }
    }
    if (q !== null && (u === 'g' || u === 'ml') && uf && uf !== 1) { q = q * uf; uf = 1; }
    const f = food(low);
    let name = clean(rest.replace(/^(di|d')\s*/i, '')) || clean(s);
    name = name.charAt(0).toUpperCase() + name.slice(1);
    const out = { t, q, u, n: name, key: f ? f.n : null, a: f ? f.a : A.X, base: f ? f.base : false, loc: f ? f.loc : 'dispensa', d: f ? f.d : 7, qb, opt, g: 0 };
    if (!f) return out;
    let grams = 0;
    const sv = servings || 4, oil = f.n.startsWith('Olio'); let fry = oil && /friggere|frittura|frigger/.test(low);
    if (q !== null && u === 'pz' && /cucchiain/.test(low)) { u = 'cucchiaino'; out.u = u; } // "cucchiaini di zucchero (2)"
    else if (q !== null && u === 'pz' && /cucchiai/.test(low)) { u = 'cucchiaio'; out.u = u; }
    const spoon = oil ? 10 : (SPOON[f.n] || 12);
    if (q !== null) {
      if (u === 'pz') grams = f.pw ? q * f.pw : (q >= 20 ? q : 0);
      else if (u === 'confezione') grams = q * (f.a === A.K ? 240 : 200);
      else if (u === 'cucchiaio') grams = q * spoon;
      else if (u === 'cucchiaino') grams = q * spoon / 2.5;
      else grams = q * (uf || 0);
    } else if (fry) grams = 0;
    else if (f.n === 'Olio di sesamo') grams = 3 * sv;
    else if (oil) grams = 8 * sv;
    else if (/Parmigiano|Pecorino/.test(f.n)) grams = 5 * sv;
    if (f.n === 'Olio di semi' && grams >= 250) fry = true; // un litro di olio di semi è per friggere
    out.g = Math.round(grams);
    // quello che si mangia davvero: l'olio di frittura che resta nel cibo, la parte edibile di molluschi col guscio e verdure intere
    let eat = grams; out.ep = 1;
    if (fry) eat = Math.min(grams || Infinity, 15 * sv);
    else if (EP[f.n] && !CLEAN.test(low)) { eat = grams * EP[f.n]; out.ep = EP[f.n]; }
    else if (u === 'pz' && EPZ[f.n]) { eat = grams * EPZ[f.n]; out.ep = EPZ[f.n]; }
    out.m = [f.k * eat / 100, f.P * eat / 100, f.C * eat / 100, f.F * eat / 100];
    return out;
  }
  /* Stima kcal, P, C, G per porzione da righe di ingredienti */
  function estimate(lines, servings) {
    const sv = servings || 4; const tot = [0, 0, 0, 0]; let cal = 0, withq = 0;
    for (const l of lines) {
      const p = parse(l, sv); if (p.hdr) continue;
      if (!p.key) { cal++; continue; }
      const z = byName(p.key);
      if (z && z.k > 0) { cal++; if (p.q !== null || /Olio|Parmigiano|Pecorino/.test(p.key)) withq++; }
      if (p.m) for (let i = 0; i < 4; i++) tot[i] += p.m[i];
    }
    return { m: tot.map(x => Math.round(x / sv)), cov: cal ? withq / cal : 0 };
  }
  const GROUP = { pesce: /^(Seppie|Calamari|Polpo|Gamberi|Canocchie|Cozze|Vongole|Baccalà|Merluzzo|Branzino|Salmone|Tonno|Sgombro|Acciughe|Sarde|Pesce spada|Razza)/,
    'carne bianca': /^(Pollo|Cosce di pollo|Tacchino|Coniglio)/,
    'carne rossa': /^(Manzo|Maiale|Agnello|Macinato|Salsiccia|Trippa|Fegato|Guanciale|Pancetta|Speck|Prosciutto|Mortadella|Bresaola)/,
    legumi: /^(Ceci|Fagioli|Lenticchie|Piselli|Fave|Edamame|Tofu|Tempeh|Seitan|Farina di ceci|Hummus)/,
    uova: /^(Uova|Albume)/, formaggi: /^(Ricotta|Mozzarella|Burrata|Feta|Formaggio|Squacquerone|Parmigiano|Pecorino|Mascarpone)/ };
  /* Analisi di una ricetta: macro per porzione, copertura, fonte proteica prevalente, verdura per porzione, ingredienti deperibili */
  function analyze(lines, servings) {
    const sv = servings || 4; const tot = [0, 0, 0, 0]; let cal = 0, withq = 0, veg = 0; const gp = {}; const per = new Set(); const keys = new Set();
    for (const l of lines) {
      const p = parse(l, sv); if (p.hdr || !p.key) { if (!p.hdr) cal++; continue; }
      keys.add(p.key);
      const z = byName(p.key);
      if (z && z.k > 0) { cal++; if (p.q !== null || /Olio|Parmigiano|Pecorino/.test(p.key)) withq++; }
      if (p.m) for (let i = 0; i < 4; i++) tot[i] += p.m[i];
      for (const g in GROUP) if (GROUP[g].test(p.key) && p.m) gp[g] = (gp[g] || 0) + p.m[1];
      if (p.a === A.V && !/Patate|Aglio|Limoni|Lime|Erbe|Zenzero|Avocado|Castagne|Datteri/.test(p.key)) veg += p.g;
      if (z && z.d <= 7 && !z.base) per.add(p.key);
    }
    let prot = 'vegetale', best = 0;
    for (const g in gp) { const v = gp[g] / sv; if (v > best) { best = v; prot = g; } }
    if (best < 8) prot = 'vegetale';
    return { m: tot.map(x => Math.round(x / sv)), cov: cal ? withq / cal : 0, prot, veg: Math.round(veg / sv), per: [...per], keys: [...keys] };
  }
  function shelf(key) { const z = byName(key); return z ? { d: z.d, loc: z.loc, a: z.a, base: z.base } : { d: 7, loc: 'dispensa', a: A.X, base: false }; }
  return { parse, estimate, analyze, food, shelf, byName, AISLES: Object.values(A), FOODS };
})();


/* Ricette di base di Cucina di casa: i piatti che cucini più spesso e i contorni di stagione. */
const CORE_RECIPES = [
  { id: 'c-cantonese', title: 'Riso alla cantonese con albume', courses: ['Primo', 'Piatto unico'], cats: ['Uovo', 'Cereali'], servings: 4, prep: 15, cook: 15,
    ingr: ['280 g di riso', '400 g di albume', '6 uova', '240 g di prosciutto cotto a dadini', '400 g di piselli surgelati', '1 cipollotto', '20 g di olio di semi', '30 ml di salsa di soia'],
    steps: ['Lessa il riso al dente e allargalo in una teglia a raffreddare: avanzato del giorno prima è ancora meglio.', 'Strapazza uova e albumi con un filo d\'olio e tienili da parte.', 'Salta il cipollotto, il cotto a dadini e i piselli per 5 minuti.', 'Aggiungi il riso a fuoco vivo, poi le uova, e sfuma con la salsa di soia.'] },
  { id: 'c-seppie', title: 'Seppie con piselli e patate', courses: ['Secondo', 'Piatto unico'], cats: ['Pesce'], servings: 4, prep: 15, cook: 45,
    ingr: ['800 g di seppie pulite', '400 g di piselli surgelati', '400 g di pomodori pelati', '800 g di patate', '100 g di cipolle', '30 g di olio extravergine', 'mezzo bicchiere di vino bianco', '1 spicchio d\'aglio', 'prezzemolo', '160 g di pane'],
    steps: ['Soffriggi cipolla e aglio nell\'olio, poi aggiungi le seppie a strisce per 5 minuti.', 'Sfuma col vino bianco, aggiungi i pelati, le patate a tocchi e i piselli.', 'Copri e cuoci a fuoco basso per 40 minuti, finché le seppie sono tenere.', 'Prezzemolo alla fine e pane per la scarpetta.'] },
  { id: 'c-tortilla', title: 'Tortilla di patate al forno con albumi', courses: ['Piatto unico', 'Secondo'], cats: ['Uovo'], servings: 2, prep: 15, cook: 35,
    ingr: ['600 g di patate', '500 g di albume', '4 uova', '150 g di cipolle', '20 g di olio extravergine'],
    steps: ['Affetta sottili patate e cipolla, condiscile con l\'olio e cuocile in teglia 15 minuti a 200 °C.', 'Sbatti uova e albumi con un pizzico di sale e versali sulle patate.', 'Altri 20 minuti in forno, finché è dorata.', 'Fredda si porta bene al lavoro.'] },
  { id: 'c-pastaceci', title: 'Pasta e ceci al rosmarino', courses: ['Primo', 'Piatto unico'], cats: ['Legumi', 'Pasta'], servings: 3, prep: 10, cook: 15,
    ingr: ['270 g di tagliatelle', '480 g di ceci sgocciolati', '300 g di pomodori pelati', '20 g di olio extravergine', '1 spicchio d\'aglio', '1 rametto di rosmarino'],
    steps: ['Scalda aglio e rosmarino nell\'olio, poi aggiungi pelati e ceci.', 'Schiaccia metà dei ceci per renderla cremosa e cuoci 10 minuti.', 'Aggiungi acqua bollente e cuoci dentro le tagliatelle spezzate.', 'Un filo d\'olio a crudo e pepe.'] },
  { id: 'c-calamari', title: 'Calamari gratinati al forno', courses: ['Secondo'], cats: ['Pesce'], servings: 3, prep: 10, cook: 18,
    ingr: ['600 g di calamari puliti', '100 g di pangrattato', '30 g di olio extravergine', '1 spicchio d\'aglio', 'prezzemolo', '1 limone'],
    steps: ['Taglia i calamari ad anelli e condiscili con pangrattato, prezzemolo, aglio e olio.', 'Disponili in teglia e cuoci a 200 °C per 15-18 minuti, grill negli ultimi 2.', 'Servi con limone.'] },
  { id: 'c-strozzapreti', title: 'Strozzapreti salsiccia, funghi e piselli', courses: ['Primo', 'Piatto unico'], cats: ['Pasta', 'Carne'], servings: 5, prep: 10, cook: 30,
    ingr: ['500 g di strozzapreti', '350 g di salsiccia o macinato di suino', '400 g di funghi', '400 g di piselli surgelati', '60 g di scalogno', '50 g di pecorino', '30 g di olio extravergine', 'mezzo bicchiere di vino bianco', '1 rametto di rosmarino'],
    steps: ['Soffriggi lo scalogno, poi rosola bene la salsiccia sbriciolata.', 'Aggiungi i funghi a pezzi e il rosmarino, sfuma col vino.', 'Unisci i piselli e un mestolo d\'acqua: 15 minuti a fuoco medio.', 'Manteca gli strozzapreti al dente nel sugo con il pecorino a fuoco spento.'] },
  { takeaway: true, id: 'c-piadina', title: 'Piadina con roast beef, rucola e grana', courses: ['Piatto unico'], cats: ['Carne'], servings: 1, prep: 5, cook: 5,
    ingr: ['1 piadina', '100 g di roast beef', '30 g di rucola', '10 g di grana'],
    steps: ['Scalda la piadina in padella, un minuto per lato.', 'Farcisci con roast beef, rucola e scaglie di grana.', 'Ai bimbi piadina col cotto.'] },
  { id: 'c-insceci', title: 'Insalata di ceci, tonno e finocchi', courses: ['Piatto unico'], cats: ['Legumi', 'Pesce', 'Insalata'], servings: 1, prep: 10, cook: 0,
    ingr: ['240 g di ceci sgocciolati', '112 g di tonno al naturale sgocciolato', '120 g di finocchi', '30 g di cipolla rossa', '10 g di olio extravergine', 'succo di limone'],
    steps: ['Sciacqua i ceci e sgocciola il tonno.', 'Affetta sottili finocchio e cipolla.', 'Condisci con olio, limone, sale e pepe.'] },
  { takeaway: true, id: 'c-rosticceria', title: 'Pollo arrosto e patate della rosticceria', courses: ['Secondo', 'Piatto unico'], cats: ['Carne', 'Pollo'], servings: 1, prep: 0, cook: 5,
    ingr: ['200 g di pollo arrosto senza pelle', '200 g di patate al forno'],
    steps: ['Pollo arrosto e patate per tutti dalla rosticceria.', 'Togli la pelle dal tuo pezzo.'] },
  { id: 'c-lenticchie', title: 'Zuppa di lenticchie e verdure', courses: ['Piatto unico'], cats: ['Legumi', 'Zuppa'], servings: 4, prep: 10, cook: 25,
    ingr: ['720 g di lenticchie sgocciolate', '400 g di pomodori pelati', '80 g di cipolle', '80 g di carote', '40 g di sedano', '20 g di olio extravergine', '1 spicchio d\'aglio', '160 g di pane'],
    steps: ['Soffriggi cipolla, carota e sedano tritati nell\'olio con l\'aglio.', 'Aggiungi lenticchie e pelati con un bicchiere d\'acqua.', 'Cuoci 20 minuti; peperoncino solo nei piatti degli adulti.', 'Servi con il pane tostato.'] },
  // contorni
  { id: 'c-verza', title: 'Verza saltata con soia e sesamo', courses: ['Contorno'], cats: ['Vegetariano'], servings: 4, prep: 5, cook: 10,
    ingr: ['600 g di verza', '15 g di olio extravergine', '15 ml di salsa di soia', '10 g di semi di sesamo'],
    steps: ['Taglia la verza a striscioline e saltala in padella con l\'olio per 8-10 minuti.', 'Aggiungi soia e sesamo alla fine.'] },
  { id: 'c-cappuccio', title: 'Insalata di cavolo cappuccio e carote', courses: ['Contorno'], cats: ['Vegetariano', 'Insalata'], servings: 3, prep: 5, cook: 0,
    ingr: ['300 g di cavolo cappuccio', '150 g di carote', '15 g di olio extravergine', 'aceto'],
    steps: ['Taglia il cappuccio a julienne sottile e grattugia le carote.', 'Condisci con olio, aceto e sale 10 minuti prima di servire.'] },
  { id: 'c-cime', title: 'Cime di rapa ripassate', courses: ['Contorno'], cats: ['Vegetariano'], servings: 3, prep: 5, cook: 10,
    ingr: ['600 g di cime di rapa', '15 g di olio extravergine', '1 spicchio d\'aglio', 'peperoncino'],
    steps: ['Sbollenta le cime 5 minuti.', 'Ripassale in padella con aglio, olio e peperoncino.'] },
  { id: 'c-radicchio', title: 'Insalata di radicchio', courses: ['Contorno'], cats: ['Vegetariano', 'Insalata'], servings: 3, prep: 3, cook: 0,
    ingr: ['240 g di radicchio', '15 g di olio extravergine', 'aceto balsamico'],
    steps: ['Taglia il radicchio a listarelle e condiscilo con olio, sale e aceto balsamico.'] },
  { id: 'c-spinaci', title: 'Spinaci saltati', courses: ['Contorno'], cats: ['Vegetariano'], servings: 3, prep: 3, cook: 7,
    ingr: ['600 g di spinaci', '15 g di olio extravergine', '1 spicchio d\'aglio'],
    steps: ['Salta gli spinaci in padella con aglio e olio per 5 minuti a fuoco vivo.'] },
  { id: 'c-mista', title: 'Insalata mista', courses: ['Contorno'], cats: ['Vegetariano', 'Insalata'], servings: 4, prep: 3, cook: 0,
    ingr: ['320 g di insalata mista', '20 g di olio extravergine', 'succo di limone'],
    steps: ['Lava l\'insalata e condiscila con olio, limone e sale.'] },
  { id: 'c-finocchi', title: 'Insalata di finocchi, arance e olive', courses: ['Contorno'], cats: ['Vegetariano', 'Insalata'], servings: 3, prep: 10, cook: 0,
    ingr: ['450 g di finocchi', '360 g di arance', '30 g di olive nere', '15 g di olio extravergine'],
    steps: ['Affetta i finocchi, pela le arance a vivo e tagliale a rondelle.', 'Unisci le olive e condisci con olio, sale e pepe.'] }
];


/* ===== Cucina di casa · nucleo: archivio nel telefono, stato, utilità ===== */
const MEALS = [['colazione', 'Colazione'], ['pranzo', 'Pranzo'], ['cena', 'Cena'], ['snack', 'Snack']];
const MEAL_LABEL = { colazione: 'Colazione', pranzo: 'Pranzo', cena: 'Cena', snack: 'Snack' };
const GG = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
const GGL = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
const MM = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
const COURSES = ['Antipasti', 'Colazione', 'Contorno', 'Dolce', 'Piatto unico', 'Primo', 'Secondo'];
const DEF_SETTINGS = {
  goals: { def: { k: 1940, C: 200, P: 150, F: 60 }, days: { 6: { k: 2185, C: 250, P: 150, F: 65 }, 0: { k: 2185, C: 250, P: 150, F: 65 } }, fi: 38, su: 78, na: 2300 },
  family: { partner: 0.6667, kids: [0.4, 0.4], ref: { cer: 150, leg: 80, car: 200, pes: 200, uova: 2 } },
  gofun: { food: null, start: null, plan: [3, 2, 2, 1, 1, 0] },
  habits: { breakfasts: [], sundayBreakfast: null, snacks: [], fruit: null, gofun: null, quickDinners: {} }
};
/* tempo per cucinare, per giorno (0 = domenica) e pasto: minuti, 0 = fuori o take away */
function defaultSchedule(H) {
  const s = {}; for (let d = 1; d <= 5; d++) s[d] = { pranzo: 15, cena: 45 };
  s[6] = { pranzo: 30, cena: 60 }; s[0] = { pranzo: 120, cena: 30 };
  for (const d in (H && H.quickDinners) || {}) if (s[d]) s[d].cena = 0;
  return s;
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const fmt = (n, d = 0) => (Math.round((+n || 0) * 10 ** d) / 10 ** d).toLocaleString('it-IT', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const r1 = n => Math.round(n * 10) / 10;
const d2k = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const k2d = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addD = (k, n) => { const d = k2d(k); d.setDate(d.getDate() + n); return d2k(d); };
const today = () => d2k(new Date());
const monday = k => { const d = k2d(k); const w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return d2k(d); };
const dayDiff = (a, b) => Math.round((k2d(b) - k2d(a)) / 864e5);
const dLabel = k => { const d = k2d(k); return GG[d.getDay()] + ' ' + d.getDate() + ' ' + MM[d.getMonth()]; };
const dLong = k => { const d = k2d(k); return GGL[d.getDay()] + ' ' + d.getDate() + ' ' + MM[d.getMonth()]; };
const wkLabel = wk => { const a = k2d(wk), b = k2d(addD(wk, 6)); return a.getDate() + (a.getMonth() !== b.getMonth() ? ' ' + MM[a.getMonth()] : '') + '–' + b.getDate() + ' ' + MM[b.getMonth()]; };
const V0 = () => ({ k: 0, P: 0, C: 0, F: 0, fi: 0, su: 0, na: 0 });
const vadd = (a, b, f = 1) => { for (const x in a) a[x] += ((b && b[x]) || 0) * f; return a; };
const vmul = (v, f) => { const o = V0(); vadd(o, v, f); return o; };

/* ---------- archivio IndexedDB (con ripiego in memoria) ---------- */
const Store = {
  db: null, ok: false,
  async open() {
    try {
      this.db = await new Promise((res, rej) => {
        const r = indexedDB.open('cucina-di-casa', 1);
        r.onupgradeneeded = () => { const d = r.result; for (const s of ['kv', 'days', 'img']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s); };
        r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
        setTimeout(() => rej(new Error('timeout')), 6000);
      });
      this.ok = true;
    } catch (e) { this.ok = false; }
    return this.ok;
  },
  tx(store, mode) { return this.db.transaction(store, mode).objectStore(store); },
  req(r) { return new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
  async get(store, key) { if (!this.ok) return undefined; return this.req(this.tx(store, 'readonly').get(key)); },
  async put(store, key, val) { if (!this.ok) return; return this.req(this.tx(store, 'readwrite').put(val, key)); },
  async del(store, key) { if (!this.ok) return; return this.req(this.tx(store, 'readwrite').delete(key)); },
  async all(store) {
    if (!this.ok) return {};
    return new Promise((res, rej) => {
      const out = {}; const c = this.tx(store, 'readonly').openCursor();
      c.onsuccess = () => { const cur = c.result; if (cur) { out[cur.key] = cur.value; cur.continue(); } else res(out); };
      c.onerror = () => rej(c.error);
    });
  },
  async clear() { if (!this.ok) return; for (const s of ['kv', 'days', 'img']) await this.req(this.tx(s, 'readwrite').clear()); }
};
const Saver = {
  t: {}, g: {},
  q(store, key, getter) { const id = store + '|' + key; clearTimeout(this.t[id]); this.g[id] = [store, key, getter]; this.t[id] = setTimeout(() => this.run(id), 350); },
  async run(id) { const x = this.g[id]; delete this.g[id]; delete this.t[id]; if (!x) return; try { await Store.put(x[0], x[1], x[2]()); } catch (e) { toast('Non sono riuscito a salvare: spazio pieno?'); } },
  flush() { for (const id in this.g) { clearTimeout(this.t[id]); this.run(id); } }
};
/* ---------- stato ---------- */
const S = {
  ready: false, tab: 'oggi', stack: [], day: today(), planWk: monday(today()), progWk: monday(today()), progTab: 'calorie', progMode: 'settimana',
  settings: clone(DEF_SETTINGS), foods: [], meals: [], recipes: [], plan: {}, days: {}, shop: { items: [] }, pantry: [], body: { log: [], sites: ['collo', 'vita', 'fianchi'] },
  weeks: {}, stats: { rej: {}, pick: {} }, imgs: {}, imgURL: {}, rmap: {}, fmap: {}, mmap: {}, macroRemain: false, shopTab: 'lista', ricQ: '', ricF: new Set(), addTab: 'tutti'
};
const save = {
  settings: () => Saver.q('kv', 'settings', () => S.settings),
  foods: () => Saver.q('kv', 'foods', () => S.foods),
  meals: () => Saver.q('kv', 'meals', () => S.meals),
  recipes: () => Saver.q('kv', 'recipes', () => S.recipes.filter(r => r.origin !== 'core' || r.edited)),
  plan: () => Saver.q('kv', 'plan', () => S.plan),
  shop: () => Saver.q('kv', 'shop', () => S.shop),
  pantry: () => Saver.q('kv', 'pantry', () => S.pantry),
  weeks: () => Saver.q('kv', 'weeks', () => S.weeks),
  stats: () => Saver.q('kv', 'stats', () => S.stats),
  body: () => Saver.q('kv', 'body', () => S.body),
  day: k => Saver.q('days', k, () => S.days[k])
};

function reindex() {
  S.rmap = {}; for (const r of S.recipes) S.rmap[r.id] = r;
  S.fmap = {}; for (const f of S.foods) S.fmap[f.id] = f;
  S.mmap = {}; for (const m of S.meals) S.mmap[m.id] = m;
}
/* Ricette di base dal codice, unite a quelle salvate (le modifiche dell'utente vincono) */
function mergeCore(saved) {
  const byId = {}; for (const r of saved) byId[r.id] = r;
  const out = [];
  const hidden = (S.settings && S.settings.hiddenCore) || [];
  for (const c of CORE_RECIPES) {
    if (hidden.includes(c.id)) { delete byId[c.id]; continue; }
    if (byId[c.id]) { out.push(byId[c.id]); delete byId[c.id]; continue; }
    out.push(prepRecipe(Object.assign({ origin: 'core', fav: false, colls: ["Tutto l'anno"], notes: [], source: '', img: null }, clone(c))));
  }
  return out.concat(Object.values(byId));
}
/* Calcola i campi derivati di una ricetta (macro stimati se mancano, fonte proteica, tempi) */
function prepRecipe(r) {
  const a = NUTRI.analyze(r.ingr || [], r.servings || 4);
  if (!r.nut || r.nutAuto) { const site = r.nut && r.nut.site; r.nut = a.m[0] > 0 ? { k: a.m[0], P: a.m[1], C: a.m[2], F: a.m[3], src: 'Ingredienti (CREA)', rel: a.cov >= 0.85 && a.m[0] <= 1000 ? 'Buona' : a.cov >= 0.6 ? 'Media' : 'Bassa' } : null; if (r.nut && site) r.nut.site = site; r.nutAuto = true; }
  if (!r.prot || r.origin !== 'rk') r.prot = r.prot && r.origin === 'rk' ? r.prot : a.prot;
  r.veg = a.veg; r.per = a.per; r.keys = a.keys;
  r.min = r.min || ((r.prep || 0) + (r.cook || 0)) || 30;
  return r;
}

/* ---------- valori nutrizionali ---------- */
function foodVals(f, q) { const base = f.u === 'pz' ? 1 : 100; const o = V0(); for (const x in o) o[x] = ((f.per[x] || 0) * q) / base; return o; }
function mealVals(m, f = 1) { const o = V0(); for (const [fid, q] of m.items) { const fd = S.fmap[fid]; if (fd) vadd(o, foodVals(fd, q * f)); } if (m.v) vadd(o, vmul(Object.assign(V0(), m.v), f)); return o; }
function recipeVals(r, f = 1) { const n = r && r.nut; if (!n) return V0(); f *= pScale(r); return { k: n.k * f, P: n.P * f, C: n.C * f, F: n.F * f, fi: 0, su: 0, na: 0 }; }
function itemVals(it) {
  if (it.t === 'recipe') { const s = it.cook === 'avanzo' && it.src ? findPlanItem(it.src) : null; return vmul(dishPV(s ? s.it : it), it.f || 1); }
  if (it.t === 'meal') { const m = S.mmap[it.ref]; return m ? mealVals(m, it.f || 1) : V0(); }
  if (it.t === 'food') { const f = S.fmap[it.ref]; return f ? foodVals(f, (it.q || f.sv) * (it.f || 1)) : V0(); }
  if (it.t === 'quick') return vadd(V0(), it.v || {});
  return V0();
}
function itemName(it) {
  if (it.t === 'recipe') return S.rmap[it.ref] ? S.rmap[it.ref].title : 'Ricetta eliminata';
  if (it.t === 'meal') return S.mmap[it.ref] ? S.mmap[it.ref].n : 'Pasto eliminato';
  if (it.t === 'food') return S.fmap[it.ref] ? S.fmap[it.ref].n : 'Alimento';
  return it.n || 'Voce';
}
function goalFor(k) { const g = S.settings.goals; const d = k2d(k).getDay(); return Object.assign({}, g.def, (g.days && g.days[d]) || {}); }
function dayLog(k) { return S.days[k] || (S.days[k] = { colazione: [], pranzo: [], cena: [], snack: [] }); }
/* il diario del giorno: le voci registrate più i piatti del piano, che contano come mangiati */
function dayTotals(k) { const d = S.days[k]; const o = V0(); if (d) for (const [m] of MEALS) for (const e of d[m] || []) vadd(o, e.v); const p = S.plan[k]; if (p) for (const [m] of MEALS) for (const it of p[m] || []) if (!it.done && !it.skip) vadd(o, itemVals(it)); return o; }
function planDay(k) { return S.plan[k] || (S.plan[k] = { colazione: [], pranzo: [], cena: [], snack: [] }); }
function planTotals(k) { const d = S.plan[k]; const o = V0(); if (!d) return o; for (const [m] of MEALS) for (const it of d[m] || []) vadd(o, itemVals(it)); return o; }
function familyPortions() { const f = S.settings.family; return (f.partner || 0) + (f.kids || []).reduce((a, b) => a + b, 0); }

/* ---------- immagini ---------- */
function dataURLtoBlob(u) { const [h, b] = u.split(','); const mime = (h.match(/data:(.*?);/) || [])[1] || 'image/jpeg'; const bin = atob(b); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type: mime }); }
function imgSrc(name) { if (!name) return ''; if (S.imgURL[name]) return S.imgURL[name]; const d = S.imgs[name]; if (!d) return ''; try { S.imgURL[name] = URL.createObjectURL(dataURLtoBlob(d)); } catch (e) { S.imgURL[name] = d; } return S.imgURL[name]; }
async function putImg(name, dataURL) { S.imgs[name] = dataURL; delete S.imgURL[name]; await Store.put('img', name, dataURL); }
function resizeImage(file, max = 500, q = 0.62) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file); const im = new Image();
    im.onload = () => { const s = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', q)); };
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('immagine')); };
    im.src = u;
  });
}

/* ---------- caricamento e import ---------- */
async function loadAll() {
  const kv = await Store.all('kv');
  S.settings = Object.assign(clone(DEF_SETTINGS), kv.settings || {});
  if (!(kv.settings && kv.settings.schedule)) S.settings.schedule = defaultSchedule(S.settings.habits);
  S.weeks = kv.weeks || {}; S.stats = kv.stats || { rej: {}, pick: {} };
  S.foods = kv.foods || []; S.meals = kv.meals || []; S.plan = kv.plan || {}; S.shop = kv.shop || { items: [] }; S.pantry = kv.pantry || [];
  S.body = kv.body || bodyDef();
  S.recipes = mergeCore((kv.recipes || []).map(r => r));
  for (const r of S.recipes) if (!r.keys) prepRecipe(r);
  S.days = await Store.all('days');
  S.imgs = await Store.all('img');
  S.hasData = !!kv.imported;
  reindex();
}
/* Importa un backup. Prima preparo e controllo tutto in memoria: se qualcosa va storto i dati del telefono restano come sono.
   Poi scrivo sopra quelli vecchi (mai una fase con l'archivio vuoto) e solo alla fine tolgo i giorni e le foto che il backup non ha. */
async function importPack(pack, mode) {
  if (!pack || pack.app !== 'cucina-di-casa') throw new Error('Questo file non è un archivio di Cucina di casa.');
  const obj = x => x && typeof x === 'object' && !Array.isArray(x), arr = x => Array.isArray(x);
  for (const [k, ok] of [['body', obj], ['recipes', arr], ['foods', arr], ['meals', arr], ['pantry', arr], ['days', obj], ['plan', obj], ['img', obj], ['settings', obj]])
    if (pack[k] != null && !ok(pack[k])) throw new Error('Il file è rovinato (' + k + '): non ho cambiato niente.');
  const KEYS = ['settings', 'weeks', 'stats', 'foods', 'meals', 'recipes', 'plan', 'shop', 'pantry', 'body', 'days', 'rmap', 'fmap', 'mmap'];
  const old = {}; for (const k of KEYS) old[k] = S[k];
  try {
    S.settings = Object.assign(clone(DEF_SETTINGS), pack.settings || {});
    if (!(pack.settings && pack.settings.schedule)) S.settings.schedule = defaultSchedule(S.settings.habits);
    S.weeks = pack.weeks || {}; S.stats = pack.stats || { rej: {}, pick: {} };
    S.foods = pack.foods || []; S.meals = pack.meals || [];
    S.recipes = mergeCore((pack.recipes || []).map(r => prepRecipe(r)));
    S.plan = pack.plan || {}; S.shop = pack.shop || { items: [] }; S.pantry = pack.pantry || [];
    S.body = pack.body && Array.isArray(pack.body.log) ? pack.body : (old.body && !pack.body ? old.body : bodyDef()); // un backup vecchio senza pesate non cancella quelle del telefono
    S.days = pack.days || {};
    migratePortions(); migrateNut(); migrate17();
    reindex();
  } catch (e) { for (const k of KEYS) S[k] = old[k]; throw new Error('Il file non si legge bene: non ho cambiato niente.'); }
  for (const id in Saver.g) { clearTimeout(Saver.t[id]); delete Saver.g[id]; delete Saver.t[id]; } // niente salvataggi in sospeso dei dati vecchi
  await Store.put('kv', 'settings', S.settings); await Store.put('kv', 'foods', S.foods); await Store.put('kv', 'meals', S.meals);
  await Store.put('kv', 'recipes', S.recipes.filter(r => r.origin !== 'core' || r.edited));
  await Store.put('kv', 'plan', S.plan); await Store.put('kv', 'shop', S.shop); await Store.put('kv', 'pantry', S.pantry);
  await Store.put('kv', 'weeks', S.weeks); await Store.put('kv', 'stats', S.stats); await Store.put('kv', 'body', S.body);
  for (const k in S.days) await Store.put('days', k, S.days[k]);
  for (const n in pack.img || {}) await Store.put('img', n, pack.img[n]);
  if (mode === 'replace') {
    const oldDays = await Store.all('days'); for (const k in oldDays) if (!(k in S.days)) await Store.del('days', k);
    const oldImg = await Store.all('img'); for (const n in oldImg) if (!(n in (pack.img || {}))) await Store.del('img', n);
  }
  for (const n in S.imgURL) { try { URL.revokeObjectURL(S.imgURL[n]); } catch (e) { } }
  S.imgURL = {}; S.imgs = await Store.all('img');
  await Store.put('kv', 'imported', new Date().toISOString());
  S.hasData = true;
}
async function exportPack() {
  const recs = S.recipes.filter(r => r.origin !== 'core' || r.edited);
  const used = new Set(recs.map(r => r.img).filter(Boolean));
  const img = {}; for (const n of used) if (S.imgs[n]) img[n] = S.imgs[n];
  return { app: 'cucina-di-casa', v: 2, created: new Date().toISOString(), settings: S.settings, foods: S.foods, meals: S.meals, recipes: recs, plan: S.plan, shop: S.shop, pantry: S.pantry, weeks: S.weeks, stats: S.stats, body: S.body, days: S.days, img };
}

/* ===== interfaccia: navigazione, icone, fogli, avvisi ===== */
const $ = s => document.querySelector(s);
const IC = {
  oggi: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 3 10.2V21h6.5v-6h5v6H21V10.2z"/></svg>',
  piano: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M7.5 14h3M13.5 14h3M7.5 17.2h3"/></svg>',
  ricette: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M6 3.5h10.5A2.5 2.5 0 0 1 19 6v14.5H7.5A2.5 2.5 0 0 1 5 18V4.5a1 1 0 0 1 1-1z"/><path d="M5 18a2.5 2.5 0 0 1 2.5-2.5H19M9 7.5h6M9 10.5h4"/></svg>',
  spesa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3.5 4.5h2.2l2.2 10.5h10.2l2-7.5H7"/><circle cx="9.5" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/></svg>',
  progresso: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 20.5h16M6.5 20V13M11 20V8.5M15.5 20v-6M20 20V4.5"/></svg>',
  colazione: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M5 5h11v8a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 7h1.5a2.5 2.5 0 0 1 0 5H16M4 20.5h13"/></svg>',
  pranzo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 10a8 5.5 0 0 1 16 0zM3.5 13.5h17M5 17h14a1 1 0 0 1 0 2.5H5A1 1 0 0 1 5 17z"/></svg>',
  cena: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3.5 12h17a8.5 7 0 0 1-17 0zM6 9V5.5M9.5 9V4M13 9V6"/></svg>',
  snack: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M20 12A8 8 0 1 1 12 4a3 3 0 0 0 4 4 3 3 0 0 0 4 4z"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="14.5" cy="14.5" r="1" fill="currentColor"/><circle cx="9.5" cy="15" r="1" fill="currentColor"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  barcode: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3.5 8V5a1.5 1.5 0 0 1 1.5-1.5h3M16 3.5h3A1.5 1.5 0 0 1 20.5 5v3M20.5 16v3a1.5 1.5 0 0 1-1.5 1.5h-3M8 20.5H5A1.5 1.5 0 0 1 3.5 19v-3M7.5 8v8M10.5 8v8M13 8v8M16.5 8v8"/></svg>',
  quick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M10.5 7.5v6M7.5 10.5h6"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 8h15l-4-4M20 16H5l4 4"/></svg>',
  dots: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
  chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 6l6 6-6 6"/></svg>',
  chevL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 6l-6 6 6 6"/></svg>',
  caret: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 9h12l-6 7z"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/></svg>',
  starF: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6.5l1.5 1.5L8 5.5M4 12.5l1.5 1.5L8 11.5M4 18.5l1.5 1.5L8 17.5M11 7h9M11 13h9M11 19h9"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4M8.2 13.2l7.6 4"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.5"/></svg>',
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>'
};
const MEAL_IC = { colazione: IC.colazione, pranzo: IC.pranzo, cena: IC.cena, snack: IC.snack };

function toast(msg, action) {
  const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>` + (action ? `<button class="tb">${esc(action.label)}</button>` : '');
  t.hidden = false; clearTimeout(toast.h);
  if (action) t.querySelector('.tb').onclick = () => { t.hidden = true; action.fn(); };
  toast.h = setTimeout(() => { t.hidden = true; }, action ? 5000 : 2600);
}
function sheet(html, onOpen) {
  const sh = $('#sheet'); sh.innerHTML = `<div class="grab"></div><div class="sheet-in">${html}</div>`; sh.hidden = false; $('#scrim').hidden = false; sh.scrollTop = 0;
  if (onOpen) onOpen(sh);
}
function closeSheet() { $('#sheet').hidden = true; $('#scrim').hidden = true; $('#sheet').innerHTML = ''; }
function confirmTap(btn, msg) { if (btn.dataset.armed) return true; btn.dataset.armed = '1'; const o = btn.innerHTML; btn.textContent = msg; setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.innerHTML = o; } }, 4000); return false; }

/* pagine sovrapposte (ricerca alimenti, dettaglio, ricetta…): il tasto Indietro del telefono le chiude */
const useHist = !window.claude; // nell'app installata il tasto Indietro di Android chiude le pagine
let ignorePop = 0;
function push(p) { if (!$('#sheet').hidden) closeSheet(); S.stack.push(p); if (useHist) try { history.pushState({ d: S.stack.length }, ''); } catch (e) { } render(); window.scrollTo(0, 0); }
function popPages(n) { for (let i = 0; i < n && S.stack.length; i++) { const p = S.stack.pop(); if (p.p === 'scan') stopScan(); } render(); }
function pop(n = 1) { n = Math.min(n, S.stack.length); if (n < 1) return; popPages(n); if (useHist) { ignorePop++; try { history.go(-n); } catch (e) { ignorePop--; } } }
function back() {
  if (!$('#sheet').hidden) { closeSheet(); return; }
  if (S.stack.length) pop(1);
}
window.addEventListener('popstate', () => {
  if (ignorePop) { ignorePop--; return; }
  if (!$('#sheet').hidden) { closeSheet(); try { history.pushState({ d: S.stack.length }, ''); } catch (e) { } return; }
  if (S.stack.length) popPages(1);
});
function replaceTop(p) { const o = S.stack.pop(); if (o && o.p === 'scan' && p.p !== 'scan') stopScan(); S.stack.push(p); render(); window.scrollTo(0, 0); }
function top() { return S.stack[S.stack.length - 1]; }
function setTab(t) { S.tab = t; if (S.stack.length) pop(S.stack.length); else render(); window.scrollTo(0, 0); }

function bar(val, goal, cls) { const p = goal > 0 ? Math.max(0, Math.min(100, val / goal * 100)) : 0; return `<div class="bar ${cls || ''}"><i style="width:${p}%"></i></div>`; }
function kcalLine(v) { return `${fmt(v.k)} cal · C ${fmt(v.C)}g G ${fmt(v.F)}g P ${fmt(v.P)}g`; }
function qtyText(q, u, ul) {
  if (q == null) return '';
  if (u === 'g' || u === 'ml') { if (q >= 1000) return fmt(q / 1000, 1) + (u === 'g' ? ' kg' : ' l'); return fmt(q < 20 ? r1(q) : Math.round(q / (q < 100 ? 5 : 10)) * (q < 100 ? 5 : 10)) + ' ' + u; }
  const n = q < 1 ? r1(q) : (Math.abs(q - Math.round(q)) < 0.13 ? Math.round(q) : Math.round(q * 2) / 2);
  const lab = { pz: '', cucchiaio: n > 1 ? 'cucchiai' : 'cucchiaio', cucchiaino: n > 1 ? 'cucchiaini' : 'cucchiaino', tazza: n > 1 ? 'tazze' : 'tazza', bicchiere: n > 1 ? 'bicchieri' : 'bicchiere', manciata: n > 1 ? 'manciate' : 'manciata', pizzico: 'pizzico', spicchio: n > 1 ? 'spicchi' : 'spicchio', fetta: n > 1 ? 'fette' : 'fetta', foglia: 'foglie', mazzetto: 'mazzetto', costa: n > 1 ? 'coste' : 'costa', cespo: 'cespo', confezione: n > 1 ? 'confezioni' : 'confezione', bustina: n > 1 ? 'bustine' : 'bustina', cm: 'cm' }[u];
  return fmt(n, 2) + (lab === undefined ? ' ' + (ul || u || '') : lab ? ' ' + lab : '');
}
function thumb(r, cls = 'th') { const s = r && r.img ? imgSrc(r.img) : ''; return s ? `<img class="${cls}" src="${s}" alt="" loading="lazy">` : `<div class="${cls} ph">${esc(((r && r.title) || '?').slice(0, 1))}</div>`; }

/* ===== Diario › Giorno: come in MyFitnessPal; i piatti del piano ci sono già e contano come mangiati ===== */
function logEntry(k, meal, e) { const d = dayLog(k); e.id = e.id || 'e' + uid(); d[meal].push(e); save.day(k); return e; }
function entryFromItem(it) { return { kind: it.t, ref: it.ref, n: itemName(it), f: it.f || 1, q: it.q || null, v: itemVals(it), plan: it.id }; }
function logFromPlan(k, meal, it) {
  const e = it.t === 'recipe' || it.t === 'meal' ? logDish(k, meal, it.t, it.ref, it.f || 1, it.id) : logEntry(k, meal, entryFromItem(it));
  it.done = true; it.logId = e.id; save.plan();
  if (it.cook === 'tutti' || it.cook === 'me') { const before = clone(S.pantry); const used = consumePantry(it); if (used.length) toast('Dispensa aggiornata: ' + used.slice(0, 3).join(', ').toLowerCase() + (used.length > 3 ? '…' : ''), pantryUndo({ before })); }
}
function unlogPlan(k, meal, it) {
  const d = dayLog(k); d[meal] = d[meal].filter(e => e.id !== it.logId && e.plan !== it.id); it.done = false; delete it.logId; save.day(k); save.plan();
}
function removeEntry(k, meal, id) {
  const d = dayLog(k); const e = d[meal].find(x => x.id === id); d[meal] = d[meal].filter(x => x.id !== id); save.day(k);
  if (e && e.plan && !d[meal].some(x => x.plan === e.plan)) { const it = (planDay(k)[meal] || []).find(x => x.id === e.plan); if (it) { it.done = false; delete it.logId; save.plan(); } }
}
function streak() {
  let n = 0, k = today(); if (!dayHas(k)) k = addD(k, -1);
  while (dayHas(k) && n < 999) { n++; k = addD(k, -1); }
  return n;
}
function dayHas(k) { if (k > today()) return false; const d = S.days[k]; return MEALS.some(([m]) => (d && (d[m] || []).length) || activeItems(k, m).length); }
function diarySeg(v) { return `<div class="seg dseg"><button class="${v === 'giorno' ? 'on' : ''}" data-a="dview" data-v="giorno">Giorno</button><button class="${v === 'settimana' ? 'on' : ''}" data-a="dview" data-v="settimana">Settimana</button></div>`; }

function viewOggi() {
  const k = S.day, g = goalFor(k), tot = dayTotals(k), wk = monday(k), st = streak();
  const remain = g.k - tot.k;
  let h = `<div class="hero"><div class="wrap">
    <div class="hrow"><button class="datebtn" data-a="pickdate">${esc(k === today() ? 'Oggi, ' + dLabel(k).toLowerCase() : dLabel(k))} ${IC.caret}</button>
    <span class="streak" title="Giorni registrati di fila">${st}<i>${IC.bolt}</i></span><button class="ib light" data-a="settings" aria-label="Impostazioni">${IC.gear}</button></div>
    ${diarySeg('giorno')}
    <div class="wkstrip">${[0, 1, 2, 3, 4, 5, 6].map(i => { const dk = addD(wk, i); const d = k2d(dk); return `<button class="wd${dk === k ? ' on' : ''}${dk === today() ? ' td' : ''}" data-a="day" data-k="${dk}"><span>${GG[d.getDay()]}</span><b>${d.getDate()}</b><i class="${dayHas(dk) ? 'ok' : ''}">${dayHas(dk) ? IC.check : ''}</i></button>`; }).join('')}</div>
  </div></div><div class="wrap oggi">`;
  h += `<section class="card calc"><div class="lab">Calorie</div><div class="crow"><div><b class="big">${fmt(tot.k)} cal</b><span class="of"> / ${fmt(g.k)}</span></div><div class="rem">${macroView() === 2 ? `<b>${fmt(g.k ? tot.k / g.k * 100 : 0)}%</b> della giornata` : `<b>${fmt(Math.abs(remain))}</b> ${remain >= 0 ? 'in meno' : 'in più'}`}</div></div>${bar(tot.k, g.k, remain < 0 ? 'over' : 'blue')}</section>`;
  const mc = [['C', 'Carboidrati', 'carb'], ['F', 'Grassi', 'fat'], ['P', 'Proteine', 'prot']];
  h += macroCard(g, tot, mc);
  const exp = S.pantry.filter(p => !p.base && p.exp && dayDiff(today(), p.exp) <= 1).sort((a, b) => a.exp.localeCompare(b.exp));
  if (exp.length && k === today()) h += `<button class="card alert" data-a="gopantry"><span class="ai">${IC.box}</span><span><b>Da usare presto</b><small>${esc(exp.slice(0, 4).map(p => p.n + ' (' + expText(p.exp) + ')').join(' · '))}</small></span>${IC.chev}</button>`;
  if (k === today()) { const pc = pendingCook(); if (pc.length) h += `<button class="card alert" data-a="rmopen"><span class="ai">${IC.check}</span><span><b>Hai cucinato?</b><small>${esc(pc.slice(0, 3).map(x => itemName(x.it)).join(' · '))}${pc.length > 3 ? '…' : ''}: manca la spunta Cucinato</small></span>${IC.chev}</button>`; }
  const cookToday = []; for (const [m] of MEALS) for (const it of activeItems(k, m)) if (isCookable(it) && !it.cooked) { const r = S.rmap[it.ref]; if (r && !cookToday.includes(r)) cookToday.push(r); }
  h += `<div class="sec-h"><h2>Pasti</h2>${cookToday.length ? `<span class="sub">In cucina: ${esc(cookToday.map(r => r.title.split(/[,(]/)[0]).join(', '))}</span>` : ''}</div>`;
  for (const [m, l] of MEALS) h += mealCard(k, m, l);
  const lim = gofunLimit(wk);
  if (lim !== null && S.settings.gofun.food) { const n = gofunCount(wk); h += `<div class="gof">Go&amp;fun questa settimana: <b>${n}</b> di ${lim} <span class="dots">${Array.from({ length: Math.max(lim, n) }, (_, i) => `<i class="${i < n ? (i < lim ? 'u' : 'x') : ''}"></i>`).join('')}</span></div>`; }
  h += `</div><button class="fab" data-a="add" data-m="${guessMeal()}" aria-label="Aggiungi alimento">${IC.plus}</button>`;
  return h;
}
/* ⇄ gira tra tre viste: mangiati, rimanenti, percentuali (quota delle calorie dai macro, con la tacca dell'obiettivo) */
const MACRO_VIEWS = ['Mangiati', 'Restano', '%'];
function macroView() { const v = S.settings.macroView; return v === 1 || v === 2 ? v : 0; }
function macroPct(v) { const k = v.C * 4 + v.P * 4 + v.F * 9; return k > 0 ? { C: v.C * 4 / k * 100, P: v.P * 4 / k * 100, F: v.F * 9 / k * 100 } : { C: 0, P: 0, F: 0 }; }
function macroCard(g, tot, mc) {
  const mv = macroView(), pe = macroPct(tot), pg = macroPct(g);
  return `<section class="card macro"><div class="seg mvseg" role="group" aria-label="Come vedere i macro">${MACRO_VIEWS.map((l, i) => `<button class="${i === mv ? 'on' : ''}" data-a="macroview" data-v="${i}" aria-pressed="${i === mv}">${i === 2 ? 'Percentuali' : l}</button>`).join('')}</div><div class="mgrid">${mc.map(([x, l, c]) => {
    if (mv === 2 && !(tot.C || tot.P || tot.F)) return `<div><div class="lab">${l}</div><div class="mv"><b>–</b><span class="of"> / ${fmt(pg[x])}%</span></div><div class="bar ${c} tk"><i style="width:0"></i><u style="left:${pg[x].toFixed(1)}%"></u></div><small class="mvdf">ancora niente</small></div>`;
    if (mv === 2) { const d = Math.round(pe[x]) - Math.round(pg[x]); return `<div><div class="lab">${l}</div><div class="mv"><b>${fmt(pe[x])}%</b><span class="of"> / ${fmt(pg[x])}%</span></div><div class="bar ${c} tk"><i style="width:${Math.min(100, pe[x]).toFixed(1)}%"></i><u style="left:${pg[x].toFixed(1)}%"></u></div><small class="mvdf${Math.abs(d) >= 5 ? ' warn' : ''}">${d === 0 ? 'in linea' : (d > 0 ? '+' : '') + d + ' punti'}</small></div>`; }
    if (mv === 1) { const left = g[x] - tot[x]; return `<div><div class="lab">${l}</div><div class="mv"><b class="${left < 0 ? 'overv' : ''}">${fmt(Math.abs(left))} g</b><span class="of"> ${left < 0 ? 'in più' : 'restano'}</span></div>${left < 0 ? bar(1, 1, 'over') : bar(left, g[x], c)}<small class="mvdf">su ${fmt(g[x])} g</small></div>`; }
    return `<div><div class="lab">${l}</div><div class="mv"><b>${fmt(tot[x])} g</b><span class="of"> / ${fmt(g[x])}</span></div>${bar(tot[x], g[x], c)}</div>`;
  }).join('')}</div>${mv === 2 ? '<p class="mvn">Quota delle calorie dai macro. La tacca è il tuo obiettivo.</p>' : ''}</section>`;
}
function guessMeal() { const hh = new Date().getHours(); return hh < 11 ? 'colazione' : hh < 15 ? 'pranzo' : hh < 18 ? 'snack' : 'cena'; }
function mealPctLine(k, tot) {
  const g = goalFor(k), p = macroPct(tot);
  return `<small class="mpl">${fmt(tot.k)} cal · <span class="mshare">${fmt(g.k ? tot.k / g.k * 100 : 0)}% della giornata</span></small><span class="mpbar"><i class="c" style="width:${p.C.toFixed(1)}%"></i><i class="f" style="width:${p.F.toFixed(1)}%"></i><i class="p" style="width:${p.P.toFixed(1)}%"></i></span><small class="mpl">C ${fmt(p.C)}% · G ${fmt(p.F)}% · P ${fmt(p.P)}%</small>`;
}
function mealCard(k, m, l) {
  const d = S.days[k] || {}; const ents = d[m] || []; const plan = activeItems(k, m);
  const tot = V0(); for (const e of ents) vadd(tot, e.v); for (const it of plan) vadd(tot, itemVals(it)); const any = ents.length + plan.length;
  let h = `<section class="card meal"><div class="mh"><span class="mi">${MEAL_IC[m]}</span><div class="mt"><b>${l}</b>${any ? (macroView() === 2 ? mealPctLine(k, tot) : `<small>${fmt(tot.k)} cal · C ${fmt(tot.C)}g G ${fmt(tot.F)}g P ${fmt(tot.P)}g</small>`) : ''}</div>
    <button class="ib" data-a="mealmenu" data-m="${m}" aria-label="Altre azioni">${IC.dots}</button><button class="pill" data-a="add" data-m="${m}">Registra</button></div>`;
  if (ents.length || plan.length) {
    h += '<div class="ml">';
    for (const it of plan) h += dishRow(k, m, it);
    h += entriesHtml(ents, m);
    h += '</div>';
  }
  if (!any) { const y = ((S.days[addD(k, -1)] || {})[m] || []).map(e => e.n).concat(activeItems(addD(k, -1), m).map(itemName)); if (y.length) h += `<button class="again" data-a="again" data-m="${m}"><span><b>Registra di nuovo il pasto di ieri</b><small>${esc(y.slice(0, 2).join(', ') + (y.length > 2 ? ' e altri ' + (y.length - 2) : ''))}</small></span>${IC.plus}</button>`; }
  return h + '</section>';
}
function entSub(e) {
  if (e.kind === 'food') { const f = S.fmap[e.ref]; return (f && f.b ? f.b + ', ' : '') + qtyText(e.q, e.u || (f && f.u), f && f.ul); }
  if (e.kind === 'recipe') return (e.f !== 1 ? fmt(e.f, 2) + ' porzioni' : '1 porzione');
  if (e.kind === 'meal') return 'I miei pasti' + (e.f !== 1 ? ' · ×' + fmt(e.f, 2) : '');
  return `C ${fmt(e.v.C)}g · G ${fmt(e.v.F)}g · P ${fmt(e.v.P)}g`;
}
function planSub(it) {
  const parts = [];
  if (it.cook === 'avanzo') parts.push('avanzo');
  else if (it.cook === 'tutti') parts.push('cucini per tutti');
  else if (it.cook === 'fuori') parts.push('fuori o take away');
  if ((it.f || 1) !== 1) parts.push('porzione ×' + fmt(it.f, 2));
  if (it.t === 'food') { const f = S.fmap[it.ref]; if (f) parts.push(qtyText(it.q || f.sv, f.u, f.ul)); }
  const pg = it.t === 'recipe' ? plateGrams(it) : 0; if (pg) parts.push('il tuo piatto ' + fmt(pg) + ' g');
  return parts.join(' · ') || '1 porzione';
}
function gofunLimit(wk) { const g = S.settings.gofun; if (!g || !g.start || !g.plan) return null; const i = Math.floor(dayDiff(g.start, wk) / 7); if (i < 0) return g.plan[0]; return g.plan[Math.min(i, g.plan.length - 1)]; }
function gofunCount(wk) { const fid = S.settings.gofun.food; let n = 0; for (let i = 0; i < 7; i++) { const dk = addD(wk, i); const d = S.days[dk] || {}; for (const [m] of MEALS) for (const e of (d[m] || []).concat(activeItems(dk, m).map(it => ({ kind: it.t, ref: it.ref, q: it.q })))) { if (e.kind === 'food' && e.ref === fid) n += Math.max(1, Math.round((e.q || 250) / 250)); else if (e.kind === 'meal' && S.mmap[e.ref] && S.mmap[e.ref].items.some(x => x[0] === fid)) n++; } } return n; }

function pickDate() {
  sheet(`<h3>Vai al giorno</h3><input type="date" id="dp" value="${S.day}"><div class="row2"><button class="btn" data-a="dpgo">Vai</button><button class="btn ghost" data-a="day" data-k="${today()}">Oggi</button></div>`);
}

/* ===== Aggiungere alimenti: ricerca, storico, inserimento rapido, codice a barre ===== */
const OFF = 'https://world.openfoodfacts.org';
function foodSub(f, q) { const v = foodVals(f, q ?? f.sv); return `${fmt(v.k)} cal${f.b ? ', ' + f.b : ''}, ${qtyText(q ?? f.sv, f.u, f.ul)}`; }
function recentFoods() {
  return S.foods.slice().sort((a, b) => (b.last || '').localeCompare(a.last || '') || (b.uses || 0) - (a.uses || 0));
}
function viewAdd(p) {
  const q = norm(p.q || ''); const tabs = [['tutti', 'Tutti'], ['pasti', 'I miei pasti'], ['ricette', 'Le mie ricette'], ['alimenti', 'I miei alimenti']].filter(t => p.target !== 'meal' || t[0] !== 'ricette'); if (p.target === 'meal' && S.addTab === 'ricette') S.addTab = 'tutti';
  let h = `<div class="pg-h"><button class="ib" data-a="back" aria-label="Indietro">${IC.back}</button>${p.target === 'meal' ? `<h1>Aggiungi a ${esc((S.stack[mealEditorPage()] || { draft: {} }).draft.n || 'nuovo pasto')}</h1>` : `<button class="mealsel" data-a="addmeal">${p.target === 'plan' ? esc(dLabel(p.k)) + ' · ' : ''}${MEAL_LABEL[p.m]} ${IC.caret}</button>`}<span class="sp"></span></div>
  <div class="wrap addp"><label class="search">${IC.search}<input id="addq" type="search" placeholder="Cerca alimento" value="${esc(p.q || '')}" autocomplete="off"></label>
  <div class="tabs4">${tabs.map(([t, l]) => `<button class="${S.addTab === t ? 'on' : ''}" data-a="addtab" data-t="${t}">${l}</button>`).join('')}</div>`;
  if (S.addTab === 'tutti') h += `<div class="twobtn"${q ? ' hidden' : ''}><button class="card bigb" data-a="scan">${IC.barcode}<span>Scansione del codice a barre</span></button>${p.target === 'meal' ? '' : `<button class="card bigb" data-a="quick" data-m="${p.m}">${IC.quick}<span>Inserimento rapido</span></button>`}</div>`;
  h += `<div id="addres">${addResults(p)}</div></div>`;
  return h;
}
function addResults(p) {
  const q = norm(p.q || ''); const t = S.addTab; let h = '';
  const match = s => !q || q.split(/\s+/).every(w => norm(s).includes(w));
  const rowF = f => `<div class="row"><button class="rn" data-a="food" data-id="${esc(f.id)}"><b>${esc(f.n)}</b><small>${esc(foodSub(f))}</small></button><button class="plusb" data-a="qadd" data-id="${esc(f.id)}" aria-label="Aggiungi">${IC.plus}</button></div>`;
  const rowM = m => { const v = mealVals(m); return `<div class="row"><button class="rn" data-a="mealt" data-id="${m.id}"><b>${esc(m.n)}</b><small>${fmt(v.k)} cal, ${m.items.length ? m.items.length + ' alimenti' : 'stima'}${m.out ? ' · fuori o take away' : ''}</small></button><button class="plusb" data-a="qaddm" data-id="${m.id}" aria-label="Aggiungi">${IC.plus}</button></div>`; };
  const rowR = r => `<div class="row"><button class="rn rr" data-a="recipe" data-id="${esc(r.id)}">${thumb(r, 'th sm')}<span><b>${esc(r.title)}</b><small>${r.nut ? fmt(recipeVals(r).k) + ' cal a porzione · P ' + fmt(recipeVals(r).P) + 'g' : 'valori non disponibili'}</small></span></button><button class="plusb" data-a="qaddr" data-id="${esc(r.id)}" aria-label="Aggiungi">${IC.plus}</button></div>`;
  if (t === 'tutti') {
    if (q) {
      const fs = S.foods.filter(f => match(f.n + ' ' + f.b)).slice(0, 30); const ms = S.meals.filter(m => match(m.n)); const rs = p.target === 'meal' ? [] : S.recipes.filter(r => match(r.title)).slice(0, 12);
      if (ms.length) h += `<h4>I miei pasti</h4>` + ms.map(rowM).join('');
      if (fs.length) h += `<h4>Alimenti</h4>` + fs.map(rowF).join('');
      if (rs.length) h += `<h4>Le mie ricette</h4>` + rs.map(rowR).join('');
      h += `<button class="card online" data-a="offsearch">${IC.search}<span><b>Cerca "${esc(p.q)}" su Open Food Facts</b><small>Banca dati libera dei prodotti confezionati</small></span></button>`;
      if (p.off) h += p.off;
    } else {
      h += `<div class="sec-h small"><h3>Storico</h3><span class="sub">Più recenti</span></div>` + recentFoods().slice(0, 40).map(rowF).join('');
    }
  } else if (t === 'pasti') {
    const ms = S.meals.filter(m => match(m.n));
    if (p.target !== 'meal') h += `<button class="card online" data-a="mealnew" data-m="${p.m}">${IC.plus}<span><b>Crea un nuovo pasto</b><small>Anche ristorante o take away, con gli alimenti o una stima</small></span></button>`;
    h += ms.length ? ms.map(rowM).join('') : `<p class="empty">Nessun pasto salvato. Dal diario, tocca ⋯ su un pasto e scegli "Salva come I miei pasti".</p>`;
  } else if (t === 'ricette') {
    const rs = S.recipes.filter(r => match(r.title) && !(r.courses || []).includes('Contorno') || (q && match(r.title)));
    h += rs.slice(0, 80).map(rowR).join('');
  } else {
    const fs = S.foods.filter(f => f.src !== 'mfp' && match(f.n + ' ' + f.b));
    h += `<button class="card online" data-a="newfood">${IC.plus}<span><b>Crea un alimento</b><small>Con i valori dell'etichetta</small></span></button>` + (fs.length ? fs.map(rowF).join('') : `<p class="empty">Gli alimenti che scansioni o crei compaiono qui.</p>`);
  }
  return h;
}
async function offSearch(p) {
  const res = $('#addres'); p.off = `<p class="empty">Cerco su Open Food Facts…</p>`; if (res) res.innerHTML = addResults(p);
  try {
    const u = `${OFF}/cgi/search.pl?search_terms=${encodeURIComponent(p.q)}&search_simple=1&action=process&json=1&page_size=20&fields=code,product_name,product_name_it,brands,quantity,serving_quantity,serving_size,nutriments`;
    const j = await fetchJSON(u, 12000);
    const prods = (j.products || []).map(x => offToFood(x, x.code)).filter(f => f && f.per.k > 0);
    S.offCache = S.offCache || {}; for (const f of prods) S.offCache[f.id] = f;
    p.off = prods.length ? `<h4>Open Food Facts</h4>` + prods.map(f => `<div class="row"><button class="rn" data-a="offfood" data-id="${esc(f.id)}"><b>${esc(f.n)}</b><small>${esc((f.b ? f.b + ' · ' : '') + fmt(f.per.k) + ' cal per 100 ' + f.u)}</small></button></div>`).join('') : `<p class="empty">Nessun prodotto trovato online.</p>`;
  } catch (e) { p.off = `<p class="empty">Non riesco a raggiungere Open Food Facts${navigator.onLine === false ? ': sei offline' : ''}. Puoi creare l'alimento con i valori dell'etichetta.</p>`; }
  if (top() === p && $('#addres')) $('#addres').innerHTML = addResults(p);
}
async function fetchJSON(u, ms = 9000) {
  const ac = new AbortController(); const t = setTimeout(() => ac.abort(), ms);
  try { const r = await fetch(u, { signal: ac.signal }); if (!r.ok) throw new Error('http ' + r.status); return await r.json(); } finally { clearTimeout(t); }
}
function offToFood(p, code) {
  if (!p) return null; const n = p.nutriments || {};
  let k = n['energy-kcal_100g']; if (k == null && n.energy_100g != null) k = n.energy_100g / 4.184;
  const liquid = /\b\d+([.,]\d+)?\s*(ml|cl|l)\b|litr/i.test(p.quantity || '');
  const na = n.sodium_100g != null ? n.sodium_100g * 1000 : (n.salt_100g != null ? n.salt_100g * 400 : 0);
  return { id: 'o' + code, n: String(p.product_name_it || p.product_name || ('Prodotto ' + code)).trim(), b: String(p.brands || '').split(',')[0].trim(), u: liquid ? 'ml' : 'g', ul: liquid ? 'ml' : 'g',
    per: { k: r1(+k || 0), P: r1(+n.proteins_100g || 0), C: r1(+n.carbohydrates_100g || 0), F: r1(+n.fat_100g || 0), fi: r1(+n.fiber_100g || 0), su: r1(+n.sugars_100g || 0), na: Math.round(na) },
    sv: +p.serving_quantity > 0 ? +p.serving_quantity : 100, svl: p.serving_size || '', barcode: String(code || ''), src: 'off', uses: 0, last: null, incomplete: k == null };
}

/* ---------- dettaglio alimento (come "Aggiungi alimento" di MyFitnessPal) ---------- */
function offLink(f) { const c = String(f.barcode || '').replace(/\D/g, ''); return c.length >= 8 ? `<a class="offl" href="https://it.openfoodfacts.org/product/${c}" target="_blank" rel="noopener">Scheda su Open Food Facts ↗</a>` : ''; }
function viewFood(p) {
  const f = p.food || S.fmap[p.fid]; if (!f) return '<p class="empty">Alimento non trovato.</p>';
  if (p.n == null) { if (p.eid && p.q && f.u !== 'pz') { p.n = Math.round(p.q * 10) / 10; p.size = 1; } else { p.n = 1; p.size = p.q ? p.q : f.sv; } } // una voce già nel diario: scrivi direttamente i grammi
  const q = p.n * p.size; const v = foodVals(f, q); const g = goalFor(p.k);
  const kc = Math.max(1, v.C * 4 + v.F * 9 + v.P * 4);
  const sizes = f.u === 'pz' ? [[1, '1 ' + f.ul]] : [[f.sv, fmt(f.sv, 1) + ' ' + f.u + (f.svl ? ' (' + f.svl + ')' : '')], [100, '100 ' + f.u], [1, '1 ' + f.u]].filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i);
  if (!sizes.some(s => s[0] === p.size)) sizes.unshift([p.size, fmt(p.size, 1) + ' ' + (f.u === 'pz' ? f.ul : f.u)]);
  const wk = monday(p.k);
  let h = `<div class="pg-h"><button class="ib" data-a="back" aria-label="Indietro">${IC.back}</button><h1>${p.eid ? 'Modifica voce' : p.target === 'meal' ? 'Aggiungi al pasto' : 'Aggiungi alimento'}</h1><button class="ib acc" data-a="foodok" aria-label="Salva">${IC.check}</button></div>
  <div class="wrap fd"><div class="fdn"><h2>${esc(f.n)}${f.b ? ` <span>(${esc(f.b)})</span>` : ''}</h2>${f.src === 'off' && !S.fmap[f.id] ? `<small>Da Open Food Facts${f.barcode ? ' · ' + esc(f.barcode) : ''}</small>` : ''}${offLinks(f)}</div>
  <div class="frows">
    ${p.target === 'meal' ? '' : `<label class="fr"><span>Pasto</span><select id="fdm">${MEALS.map(([m, l]) => `<option value="${m}" ${p.m === m ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`}
    <label class="fr"><span>${p.size === 1 && f.u !== 'pz' ? (f.u === 'ml' ? 'Millilitri' : 'Grammi') : 'Numero di porzioni'}</span><input id="fdn" type="number" inputmode="decimal" step="${p.size === 1 && f.u !== 'pz' ? 1 : 0.25}" min="0.05" value="${p.n}"></label>
    <label class="fr"><span>Dimensione della porzione</span><select id="fds">${sizes.map(([s, l]) => `<option value="${s}" ${s === p.size ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
  </div>`;
  if (!p.eid && p.target !== 'plan' && p.target !== 'meal') h += `<div class="multi"><div class="lab">Aggiungi a più giorni</div><div class="wkstrip light">${[0, 1, 2, 3, 4, 5, 6].map(i => { const dk = addD(wk, i); const on = (p.days || [p.k]).includes(dk); return `<button class="dd${on ? ' on' : ''}" data-a="fdday" data-k="${dk}"><span>${GG[k2d(dk).getDay()]}</span><b>${k2d(dk).getDate()}</b></button>`; }).join('')}</div></div>`;
  h += foodPanHtml(p, f, q);
  const pc = x => Math.round(x / kc * 100);
  h += `<div class="fsum card">${ring(v.k, [[v.C * 4, 'var(--carb)'], [v.F * 9, 'var(--fat)'], [v.P * 4, 'var(--prot)']])}
    <div class="fm c"><i>${pc(v.C * 4)}%</i><b>${fmt(v.C, 1)} g</b><span>Carboidrati</span></div><div class="fm f"><i>${pc(v.F * 9)}%</i><b>${fmt(v.F, 1)} g</b><span>Grassi</span></div><div class="fm p"><i>${pc(v.P * 4)}%</i><b>${fmt(v.P, 1)} g</b><span>Proteine</span></div></div>
  <div class="card pgoal"><div class="lab">Percentuale dei tuoi obiettivi giornalieri</div><div class="pg4">${[['k', 'Calorie', 'blue', g.k, ''], ['C', 'Carboidrati', 'carb', g.C, ' g'], ['F', 'Grassi', 'fat', g.F, ' g'], ['P', 'Proteine', 'prot', g.P, ' g']].map(([x, l, c, gg, u]) => `<div><span>${l}</span>${bar(v[x], gg, c)}<small><em>${Math.round(v[x] / gg * 100)}%</em>${fmt(gg)}${u}</small></div>`).join('')}</div></div>
  <div class="card ntab">${[['Calorie', fmt(v.k)], ['Grassi totali', fmt(v.F, 1) + ' g'], ['Carboidrati totali', fmt(v.C, 1) + ' g'], ['Fibre alimentari', fmt(v.fi, 1) + ' g'], ['Zuccheri', fmt(v.su, 1) + ' g'], ['Proteine', fmt(v.P, 1) + ' g'], ['Sodio', fmt(v.na) + ' mg']].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>
  <div class="row2 pad"><button class="btn ghost" data-a="editfood">${IC.edit} Modifica valori</button>${p.eid ? `<button class="btn warn" data-a="delent">${IC.trash} Elimina voce</button>` : ''}</div></div>`;
  return h;
}
function ring(k, parts, size = 92) {
  const R = 38, C = 2 * Math.PI * R, tot = parts.reduce((a, b) => a + b[0], 0) || 1; let s = 0, o = '';
  for (const [v, c] of parts) { const l = v / tot; if (l > 0) o += `<circle cx="46" cy="46" r="${R}" fill="none" stroke="${c}" stroke-width="9" stroke-dasharray="${Math.max(0, l * C - 1.5)} ${C}" stroke-dashoffset="${-s * C}" transform="rotate(-90 46 46)"/>`; s += l; }
  return `<svg class="ring" viewBox="0 0 92 92" width="${size}" height="${size}" role="img" aria-label="${fmt(k)} calorie"><circle cx="46" cy="46" r="${R}" fill="none" stroke="var(--line)" stroke-width="9"/>${o}<text x="46" y="47" text-anchor="middle" font-size="19" font-weight="700" fill="var(--ink)">${fmt(k)}</text><text x="46" y="63" text-anchor="middle" font-size="11" fill="var(--muted)">cal</text></svg>`;
}
function ensureFood(f) { if (!S.fmap[f.id]) { S.foods.push(f); S.fmap[f.id] = f; save.foods(); } return S.fmap[f.id]; }
function foodOk(p) {
  const f0 = p.food || S.fmap[p.fid]; const f = ensureFood(f0); const q = p.n * p.size; const m = $('#fdm') ? $('#fdm').value : p.m;
  f.uses = (f.uses || 0) + 1; f.last = today(); save.foods();
  if (p.target === 'meal') { addToMealDraft([[f.id, q]], f.n); pop(S.stack.length - 1 - mealEditorPage()); return; }
  if (p.target === 'plan') { planDay(p.k)[m].push({ id: 'p' + uid(), t: 'food', ref: f.id, q, f: 1, cook: 'me', lock: true }); save.plan(); pop(S.stack.length - (S.stack.findIndex(x => x.p === 'add'))); toast('Aggiunto al piano'); return; }
  if (p.eid) { const d = dayLog(p.k); const e = (d[p.em] || []).find(x => x.id === p.eid); if (e) { e.q = q; e.u = f.u; e.v = foodVals(f, q); e.n = f.n; if (e.iv) e.ig = f.u === 'pz' ? (f.pw ? q * f.pw : e.ig) : q; if (m !== p.em) { d[p.em] = d[p.em].filter(x => x !== e); delete e.grp; delete e.plan; d[m].push(e); } save.day(p.k); } pop(); toast('Voce aggiornata'); return; }
  const days = p.days || [p.k]; for (const k of days) logEntry(k, m, { kind: 'food', ref: f.id, n: f.n, q, u: f.u, v: foodVals(f, q) });
  const res = p.pan ? pantryApply([foodTakeLine(f, q * days.length)]) : null;
  const n = S.stack.findIndex(x => x.p === 'add'); pop(n >= 0 ? S.stack.length - n : 1);
  if (res) pantryToast(`${f.n} registrato`, res); else toast(`${f.n} registrato`);
}
function quickAddFood(fid, p) { const f = S.fmap[fid]; if (!f) return; if (p.target === 'meal') { addToMealDraft([[f.id, f.sv]], f.n + ' ' + qtyText(f.sv, f.u, f.ul)); return; } if (p.target === 'plan') { planDay(p.k)[p.m].push({ id: 'p' + uid(), t: 'food', ref: f.id, q: f.sv, f: 1, cook: 'me', lock: true }); save.plan(); toast('Aggiunto al piano'); return; } logEntry(p.k, p.m, { kind: 'food', ref: f.id, n: f.n, q: f.sv, u: f.u, v: foodVals(f, f.sv) }); f.uses = (f.uses || 0) + 1; f.last = today(); save.foods(); offerPantry(`${f.n}: ${qtyText(f.sv, f.u, f.ul)} in ${MEAL_LABEL[p.m].toLowerCase()}`, [foodTakeLine(f, f.sv)]); }
function portionSheet(kind, id, p) {
  const isR = kind === 'recipe'; const o = isR ? S.rmap[id] : S.mmap[id]; if (!o) return;
  S.ps = { kind, id, f: 1, m: p.m, k: p.k, target: p.target };
  const draw = () => { const v = isR ? recipeVals(o, S.ps.f) : mealVals(o, S.ps.f); return `<h3>${esc(isR ? o.title : o.n)}</h3><p class="sub">${isR ? 'Valori a porzione stimati' : o.items.map(x => S.fmap[x[0]] ? S.fmap[x[0]].n + ' ' + qtyText(x[1], S.fmap[x[0]].u, S.fmap[x[0]].ul) : '').join(' · ')}</p>
    <div class="step"><button data-a="psf" data-d="-0.25">−</button><b>${fmt(S.ps.f, 2)} ${isR ? (S.ps.f === 1 ? 'porzione' : 'porzioni') : '×'}</b><button data-a="psf" data-d="0.25">+</button></div>
    <div class="mgrid4"><div><b>${fmt(v.k)}</b><span>cal</span></div><div><b>${fmt(v.C)}</b><span>carbo</span></div><div><b>${fmt(v.F)}</b><span>grassi</span></div><div><b>${fmt(v.P)}</b><span>proteine</span></div></div>
    <label class="fr"><span>Pasto</span><select id="psm">${MEALS.map(([m, l]) => `<option value="${m}" ${S.ps.m === m ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    ${psPanHtml()}
    <div class="row2"><button class="btn" data-a="psok">${S.ps.target === 'plan' ? 'Aggiungi al piano' : 'Registra'}</button></div>`; };
  sheet(draw()); S.ps.draw = draw;
}
function psOk() {
  const ps = S.ps; const m = $('#psm') ? $('#psm').value : ps.m; const it = { id: 'p' + uid(), t: ps.kind, ref: ps.id, f: ps.f, cook: ps.kind === 'recipe' ? 'tutti' : 'me', lock: true };
  closeSheet();
  if (ps.target === 'plan') { planDay(ps.k)[m].push(it); save.plan(); const n = S.stack.findIndex(x => x.p === 'add'); if (n >= 0) pop(S.stack.length - n); else render(); toast('Aggiunto al piano'); return; }
  if (ps.kind === 'recipe') { // una ricetta nel diario è un piatto: ha la sua scheda con ingredienti, per chi cucini e Cucinato
    const r = S.rmap[ps.id]; it.cook = r && isMainDish(r) && (m === 'pranzo' || m === 'cena') ? 'tutti' : 'me'; planDay(ps.k)[m].push(it); save.plan();
    const n = S.stack.findIndex(x => x.p === 'add'); if (n >= 0) pop(S.stack.length - n); else render();
    toast(`${itemName(it)} nel diario: tocca il piatto per ingredienti e Cucinato`); return;
  }
  logDish(ps.k, m, ps.kind, ps.id, ps.f);
  const res = ps.pan && ps.pan !== 'no' && ps.pan !== 'none' ? pantryApply(psPanLines()) : null;
  const n = S.stack.findIndex(x => x.p === 'add'); if (n >= 0) pop(S.stack.length - n); else render();
  if (res) pantryToast(`${itemName(it)} registrato`, res); else toast(`${itemName(it)} registrato`);
}
function quickSheet(m) {
  sheet(`<h3>Inserimento rapido</h3><p class="sub">Per quando mangi fuori o non trovi l'alimento: una stima va benissimo.</p>
  <form class="form" data-f="quick"><label class="full">Descrizione<input name="n" placeholder="Es. cena dai suoceri"></label>
  <label>Calorie<input name="k" type="number" inputmode="numeric" required></label><label>Carboidrati g<input name="C" type="number" inputmode="decimal"></label>
  <label>Grassi g<input name="F" type="number" inputmode="decimal"></label><label>Proteine g<input name="P" type="number" inputmode="decimal"></label>
  <label class="full">Pasto<select name="m">${MEALS.map(([x, l]) => `<option value="${x}" ${x === m ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  <button class="btn full" type="submit">Registra</button></form>`);
}

/* ---------- alimento nuovo o modificato ---------- */
function viewFoodEdit(p) {
  const f = p.draft;
  const fld = (k, l, step = 'any') => `<label>${l}<input name="${k}" type="number" inputmode="decimal" step="${step}" value="${!S.fmap[f.id] && !f.per[k] ? '' : (f.per[k] ?? '')}"></label>`;
  return `<div class="pg-h"><button class="ib" data-a="back" aria-label="Indietro">${IC.back}</button><h1>${p.fid ? 'Modifica alimento' : 'Nuovo alimento'}</h1><span class="sp"></span></div>
  <div class="wrap">${p.msg ? `<div class="note">${esc(p.msg)} ${offLink(f)}</div>` : ''}<form class="form card" data-f="food">
  <label class="full">Nome<input name="n" required value="${esc(f.n)}"></label><label>Marca<input name="b" value="${esc(f.b)}"></label><label>Codice a barre<input name="barcode" inputmode="numeric" value="${esc(f.barcode || '')}"></label>
  <label>Unità<select name="u"><option value="g" ${f.u === 'g' ? 'selected' : ''}>grammi</option><option value="ml" ${f.u === 'ml' ? 'selected' : ''}>millilitri</option><option value="pz" ${f.u === 'pz' ? 'selected' : ''}>pezzi</option></select></label>
  <label>Porzione abituale<input name="sv" type="number" inputmode="decimal" value="${f.sv || 100}"></label>
  <label class="full">Gruppo per il contatore delle porzioni<select name="grp"><option value="auto" ${f.grp === undefined || f.grp === null ? 'selected' : ''}>Automatico${(() => { const g = foodGroup(Object.assign({}, f, { grp: undefined })); return g ? ' (' + PORZ.find(x => x.id === g[0]).l.toLowerCase() + ')' : ' (nessuno)'; })()}</option><option value="" ${f.grp === '' ? 'selected' : ''}>Nessuno</option>${PORZ.map(g => `<option value="${g.id}" ${f.grp === g.id ? 'selected' : ''}>${esc(g.l)}</option>`).join('')}</select></label>
  <p class="full sub">Valori per 100 g o 100 ml (per 1 pezzo se l'unità è pezzi), come sull'etichetta.</p>
  ${fld('k', 'Calorie (kcal)')}${fld('C', 'Carboidrati g')}${fld('F', 'Grassi g')}${fld('P', 'Proteine g')}${fld('fi', 'Fibre g')}${fld('su', 'Zuccheri g')}${fld('na', 'Sodio mg')}
  <button class="btn full" type="submit">Salva alimento</button></form>${p.fid && S.fmap[p.fid] ? `<div class="row2 pad"><button class="btn warn" data-a="delfood" data-id="${esc(p.fid)}">${IC.trash} Elimina alimento</button></div>` : ''}</div>`;
}
function saveFoodForm(fd, p) {
  const f = p.draft; f.n = String(fd.get('n') || '').trim() || 'Alimento'; f.b = String(fd.get('b') || '').trim(); f.barcode = String(fd.get('barcode') || '').trim(); f.u = fd.get('u'); f.ul = f.u === 'pz' ? (f.ul && f.ul !== 'g' && f.ul !== 'ml' ? f.ul : 'pezzo') : f.u; f.sv = +fd.get('sv') || (f.u === 'pz' ? 1 : 100);
  for (const k of ['k', 'C', 'F', 'P', 'fi', 'su', 'na']) f.per[k] = +fd.get(k) || 0;
  const grp = fd.get('grp'); if (grp === 'auto' || grp === null) delete f.grp; else f.grp = grp;
  delete f.incomplete;
  if (S.fmap[f.id]) { Object.assign(S.fmap[f.id], f); } else { f.src = f.src === 'off' ? 'off' : 'utente'; S.foods.push(f); }
  reindex(); save.foods();
  const ctx = p.ctx;
  if (ctx && ctx.back) { const below = S.stack[S.stack.length - 2]; if (below && below.p === 'food') { below.food = null; below.fid = f.id; } pop(); }
  else if (ctx) replaceTop({ p: 'food', fid: f.id, k: ctx.k, m: ctx.m, target: ctx.target }); else pop();
  toast('Alimento salvato');
}

/* ---------- codice a barre ---------- */
function viewScan(p) {
  return `<div class="scan"><video id="scanv" playsinline muted></video><div class="scanbox"><i></i></div>
  <div class="scantop"><button class="ib light" data-a="back" aria-label="Chiudi">${IC.back}</button><b>${p.target === 'pantry' ? 'Prodotto da mettere in dispensa' : p.target === 'ing' && S.ip ? 'Prodotto per: ' + esc(S.ip.name.toLowerCase()) : 'Inquadra il codice a barre'}</b><span class="sp"></span></div>
  <div class="scanbot"><p id="scanmsg">${esc(p.msg || 'Avvio la fotocamera…')}</p>
  <div class="row2"><label class="btn ghost light">${IC.camera} Scatta una foto<input id="scanfile" type="file" accept="image/*" capture="environment" hidden></label><button class="btn ghost light" data-a="typecode">Scrivi il codice</button></div></div></div>`;
}
function eanOk(c) { if (!/^\d{8}$|^\d{12,14}$/.test(c)) return false; const d = c.split('').map(Number); const chk = d.pop(); let s = 0; d.reverse().forEach((x, i) => s += x * (i % 2 === 0 ? 3 : 1)); return (10 - s % 10) % 10 === chk; }
async function getDetector() {
  try { if ('BarcodeDetector' in window) { const fm = await BarcodeDetector.getSupportedFormats(); if (fm.includes('ean_13')) return new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'].filter(x => fm.includes(x)) }); } } catch (e) { }
  return null;
}
const LOADING = {};
function loadScript(src) { // un tentativo fallito (offline) non deve lasciare il tag: la volta dopo riprova davvero
  if (LOADING[src]) return LOADING[src];
  return LOADING[src] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { s.remove(); delete LOADING[src]; rej(new Error('script')); }; document.head.appendChild(s); });
}
async function zxing() { if (!window.ZXing) await loadScript('https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js'); const Z = window.ZXing; const r = new Z.MultiFormatReader(); const h = new Map(); h.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E]); h.set(Z.DecodeHintType.TRY_HARDER, true); r.setHints(h); return c => { try { return r.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(c)))).getText(); } catch (e) { return null; } }; }
function scanMsg(t) { const e = $('#scanmsg'); if (e) e.textContent = t; }
async function startScan() {
  const v = $('#scanv'); if (!v) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { scanMsg('La fotocamera dal vivo non è disponibile qui: scatta una foto del codice o scrivilo.'); return; }
  try { S.scanStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }); }
  catch (e) { scanMsg(e && e.name === 'NotAllowedError' ? 'Permesso fotocamera negato: scatta una foto del codice o scrivilo.' : 'Non riesco ad aprire la fotocamera: scatta una foto del codice o scrivilo.'); return; }
  if (!$('#scanv')) { stopScan(); return; }
  v.srcObject = S.scanStream; try { await v.play(); } catch (e) { }
  scanMsg('Tieni il codice dentro il riquadro');
  const det = await getDetector(); let dec = null; if (!det) { try { dec = await zxing(); } catch (e) { scanMsg('Lettore non disponibile offline: scatta una foto o scrivi il codice.'); return; } }
  const cv = document.createElement('canvas'); let last = null, same = 0;
  const tick = async () => {
    if (!S.scanStream || !$('#scanv')) return;
    let code = null;
    try {
      if (det) { const r = await det.detect(v); if (r && r[0]) code = r[0].rawValue; }
      else if (v.videoWidth) { const w = Math.min(960, v.videoWidth); cv.width = w; cv.height = Math.round(v.videoHeight * w / v.videoWidth); cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height); code = dec(cv); }
    } catch (e) { }
    if (code && eanOk(code)) { same = code === last ? same + 1 : 1; last = code; if (same >= 2 || det) { if (navigator.vibrate) navigator.vibrate(60); stopScan(); onBarcode(code); return; } }
    S.scanT = setTimeout(tick, det ? 180 : 260);
  };
  tick();
}
function stopScan() { clearTimeout(S.scanT); if (S.scanStream) { for (const t of S.scanStream.getTracks()) t.stop(); S.scanStream = null; } }
async function scanPhoto(file) {
  scanMsg('Leggo la foto…');
  try {
    const bmp = await createImageBitmap(file); const det = await getDetector(); let code = null;
    if (det) { const r = await det.detect(bmp); if (r && r[0]) code = r[0].rawValue; }
    if (!code) { const dec = await zxing(); const c = document.createElement('canvas'); const s = Math.min(1, 1400 / Math.max(bmp.width, bmp.height)); c.width = bmp.width * s; c.height = bmp.height * s; c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); code = dec(c); }
    if (code && eanOk(code)) { stopScan(); onBarcode(code); } else scanMsg('Non trovo un codice nella foto: riprova più vicino e con più luce, oppure scrivilo.');
  } catch (e) { scanMsg('Non riesco a leggere la foto: scrivi il codice.'); }
}
async function onBarcode(code) {
  const p = top(); if (p && p.target === 'pantry') { await pantryFromBarcode(code); return; } if (p && p.target === 'ing') { await ingFromBarcode(code); return; } if (p && p.target === 'dish') { await dishFromBarcode(code); return; } const ctx = { k: p.k, m: p.m, target: p.target };
  const local = S.foods.find(f => f.barcode === code);
  if (local) { replaceTop({ p: 'food', fid: local.id, ...ctx }); return; }
  scanMsg(`Codice ${code}: cerco su Open Food Facts…`);
  try {
    const j = await fetchJSON(`${OFF}/api/v2/product/${code}.json?fields=code,product_name,product_name_it,brands,quantity,serving_size,serving_quantity,nutriments`);
    if (j && j.status === 1 && j.product) {
      const f = offToFood(j.product, code);
      if (f.incomplete) replaceTop({ p: 'foodedit', draft: f, ctx, msg: 'Il prodotto è su Open Food Facts ma senza valori nutrizionali: copiali dall\'etichetta.' });
      else replaceTop({ p: 'food', food: f, ...ctx });
      return;
    }
    replaceTop({ p: 'foodedit', draft: blankFood(code), ctx, msg: `Il codice ${code} non è su Open Food Facts. Inserisci i valori dell'etichetta: la prossima volta lo riconosco subito.` });
  } catch (e) {
    replaceTop({ p: 'foodedit', draft: blankFood(code), ctx, msg: `Non riesco a raggiungere Open Food Facts${navigator.onLine === false ? ' (sei offline)' : ''}. Inserisci i valori dell'etichetta: il codice ${code} resta associato.` });
  }
}
function blankFood(code) { return { id: 'u' + uid(), n: '', b: '', u: 'g', ul: 'g', per: { k: 0, P: 0, C: 0, F: 0, fi: 0, su: 0, na: 0 }, sv: 100, barcode: code || '', src: 'utente', uses: 0, last: null }; }

/* ===== Piano settimanale: proposta automatica dalle tue ricette, sempre modificabile ===== */
const PROT_TARGET = { pesce: 3, legumi: 3, 'carne bianca': 2, 'carne rossa': 1, uova: 1, formaggi: 1, vegetale: 1 };
const PROT_LABEL = { pesce: 'pesce', legumi: 'legumi', 'carne bianca': 'carne bianca', 'carne rossa': 'carne rossa', uova: 'uova', formaggi: 'formaggi', vegetale: 'verdure' };
const SLOT_OPTS = [['0', 'Fuori / asporto'], ['avanzo', 'Avanzo della cena prima'], ['15', '15 min'], ['30', '30 min'], ['45', '45 min'], ['60', '1 ora'], ['90', '1 ora e ½'], ['120', '2 ore'], ['180', 'Con calma']];
const slotVal = v => v === 'avanzo' ? 'avanzo' : +v;
function slotLabel(v) { const o = SLOT_OPTS.find(x => x[0] === String(v)); return o ? o[1] : ''; }
function season(k) { const m = k2d(k).getMonth(); return m === 11 || m <= 1 ? 'Inverno' : m <= 4 ? 'Primavera' : m <= 7 ? 'Estate' : 'Autunno'; }
const SEASON_RX = { Estate: /estiv|d'estate|summer/i, Inverno: /invernal|d'inverno/i };
/* stagioni della ricetta: solo le collezioni che sono stagioni (le altre, come "Ricette Felici" o "Preferiti", non contano)
   più la riga "Stagione: …" nelle note (ricette importate da Ricette Felici) */
const SEASON_NAMES = ['Primavera', 'Estate', 'Autunno', 'Inverno', "Tutto l'anno"];
function seasonsOf(r) {
  const o = (r.colls || []).filter(c => SEASON_NAMES.includes(c));
  for (const n of [].concat(r.notes || [])) { const m = String(n).match(/Stagione:\s*([^\n.]+)/i); if (m) for (const x of m[1].split(/[,\/–-]| e /)) { const t = x.trim().toLowerCase(); const k = SEASON_NAMES.find(z => z.toLowerCase() === t); if (k && !o.includes(k)) o.push(k); } }
  return o;
}
function seasonOk(r, s) {
  for (const [k, rx] of Object.entries(SEASON_RX)) if (k !== s && rx.test(r.title)) return false; // "Panzanella estiva" non a dicembre
  const c = seasonsOf(r); return !c.length || c.includes(s) || c.includes("Tutto l'anno");
}
function isMain(r) { return (r.courses || []).some(c => c === 'Primo' || c === 'Secondo' || c === 'Piatto unico'); }
function mainPool(wk) { const s = season(wk); return S.recipes.filter(r => r.nut && r.nut.rel !== 'Bassa' && r.nut.k >= 250 && r.nut.k <= 1000 && isMain(r) && !r.takeaway && !(r.courses || []).includes('Dolce') && seasonHardOk(r, wk) && !r.noPlan); }
function sidePool(wk) { const s = season(wk); return S.recipes.filter(r => (r.courses || []).includes('Contorno') && !r.takeaway && r.nut && r.nut.k <= 260 && (r.veg || 0) >= 80 && seasonHardOk(r, wk) && !r.noPlan); }
function takeawayPool() { return S.recipes.filter(r => r.takeaway && r.nut && !r.noPlan).map(r => ({ t: 'recipe', id: r.id })).concat(S.meals.filter(m => m.out && m.ml !== 'colazione').map(m => ({ t: 'meal', id: m.id }))); }
function pantryKeys() { const o = {}; for (const p of S.pantry) if (!p.base) { const d = p.exp ? dayDiff(today(), p.exp) : 99; if (o[p.key] == null || d < o[p.key]) o[p.key] = d; } return o; }
/* tempo per cucinare della settimana: quello scelto prima di generare, altrimenti quello delle impostazioni */
function weekSched(wk) { const base = clone(S.settings.schedule || defaultSchedule(S.settings.habits)); const w = S.weeks[wk]; if (w && w.sched) for (const d in w.sched) base[d] = Object.assign(base[d] || {}, w.sched[d]); return base; }
/* quante settimane fa hai cucinato o pianificato ogni ricetta (ultime 6) */
function recentMap(wk) {
  const o = {}; const note = (id, w) => { if (o[id] == null || w < o[id]) o[id] = w; };
  for (let w = 1; w <= 6; w++) for (let i = 0; i < 7; i++) {
    const dk = addD(wk, -7 * w + i); const d = S.plan[dk];
    if (d) for (const [m] of MEALS) for (const it of d[m] || []) if (it.t === 'recipe' && it.cook !== 'avanzo') note(it.ref, w);
    const dd = S.days[dk]; if (dd) for (const [m] of MEALS) for (const e of dd[m] || []) if (e.kind === 'recipe') note(e.ref, w); else if (e.grp && e.grp.t === 'recipe') note(e.grp.ref, w);
  }
  return o;
}
/* ricette scartate (sostituite o tolte da un piano proposto) e scelte, negli ultimi 4 mesi */
function noteStat(kind, id) { if (!id) return; const st = S.stats[kind] = S.stats[kind] || {}; st[id] = (st[id] || []).concat(today()).slice(-8); save.stats(); }
function statMap(kind, days = 120) { const o = {}; const lim = addD(today(), -days); for (const id in S.stats[kind] || {}) { const n = S.stats[kind][id].filter(x => x >= lim).length; if (n) o[id] = n; } return o; }

function scoreRecipe(r, ctx) {
  if (ctx.used.has(r.id)) return -999;
  let s = Math.random() * 2.2; // più varietà tra una generazione e l'altra
  if (ctx.wk) { const dk = addD(ctx.wk, ctx.wd || 0); s -= seasonPenalty(r, monthOf(dk)) + seasonSoft(r, dk); } // fuori stagione: più di rado (escluso solo se è il piatto)
  s += balanceScore(r, ctx); // proteine e grassi del pasto, piramide, regola 80/20
  if (r.origin === 'core') s += 0.6; if (r.fav) s += 1;
  if (ctx.ever && !ctx.ever.has(r.id)) s += 0.5; // mai cucinata né pianificata: un po' di spazio alle ricette nuove
  const c = ctx.counts[r.prot] || 0, tg = PROT_TARGET[r.prot] ?? 1;
  s += c < tg ? 2.2 * (tg - c) / tg : -1.6 * (c - tg + 1);
  // tempo a disposizione per quel pasto
  const av = ctx.avail || 45, m = r.min || 30;
  if (m > av) s -= 3 + (m - av) / 15;
  else if (av >= 90 && m >= 45) s += 1.2;
  else if (av <= 30) s += 0.5;
  if (r.ante && av < 90) s -= 2.5;
  // ingredienti in dispensa e freschi in comune nei giorni vicini
  for (const k of r.per || []) { if (ctx.pantry[k] != null) s += ctx.pantry[k] <= 4 ? 2.5 : 0.8; s += perScore(ctx, k); }
  if (r.nut && r.nut.rel === 'Media') s -= 0.3;
  const kp = recipeVals(r, 1).k, kb = ctx.kb || 750; if (kp > kb * 1.3) s -= Math.min(2.5, (kp / kb - 1.3) * 4); // la tua porzione sfora molto il pasto
  // porzioni della settimana: frena i gruppi da limitare (carne rossa, salumi, uova, formaggi, carne bianca) oltre il consigliato
  // pasta, riso e cereali già in dispensa: un formato che basta da solo per questo pasto (i fondi di pacco vanno bene per i pranzi solo per te)
  if (ctx.stock) for (const x of recipeVars(r)) {
    if (ctx.openedV.has(x.vi.v)) { s += 2; continue; } // confezione aperta: usala prima che vada a male
    if (!x.dry) continue; const need = x.g * (ctx.por || familyPortions() + 1); const st = ctx.stock; const same = st[x.vi.v];
    if ((same && same.q >= need * 0.9) || Object.values(st).some(o => o.e.v !== x.vi.v && canServeVar(x.vi, o.e) && o.q >= need * 0.9)) s += 1;
  }
  const gr = recipeGroups(r); for (const g of PORZ) if (g.lim && gr[g.id]) { const after = (ctx.grp[g.id] || 0) + gr[g.id] * (ctx.mult || 1); if (after > g.max + 0.5) s -= Math.min(3, 1.2 * (after - g.max)); }
  // rotazione: meno probabile se l'hai mangiata da poco
  const w = ctx.recent[r.id]; if (w != null) s -= w === 1 ? 2.5 : w === 2 ? 1.6 : w === 3 ? 0.9 : 0.4;
  // scartata nei piani precedenti: torna più di rado; scelta da te: un po' più spesso
  s -= Math.min(3.5, 1.2 * (ctx.rej[r.id] || 0)); s += Math.min(1, 0.4 * (ctx.picks[r.id] || 0)); s -= Math.min(1.2, 0.4 * (ctx.skips[r.id] || 0));
  return s;
}
function pick(pool, ctx) { let best = null, bs = -1e9; for (const r of pool) { const s = scoreRecipe(r, ctx); if (s > bs) { bs = s; best = r; } } return best; }
function chooseSide(r, ctx, sides) {
  if ((r.veg || 0) >= 120 || !sides.length) return null;
  let best = null, bs = -1e9;
  for (const sd of sides) { let s = Math.random() + (sd.origin === 'core' ? 0.8 : 0) - ((sd.min || 0) > Math.max(10, (ctx.avail || 45) - (r.min || 0) / 2) ? 3 : 0) - 1.6 * (ctx.sideCount[sd.id] || 0) - Math.min(2, (ctx.rej[sd.id] || 0)); for (const k of sd.per || []) { if (ctx.pantry[k] != null) s += 2; s += perScore(ctx, k); } if (ctx.lastSides.includes(sd.id)) s -= 3; if (s > bs) { bs = s; best = sd; } }
  ctx.lastSides = [best.id, ...ctx.lastSides].slice(0, 2); ctx.sideCount[best.id] = (ctx.sideCount[best.id] || 0) + 1; addPer(ctx, best, ctx.wd || 0); return best;
}
function addPer(ctx, r, wd) { for (const k of r.per || []) { const a = ctx.weekPer.get(k) || []; a.push(wd); ctx.weekPer.set(k, a); } }
/* stesso ingrediente fresco a pochi giorni di distanza: una sola spesa e niente avanzi; a distanza: meglio variare */
function perScore(ctx, k) { const a = ctx.weekPer.get(k); if (!a) return 0; const d = Math.max(1, NUTRI.shelf(k).d); return a.some(x => Math.abs(x - (ctx.wd || 0)) <= d) ? 0.9 : -0.7; }
const mk = (t, ref, cook, extra = {}) => Object.assign({ id: 'p' + uid(), t, ref, f: 1, cook, lock: false, done: false }, extra);
const gmk = (t, ref, cook, extra = {}) => mk(t, ref, cook, Object.assign({ auto: true }, extra));
/* ricette mai pianificate né registrate (per dare spazio alle nuove) */
function everSet() { const o = new Set(); for (const dk in S.plan) for (const [m] of MEALS) for (const it of S.plan[dk][m] || []) if (it.t === 'recipe' && !it.skip) o.add(it.ref); for (const dk in S.days) for (const [m] of MEALS) for (const e of (S.days[dk] || {})[m] || []) { if (e.kind === 'recipe') o.add(e.ref); else if (e.grp && e.grp.t === 'recipe') o.add(e.grp.ref); } return o; }
function planCtx0(wk) { return { wk, ever: everSet(), used: new Set(), counts: {}, pantry: pantryKeys(), weekPer: new Map(), recent: recentMap(wk), rej: statMap('rej'), picks: statMap('pick'), skips: statMap('skip'), lastSides: [], sideCount: {}, usedOut: new Set(), grp: {}, stock: stockByVar('g'), openedV: new Set(S.pantry.filter(x => x.opened && x.loc !== 'freezer').map(x => (entryVar(x) || {}).v).filter(Boolean)), kb: goalFor(wk).k * 0.38 }; }
/* pasto fuori o take away: il piatto fisso di quel giorno, altrimenti uno dei tuoi take away a rotazione */
function fuoriItem(ctx, meal, jsd) {
  const H = S.settings.habits || {}; const fx = meal === 'cena' ? (H.quickDinners || {})[jsd] : null;
  let ch = fx ? (S.rmap[fx] ? { t: 'recipe', id: fx } : S.mmap[fx] ? { t: 'meal', id: fx } : null) : null;
  if (!ch) { const fixed = new Set(Object.values(H.quickDinners || {})); const pool = takeawayPool().filter(x => !ctx.usedOut.has(x.id) && !fixed.has(x.id)); if (pool.length) ch = pool[Math.floor(Math.random() * pool.length)]; }
  if (ch) { ctx.usedOut.add(ch.id); if (ch.t === 'recipe') { const r = S.rmap[ch.id]; ctx.counts[r.prot] = (ctx.counts[r.prot] || 0) + 1; } return gmk(ch.t, ch.id, 'fuori'); }
  return gmk('quick', null, 'fuori', { n: meal === 'cena' ? 'Cena fuori' : 'Pranzo fuori', v: { k: 800, P: 35, C: 90, F: 30, fi: 0, su: 0, na: 0 } });
}

/* avanzo: il piatto principale della cena del giorno prima, se si cucina a casa */
function leftoverSrc(dk) { const d = S.plan[dk]; return d ? (d.cena || []).find(x => x.t === 'recipe' && !x.side && !x.skip && (x.cook === 'tutti' || x.cook === 'me') && S.rmap[x.ref]) : null; }
/* grassi: conta la settimana, non il singolo giorno: uno sgarro si recupera nei giorni dopo */
function fatBudget(wk, i) { let F = 0; for (let j = 0; j <= i; j++) F += dayTotals(addD(wk, j)).F; return macroGoal().fMax * (i + 1) - F; }
/* Genera la settimana per i pasti scelti: riempie solo i pasti vuoti; "rifai" cambia anche i piatti proposti che non hai toccato.
   Avanzo solo dove l'hai chiesto (pranzo = "Avanzo della cena prima"): la cena della sera prima si cucina con una porzione in più. I giorni passati non si toccano. */
const replaceable = (it, dk) => !!it.auto && !it.lock && !it.done && !it.cooked && !it.ing && !it.skip && !it.pan && dk >= today();
function weekHasAuto(wk) { for (let i = 0; i < 7; i++) { const dk = addD(wk, i); const d = S.plan[dk]; if (d) for (const [m] of MEALS) if ((d[m] || []).some(it => replaceable(it, dk))) return true; } return false; }
function generateWeek(wk, opt = {}) {
  const meals = opt.meals || new Set(MEALS.map(x => x[0])); const redo = opt.redo !== false;
  const H = S.settings.habits || {}; const sch = weekSched(wk); const pool = mainPool(wk); const sides = sidePool(wk); const t0 = today();
  if (!pool.length && (meals.has('pranzo') || meals.has('cena'))) { toast('Servono ricette con i valori nutrizionali per proporre un piano.'); return null; }
  const ctx = planCtx0(wk); const before = new Set(); const removed = [];
  const full = ['colazione', 'snack', 'pranzo', 'cena'].every(m => meals.has(m)); ctx.mode = full ? 'full' : 'mains'; // tutti i pasti: bilancio il giorno; solo pranzi/cene: pasti equilibrati da soli
  ctx.sfzMax = full ? Math.round(0.2 * 14) : 0; let sweets = 0; const sweetDays = [2, 5];
  for (let i = 0; i < 7; i++) {
    const dk = addD(wk, i); const d = planDay(dk);
    for (const [m] of MEALS) {
      for (const it of d[m]) before.add(it.id);
      if (redo && meals.has(m) && dk >= t0) { const out = d[m].filter(it => replaceable(it, dk)); if (out.length) { d[m] = d[m].filter(it => !out.includes(it)); for (const it of out) removed.push({ dk, m, it }); } }
      for (const it of d[m]) { if (!isActive(it) && !it.done) continue; if (it.cook === 'fuori') ctx.usedOut.add(it.ref); if (it.t !== 'recipe' || it.cook === 'avanzo' || !S.rmap[it.ref]) continue; const r = S.rmap[it.ref]; if (it.side) { ctx.sideCount[r.id] = (ctx.sideCount[r.id] || 0) + 1; addPer(ctx, r, i); continue; } if (!isMain(r) && !r.takeaway) continue; ctx.used.add(r.id); ctx.counts[r.prot] = (ctx.counts[r.prot] || 0) + 1; addPer(ctx, r, i); }
    }
    for (const [m] of MEALS) for (const it of d[m]) if (it.t !== 'meal' && (isActive(it) || it.done)) itemGroups(it, ctx.grp);
  }
  const choose = (avail, mult = 1, por) => { ctx.avail = avail; ctx.mult = mult; ctx.por = por; const r = pick(pool, ctx); if (!r) return null; ctx.used.add(r.id); ctx.counts[r.prot] = (ctx.counts[r.prot] || 0) + 1; addPer(ctx, r, ctx.wd); addGroups(ctx.grp, recipeGroups(r), mult); notePick(ctx, r); return r; };
  const withSide = (d, m, r) => { const sd = chooseSide(r, ctx, sides); if (sd) d[m].push(gmk('recipe', sd.id, 'tutti', { side: true })); };
  for (let i = 0; i < 7; i++) {
    const dk = addD(wk, i); if (dk < t0) continue;
    const d = planDay(dk); const jsd = k2d(dk).getDay(); ctx.wd = i;
    const sl = sch[jsd] || {}; const wkend = jsd === 0 || jsd === 6; const has = m => d[m].some(isActive);
    // colazione e spuntini dalle tue abitudini
    if (meals.has('colazione') && !has('colazione')) { const b = jsd === 0 && H.sundayBreakfast ? H.sundayBreakfast : (H.breakfasts || [])[i % Math.max(1, (H.breakfasts || []).length)]; if (b && S.mmap[b]) d.colazione.push(gmk('meal', b, S.mmap[b].out ? 'fuori' : 'me')); }
    if (meals.has('snack') && !has('snack')) {
      const sw = full && sweets < 2 && sweetDays.includes(i) ? pickSweet(ctx) : null; // un dolce come spuntino, 1–2 a settimana
      if (sw) { d.snack.push(gmk('recipe', sw.id, 'tutti')); sweets++; }
      else { const sn = (H.snacks || [])[i % Math.max(1, (H.snacks || []).length)]; if (sn && S.mmap[sn]) d.snack.push(gmk('meal', sn, 'me')); }
    }
    // pranzo: fuori, oppure si cucina col tempo che hai (per tutti nel fine settimana, solo per te negli altri giorni)
    if (meals.has('pranzo') && !has('pranzo')) {
      const sp = sl.pranzo === 'avanzo' ? 15 : +sl.pranzo;
      const src = sl.pranzo === 'avanzo' ? leftoverSrc(addD(dk, -1)) : null;
      if (src) d.pranzo.push(gmk('recipe', src.ref, 'avanzo', { src: src.id })); // la cena di ieri: una porzione in più da cucinare, già nella spesa
      else if (sp === 0) d.pranzo.push(fuoriItem(ctx, 'pranzo', jsd));
      else { ctx.pBoost = full ? proteinBoost(dk, meals.has('cena') ? 2 : 1) : 1; ctx.fLeft = full ? fatBudget(wk, i) * 0.5 : null; ctx.leftNext = false; const r = choose(sp || 30, 1, wkend ? undefined : 1); if (r) { d.pranzo.push(gmk('recipe', r.id, wkend ? 'tutti' : 'me')); if (wkend) withSide(d, 'pranzo', r); } }
    }
    // cena: fuori o take away, oppure si cucina per tutti
    if (meals.has('cena') && !has('cena')) {
      if (+sl.cena === 0) d.cena.push(fuoriItem(ctx, 'cena', jsd));
      else { ctx.pBoost = full ? proteinBoost(dk, 1) : 1; ctx.fLeft = full ? fatBudget(wk, i) - 4 : null; ctx.leftNext = meals.has('pranzo') && (sch[k2d(addD(dk, 1)).getDay()] || {}).pranzo === 'avanzo'; const r = choose(+sl.cena || 45, 1); if (r) { d.cena.push(gmk('recipe', r.id, 'tutti')); withSide(d, 'cena', r); } }
    }
  }
  // Go&fun secondo il piano di riduzione
  const gf = H.gofun && S.mmap[H.gofun] ? H.gofun : null; const lim = gofunLimit(wk);
  if (meals.has('snack') && gf && lim) { const days = [0, 2, 4, 1, 3, 5, 6].slice(0, lim); for (const i of days) { const dk = addD(wk, i); if (dk < t0) continue; const d = planDay(dk); if (!d.snack.some(x => x.ref === gf && isActive(x))) d.snack.push(gmk('meal', gf, 'me')); } }
  if (meals.has('pranzo') || meals.has('cena')) for (let i = 0; i < 7; i++) { const dk = addD(wk, i); if (dk >= t0) { if (full) tuneDay(dk, true); else tuneMains(dk); } }
  S.weeks[wk] = Object.assign(S.weeks[wk] || {}, { gen: today(), sched: sch }); save.weeks();
  save.plan();
  const added = []; for (let i = 0; i < 7; i++) { const d = S.plan[addD(wk, i)]; if (d) for (const [m] of MEALS) for (const it of d[m] || []) if (!before.has(it.id)) added.push(it.id); }
  S.lastGen = { wk, added, removed };
  return S.lastGen;
}
function genUndo() {
  const g = S.lastGen; if (!g) return; const ids = new Set(g.added);
  for (let i = 0; i < 7; i++) { const d = S.plan[addD(g.wk, i)]; if (d) for (const [m] of MEALS) d[m] = (d[m] || []).filter(x => !ids.has(x.id)); }
  for (const x of g.removed) planDay(x.dk)[x.m].push(x.it);
  S.lastGen = null; save.plan(); render(); toast('Proposta annullata: la settimana è com\'era');
}
/* Regola le tue porzioni di pranzo e cena (solo i piatti proposti che non hai toccato) e la frutta, per avvicinarsi all'obiettivo del giorno */
function tuneDay(dk, extras = true) {
  const d = planDay(dk), g = goalFor(dk); const H = S.settings.habits || {};
  const free = it => !it.lock && !it.done && !it.cooked && !it.ing && !it.skip;
  const mains = []; for (const m of ['pranzo', 'cena']) for (const it of d[m]) if (it.t === 'recipe' && !it.side && free(it) && (it.cook === 'tutti' || it.cook === 'me')) mains.push(it);
  if (!mains.length) return;
  for (const it of mains) it.f = 1;
  let tot = dayTotals(dk); const M = mains.reduce((a, it) => a + itemVals(it).k, 0); const O = tot.k - M;
  let f = M > 0 ? (g.k - O) / M : 1; f = Math.max(0.7, Math.min(1.4, Math.round(f * 20) / 20));
  for (const it of mains) it.f = f;
  if (!extras) return;
  const fruit = H.fruit && S.mmap[H.fruit] ? H.fruit : null;
  for (const m of ['cena', 'snack']) d[m] = d[m].filter(x => !(fruit && x.t === 'meal' && x.ref === fruit && free(x)));
  tot = dayTotals(dk);
  if (fruit && g.k - tot.k > 90) { d.cena.push(gmk('meal', fruit, 'me')); tot = dayTotals(dk); }
  if (g.k - tot.k > 220 && (H.snacks || []).length) { const sn = H.snacks.find(x => !d.snack.some(y => y.ref === x && isActive(y))) || H.snacks[0]; if (S.mmap[sn]) d.snack.push(gmk('meal', sn, 'me')); }
}
/* Alternative per sostituire un piatto, ordinate per quanto stanno bene nel piano */
function alternatives(dk, m, it) {
  const r0 = S.rmap[it.ref]; const wk = monday(dk); const side = it.side || (r0 && (r0.courses || []).includes('Contorno') && !isMain(r0));
  const pool = side ? sidePool(wk) : it.cook === 'fuori' ? S.recipes.filter(r => r.takeaway && r.nut) : mainPool(wk);
  const ctx = planCtx0(wk); ctx.wd = (k2d(dk).getDay() + 6) % 7;
  for (let i = 0; i < 7; i++) { const d = S.plan[addD(wk, i)]; if (d) for (const [mm] of MEALS) for (const x of d[mm] || []) { if (x.id !== it.id && x.t !== 'meal' && (isActive(x) || x.done)) itemGroups(x, ctx.grp); if (x.t === 'recipe' && x.id !== it.id && x.cook !== 'avanzo') { const r = S.rmap[x.ref]; if (r) { ctx.used.add(r.id); ctx.counts[r.prot] = (ctx.counts[r.prot] || 0) + 1; addPer(ctx, r, i); } } } }
  const v = (weekSched(wk)[k2d(dk).getDay()] || {})[m]; ctx.avail = v === 'avanzo' ? 20 : (+v || 60);
  return pool.map(r => [r, scoreRecipe(r, ctx) - Math.random() * 1.2]).filter(x => x[1] > -500 && x[0].id !== it.ref).sort((a, b) => b[1] - a[1]).slice(0, 14).map(x => x[0]);
}
function findPlanItem(id) { for (const dk in S.plan) for (const [m] of MEALS) { const a = S.plan[dk][m] || []; const it = a.find(x => x.id === id); if (it) return { dk, m, it }; } return null; }
function leftoversOf(id) { const o = []; for (const dk in S.plan) for (const [m] of MEALS) for (const it of S.plan[dk][m] || []) if (it.src === id) o.push({ dk, m, it }); return o; }
/* porzioni da cucinare: la tua, quelle di famiglia, quelle in più e gli avanzi collegati */
function cookPortions(it) { if (it.cook !== 'tutti' && it.cook !== 'me') return 0; const lo = leftoversOf(it.id).reduce((a, x) => a + (x.it.skip ? 0 : (x.it.f || 1)), 0); if (it.cook === 'me') return (it.f || 1) + lo; return famSum(famOf(it)) + (it.f || 1) + (it.extra || 0) + lo; }

/* Diario › Settimana: gli stessi piatti del diario, giorno per giorno */
function weekHas(wk) { for (let i = 0; i < 7; i++) { const dk = addD(wk, i); if (MEALS.some(([m]) => ((S.plan[dk] || {})[m] || []).some(x => isActive(x) || x.done))) return true; } return false; }
function viewPiano() {
  const wk = S.planWk; const has = weekHas(wk);
  let h = `<div class="pg-h tab"><h1>Diario</h1><div class="wknav"><button class="ib" data-a="pwk" data-d="-7" aria-label="Settimana precedente">${IC.chevL}</button><b>${esc(wkLabel(wk))}</b><button class="ib" data-a="pwk" data-d="7" aria-label="Settimana successiva">${IC.chev}</button></div><button class="ib" data-a="planmenu" aria-label="Altre azioni">${IC.dots}</button></div><div class="wrap piano">${diarySeg('settimana')}`;
  if (S.lastGen && S.lastGen.wk === wk) h += `<div class="card gennote"><span><b>Proposta pronta</b><small>${S.lastGen.added.length} piatti nuovi. Tocca un piatto per cambiarlo, spostarlo o eliminarlo.</small></span><button class="btn ghost sm" data-a="genundo">Annulla</button></div>`;
  if (!has) {
    return h + `<div class="card emptyc"><h2>Nessun piatto in questa settimana</h2><p class="sub">Scegli quali pasti vuoi (colazione, spuntino, pranzo, cena) e quanto tempo hai per cucinare: ti propongo i piatti dalle tue ricette e abitudini, vicini ai tuoi obiettivi. Finiscono subito nel diario di ogni giorno.</p><div class="row2"><button class="btn" data-a="gen">Genera la settimana</button>${S.plan[addD(wk, -7)] ? '<button class="btn ghost" data-a="copyprev">Copia la settimana prima</button>' : ''}</div></div></div>`;
  }
  let K = 0, KG = 0, P = 0, F = 0, mins = 0, out = 0;
  for (let i = 0; i < 7; i++) { const dk = addD(wk, i); const t = dayTotals(dk); K += t.k; P += t.P; F += t.F; KG += goalFor(dk).k; for (const [m] of MEALS) for (const it of activeItems(dk, m)) { if (it.cook === 'fuori' && m !== 'colazione') out++; if (isCookable(it)) { const r = S.rmap[it.ref]; if (r) mins += Math.min(r.min || 0, 120); } } }
  const wp = weekPortions(wk); const pp = {}; addGroups(pp, wp.reg); addGroups(pp, wp.plan);
  h += `<div class="card psum"><div class="kp"><div><b>${fmt(K)}</b><span>cal nella settimana su ${fmt(KG)}</span></div><div><b class="${P / 7 >= macroGoal().pMin && P / 7 <= macroGoal().pMax ? 'ok' : 'hi'}">${fmt(P / 7)} g</b><span>proteine al giorno (${macroGoal().pMin}–${macroGoal().pMax})</span></div><div><b class="${F / 7 <= macroGoal().fMax ? 'ok' : 'hi'}">${fmt(F / 7)} g</b><span>grassi al giorno (max ${macroGoal().fMax})</span></div><div><b>${Math.round(mins / 60 * 10) / 10} h</b><span>ai fornelli${out ? ` · ${out} fuori` : ''}</span></div></div>${bar(K, KG, K > KG * 1.03 ? 'over' : 'blue')}
    <button class="porzc" data-a="porzsheet" aria-label="Porzioni della settimana">${portionChips(pp)}</button></div>`;
  for (let i = 0; i < 7; i++) {
    const dk = addD(wk, i), t = dayTotals(dk), g = goalFor(dk), d = planDay(dk);
    const nEnt = MEALS.reduce((a, [m]) => a + (((S.days[dk] || {})[m] || []).filter(e => !e.plan).length), 0);
    h += `<section class="card pday${dk === today() ? ' td' : ''}"><button class="pdh" data-a="day" data-k="${dk}"><b>${esc(dLong(dk))}</b><span class="${Math.abs(t.k - g.k) <= g.k * 0.05 ? 'ok' : t.k > g.k ? 'hi' : 'lo'}">${fmt(t.k)} / ${fmt(g.k)} cal · P ${fmt(t.P)} g</span></button>${bar(t.k, g.k, t.k > g.k * 1.05 ? 'over' : 'blue')}`;
    for (const [m, l] of MEALS) {
      const items = (d[m] || []).filter(x => isActive(x) || x.done);
      h += `<div class="pm"><div class="pml">${l}</div><div class="pmi">`;
      for (const it of items) {
        const r = it.t === 'recipe' ? S.rmap[it.ref] : null; const v = itemVals(it);
        h += `<button class="pit${it.done ? ' done' : ''}${it.side ? ' side' : ''}" data-a="planitem" data-k="${dk}" data-m="${m}" data-id="${it.id}">${r && !it.side ? thumb(r, 'th xs') : ''}<span class="pn">${esc(itemName(it))}<small>${esc(planSub2(it, dk))}</small></span><span class="pk">${fmt(v.k)}${it.lock ? `<i class="lk">${IC.lock}</i>` : ''}</span></button>`;
      }
      h += `<button class="padd" data-a="padd" data-k="${dk}" data-m="${m}" aria-label="Aggiungi a ${l}">${IC.plus}</button></div></div>`;
    }
    if (nEnt) h += `<button class="pment" data-a="day" data-k="${dk}">+ ${nEnt} ${nEnt === 1 ? 'voce registrata' : 'voci registrate'} a mano nel diario</button>`;
    h += '</section>';
  }
  h += `<div class="stickyb"><button class="btn" data-a="mkshop">${IC.list} Crea la lista della spesa</button></div></div>`;
  return h;
}
function planSub2(it, dk) {
  const p = [];
  if (it.done) p.push('registrato');
  if (it.cook === 'avanzo') { const s = findPlanItem(it.src); p.push(s ? 'avanzo di ' + dLabel(s.dk).split(' ')[0].toLowerCase() + ' · collegato' : 'avanzo'); }
  else if (it.t === 'recipe' && it.cook !== 'fuori') { const r = S.rmap[it.ref]; const por = cookPortions(it); p.push(it.side ? 'contorno' : (por > (it.f || 1) + 0.01 ? 'per ' + fmt(por, 1) : 'solo per te') + (r ? ' · ' + (r.min || '?') + "'" : '')); if (it.cooked) p.push('cucinato'); }
  else if (it.cook === 'fuori') p.push('fuori o take away');
  if ((it.f || 1) !== 1 && it.cook !== 'avanzo') p.push('tua porzione ×' + fmt(it.f, 2));
  if (it.t === 'food') { const f = S.fmap[it.ref]; if (f) p.push(qtyText(it.q || f.sv, f.u, f.ul)); }
  return p.join(' · ');
}
function planAltSheet() {
  const { dk, m, id } = S.pctx; const it = (planDay(dk)[m] || []).find(x => x.id === id); if (!it) return;
  const alts = alternatives(dk, m, it); const v = (weekSched(monday(dk))[k2d(dk).getDay()] || {})[m];
  sheet(`<h3>Sostituisci</h3><p class="sub">Ordinate per varietà, ${v === 'avanzo' ? 'piatti veloci' : +v ? 'tempo che hai (' + slotLabel(v).toLowerCase() + ')' : 'tempo'}, proteine, ingredienti in dispensa e quanto spesso le hai mangiate. Quella che togli tornerà più di rado.</p><div class="alts">${alts.map(r => `<button class="row rr" data-a="paltpick" data-id="${esc(r.id)}">${thumb(r, 'th sm')}<span><b>${esc(r.title)}</b><small>${fmt(recipeVals(r).k)} cal · P ${fmt(recipeVals(r).P)} g · ${r.min}' · ${esc(PROT_LABEL[r.prot] || '')}</small></span></button>`).join('')}</div>`);
}
/* Sposta su / Copia su: giorno (due settimane) e pasto */
function planMoveSheet(copy) {
  const c = S.pctx; if (!c) return; c.copy = !!copy; c.toK = c.toK || c.dk;
  const base = monday(c.dk); const days = []; for (let i = -7; i < 14; i++) { const k = addD(base, i); if (k >= addD(today(), -7)) days.push(k); }
  sheet(`<h3>${copy ? 'Copia su' : 'Sposta su'}</h3><p class="sub">Scegli il giorno, poi il pasto.${copy ? ' La copia è un piatto a sé: se è da cucinare entra anche nella spesa di quel giorno.' : ' Se ha un avanzo collegato, lo sposto insieme.'}</p>
    <div class="chips mvd">${days.map(k => `<button class="chip${k === c.toK ? ' on' : ''}" data-a="pmvd" data-k="${k}">${esc(relDay(k))}</button>`).join('')}</div>
    <div class="lab">Pasto</div><div class="chips">${MEALS.map(([m, l]) => `<button class="chip" data-a="pmvm" data-m="${m}">${l}</button>`).join('')}</div>`, sh => { const on = sh.querySelector('.mvd .on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' }); });
}

/* prima di generare: quali pasti e quanto tempo hai per cucinare, giorno per giorno */
const GEN_MEALS = [['colazione', 'Colazione'], ['snack', 'Spuntino'], ['pranzo', 'Pranzo'], ['cena', 'Cena']];
function genSheet() {
  const wk = S.planWk; if (!S.gs || S.gs.wk !== wk) S.gs = { wk, sched: weekSched(wk), meals: new Set(S.settings.genMeals || GEN_MEALS.map(x => x[0])) };
  const opts = (v, m) => SLOT_OPTS.filter(o => m === 'pranzo' || o[0] !== 'avanzo').map(([k, l]) => `<option value="${k}" ${String(v) === k ? 'selected' : ''}>${l}</option>`).join('');
  const auto = weekHasAuto(wk);
  sheet(`<h3>Genera la settimana ${esc(wkLabel(wk))}</h3><p class="sub">Riempio solo i pasti vuoti: quello che hai messo o cambiato tu resta. I piatti finiscono subito nel diario di ogni giorno e potrai annullare tutto.</p>
  <div class="lab">Pasti da proporre</div><div class="chips">${GEN_MEALS.map(([m, l]) => `<button class="chip${S.gs.meals.has(m) ? ' on' : ''}" data-a="gsm" data-m="${m}">${l}</button>`).join('')}</div>
  <div class="lab">Tempo per cucinare</div>
  <div class="gsg"><span></span><b>Pranzo</b><b>Cena</b>${[0, 1, 2, 3, 4, 5, 6].map(i => { const dk = addD(wk, i); const jsd = k2d(dk).getDay(); const v = S.gs.sched[jsd] || {}; return `<span class="gsd">${esc(GG[jsd])} ${k2d(dk).getDate()}</span><select data-gs="${jsd}" data-m="pranzo" aria-label="${GGL[jsd]} pranzo">${opts(v.pranzo, 'pranzo')}</select><select data-gs="${jsd}" data-m="cena" aria-label="${GGL[jsd]} cena">${opts(v.cena)}</select>`; }).join('')}</div>
  <label class="chk"><input type="checkbox" id="gsdef"> Usa questi tempi anche per le prossime settimane</label>
  ${auto ? '<label class="chk"><input type="checkbox" id="gsre" checked> Cambia anche i piatti proposti prima che non hai toccato</label>' : ''}
  <div class="row2"><button class="btn" data-a="gok">Genera</button></div>`);
}

/* ===== Ricette: come RecipeKeeper, con porzioni regolabili, valori e collegamento a piano e spesa ===== */
const RIC_CHIPS = [['fav', '★ Preferite'], ['inv', 'Di stagione'], ['vel', "Pronte in 30'"], ['pro', 'Proteiche'], ...COURSES.map(c => ['c:' + c, c])];
function ricMatch(r) {
  const q = norm(S.ricQ); if (q && !q.split(/\s+/).every(w => norm(r.title + ' ' + (r.cats || []).join(' ') + ' ' + (r.ingr || []).join(' ')).includes(w))) return false;
  for (const f of S.ricF) {
    if (f === 'fav' && !r.fav) return false;
    if (f === 'inv' && (!seasonHardOk(r, today()) || seasonSoft(r, today()) > 0 || recipeOffShare(r, monthOf(today())) >= 0.25)) return false;
    if (f === 'vel' && !(r.min <= 30)) return false;
    if (f === 'pro' && !(r.nut && r.nut.P / r.nut.k * 100 >= 6)) return false;
    if (f.startsWith('c:') && !(r.courses || []).includes(f.slice(2))) return false;
  }
  return true;
}
function viewRicette() {
  const list = S.recipes.filter(ricMatch).sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0) || a.title.localeCompare(b.title, 'it'));
  let h = `<div class="pg-h tab rk"><h1>Ricette</h1><span class="sp"></span><button class="ib" data-a="ricmenu" aria-label="Importa">${IC.dots}</button><button class="ib acc2" data-a="newrec" aria-label="Nuova ricetta">${IC.plus}</button></div>
  <div class="wrap ric"><label class="search">${IC.search}<input id="ricq" type="search" placeholder="Ricetta o ingrediente" value="${esc(S.ricQ)}" autocomplete="off"></label>
  <div class="chips scroll">${RIC_CHIPS.map(([k, l]) => `<button class="chip${S.ricF.has(k) ? ' on' : ''}" data-a="ricf" data-k="${esc(k)}">${esc(l)}</button>`).join('')}</div>
  <div id="riclist">${ricList(list)}</div></div>`;
  return h;
}
function ricList(list) {
  return `<p class="count">${list.length} ricette</p>` + list.map(r => `<button class="rrow" data-a="recipe" data-id="${esc(r.id)}">${thumb(r, 'th')}<span class="rt"><b>${esc(r.title)}${r.fav ? ` <i class="fv">${IC.starF}</i>` : ''}</b><small>${esc((r.courses || []).join(', '))}${r.cats && r.cats.length ? ' • ' + esc(r.cats.slice(0, 3).join(', ')) : ''}</small><small class="rm">${IC.clock} ${r.min}'${r.nut ? ` · ${fmt(recipeVals(r).k)} cal · P ${fmt(recipeVals(r).P)} g` : ''}</small></span></button>`).join('');
}
function scaledLine(line, scale, sv) {
  const p = NUTRI.parse(line, sv); if (p.hdr) return `<li class="hdr">${esc(line)}</li>`;
  const gr = p.q != null && p.u !== 'g' && p.g > 0 ? ` <small class="gq">≈ ${fmt(p.g * scale)} g</small>` : ''; // il peso, per confrontarlo con le etichette
  const off = offSeason(p, monthOf(today())) ? ' <small class="gq off">fuori stagione</small>' : '';
  if (p.q == null) return `<li>${esc(line)}${off}</li>`;
  return `<li><b>${esc(qtyText(p.q * scale, p.u))}</b> ${esc(p.n)}${gr}${off}</li>`;
}
function viewRecipe(p) {
  const r = S.rmap[p.id]; if (!r) return '<div class="pg-h"><button class="ib" data-a="back">' + IC.back + '</button></div><p class="empty">Ricetta non trovata.</p>';
  const rs = realServ(r); if (p.por == null) p.por = rs; const scale = p.por / rs; const src = r.img ? imgSrc(r.img) : ''; const famP = 1 + famSum(famOf(null)); const note = isMainDish(r) ? portionNote(r) : '';
  let h = `<div class="rhero${src ? '' : ' noimg'}">${src ? `<img src="${src}" alt="">` : ''}<div class="rshade"></div>
    <div class="rtop"><button class="ib round" data-a="back" aria-label="Indietro">${IC.back}</button><span class="sp"></span><button class="pillb" data-a="sharerec">${IC.share} Condividi</button><button class="pillb" data-a="editrec" data-id="${esc(r.id)}">Modifica</button></div>
    <div class="rcap"><h1>${esc(r.title)}</h1><p>${esc((r.courses || []).join(', '))}${r.cats && r.cats.length ? ' • ' + esc(r.cats.join(', ')) : ''}</p></div></div>
  <div class="wrap rdet">${seasonLine(r)}<div class="kv">
    ${r.takeaway ? `<span>Di solito</span><span>fuori o take away</span>` : ''}${r.source ? `<span>Origine</span><a href="${esc(r.source)}" target="_blank" rel="noopener">${esc(r.source.replace(/^https?:\/\/(www\.)?/, ''))}</a>` : ''}
    <span>Porzioni</span><span class="pstep"><button data-a="rsv" data-d="-1" aria-label="Meno">−</button><b>${fmt(p.por, 1)}</b><button data-a="rsv" data-d="1" aria-label="Più">+</button>${Math.abs(p.por - rs) > 0.01 ? `<button class="lnk" data-a="rsv0">come la ricetta: ${fmt(rs, 1)}</button>` : ''}</span>
    ${r.prep ? `<span>Tempo di prep.</span><span>${r.prep} min</span>` : ''}${r.cook ? `<span>Tempo di cottura</span><span>${r.cook} min</span>` : ''}${!r.prep && !r.cook ? `<span>Tempo</span><span>circa ${r.min} min</span>` : ''}${r.ante ? `<span>Attenzione</span><span>va iniziata il giorno prima</span>` : ''}
  </div>
  ${note ? `<div class="pvn"><p>${esc(note)} <button class="lnk" data-a="svme" data-id="${esc(r.id)}">Correggi</button></p></div>` : ''}
  ${isMainDish(r) && !r.takeaway ? `<div class="chips pvc"><button class="chip sm${Math.abs(p.por - famP) < 0.01 ? ' on' : ''}" data-a="rsvf" data-v="${famP}">Per la famiglia · ${fmt(famP, 1)}</button><button class="chip sm${Math.abs(p.por - famP - 1) < 0.01 ? ' on' : ''}" data-a="rsvf" data-v="${famP + 1}">E il tuo pranzo di domani · ${fmt(famP + 1, 1)}</button></div>` : ''}
  <h2 class="rh">Ingredienti${Math.abs(scale - 1) > 0.01 ? ` <small>per ${fmt(p.por, 1)} porzioni</small>` : ''}</h2><ul class="ingl">${(r.ingr || []).map(l => scaledLine(l, scale, r.servings)).join('')}</ul>${ingProdHtml(r)}
  <h2 class="rh">Preparazione</h2><ol class="steps">${(r.steps || []).map(s => `<li>${esc(s.replace(/^\d+\.\s*/, ''))}</li>`).join('') || '<li>Nessun procedimento salvato.</li>'}</ol>
  ${r.notes && r.notes.length ? `<h2 class="rh">Note</h2><p>${r.notes.map(esc).join('<br>')}</p>` : ''}
  <h2 class="rh">Nutrizione</h2>${r.nut ? (v => `<p class="sub">La tua porzione${rs !== (r.servings || 4) ? ` (la ricetta ne fa ${fmt(rs, 1)})` : ''} · valori ${esc(nutSrcText(r.nut))} · affidabilità ${esc(r.nut.rel.toLowerCase())}</p><div class="mgrid4"><div><b>${fmt(v.k)}</b><span>cal</span></div><div><b>${fmt(v.C)}</b><span>carbo</span></div><div><b>${fmt(v.F)}</b><span>grassi</span></div><div><b>${fmt(v.P)}</b><span>proteine</span></div></div>`)(recipeVals(r, 1)) : '<p class="sub">Valori non disponibili: aggiungi le dosi agli ingredienti o inseriscili da Modifica.</p>'}
  <div class="spacer"></div></div>
  <nav class="rbar"><button data-a="rshop" aria-label="Aggiungi alla lista della spesa">${IC.list}<span>Spesa</span></button><button data-a="rplan" aria-label="Aggiungi al piano">${IC.cal}<span>Piano</span></button><button data-a="rfav" class="${r.fav ? 'on' : ''}" aria-label="Preferita">${r.fav ? IC.starF : IC.star}<span>Preferita</span></button><button data-a="rlog" aria-label="Registra">${IC.plus}<span>Registra</span></button></nav>`;
  return h;
}
function recPlanSheet(id) {
  const r = S.rmap[id]; S.rp = S.rp && S.rp.id === id ? S.rp : { id, dk: S.day >= today() ? S.day : today(), m: 'cena', cook: 'tutti' }; const rp = S.rp; const wk = monday(rp.dk);
  sheet(`<h3>Aggiungi al piano</h3><p class="sub">${esc(r.title)}</p>
  <div class="chips">${[0, 1, 2, 3, 4, 5, 6].map(i => { const k = addD(monday(today()), i); return `<button class="chip${k === rp.dk ? ' on' : ''}" data-a="rpk" data-f="dk" data-v="${k}">${esc(dLabel(k))}</button>`; }).join('')}${[7, 8, 9, 10, 11, 12, 13].map(i => { const k = addD(monday(today()), i); return `<button class="chip${k === rp.dk ? ' on' : ''}" data-a="rpk" data-f="dk" data-v="${k}">${esc(dLabel(k))}</button>`; }).join('')}</div>
  <div class="chips">${MEALS.map(([m, l]) => `<button class="chip${rp.m === m ? ' on' : ''}" data-a="rpk" data-f="m" data-v="${m}">${l}</button>`).join('')}</div>
  <div class="seg">${[['tutti', 'Per tutti'], ['me', 'Solo per me']].map(([k, l]) => `<button class="${rp.cook === k ? 'on' : ''}" data-a="rpk" data-f="cook" data-v="${k}">${l}</button>`).join('')}</div>
  <div class="row2"><button class="btn" data-a="rpok">Aggiungi a ${esc(dLabel(rp.dk))}, ${MEAL_LABEL[rp.m].toLowerCase()}</button></div>`);
}

/* ---------- nuova ricetta, modifica, incolla ---------- */
function blankRecipe() { return { id: 'u' + uid(), title: '', courses: [], cats: [], colls: ["Tutto l'anno"], source: '', servings: 4, prep: 0, cook: 0, ingr: [], steps: [], notes: [], img: null, fav: false, origin: 'utente', nut: null, nutAuto: true }; }
function viewRecEdit(p) {
  const r = p.draft; const est = NUTRI.analyze(r.ingr || [], r.servings || 4);
  const cats = [...new Set(S.recipes.flatMap(x => x.cats || []))].sort();
  return `<div class="pg-h rk"><button class="ib" data-a="back" aria-label="Indietro">${IC.back}</button><h1>${S.rmap[r.id] ? 'Modifica ricetta' : 'Nuova ricetta'}</h1><button class="lnkb" data-a="recsave">Salva</button></div>
  <div class="wrap redit"><form class="form" data-f="rec" onsubmit="return false">
  <label class="full">Titolo<input name="title" value="${esc(r.title)}" required></label>
  <div class="full"><div class="lab">Portate</div><div class="chips">${COURSES.map(c => `<button type="button" class="chip${r.courses.includes(c) ? ' on' : ''}" data-a="rc" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div></div>
  <div class="full"><div class="lab">Categorie</div><div class="chips">${cats.map(c => `<button type="button" class="chip sm${(r.cats || []).includes(c) ? ' on' : ''}" data-a="rcat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div></div>
  <div class="full"><div class="lab">Stagione</div><div class="chips">${SEASON_NAMES.map(c => `<button type="button" class="chip sm${manualSeasons(r).includes(c) ? ' on' : ''}" data-a="rseas" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div><p class="sub">${manualSeasons(r).length ? 'Scelta a mano: il piano la propone solo in queste stagioni.' : 'Nessuna scelta: calcolata dagli ingredienti (' + esc(calcSeasons(r).join(', ') || 'nessuna') + ').'} </p></div>
  <label>Porzioni<input name="servings" type="number" inputmode="numeric" min="1" value="${r.servings || 4}"></label><label>Origine (link)<input name="source" type="url" value="${esc(r.source || '')}"></label>
  <label>Tempo di preparazione (min)<input name="prep" type="number" inputmode="numeric" value="${r.prep || ''}"></label><label>Tempo di cottura (min)<input name="cook" type="number" inputmode="numeric" value="${r.cook || ''}"></label>
  <label class="full">Ingredienti, uno per riga<textarea name="ingr" rows="9" placeholder="600 g di patate&#10;2 tuorli sodi&#10;olio extravergine q.b.">${esc((r.ingr || []).join('\n'))}</textarea></label>
  <label class="full">Preparazione, un passaggio per riga<textarea name="steps" rows="7">${esc((r.steps || []).join('\n'))}</textarea></label>
  <label class="full">Note<textarea name="notes" rows="2">${esc((r.notes || []).join('\n'))}</textarea></label>
  <label class="full">Foto${r._imgData ? `<img class="edprev" src="${r._imgData}" alt="">` : ''}<input name="photo" type="file" accept="image/*"></label>
  <label class="chk full"><input type="checkbox" name="takeaway" ${r.takeaway ? 'checked' : ''}> Di solito lo compro pronto o lo mangio fuori (take away): nel piano non lo cucini e non va nella spesa</label>
  <div class="full card"><div class="lab">Valori per porzione</div><p class="sub">Stima dagli ingredienti: ${fmt(est.m[0])} cal · C ${est.m[2]} g · G ${est.m[3]} g · P ${est.m[1]} g (${Math.round(est.cov * 100)}% degli ingredienti con le dosi)</p>
    <label class="chk"><input type="checkbox" name="manual" ${r.nutAuto === false ? 'checked' : ''}> Inserisco io i valori</label>
    <div class="g4"><label>Calorie<input name="k" type="number" value="${r.nut && !r.nutAuto ? r.nut.k : ''}"></label><label>Carbo g<input name="C" type="number" value="${r.nut && !r.nutAuto ? r.nut.C : ''}"></label><label>Grassi g<input name="F" type="number" value="${r.nut && !r.nutAuto ? r.nut.F : ''}"></label><label>Proteine g<input name="P" type="number" value="${r.nut && !r.nutAuto ? r.nut.P : ''}"></label></div></div>
  </form>${S.rmap[r.id] ? `<div class="row2 pad"><button class="btn warn" data-a="delrec" data-id="${esc(r.id)}">${IC.trash} Elimina ricetta</button></div>` : ''}</div>`;
}
async function saveRecForm(p) {
  const f = document.querySelector('form[data-f="rec"]'); const fd = new FormData(f); const r = p.draft;
  r.title = String(fd.get('title') || '').trim(); if (!r.title) { toast('Serve un titolo'); return; }
  const sv0 = r.servings; r.servings = Math.max(1, +fd.get('servings') || 4); if (r.svMe && sv0 && r.servings !== sv0) r.svMe = r1(r.svMe * r.servings / sv0); r.source = /^https:\/\//.test(fd.get('source') || '') ? fd.get('source') : '';
  r.prep = +fd.get('prep') || 0; r.cook = +fd.get('cook') || 0; r.min = r.prep + r.cook || r.min || 30;
  r.ingr = String(fd.get('ingr') || '').split('\n').map(x => x.trim()).filter(Boolean);
  r.steps = String(fd.get('steps') || '').split('\n').map(x => x.trim()).filter(Boolean);
  r.notes = String(fd.get('notes') || '').split('\n').map(x => x.trim()).filter(Boolean);
  r.takeaway = !!fd.get('takeaway'); if (!r.takeaway) delete r.takeaway;
  if (r._imgData) { const name = r.id.slice(0, 10) + '.jpg'; try { await putImg(name, r._imgData); r.img = name; } catch (e) { } delete r._imgData; }
  const file = fd.get('photo'); if (file && file.size) { try { const name = r.id.slice(0, 10) + '.jpg'; await putImg(name, await resizeImage(file)); r.img = name; } catch (e) { toast('Non riesco a leggere la foto'); } }
  if (fd.get('manual')) { r.nutAuto = false; r.nut = { k: +fd.get('k') || 0, C: +fd.get('C') || 0, F: +fd.get('F') || 0, P: +fd.get('P') || 0, src: 'inseriti da te', rel: 'Buona' }; }
  else { r.nutAuto = true; r.nut = null; }
  if (r.origin === 'core') r.edited = true;
  prepRecipe(r);
  const i = S.recipes.findIndex(x => x.id === r.id); if (i >= 0) S.recipes[i] = r; else S.recipes.push(r);
  reindex(); save.recipes();
  replaceTop({ p: 'recipe', id: r.id }); toast('Ricetta salvata');
}
function parsePasted(txt) {
  const lines = txt.split(/\r?\n/).map(x => x.replace(/\s+/g, ' ').trim()); const r = blankRecipe(); let mode = 'ingr';
  const fi = lines.findIndex(Boolean); r.title = (lines[fi] || 'Ricetta').replace(/^#+\s*/, '').slice(0, 120); let started = false;
  const mins = l => { const h = l.match(/(\d+)\s*(ore|ora|h)\b/i), m = l.match(/(\d+)\s*(minuti|min|')/i); return (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0); };
  for (const l0 of lines.slice(fi + 1)) {
    const l = l0.replace(/^#+\s*/, ''); if (!l) continue;
    if (/^ingredienti\b/i.test(l)) { mode = 'ingr'; started = true; const m = l.match(/per (\d+)/i); if (m) r.servings = +m[1]; continue; }
    if (/^(preparazione|procedimento|istruzioni|metodo|come (si )?prepara)\b\s*:?$/i.test(l) || /^(preparazione|procedimento)$/i.test(l)) { mode = 'steps'; continue; }
    if (/^(tempo di )?preparazione\s*:?\s*\d/i.test(l) || /^prep(\.|arazione)?\s*:/i.test(l)) { r.prep = mins(l) || r.prep; continue; }
    if (/^(tempo di )?cottura\s*:?\s*\d/i.test(l)) { r.cook = mins(l) || r.cook; continue; }
    if (/^(porzioni|persone|dosi( per)?|per \d+ persone|serve)\b/i.test(l) && /\d/.test(l) && l.length < 40) { const m = l.match(/\d+/); if (m && +m[0] <= 16) r.servings = +m[0]; continue; }
    if (/^(stampa|condividi|salva|commenti|leggi anche|ti potrebbe)/i.test(l)) continue;
    if (mode === 'ingr' && (l.length > 90 || /^\d+[.)]\s/.test(l)) && (started || r.ingr.length > 1)) mode = 'steps';
    if (mode === 'ingr') r.ingr.push(l.replace(/^[-*•·]\s*/, '')); else r.steps.push(l.replace(/^\d+[.)]\s*/, ''));
  }
  r.ingr = cleanIngrLines(r.ingr, r.notes); r.steps = r.steps.map(stripEmoji).filter(Boolean); r.title = stripEmoji(r.title) || 'Ricetta';
  r.min = r.prep + r.cook || 30;
  return r;
}

/* ---------- importare da RecipeKeeper (file .zip dell'esportazione) ---------- */
async function importRecipeKeeper(file) {
  toast('Leggo l\'esportazione di RecipeKeeper…');
  try {
    if (!window.JSZip) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
    const zip = await JSZip.loadAsync(file); const htmlF = Object.values(zip.files).find(f => /recipes\.html$/i.test(f.name)); if (!htmlF) throw new Error('recipes.html mancante');
    const doc = new DOMParser().parseFromString(await htmlF.async('string'), 'text/html');
    const have = new Set(S.recipes.map(r => r.rkid || r.id)); let n = 0, skipped = 0, updated = 0;
    for (const el of doc.querySelectorAll('.recipe-details')) {
      const meta = p => [...el.querySelectorAll(`meta[itemprop="${p}"]`)].map(m => m.getAttribute('content'));
      const id = (meta('recipeId')[0] || uid()).slice(0, 8);
      const kc = +meta('recipeNutCalories')[0]; const srcA = el.querySelector('[itemprop="recipeSource"] a'); const rf = /ricettefelici\.it/.test(srcA ? srcA.getAttribute('href') || '' : '') || meta('recipeCollection').includes('Ricette Felici');
      const r1n = x => Math.round((+x || 0) * 10) / 10; const nutOf = () => ({ k: Math.round(kc), P: r1n(meta('recipeNutProtein')[0]), C: r1n(meta('recipeNutTotalCarbohydrate')[0]), F: r1n(meta('recipeNutTotalFat')[0]), src: rf ? 'Ricette Felici' : 'RecipeKeeper', rel: 'Buona' });
      const okKc = kc > 100 || (rf && kc > 0);
      const svOf = () => { const y = (el.querySelector('[itemprop="recipeYield"]') || {}).textContent || ''; const ym = y.match(/^\s*(\d+)/); return ym && +ym[1] > 0 && +ym[1] <= (rf ? 60 : 12) ? +ym[1] : 4; }; // biscotti e dolci di Ricette Felici: anche 20 porzioni // le ricette di Ricette Felici hanno valori per porzione anche sotto le 100 kcal
      if (have.has(id)) { // già nel ricettario: non la tocco, tranne i valori calcolati in automatico che ora posso prendere dal file
        const ex = S.recipes.find(x => (x.rkid || x.id) === id); if (ex && !ex.edited) { let ch = false; if (okKc && ex.nutAuto) { ex.nut = nutOf(); ex.nutAuto = false; ch = true; } const sv = svOf(); if (rf && sv !== ex.servings && ex.servings === 4) { ex.servings = sv; delete ex.svMe; ch = true; } if (ch) { prepRecipe(ex); updated++; } }
        skipped++; continue;
      }
      have.add(id);
      const txt = sel => [...el.querySelectorAll(sel + ' p')].map(p => p.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean);
      const courseSpan = el.querySelector('[itemprop="recipeCourse"]'); const iso = t => { const m = (t || '').match(/PT(?:(\d+)H)?(?:(\d+)M)?/); return m ? (+m[1] || 0) * 60 + (+m[2] || 0) : 0; };
      const r = blankRecipe(); r.id = id; r.rkid = id; r.origin = 'rk';
      r.title = (el.querySelector('[itemprop="name"]') || {}).textContent || 'Ricetta'; r.title = r.title.trim();
      r.courses = [...new Set([courseSpan ? courseSpan.textContent.trim() : '', ...meta('recipeCourse')].filter(Boolean))];
      r.cats = meta('recipeCategory'); r.colls = meta('recipeCollection');
      const a = el.querySelector('[itemprop="recipeSource"] a'); r.source = a && /^https:\/\//.test(a.getAttribute('href')) ? a.getAttribute('href') : '';
      r.servings = svOf();
      r.prep = iso(meta('prepTime')[0]); r.cook = iso(meta('cookTime')[0]); r.min = r.prep + r.cook || 30;
      r.ingr = txt('[itemprop="recipeIngredients"]'); r.steps = txt('[itemprop="recipeDirections"]'); r.notes = txt('[itemprop="recipeNotes"]');
      r.fav = meta('recipeIsFavourite')[0] === 'True';
      if (okKc) { r.nut = nutOf(); r.nutAuto = false; }
      const im = el.querySelector('img.recipe-photo'); if (im) { const zf = zip.file(im.getAttribute('src')); if (zf) { try { const blob = await zf.async('blob'); const name = id + '.jpg'; await putImg(name, await resizeImage(blob)); r.img = name; } catch (e) { } } }
      prepRecipe(r); if (!r.cats || !r.cats.length) { r.cats = autoCats(r); r.catsAuto = 1; } S.recipes.push(r); n++;
    }
    reindex(); save.recipes(); render();
    toast(`${n} ricette importate${skipped ? `, ${skipped} già presenti` : ''}${updated ? `, valori aggiornati per ${updated}` : ''}`);
  } catch (e) { toast('Non riesco a leggere il file: serve lo .zip esportato da RecipeKeeper.'); }
}

/* ===== Importare ricette da un sito o da un PDF ===== */
/* I siti di ricette non lasciano leggere le pagine ad altre app: se la lettura diretta non va, la pagina passa da un servizio pubblico gratuito (riceve solo il link) */
const PAGE_ROUTES = [u => u, u => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u), u => 'https://corsproxy.io/?url=' + encodeURIComponent(u)];
async function fetchVia(u, kind = 'text', ms = 12000) {
  let last;
  for (const route of PAGE_ROUTES) {
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(), ms);
    try { const r = await fetch(route(u), { signal: ac.signal, credentials: 'omit' }); if (!r.ok) throw new Error('http ' + r.status); const out = kind === 'blob' ? await r.blob() : await r.text(); if (kind === 'text' && out.length < 200) throw new Error('vuota'); return out; }
    catch (e) { last = e; } finally { clearTimeout(t); }
  }
  throw last || new Error('rete');
}
function decodeEnt(s) { return new DOMParser().parseFromString('<!doctype html><body>' + String(s || ''), 'text/html').body.textContent.replace(/\s+/g, ' ').trim(); }
function isoMin(t) { const m = String(t || '').match(/P(?:\d+D)?T?(?:(\d+)H)?(?:(\d+)M)?/); return m ? (+m[1] || 0) * 60 + (+m[2] || 0) : 0; }
function findRecipeLD(doc) {
  const out = [];
  const walk = o => { if (!o || typeof o !== 'object' || out.length) return; if (Array.isArray(o)) { o.forEach(walk); return; } const t = o['@type']; if (t === 'Recipe' || (Array.isArray(t) && t.includes('Recipe'))) { out.push(o); return; } if (o['@graph']) walk(o['@graph']); if (o.mainEntity) walk(o.mainEntity); };
  for (const sc of doc.querySelectorAll('script[type="application/ld+json"]')) { try { walk(JSON.parse(sc.textContent)); } catch (e) { } }
  return out[0] || null;
}
function ldSteps(x) {
  const o = [];
  const walk = v => { if (!v) return; if (typeof v === 'string') { decodeEnt(v.replace(/<br\s*\/?>|<\/p>/gi, '\n')).split(/\n+/).map(t => t.trim()).filter(Boolean).forEach(t => o.push(t)); return; } if (Array.isArray(v)) { v.forEach(walk); return; } if (v.itemListElement) { walk(v.itemListElement); return; } if (v.text) o.push(decodeEnt(v.text)); else if (v.name) o.push(decodeEnt(v.name)); };
  walk(x); return o.filter(Boolean);
}
function ldImage(im) { if (!im) return ''; if (typeof im === 'string') return im; if (Array.isArray(im)) return ldImage(im[0]); return im.url || im.contentUrl || ''; }
const COURSE_MAP = [[/antipast/i, 'Antipasti'], [/colazion/i, 'Colazione'], [/contorn/i, 'Contorno'], [/dolc|dessert|torte/i, 'Dolce'], [/piatt[oi] unic/i, 'Piatto unico'], [/prim[oi]/i, 'Primo'], [/second[oi]/i, 'Secondo']];
function recipeFromLD(ld, url) {
  const r = blankRecipe(); r.origin = 'web';
  r.title = decodeEnt(ld.name || ld.headline || 'Ricetta');
  r.ingr = (Array.isArray(ld.recipeIngredient) ? ld.recipeIngredient : ld.recipeIngredient ? [ld.recipeIngredient] : ld.ingredients || []).map(decodeEnt).filter(Boolean);
  r.ingr = cleanIngrLines(r.ingr, r.notes);
  r.steps = ldSteps(ld.recipeInstructions).map(stripEmoji).filter(Boolean);
  const y = Array.isArray(ld.recipeYield) ? ld.recipeYield.join(' ') : String(ld.recipeYield || ''); const n = +(y.match(/\d+/) || [])[0]; r.servings = n && n <= 16 ? n : 4;
  r.prep = isoMin(ld.prepTime); r.cook = isoMin(ld.cookTime); r.min = r.prep + r.cook || isoMin(ld.totalTime) || 30;
  const cats = [].concat(ld.recipeCategory || []).join(' '); r.courses = COURSE_MAP.filter(([rx]) => rx.test(cats)).map(x => x[1]);
  if (/^https:\/\//.test(url)) r.source = url;
  const nu = ld.nutrition || {}; const kc = parseFloat(String(nu.calories || '').replace(',', '.'));
  if (kc > 60) r.notes.push(`Il sito indica ${Math.round(kc)} kcal${nu.proteinContent ? ', proteine ' + nu.proteinContent : ''} (controlla se a porzione o per 100 g).`);
  r._imgUrl = ldImage(ld.image);
  return r;
}
/* testo di una pagina senza dati strutturati: prendo il contenuto principale e lo passo al riconoscimento del testo incollato */
function pageText(doc) {
  doc.querySelectorAll('script,style,nav,header,footer,aside,form,noscript,iframe').forEach(e => e.remove());
  const main = doc.querySelector('article') || doc.querySelector('main') || doc.body; if (!main) return '';
  const lines = []; for (const el of main.querySelectorAll('h1,h2,h3,li,p')) { const t = el.textContent.replace(/\s+/g, ' ').trim(); if (t && t.length < 600) lines.push(t); }
  return lines.join('\n');
}
async function importFromUrl(url) {
  const html = await fetchVia(url);
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const ld = findRecipeLD(doc); let r;
  if (ld && (ld.recipeIngredient || ld.ingredients)) r = recipeFromLD(ld, url);
  else {
    const title = (doc.querySelector('meta[property="og:title"]') || {}).content || (doc.querySelector('h1') || {}).textContent || doc.title || 'Ricetta';
    r = parsePasted(title.trim() + '\n' + pageText(doc)); if (/^https:\/\//.test(url)) r.source = url; r.origin = 'web';
    r._imgUrl = (doc.querySelector('meta[property="og:image"]') || {}).content || '';
    if (!r.ingr.length) throw new Error('nessuna ricetta');
  }
  if (r._imgUrl && /^https?:\/\//.test(r._imgUrl)) { try { r._imgData = await resizeImage(await fetchVia(new URL(r._imgUrl, url).href, 'blob', 10000)); } catch (e) { } }
  delete r._imgUrl;
  return r;
}
function urlSheet(u, msg) {
  sheet(`<h3>Importa da un sito</h3><p class="sub">Incolla il link della ricetta (GialloZafferano, Cookist, blog…). Leggo titolo, ingredienti, procedimento, tempi e foto; poi controlli e salvi. Dal telefono puoi anche usare Condividi → Cucina di casa dalla pagina della ricetta.</p>
  <form class="form" data-f="url"><label class="full">Link<input name="u" type="url" inputmode="url" placeholder="https://…" value="${esc(u || '')}" required></label><button class="btn full" type="submit">Importa</button></form>
  ${msg ? `<div class="note">${esc(msg)}</div>` : ''}<p class="sub">Se il sito non si lascia leggere, la pagina passa da un servizio pubblico gratuito che riceve solo il link. Se non funziona lo stesso: apri la pagina, copia il testo della ricetta e usa "Incolla il testo di una ricetta".</p>`);
}
async function importUrlUI(u) {
  u = String(u || '').trim(); if (!/^https?:\/\//i.test(u)) { urlSheet(u, 'Serve un link che inizia con https://'); return; }
  sheet(`<h3>Importa da un sito</h3><div class="boot sm"><div class="spin"></div><p>Leggo la ricetta…</p></div>`);
  try { const r = await importFromUrl(u); push({ p: 'recedit', draft: r }); toast('Controlla e salva la ricetta'); }
  catch (e) { urlSheet(u, navigator.onLine === false ? 'Sei offline.' : 'Non sono riuscito a leggere la ricetta da questa pagina.'); }
}

/* PDF: estraggo il testo (non funziona con le scansioni, che sono solo immagini) */
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
async function pdfText(file) {
  if (!window.pdfjsLib) await loadScript(PDFJS + 'pdf.min.js');
  const L = window.pdfjsLib; L.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js';
  const doc = await L.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const pages = []; const N = Math.min(doc.numPages, 40);
  for (let i = 1; i <= N; i++) {
    const tc = await (await doc.getPage(i)).getTextContent(); const rows = [];
    for (const it of tc.items) { if (!it.str || !it.str.trim()) continue; const y = Math.round(it.transform[5]); let row = rows.find(r => Math.abs(r.y - y) <= 3); if (!row) rows.push(row = { y, parts: [] }); row.parts.push([it.transform[4], it.str]); }
    rows.sort((a, b) => b.y - a.y);
    pages.push(rows.map(r => r.parts.sort((a, b) => a[0] - b[0]).map(p => p[1]).join(' ').replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n'));
  }
  return { text: pages.join('\n\n').trim(), pages: doc.numPages, read: N };
}
async function importPdf(file) {
  if (file.size > 60 * 1048576) { toast('Il PDF è troppo grande (oltre 60 MB)'); return; }
  sheet(`<h3>Importa da PDF</h3><div class="boot sm"><div class="spin"></div><p>Leggo il PDF…</p></div>`);
  try {
    const { text, pages, read } = await pdfText(file);
    if (text.length < 40) { sheet(`<h3>Importa da PDF</h3><div class="note">Questo PDF non contiene testo: sembra una scansione o una foto. Copia il testo della ricetta e usa "Incolla il testo di una ricetta".</div>`); return; }
    sheet(`<h3>Importa da PDF</h3><p class="sub">Ho letto ${read} ${read === 1 ? 'pagina' : 'pagine'}${pages > read ? ` su ${pages}` : ''}. Controlla il testo: la prima riga è il titolo. Se ci sono più ricette, lascia solo quella che vuoi importare.</p><textarea id="pastetxt" rows="14">${esc(text.slice(0, 20000))}</textarea><div class="row2"><button class="btn" data-a="pasteok">Continua</button></div>`);
  } catch (e) { sheet(`<h3>Importa da PDF</h3><div class="note">Non riesco a leggere questo PDF${navigator.onLine === false ? ': la prima volta serve la connessione' : ''}.</div>`); }
}

/* ===== Spesa e dispensa: la lista nasce dal piano, quello che spunti finisce in dispensa ===== */
const LOC_LABEL = { frigo: 'Frigo', freezer: 'Freezer', dispensa: 'Dispensa' };
const LOC_DAYS_FREEZER = 90;
function expText(exp) {
  if (!exp) return '';
  const n = dayDiff(today(), exp);
  if (n < 0) return 'data passata';
  if (n === 0) return 'entro oggi'; if (n === 1) return 'entro domani'; if (n <= 6) return `entro ${n} giorni`;
  if (n > 60) { const d = k2d(exp); return 'entro ' + MM[d.getMonth()] + ' ' + d.getFullYear(); }
  return 'entro il ' + dLabel(exp).split(' ').slice(1).join(' ');
}
/* reparto e durata di un alimento del diario (per gli alimenti dei "miei pasti" e quelli scansionati) */
function foodShelf(f) {
  if (f.shop) return Object.assign({ key: null, base: false }, f.shop);
  const z = NUTRI.food(f.n + ' ' + (f.b || ''));
  return z ? { key: null, a: z.a, d: z.d, loc: z.loc, base: false } : { key: null, a: 'Altro', d: 14, loc: 'dispensa', base: false };
}
function pieceW(key) { const z = key && NUTRI.byName(key); return z && z.pw ? z.pw : 0; }

/* ---------- cosa serve per un intervallo di giorni del piano ---------- */
function shopAcc() { return {}; }
function accLine(acc, p, sc, label, dk) {
  if (p.hdr || p.opt) return;
  const vi = p.base ? null : variantOf(p);
  const key = vi ? 'v:' + vi.v : p.key ? 'k:' + p.key : 'n:' + norm(p.n).slice(0, 40);
  const o = acc[key] || (acc[key] = { key, vi, nkey: p.key, n: vi ? vi.name : p.key || cap(p.n), a: p.a || 'Altro', base: !!p.base, d: p.d || 7, loc: p.loc || 'dispensa', g: 0, gx: 0, pz: 0, units: new Set(), qb: false, recs: new Set(), first: dk });
  if (dk && (!o.first || dk < o.first)) o.first = dk;
  if (label) o.recs.add(label);
  if (p.q == null) { o.qb = true; return; }
  o.units.add(p.u); const g = (p.u === 'g' || p.u === 'ml' ? p.q : (p.g || 0)) * sc; o.g += g; if (p.u === 'pz') o.pz += p.q * sc; else o.gx += g;
}
function accFood(acc, fid, q, label, dk) {
  const f = S.fmap[fid]; if (!f) return; const sh = foodShelf(f);
  const key = 'f:' + fid;
  const o = acc[key] || (acc[key] = { key, fid, n: f.n + (f.b ? ' (' + f.b + ')' : ''), a: sh.a, base: false, d: sh.d, loc: sh.loc, g: 0, pz: 0, units: new Set(), qb: false, recs: new Set(), first: dk, fu: f.u, ul: f.ul });
  if (dk && dk < o.first) o.first = dk; if (label) o.recs.add(label);
  o.units.add(f.u); if (f.u === 'pz') o.pz += q; else o.g += q;
}
function accRecipe(acc, r, portions, dk) {
  const sc = portions / realServ(r);
  for (const line of r.ingr || []) accLine(acc, NUTRI.parse(line, r.servings), sc, r.title, dk);
}
/* fa fede la scheda del piatto: i suoi ingredienti per le porzioni da cucinare (avanzi compresi) */
function accDish(acc, it, r, dk) {
  const por = cookPortions(it);
  for (const L of dishLines(it)) {
    const f = L.fid && L.fid !== 'gen' && !L.key ? S.fmap[L.fid] : null;
    if (f) { const q = qtyFor(f, lineG(L) * por, L.u === 'pz' && L.q ? L.q * por : null); if (q) { accFood(acc, f.id, q, r.title, dk); continue; } }
    accLine(acc, L, por, r.title, dk);
  }
}
function needsFor(from, to) {
  const acc = shopAcc(); const t0 = today();
  for (let dk = from; dk <= to; dk = addD(dk, 1)) {
    if (dk < t0) continue; const d = S.plan[dk]; if (!d) continue;
    for (const [m] of MEALS) for (const it of d[m] || []) {
      if (!isActive(it) || it.cook === 'fuori' || it.cooked || it.pan) continue;
      if (it.t === 'recipe') { if (!isCookable(it)) continue; const r = S.rmap[it.ref]; if (r) accDish(acc, it, r, dk); }
      else if (it.t === 'meal') { const ml = S.mmap[it.ref]; if (!ml || ml.out) continue; for (const [fid, q] of ml.items) accFood(acc, fid, q * (it.f || 1), ml.n, dk); }
      else if (it.t === 'food') { const f = S.fmap[it.ref]; if (f) accFood(acc, it.ref, (it.q || f.sv) * (it.f || 1), null, dk); }
    }
  }
  return acc;
}
/* una ricetta chiede "fagioli" e un'altra "fagioli cannellini": compro una sola variante, quella precisa */
function mergeGenerics(acc, usePantry) {
  const list = Object.values(acc).filter(o => o.vi && !o.base);
  for (const g of list.filter(o => o.vi.generic)) {
    if (usePantry) { const { q, u } = accQty(g); const st = stockFor(g.vi, q, u || 'g', g.nkey, false); if ((st.sameAny && (q == null || st.same >= q * 0.9)) || (st.sub && canServeVar(g.vi, st.sub.e))) continue; } // il generico lo copre già la dispensa
    const sp = list.filter(o => o !== g && !o.vi.generic && acc[o.key] && (g.vi.fmt != null ? o.vi.fmt != null && canServeFmt(g.vi.fmt, o.vi.fmt) : o.vi.fam === g.vi.fam));
    if (!sp.length) continue;
    const t = sp.sort((a, b) => b.g - a.g)[0];
    t.g += g.g; t.gx += g.gx; t.pz += g.pz; g.units.forEach(u => t.units.add(u)); g.recs.forEach(r => t.recs.add(r)); if (g.first && (!t.first || g.first < t.first)) t.first = g.first; if (g.qb) t.qb = true;
    delete acc[g.key];
  }
}
function accQty(o) {
  const u = [...o.units];
  if (!u.length) return { q: null, u: null };
  if (o.fid) return o.fu === 'pz' ? { q: o.pz, u: 'pz' } : { q: o.g, u: o.fu };
  if (o.g <= 0 && !o.pz) return { q: null, u: null };
  if (o.vi && o.vi.fmt) return { q: o.g, u: 'g' };
  const pw = pieceW(o.nkey || '');
  // frutta e verdura che si compra a pezzi (limoni, peperoni, cipolle...): conto i pezzi
  if (u.includes('pz') && (pw || u.every(x => x === 'pz'))) return { q: o.pz + (pw ? o.gx / pw : 0), u: 'pz' };
  if (pw && !u.includes('g') && !u.includes('ml') && o.a === 'Frutta e verdura') return { q: o.gx / pw, u: 'pz' };
  if (u.every(x => x === 'ml')) return { q: o.g, u: 'ml' };
  return { q: o.g, u: 'g' };
}
/* quanto di una voce c'è già in dispensa, nella stessa unità */
function pantryHave(key, fid, u) {
  let have = 0, unknown = false, any = false;
  for (const x of S.pantry) {
    if (!(fid ? x.fid === fid : x.key && 'k:' + x.key === key)) continue;
    any = true; if (x.q == null) { unknown = true; continue; }
    if (x.u === u) have += x.q;
    else if ((x.u === 'g' || x.u === 'ml') && (u === 'g' || u === 'ml')) have += x.q;
    else if (x.u === 'pz' && (u === 'g' || u === 'ml')) have += x.q * (pieceW(x.key) || 100);
    else if ((x.u === 'g' || x.u === 'ml') && u === 'pz') { const w = pieceW(x.key); have += w ? x.q / w : 1; }
    else unknown = true;
  }
  return { any, have, unknown };
}
function roundBuy(q, u) { if (q == null) return null; if (u === 'pz') return Math.max(1, Math.ceil(q - 0.15)); if (q < 20) return Math.ceil(q); return Math.ceil(q / 10) * 10; }

function makeShop(from, to, usePantry = true) {
  const acc = needsFor(from, to); mergeGenerics(acc, usePantry);
  const keep = (S.shop.items || []).filter(x => x.manual || x.done);
  const items = [], base = [], have = [];
  for (const o of Object.values(acc)) {
    const { q, u } = accQty(o); const recs = [...o.recs];
    if (o.base) { base.push({ key: o.key, n: o.n, a: o.a, d: o.d, loc: o.loc, recs }); continue; }
    if (o.vi) { const r = varShopItem(o, q, u, recs, usePantry, keep); if (r.have) have.push(r.have); else if (r.item) items.push(r.item); continue; }
    let need = q;
    if (usePantry) {
      const h = pantryHave(o.key, o.fid, u);
      if (h.any && (h.unknown || q == null || h.have >= q * 0.9)) { have.push({ n: o.n, q, u, recs, h }); continue; }
      if (h.any && q != null) need = q - h.have;
    }
    if (keep.some(x => !x.manual && x.key === o.key && x.done)) continue;
    items.push({ id: 's' + uid(), key: o.key, fid: o.fid || null, n: o.n, q: roundBuy(need, u), u, ul: o.ul, a: o.a, d: o.d, loc: o.loc, recs, first: o.first, done: false });
  }
  S.shop = { from, to, gen: new Date().toISOString(), usePantry, items: keep.concat(items), base, have };
  save.shop();
  return items.length;
}
function shopFromRecipe(r0, portions) {
  const r = r0; S.shop.items = S.shop.items || [];
  const acc = shopAcc(); accRecipe(acc, r, portions, null); mergeGenerics(acc, false); let n = 0;
  for (const o of Object.values(acc)) {
    if (o.base) continue; const { q, u } = accQty(o);
    if (o.vi) { const ex = S.shop.items.find(x => !x.done && x.key === o.key); if (ex && ex.need != null && q != null) { ex.need += q; if (ex.pack) { ex.packs = Math.max(1, Math.ceil((ex.need - (ex.hasSame || 0) - ex.pack.size * 0.04) / ex.pack.size)); ex.q = ex.packs * ex.pack.size; } else ex.q = roundBuy(ex.need - (ex.hasSame || 0), ex.u); if (!ex.recs.includes(r0.title)) ex.recs.push(r0.title); } else { const r = varShopItem(o, q, u, [r0.title], false, []); if (r.item) { r.item.manual = true; S.shop.items.push(r.item); } } n++; continue; }
    const ex = (S.shop.items || []).find(x => !x.done && x.key === o.key && x.u === u);
    if (ex) { if (q != null && ex.q != null) ex.q = roundBuy(ex.q + q, u); if (!ex.recs.includes(r.title)) ex.recs.push(r.title); }
    else { (S.shop.items = S.shop.items || []).push({ id: 's' + uid(), key: o.key, n: o.n, q: roundBuy(q, u), u, a: o.a, d: o.d, loc: o.loc, recs: [r.title], done: false, manual: true }); }
    n++;
  }
  save.shop(); return n;
}
function shopAddText(txt) {
  txt = String(txt || '').trim(); if (!txt) return;
  const p = NUTRI.parse(txt, 1);
  const n = p.key && norm(p.n) === norm(p.key) ? p.key : (p.n || txt); const nm = n.charAt(0).toUpperCase() + n.slice(1);
  (S.shop.items = S.shop.items || []).push({ id: 's' + uid(), key: p.key ? 'k:' + p.key : 'n:' + norm(nm), n: nm, q: p.q, u: p.u, a: p.a || 'Altro', d: p.d || 7, loc: p.loc || 'dispensa', recs: [], done: false, manual: true });
  save.shop();
}

/* ---------- spunta → dispensa ---------- */
function shopCheck(id) {
  const it = (S.shop.items || []).find(x => x.id === id); if (!it) return;
  if (!it.done) {
    it.done = true;
    const loc = it.loc || 'dispensa';
    const pe = setVar({ id: 'd' + uid(), key: it.nkey || (it.key && it.key.startsWith('k:') ? it.key.slice(2) : null), fid: it.fid || null, n: it.n, q: it.q, u: it.u, a: it.a, loc, added: today(), exp: addD(today(), loc === 'freezer' ? LOC_DAYS_FREEZER : (it.d || 7)), base: false, from: 'spesa' }, it.vi);
    if (it.pack) pe.pack = it.pack;
    S.pantry.push(pe); it.pid = pe.id;
    save.pantry(); save.shop(); render();
    toast(`${it.n} in ${LOC_LABEL[loc].toLowerCase()}`, { label: 'Annulla', fn: () => shopUncheck(id) });
  } else shopUncheck(id);
}
function shopUncheck(id) {
  const it = (S.shop.items || []).find(x => x.id === id); if (!it) return;
  it.done = false; if (it.pid) S.pantry = S.pantry.filter(x => x.id !== it.pid); delete it.pid;
  save.pantry(); save.shop(); render();
}

/* ---------- quando registri un pasto del piano, scala gli ingredienti dalla dispensa ---------- */
/* toglie dalla dispensa q (nell'unità u della ricetta) o i grammi equivalenti; prima le confezioni che scadono prima */
function takePantry(match, q, u, grams, key, opened) {
  const c = S.pantry.filter(match).sort((a, b) => (a.exp || '9').localeCompare(b.exp || '9'));
  if (!c.length) return false;
  const drop = x => { S.pantry = S.pantry.filter(y => y !== x); };
  let needU = q, needG = grams;
  for (const x of c) {
    if (x.q == null) { if (NUTRI.shelf(x.key || '').d <= 10) drop(x); return true; } // quantità sconosciuta: il fresco si considera finito
    let n;
    if (x.u === u && needU != null) n = needU;
    else if ((x.u === 'g' || x.u === 'ml') && needG != null) n = needG;
    else if (x.u === 'pz' && needG != null) { const w = pieceW(x.key || key); n = w ? needG / w : 1; }
    else if (needU == null && needG == null) return false; // "q.b.": non tocco la dispensa
    else n = x.q;
    const orig = x.q0 || x.q; x.q0 = orig;
    const t = Math.min(x.q, n); x.q = r1(x.q - t);
    if (x.q <= Math.max(0.05 * orig, x.u === 'pz' ? 0.2 : 3)) drop(x);
    else if (opened) { const m = markOpened(x); if (m) opened.push(m); }
    const frac = n > 0 ? (n - t) / n : 0;
    if (frac <= 0.001) return true;
    if (needU != null) needU *= frac; if (needG != null) needG *= frac;
  }
  return true;
}
function consumePantry(it) {
  const used = [], opened = [];
  for (const l of itemTakeLines(it)) { const n = takeLine(l, opened); if (n && !used.includes(n)) used.push(n); }
  if (used.length) save.pantry();
  return opened.concat(used);
}

/* ---------- viste ---------- */
function viewSpesa() {
  const t = S.shopTab; const nList = (S.shop.items || []).filter(x => !x.done).length; const nPan = S.pantry.length;
  let h = `<div class="pg-h tab rk"><h1>${t === 'lista' ? 'Lista della spesa' : 'Dispensa'}</h1><span class="sp"></span><button class="ib" data-a="shopmenu" aria-label="Altre azioni">${IC.dots}</button></div>
  <div class="wrap spesa"><div class="seg wide">${[['lista', 'Lista', nList], ['dispensa', 'Dispensa', nPan]].map(([k, l, n]) => `<button class="${t === k ? 'on' : ''}" data-a="shoptab" data-t="${k}">${l}${n ? ` <small>${n}</small>` : ''}</button>`).join('')}</div>`;
  h += t === 'lista' ? shopListHtml() : pantryHtml();
  return h + '</div>';
}
function varShopItem(o, q, u, recs, usePantry, keep) {
  const vi = o.vi; const st = usePantry ? stockFor(vi, q, u || 'g', o.nkey, true) : { same: 0, sameAny: false, sameUnk: false, sub: null };
  if (usePantry) {
    if (st.sameAny && (st.sameUnk || q == null || st.same >= q * 0.9)) return { have: { n: o.n, recs } };
    if (st.sub && canServeVar(vi, st.sub.e)) return { have: { n: o.n + ' → ' + st.sub.name, recs } };
    if (q == null && Object.values(stockByVar(u || 'g', o.nkey)).some(x => canServeVar(vi, x.e))) return { have: { n: o.n, recs } };
  }
  if (keep.some(x => !x.manual && x.key === o.key && x.done)) return {};
  const pk = packFor(o.nkey, vi, o.a); const miss = q == null ? null : Math.max(0, q - (st.same || 0));
  const alt = usePantry && q != null && !st.same && st.sub ? { n: st.sub.name, q: st.sub.q, u: u || 'g' } : null;
  const it = { id: 's' + uid(), key: o.key, nkey: o.nkey, vi, n: o.n, a: o.a, d: o.d, loc: o.loc, recs, first: o.first, done: false, need: q, hasSame: st.same ? r1(st.same) : 0, alt, ul: o.ul };
  const okU = pk && (u === pk.u || ((u === 'g' || u === 'ml') && (pk.u === 'g' || pk.u === 'ml')));
  if (okU && miss != null) { const packs = Math.max(1, Math.ceil((miss - pk.size * 0.04) / pk.size)); return { item: Object.assign(it, { q: packs * pk.size, u: pk.u, pack: pk, packs }) }; }
  return { item: Object.assign(it, { q: roundBuy(miss, u), u }) };
}
function shopRow(it) {
  const note = !it.done && it.first && it.d <= 3 && dayDiff(today(), it.first) > it.d ? `<em class="warn">serve ${esc(dLabel(it.first).split(' ').slice(0, 2).join(' ').toLowerCase())}: compralo più avanti o surgelalo</em>` : '';
  return `<div class="si${it.done ? ' done' : ''}"><button class="ck" data-a="sck" data-id="${it.id}" aria-label="${it.done ? 'Togli la spunta' : 'Spunta'}">${IC.check}</button><button class="sn" data-a="sitem" data-id="${it.id}"><span>${it.pack && typeof it.pack === 'object' ? `<b>${it.packs} ${esc(packWord(it.pack, it.packs))}</b> ${esc(it.n)}` : `${it.q != null ? `<b>${esc(qtyText(it.q, it.u, it.ul))}</b> ` : ''}${esc(it.n)}`}</span>${it.pack && typeof it.pack === 'object' ? `<small>${esc(it.pack.desc)}${it.need ? ` · ne servono ${esc(qtyText(it.need, it.pack.u))}` : ''}${it.hasSame ? ` · ${esc(qtyText(it.hasSame, it.pack.u))} li hai già` : ''}</small>` : it.hasSame ? `<small>${esc(qtyText(it.hasSame, it.u))} li hai già</small>` : ''}${it.recs && it.recs.length ? `<small class="rkc">${esc(it.recs.slice(0, 3).join(', '))}${it.recs.length > 3 ? ' e altre ' + (it.recs.length - 3) : ''}</small>` : ''}${note}</button></div>${!it.done && it.alt ? `<button class="subl" data-a="ssub" data-id="${it.id}">Oppure usa ${esc(qtyText(it.alt.q, it.alt.u || 'g'))} di ${esc(it.alt.n)} che hai già</button>` : ''}`;
}
function shopListHtml() {
  const items = S.shop.items || []; const todo = items.filter(x => !x.done); const done = items.filter(x => x.done);
  let h = `<form class="addline" data-f="shopadd"><input name="t" placeholder="Aggiungi, es. 2 limoni" autocomplete="off" enterkeyhint="done"><button class="ib acc" aria-label="Aggiungi">${IC.plus}</button><button type="button" class="ib acc" data-a="pscan" aria-label="Scansiona mentre metti via la spesa">${IC.barcode}</button></form>`;
  if (!items.length && !S.shop.gen) return h + `<div class="card emptyc"><h2>La lista è vuota</h2><p class="sub">Quando hai il piano della settimana la creo io: sommo gli ingredienti di tutte le ricette per le porzioni di famiglia e tolgo quello che hai già in dispensa.</p><div class="row2"><button class="btn" data-a="mkshop">Crea dal piano</button></div></div>`;
  if (S.shop.gen) h += `<div class="shopinfo"><span>Dal piano: ${esc(dLabel(S.shop.from))} – ${esc(dLabel(S.shop.to))}</span><button class="lnk" data-a="mkshop">${IC.refresh} Aggiorna</button></div>`;
  for (const a of NUTRI.AISLES) {
    const g = todo.filter(x => (x.a || 'Altro') === a); if (!g.length) continue;
    h += `<h3 class="aisle">${esc(a)}</h3><div class="card sl">${g.map(shopRow).join('')}</div>`;
  }
  if (!todo.length && items.length) h += `<p class="empty">Hai preso tutto. Quello che hai spuntato è in dispensa.</p>`;
  if (done.length) h += `<h3 class="aisle muted">Nel carrello · ${done.length}</h3><div class="card sl">${done.map(shopRow).join('')}</div><div class="row2"><button class="btn ghost" data-a="sclear">Metti via la spesa</button></div>`;
  if ((S.shop.have || []).length) h += `<details class="card fold"><summary>Già in dispensa · ${S.shop.have.length}</summary><div class="tags">${S.shop.have.map(x => `<span>${esc(x.n)}</span>`).join('')}</div></details>`;
  if ((S.shop.base || []).length) h += `<details class="card fold"><summary>Di solito ce l'hai · ${S.shop.base.length}</summary><p class="sub">Sale, olio, spezie e simili servono alle ricette della settimana: tocca per metterli in lista se stanno finendo.</p><div class="chips">${S.shop.base.map((x, i) => `<button class="chip sm" data-a="sbase" data-i="${i}">+ ${esc(x.n)}</button>`).join('')}</div></details>`;
  return h;
}
function plannedKeys(days = 7) {
  const s = new Set(); for (let i = 0; i < days; i++) { const d = S.plan[addD(today(), i)]; if (!d) continue; for (const [m] of MEALS) for (const it of d[m] || []) { if (!isActive(it)) continue; if (it.t === 'recipe') { const r = S.rmap[it.ref]; if (r) (r.keys || []).forEach(k => s.add('k:' + k)); } else if (it.t === 'meal') { const ml = S.mmap[it.ref]; if (ml) ml.items.forEach(x => s.add('f:' + x[0])); } } }
  return s;
}
function pantryGroups() {
  const pk = plannedKeys(); const t0 = today(); const soon = [], forgot = [], scraps = [], byLoc = { frigo: [], freezer: [], dispensa: [] };
  for (const p of S.pantry) {
    if (isScrap(p)) { scraps.push(p); continue; }
    const dl = p.exp ? dayDiff(t0, p.exp) : 99; const age = p.added ? dayDiff(p.added, t0) : 0;
    const planned = pk.has(p.fid ? 'f:' + p.fid : 'k:' + p.key);
    if (p.loc !== 'freezer' && dl <= 2) soon.push(p);
    else if (p.loc !== 'freezer' && age >= 10 && !planned && !p.base) forgot.push(p);
    else (byLoc[p.loc] || byLoc.dispensa).push(p);
  }
  const s = (a, b) => (a.exp || '9').localeCompare(b.exp || '9');
  soon.sort(s); forgot.sort(s); for (const k in byLoc) byLoc[k].sort(s);
  return { soon, forgot, byLoc, pk, scraps };
}
/* reparto di un articolo in dispensa: quello salvato, altrimenti dal nome (come nella lista della spesa) */
function panAisle(p) {
  if (p.a && p.a !== 'Altro' && NUTRI.AISLES.includes(p.a)) return p.a;
  const L = p.n ? NUTRI.parse(p.n, 1) : null; if (L && L.a && L.a !== 'Altro') return L.a;
  const sh = p.key ? NUTRI.shelf(p.key) : null; return sh && sh.a ? sh.a : 'Altro';
}
function pantryRow(p, pk, showLoc) {
  const dl = p.exp ? dayDiff(today(), p.exp) : 99; const planned = pk && pk.has(p.fid ? 'f:' + p.fid : 'k:' + p.key);
  return `<div class="si pan"><button class="sn" data-a="pitem" data-id="${p.id}"><span>${p.q != null ? `<b>${esc(qtyText(p.q, p.u))}</b> ` : ''}${esc(p.n)}</span><small class="${dl <= 1 ? 'hot' : dl <= 3 ? 'warm' : ''}">${showLoc && p.loc && p.loc !== 'dispensa' ? esc(LOC_LABEL[p.loc] || p.loc) + ' · ' : ''}${esc(expText(p.exp))}${planned ? ' · nel piano' : ''}${p.opened ? ' · aperto ' + (p.opened === today() ? 'oggi' : dLabel(p.opened).toLowerCase()) : p.added ? ' · preso ' + (p.added === today() ? 'oggi' : dLabel(p.added).toLowerCase()) : ''}</small></button><button class="pillo" data-a="pused" data-id="${p.id}">Finito</button></div>`;
}
function pantryHtml() {
  let h = `<form class="addline" data-f="panadd"><input name="t" placeholder="Aggiungi, es. 500 g ricotta" autocomplete="off" enterkeyhint="done"><button class="ib acc" aria-label="Aggiungi">${IC.plus}</button><button type="button" class="ib acc" data-a="pscan" aria-label="Scansiona il codice a barre">${IC.barcode}</button></form>`;
  if (!S.pantry.length) return h + `<div class="card emptyc"><h2>La dispensa è vuota</h2><p class="sub">Quando spunti un articolo nella lista della spesa lo metto qui con una data indicativa entro cui usarlo. Registrando i pasti del piano tolgo le quantità usate.</p></div>`;
  const { soon, forgot, byLoc, pk, scraps } = pantryGroups();
  if (soon.length) h += `<h3 class="aisle hot">Da usare presto</h3><div class="card sl">${soon.map(p => pantryRow(p, pk)).join('')}</div>${soon.some(p => !pk.has(p.fid ? 'f:' + p.fid : 'k:' + p.key)) ? `<button class="card online" data-a="pideas"><span class="ai">${IC.ricette}</span><span><b>Idee per non buttare niente</b><small>Ricette con quello che sta per scadere</small></span></button>` : ''}`;
  if (forgot.length) h += `<h3 class="aisle warm">Te ne sei dimenticato?</h3><p class="sub">In casa da più di 10 giorni e non previsti nel piano.</p><div class="card sl">${forgot.map(p => pantryRow(p, pk)).join('')}</div>`;
  if (scraps.length) h += scrapsHtml(scraps);
  const by = S.settings.panBy === 'loc' ? 'loc' : 'rep';
  const rest = byLoc.frigo.length + byLoc.freezer.length + byLoc.dispensa.length;
  if (rest) h += `<div class="seg panby">${[['rep', 'Per reparto'], ['loc', 'Frigo, freezer, dispensa']].map(([k, l]) => `<button class="${by === k ? 'on' : ''}" data-a="panby" data-v="${k}">${l}</button>`).join('')}</div>`;
  if (by === 'loc') { for (const l of ['frigo', 'freezer', 'dispensa']) if (byLoc[l].length) h += `<h3 class="aisle">${LOC_LABEL[l]}</h3><div class="card sl">${byLoc[l].map(p => pantryRow(p, pk)).join('')}</div>`; }
  else {
    const all = byLoc.frigo.concat(byLoc.freezer, byLoc.dispensa); const g = {};
    for (const p of all) (g[panAisle(p)] = g[panAisle(p)] || []).push(p);
    const s = (a, b) => (a.exp || '9').localeCompare(b.exp || '9');
    for (const a of NUTRI.AISLES) if (g[a]) h += `<h3 class="aisle">${esc(a)}</h3><div class="card sl">${g[a].sort(s).map(p => pantryRow(p, pk, true)).join('')}</div>`;
  }
  return h;
}
/* Idee con quello che hai: conta cosa usi davvero.
   - l'ingrediente si riconosce dal nome del prodotto (non dalla chiave salvata: "formaggio greco" è feta, non un formaggio qualsiasi);
   - chiavi generiche (Formaggio, Verdure…) valgono solo se il tipo coincide (gorgonzola con gorgonzola);
   - conta di più se è un ingrediente principale del piatto, se scade presto e se è raro nel ricettario (la cipolla è ovunque). */
const IDEA_GENERIC = new Set(['Formaggio']);
const IDEA_STOP = new Set(['light', 'magro', 'magra', 'bio', 'fresco', 'fresca', 'freschi', 'intero', 'intera', 'classico', 'classica', 'grattugiato', 'senza', 'lattosio', 'con', 'di', 'del', 'della', 'al', 'alla', 'allo', 'in', 'e', 'pezzi', 'confezione', 'formaggio', 'formaggi']);
function ideaItem(p) {
  const n = (p.n || '').toLowerCase(); const L = NUTRI.parse ? NUTRI.parse(p.n || '') : null; const key = (L && L.key) || p.key || null;
  const words = n.replace(/[^a-zàèéìòù ]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !IDEA_STOP.has(w));
  if (!key || IDEA_GENERIC.has(key)) words.splice(1); // il tipo è la prima parola ("gorgonzola dolce" → gorgonzola, non "dolce")
  return { p, key, generic: !key || IDEA_GENERIC.has(key), words, n: key && !IDEA_GENERIC.has(key) ? key.toLowerCase() : (words[0] || n) };
}
let IDEA_DF = null, IDEA_DFn = -1;
function ideaDf() { if (IDEA_DF && IDEA_DFn === S.recipes.length) return IDEA_DF; const df = {}; for (const r of S.recipes) for (const k of new Set(r.keys || [])) df[k] = (df[k] || 0) + 1; IDEA_DFn = S.recipes.length; return IDEA_DF = df; }
function ideaMatch(it, L) {
  if (!L || L.hdr) return false;
  if (!it.generic) return L.key === it.key;
  const t = (L.t || '').toLowerCase(); return it.words.length ? it.words.some(w => t.includes(w.slice(0, Math.max(4, w.length - 1)))) : false;
}
function recipesUsing(pitems, limit = 15) {
  const items = pitems.map(ideaItem).filter(x => x.key || x.words.length); const df = ideaDf(); const N = Math.max(1, S.recipes.length); const t0 = today();
  const out = [];
  for (const r of S.recipes) {
    const lines = recipeLines(r) || []; if (!lines.length) continue;
    const tot = lines.reduce((a, L) => a + (L.hdr ? 0 : lineG(L) || 0), 0) || 1;
    let s = 0; const used = [];
    for (const it of items) {
      const L = lines.find(x => ideaMatch(it, x)); if (!L) continue;
      const g = lineG(L); const main = g ? g / tot >= 0.12 : /\d/.test(L.t || '') && !L.qb;
      const rare = it.generic ? 1.3 : Math.max(0.25, Math.min(1.4, 1.5 - 4 * (df[it.key] || 0) / N)); // cipolla, aglio, olio: quasi niente
      const dl = it.p.exp ? dayDiff(t0, it.p.exp) : 99;
      s += (main ? 2 : 0.5) * rare * (dl <= 3 ? 1.6 : dl <= 7 ? 1.2 : 1); used.push(it.n);
    }
    if (!used.length || s < 0.6) continue;
    s += (r.fav ? 0.4 : 0) + (r.nut ? 0.2 : 0) - seasonSoft(r, t0) * 0.5 - (seasonHardOk(r, t0) ? 0 : 1) + Math.random() * 0.3;
    out.push({ r, s, used: [...new Set(used)] });
  }
  return out.sort((a, b) => b.s - a.s).slice(0, limit);
}
function ideasSheet(pitems, title) {
  const rs = recipesUsing(pitems); const names = [...new Set(pitems.map(p => ideaItem(p).n))];
  sheet(`<h3>${esc(title || 'Idee')}</h3><p class="sub">Ricette del tuo ricettario con ${esc(names.slice(0, 5).join(', '))}${names.length > 5 ? '…' : ''}: prima quelle dove sono ingredienti principali.</p><div class="alts">${rs.length ? rs.map(({ r, used }) => { const v = r.nut ? recipeVals(r) : null; return `<button class="row rr" data-a="recipe" data-id="${esc(r.id)}">${thumb(r, 'th sm')}<span><b>${esc(r.title)}</b><small>${v ? fmt(v.k) + ' cal · P ' + fmt(v.P) + ' g · ' : ''}${r.min}'${pitems.length > 1 ? ' · usa ' + esc(used.join(', ')) : ''}</small></span></button>`; }).join('') : '<p class="empty">Nessuna ricetta del ricettario usa questo ingrediente.</p>'}</div>`);
}
function pantryItemSheet(id) {
  const p = S.pantry.find(x => x.id === id); if (!p) return;
  sheet(`<h3>${esc(p.n)}</h3><p class="sub">${p.added ? 'Preso ' + esc(dLabel(p.added).toLowerCase()) + ' · ' : ''}${esc(expText(p.exp))}${p.pkg ? ' · confezione da ' + esc(qtyText(p.pkg.q, p.pkg.u)) : ''}${p.barcode ? ` · <a class="offl" href="${OFF_IT}/product/${esc(p.barcode)}" target="_blank" rel="noopener">scheda ↗</a>` : ''}</p>
  <form class="form" data-f="pan" data-id="${p.id}">
  <label>Quantità<input name="q" type="number" inputmode="decimal" step="any" value="${p.q != null ? r1(p.q) : ''}" placeholder="non so"></label>
  <label>Unità<select name="u">${[['g', 'g'], ['ml', 'ml'], ['pz', 'pezzi']].map(([v, l]) => `<option value="${v}" ${p.u === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  <label class="full">Dove<select name="loc">${Object.entries(LOC_LABEL).map(([v, l]) => `<option value="${v}" ${p.loc === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  <label class="full">Da usare entro<input name="exp" type="date" value="${p.exp || ''}"></label>
  <button class="btn full" type="submit">Salva</button></form>
  <div class="menu">${p.key || p.n ? `<button data-a="pidea" data-id="${p.id}">Idee con ${esc(p.n.toLowerCase())}</button>` : ''}<button class="danger" data-a="pused" data-id="${p.id}">Finito, toglilo</button></div>`);
}
function shopItemSheet(id) {
  const it = (S.shop.items || []).find(x => x.id === id); if (!it) return;
  sheet(`<h3>${esc(it.n)}</h3>${it.recs && it.recs.length ? `<p class="sub">Per: ${esc(it.recs.join(', '))}</p>` : ''}
  <form class="form" data-f="sitem" data-id="${it.id}"><label class="full">Nome<input name="n" value="${esc(it.n)}"></label>
  <label>Quantità<input name="q" type="number" inputmode="decimal" step="any" value="${it.q != null ? r1(it.q) : ''}"></label>
  <label>Unità<select name="u">${[['', '—'], ['g', 'g'], ['ml', 'ml'], ['pz', 'pezzi']].map(([v, l]) => `<option value="${v}" ${(it.u || '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  <label class="full">Reparto<select name="a">${NUTRI.AISLES.map(a => `<option ${it.a === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select></label>
  <label class="full">In casa va in<select name="loc">${Object.entries(LOC_LABEL).map(([v, l]) => `<option value="${v}" ${(it.loc || 'dispensa') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  <button class="btn full" type="submit">Salva</button></form><div class="menu"><button class="danger" data-a="sdel" data-id="${it.id}">Togli dalla lista</button></div>`);
}
function mkShopSheet() {
  const wk = S.planWk; const from0 = today() > wk ? (today() > addD(wk, 6) ? wk : today()) : wk;
  S.ms = S.ms && S.ms.wk === wk ? S.ms : { wk, from: from0, to: addD(wk, 6), pantry: true };
  const ms = S.ms; const days = [0, 1, 2, 3, 4, 5, 6].map(i => addD(wk, i)).concat([7, 8, 9].map(i => addD(wk, i)));
  sheet(`<h3>Lista della spesa</h3><p class="sub">Per quali giorni del piano? Se fai due spese a settimana, crea la lista fino al giorno della spesa successiva: il fresco dura di più.</p>
  <div class="lab">Dal</div><div class="chips">${days.slice(0, 7).map(k => `<button class="chip${k === ms.from ? ' on' : ''}${k < today() ? ' dim' : ''}" data-a="msk" data-f="from" data-v="${k}">${esc(dLabel(k))}</button>`).join('')}</div>
  <div class="lab">Al</div><div class="chips">${days.filter(k => k >= ms.from).map(k => `<button class="chip${k === ms.to ? ' on' : ''}" data-a="msk" data-f="to" data-v="${k}">${esc(dLabel(k))}</button>`).join('')}</div>
  <label class="chk"><input type="checkbox" id="mspan" ${ms.pantry ? 'checked' : ''}> Togli quello che ho già in dispensa</label>
  ${(S.shop.items || []).some(x => !x.done && !x.manual) ? '<p class="sub">Sostituisco gli articoli non spuntati creati dal piano; quelli che hai aggiunto tu restano.</p>' : ''}
  <div class="row2"><button class="btn" data-a="msok">Crea la lista</button></div>`);
}
function shopText() {
  const todo = (S.shop.items || []).filter(x => !x.done); let t = 'Lista della spesa\n';
  for (const a of NUTRI.AISLES) { const g = todo.filter(x => (x.a || 'Altro') === a); if (!g.length) continue; t += `\n${a.toUpperCase()}\n` + g.map(x => '• ' + (x.pack && typeof x.pack === 'object' ? x.packs + ' ' + packWord(x.pack, x.packs) + ' ' + x.pack.desc + ' ' : x.q != null ? qtyText(x.q, x.u) + ' ' : '') + x.n).join('\n') + '\n'; }
  return t;
}
async function shareShop() {
  const t = shopText();
  try { if (navigator.share) { await navigator.share({ title: 'Lista della spesa', text: t }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(t); toast('Lista copiata: incollala dove vuoi'); } catch (e) { sheet(`<h3>Lista della spesa</h3><textarea class="copybox" rows="14" readonly>${esc(t)}</textarea>`); }
}
function pantryAddText(txt) {
  txt = String(txt || '').trim(); if (!txt) return;
  const p = NUTRI.parse(txt, 1); const vi = variantOf(p); const nm = vi ? vi.name : cap(p.n || txt);
  const pk = vi ? packFor(p.key, vi, p.a) : null; let q = p.q, u = p.u; const low = txt.toLowerCase();
  if (pk && q && (/barattol|bottigli|scatolett|vasett|\bbust[ae]\b|panett|lattin|tubett|\bbrick\b|\bpacc(o|hi)\b|confezion/.test(low) || u === 'confezione')) { q = q * pk.size; u = pk.u; }
  else if (vi && vi.fmt && q && u === 'pz') { q = q * pk.size; u = 'g'; }
  else if (u && !['g', 'ml', 'pz'].includes(u)) { q = p.g || null; u = p.g ? 'g' : null; }
  const loc = p.loc || 'dispensa';
  const e = setVar({ id: 'd' + uid(), key: p.key || null, fid: null, n: nm, q, u, a: p.a || 'Altro', loc, added: today(), exp: addD(today(), loc === 'freezer' ? LOC_DAYS_FREEZER : (p.d || 7)), base: !!p.base, from: 'manuale' }, vi);
  if (pk) e.pack = pk;
  S.pantry.push(e); save.pantry(); toast(nm + ' in dispensa');
}

/* ===== Varianti dei prodotti, per tutti gli alimenti =====
   Ogni ingrediente è una variante precisa (ditalini, riso basmati, farina manitoba, fagioli cannellini, cipolle rosse, yogurt greco…)
   dentro una famiglia (pasta corta, riso, farina, fagioli, cipolle, yogurt…). Regole:
   1. la stessa variante si somma (il fondo di 100 g + la confezione nuova);
   2. varianti diverse non si sommano mai;
   3. se la ricetta chiede un generico ("fagioli", "farina", "pasta corta") va bene una sola variante della famiglia, se basta da sola;
   4. se chiede una variante precisa, un'altra variante la propongo come alternativa, ma scegli tu. */
const FMT_AISLE = 'Pasta, riso e cereali';
function isFmt(p) { return !!p && p.a === FMT_AISLE; }
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const stem = w => w.length > 3 ? w.replace(/[aeio]$/, '') : w;
/* parole che descrivono lo stato o la quantità, non il prodotto */
const VSTOP = new Set(('di del della dello dei degli delle da per e o od con senza il lo la le i gli un uno una al alla allo ai agli alle in su q b qb circa abbondante abbondanti ' +
  'medio media medi medie grande grandi piccolo piccola piccoli piccole fresco fresca freschi fresche maturo matura maturi mature ' +
  'lessato lessata lessati lessate cotto cotta cotti cotte sgocciolato sgocciolata sgocciolati sgocciolate scolato scolata scolati scolate ' +
  'tritato tritata tritati tritate grattugiato grattugiata grattugiati grattugiate affettato affettata affettati affettate tagliato tagliata tagliati tagliate ' +
  'dadini cubetti fette fettine rondelle pezzi pezzetti listarelle julienne spicchi sbucciato sbucciata sbucciati sbucciate pulito pulita puliti pulite ' +
  'sodo soda sodi sode intero intera interi intere ammollato ammollati scatola barattolo vasetto confezione confezioni bio biologico biologica qualita tipo ben gia ' +
  'rigato rigata rigati rigate liscio liscia lisci lisce barattoli vasetti scatolette scatoletta bottiglia bottiglie busta buste pacco pacchi panetto panetti lattina lattine tubetto tubetti brick').split(' '));
/* chiavi che sono varianti di una famiglia più ampia */
const VFAMILY = { 'Fagioli cannellini': 'Fagioli', 'Fagioli borlotti': 'Fagioli', 'Yogurt greco': 'Yogurt', 'Mozzarella di bufala': 'Mozzarella', 'Cosce di pollo': 'Pollo', 'Farina manitoba': 'Farina', 'Prosciutto crudo': 'Prosciutto crudo', 'Prosciutto cotto': 'Prosciutto cotto' };

/* --- pasta: il formato è il nome scritto nella ricetta --- */
function fmtName(s) { return norm(s).replace(/['’]/g, ' ').replace(/\b(rigat[ei]|lisc[ei]|secc[hio]+|crud[oaie]|di semola( di grano duro)?|bio|biologic[oaie]|n\.?\s*\d+|del|della|di|grandi|piccol[ie]|tipo)\b/g, ' ').replace(/\s+/g, ' ').trim() || 'pasta'; }
function fmtFamily(f) {
  if (f === 'pasta') return 'pasta';
  if (/^pasta (mista|corta)$/.test(f)) return 'corta';
  if (f === 'pasta lunga') return 'lunga';
  if (/tagliatell|fettuccin|pappardell|tagliolin|lasagn|all.?uovo/.test(f)) return 'uovo';
  if (/spaghett|linguin|bucatin|vermicell|bavett|capellin|trenett|\bpici\b|chitarra|reginett/.test(f)) return 'lunga';
  if (/ditalin|penn|fusill|farfall|rigaton|manich|paccher|calamarat|strozzaprett|\bzit[io]|maccheron|orecchiett|tortiglion|sedan|conchigli|gnocchett|caserecc|trofie|mafald|cavatell|tubett|anell|stellin|garganell|lumach|ruot|eliche|creste|radiator/.test(f)) return 'corta';
  return f.split(' ')[0]; // riso, farro, orzo, cous, farina, quinoa…
}
const FMT_GENERIC = { pasta: ['corta', 'lunga', 'uovo'], 'pasta corta': ['corta'], 'pasta mista': ['corta'], 'pasta lunga': ['lunga'] };
function isGenericFmt(f) { return !!FMT_GENERIC[f] || (!f.includes(' ') && fmtFamily(f) === f && !['corta', 'lunga', 'uovo'].includes(f)); }
function canServeFmt(need, have) { if (need === have) return true; const fh = fmtFamily(have); if (FMT_GENERIC[need]) return FMT_GENERIC[need].includes(fh); return !need.includes(' ') && need === fh; }

/* --- la variante di una riga di ricetta (o di un nome scritto a mano) --- */
function variantOf(p) {
  if (!p || p.hdr) return null;
  if (isFmt(p)) { const f = fmtName(p.n || p.key || ''); return { v: 'f:' + f.split(' ').map(stem).join(' '), fam: 'f:' + fmtFamily(f), name: cap(f), generic: isGenericFmt(f), fmt: f }; }
  const key = p.key || cap(norm(p.n || '')); if (!key) return null;
  const base = norm(key).split(/\s+/).filter(Boolean); const bs = new Set(base.map(stem));
  let extra = norm(p.n || '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w && !VSTOP.has(w) && !bs.has(stem(w)));
  if (extra.length > 2) extra = []; // frase lunga: tengo solo il prodotto
  const fam = 'k:' + norm(VFAMILY[key] || key);
  const nice = extra.length ? cap(norm(p.n || '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w && !VSTOP.has(w)).join(' ')) : key;
  return { v: 'k:' + [...base, ...extra].map(stem).join(' '), fam, name: nice, generic: !extra.length && !VFAMILY[key] };
}
function canServeVar(need, have) {
  if (need.v === have.v) return true;
  if (need.fmt != null && have.fmt != null) return canServeFmt(need.fmt, have.fmt);
  return !need.fmt && need.generic && need.fam === have.fam;
}
/* variante di una voce della dispensa (anche quelle salvate prima di questa versione) */
function entryVar(x) {
  if (x.v) return { v: x.v, fam: x.fam, name: x.n, generic: !!x.generic, fmt: x.fmt };
  if (x.fid) return { v: 'id:' + x.fid, fam: 'id:' + x.fid, name: x.n, generic: false };
  const p = NUTRI.parse(x.n || '', 1); if (!p.key && x.key) p.key = x.key; if (!p.a && x.a) p.a = x.a; if (x.fmt) { p.a = FMT_AISLE; p.n = x.fmt; }
  return variantOf(p);
}
function setVar(x, vi) { if (!vi) return x; x.v = vi.v; x.fam = vi.fam; x.generic = vi.generic; if (vi.fmt) x.fmt = vi.fmt; return x; }

/* --- confezioni: quanto si compra davvero, e quanto dura il resto dopo l'apertura --- */
const PACKS = [
  // [prova (chiave, variante), quantità, unità, nome, descrizione, giorni in frigo dopo l'apertura]
  [(k, vi) => /^(Ceci|Fagioli|Fagioli cannellini|Fagioli borlotti|Lenticchie)$/.test(k), 240, 'g', 'barattolo', 'da 400 g (240 g sgocciolati)', 3],
  [(k, vi) => /secch/.test(k) || /secch/.test(vi.name.toLowerCase()), 500, 'g', 'confezione', 'da 500 g', 0],
  [k => k === 'Pomodori pelati', 400, 'g', 'barattolo', 'da 400 g', 4],
  [k => k === 'Passata di pomodoro', 700, 'g', 'bottiglia', 'da 700 g', 5],
  [k => k === 'Concentrato di pomodoro', 130, 'g', 'tubetto', 'da 130 g', 30],
  [k => k === 'Tonno in scatola' || k === 'Tonno al naturale', 55, 'g', 'scatoletta', 'da 80 g (55 g sgocciolato)', 1],
  [k => k === 'Mais', 140, 'g', 'scatoletta', 'da 160 g', 2],
  [k => k === 'Latte', 1000, 'ml', 'bottiglia', 'da 1 litro', 4],
  [k => k === 'Panna', 200, 'ml', 'confezione', 'da 200 ml', 3],
  [k => k === 'Latte di cocco', 400, 'ml', 'lattina', 'da 400 ml', 3],
  [k => /^(Mozzarella|Mozzarella di bufala|Burrata)$/.test(k), 125, 'g', 'confezione', 'da 125 g', 1],
  [k => /^(Ricotta|Mascarpone|Squacquerone o stracchino)$/.test(k), 250, 'g', 'confezione', 'da 250 g', 3],
  [k => k === 'Feta', 200, 'g', 'confezione', 'da 200 g', 5],
  [k => k === 'Yogurt greco', 500, 'g', 'vasetto', 'da 500 g', 5],
  [k => k === 'Burro', 250, 'g', 'panetto', 'da 250 g', 30],
  [k => k === 'Albume', 500, 'g', 'brick', 'da 500 g', 4],
  [k => k === 'Uova', 6, 'pz', 'confezione', 'da 6', 0],
  [k => /^(Piselli|Fave|Edamame|Frutti di bosco)$/.test(k), 450, 'g', 'busta', 'da 450 g', 0],
  [k => k === 'Pangrattato', 400, 'g', 'confezione', 'da 400 g', 0],
  [k => /^Zucchero/.test(k), 1000, 'g', 'confezione', 'da 1 kg', 0]
];
function packFor(key, vi, aisle) {
  if (vi && vi.fmt) { const f = vi.fmt; const s = /tagliatell|fettuccin|pappardell|tagliolin|lasagn|uovo|noodle|udon|soia|ramen/.test(f) ? 250 : /^riso|farina/.test(f) ? 1000 : 500; return { size: s, u: 'g', name: 'confezione', desc: 'da ' + (s >= 1000 ? s / 1000 + ' kg' : s + ' g'), dOpen: 0 }; }
  for (const [t, size, u, name, desc, dOpen] of PACKS) if (t(key || '', vi || { name: '' })) return { size, u, name, desc, dOpen };
  return null;
}
const packWord = (pk, n) => n === 1 ? pk.name : ({ barattolo: 'barattoli', confezione: 'confezioni', bottiglia: 'bottiglie', tubetto: 'tubetti', scatoletta: 'scatolette', lattina: 'lattine', vasetto: 'vasetti', panetto: 'panetti', brick: 'brick', busta: 'buste' }[pk.name] || pk.name);

/* --- giacenze per variante, nell'unità che serve --- */
function qtyIn(x, u, key) {
  if (x.q == null) return null;
  if (x.u === u || ((x.u === 'g' || x.u === 'ml') && (u === 'g' || u === 'ml'))) return x.q;
  const w = pieceW(x.key || key); if (x.u === 'pz' && (u === 'g' || u === 'ml')) return x.q * (w || 100);
  if ((x.u === 'g' || x.u === 'ml') && u === 'pz') return w ? x.q / w : null;
  return null;
}
function stockByVar(u, key) {
  const by = {};
  for (const x of S.pantry) { const e = entryVar(x); if (!e) continue; const o = by[e.v] || (by[e.v] = { e, q: 0, unk: false, name: x.n }); const q = qtyIn(x, u, key); if (q == null) o.unk = true; else o.q += q; }
  return by;
}
/* cosa c'è per questa variante: la stessa (sommata), oppure UNA variante che la sostituisce e basta da sola */
function stockFor(vi, q, u, key, sameFamilyToo) {
  const by = stockByVar(u, key); const same = by[vi.v] || null;
  let sub = null;
  if (q != null) {
    const c = Object.values(by).filter(o => o.e.v !== vi.v && o.q >= q * 0.9 && (canServeVar(vi, o.e) || (sameFamilyToo && o.e.fam === vi.fam)));
    c.sort((a, b) => a.q - b.q); sub = c[0] || null; // la più piccola che basta: così si finiscono i fondi
  }
  return { same: same ? same.q : 0, sameUnk: !!(same && same.unk), sameAny: !!same, sub, generic: !!vi.generic };
}

/* --- consumo: prima la stessa variante, poi una che la sostituisce; la confezione aperta dura meno --- */
function takeVar(vi, q, u, grams, key) {
  const by = stockByVar(u, key); let use = by[vi.v] ? vi.v : null;
  if (!use) { const need = q != null ? q : grams; const c = Object.values(by).filter(o => o.e.v !== vi.v && (canServeVar(vi, o.e) || o.e.fam === vi.fam) && (need == null || o.q >= need * 0.9)); c.sort((a, b) => a.q - b.q); if (c[0]) use = c[0].e.v; }
  if (!use) return null;
  const opened = [];
  const ok = takePantry(x => { const e = entryVar(x); return e && e.v === use; }, q, u, grams, key, opened);
  return ok ? { name: by[use].name, opened } : null;
}
function markOpened(x) {
  const vi = entryVar(x); const pk = x.pack || packFor(x.key, vi, x.a); if (!pk || !pk.dOpen || x.loc === 'freezer' || x.opened) return null;
  x.opened = today(); const e = addD(today(), pk.dOpen); if (!x.exp || e < x.exp) x.exp = e; if (x.loc === 'dispensa' && pk.dOpen <= 7) x.loc = 'frigo';
  return `${x.n.toLowerCase()} aperta: ${expText(x.exp)}`;
}

/* --- fondi di pacco: prodotti secchi rimasti in quantità troppo piccola per una ricetta per tutti --- */
function scrapLimit(x, vi) {
  const por = familyPortions() + 1;
  if (vi.fmt) { const fam = fmtFamily(vi.fmt); const ref = famRef(); return ['corta', 'lunga', 'uovo', 'pasta'].includes(fam) ? por * ref.cer * 0.9 : fam === 'riso' ? por * ref.cer * 0.85 : fam === 'farina' ? 120 : por * ref.cer * 0.7; }
  if (/secch/.test(x.key || '') || /secch/.test((x.n || '').toLowerCase())) return por * famRef().leg * 0.9;
  return 0;
}
function isScrap(x) { if (x.q == null || !(x.u === 'g' || x.u === 'ml') || x.q <= 0) return false; const vi = entryVar(x); return !!vi && x.q < scrapLimit(x, vi); }
const MERGES = {
  corta: { n: 'Pasta mista', fmt: 'pasta mista', test: vi => vi.fmt && fmtFamily(vi.fmt) === 'corta', tip: 'butta prima i formati che cuociono di più' },
  legumi: { n: 'Legumi misti secchi', key: 'Fagioli secchi', test: (vi, x) => /secch/.test(x.key || '') && /ceci|fagioli|lenticchie|piselli|fave|cicerch/i.test(x.n), tip: 'ammollo insieme; le lenticchie non ne hanno bisogno, aggiungile a metà cottura' },
  cereali: { n: 'Cereali misti per zuppa', fmt: 'cereali misti', test: vi => vi.fmt && /^(farro|orzo)/.test(vi.fmt), tip: 'farro e orzo hanno tempi simili' }
};
function mergeGroupOf(x) { const vi = entryVar(x); for (const g in MERGES) if (vi && MERGES[g].test(vi, x)) return g; return null; }
function mergeScraps(g) {
  const M = MERGES[g]; const sc = S.pantry.filter(x => isScrap(x) && mergeGroupOf(x) === g); if (sc.length < 2) return;
  const q = sc.reduce((a, x) => a + x.q, 0); const exp = sc.map(x => x.exp).filter(Boolean).sort()[0]; const snap = S.pantry.slice();
  S.pantry = S.pantry.filter(x => !sc.includes(x));
  const e = { id: 'd' + uid(), key: M.key || 'Pasta', n: M.n, q, u: 'g', a: M.fmt ? FMT_AISLE : 'Conserve e legumi', loc: 'dispensa', added: today(), exp: exp || addD(today(), 365), base: false, from: 'unita', parts: sc.map(x => x.n) };
  if (M.fmt) setVar(e, { v: 'f:' + M.fmt.split(' ').map(stem).join(' '), fam: 'f:' + (g === 'corta' ? 'corta' : 'cereali'), generic: false, fmt: M.fmt }); else setVar(e, { v: 'k:legumi mist secch', fam: 'k:legumi misti', generic: false });
  S.pantry.push(e); save.pantry(); render();
  toast(`${sc.length} fondi uniti: ${fmt(q)} g di ${M.n.toLowerCase()}`, { label: 'Annulla', fn: () => { S.pantry = snap; save.pantry(); render(); } });
}
function scrapsHtml(sc) {
  const groups = {}; for (const x of sc) { const g = mergeGroupOf(x); if (g) groups[g] = (groups[g] || 0) + 1; }
  return `<h3 class="aisle warm">Fondi di pacco</h3><p class="sub">Da soli non bastano per una ricetta per tutti e varianti diverse non le sommo tra loro. Usali per un tuo pranzo, oppure uniscili dove ha senso.</p>
  <div class="card sl">${sc.map(p => pantryRow(p)).join('')}</div>
  <div class="row2">${Object.entries(groups).filter(([, n]) => n >= 2).map(([g]) => `<button class="btn ghost" data-a="pmerge" data-g="${g}" title="${esc(MERGES[g].tip)}">Unisci in ${esc(MERGES[g].n.toLowerCase())}</button>`).join('')}<button class="btn ghost" data-a="pscrapideas">Idee per usarli</button></div>`;
}
const VAR_CACHE = new WeakMap();
/* righe di una ricetta con la loro variante e i grammi a porzione */
function recipeVars(r) {
  const rs = realServ(r); const sig = (r.ingr || []).join('\n') + '|' + r.servings + '|' + rs; const c = VAR_CACHE.get(r); if (c && c.sig === sig) return c.v;
  const v = []; const sv = r.servings || 4;
  for (const line of r.ingr || []) { const p = NUTRI.parse(line, sv); if (p.hdr || p.base || !p.g) continue; const vi = variantOf(p); if (vi) v.push({ vi, g: p.g / rs, key: p.key, dry: isFmt(p) || /secch/.test(p.key || '') }); }
  VAR_CACHE.set(r, { sig, v }); return v;
}
function scrapIdeasSheet() {
  const sc = S.pantry.filter(isScrap).map(entryVar).filter(Boolean);
  const rs = S.recipes.map(r => { const rv = recipeVars(r).filter(x => sc.some(e => canServeVar(x.vi, e) || x.vi.v === e.v)); if (!rv.length) return null; const soup = (r.keys || []).some(k => /^(Ceci|Fagioli|Lenticchie)/.test(k)) || /zupp|minestr|pasta e /i.test(r.title); return [r, rv.length + (soup ? 2 : 0) + (r.fav ? 1 : 0) + Math.random() * 0.3]; })
    .filter(Boolean).sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0]);
  sheet(`<h3>Idee per i fondi di pacco</h3><p class="sub">Ricette che vanno bene con ${esc([...new Set(sc.map(e => e.name.toLowerCase()))].join(', '))}. Prima minestre e piatti con i legumi, dove i misti sono di casa; per un pranzo solo per te bastano 80–100 g.</p><div class="alts">${rs.length ? rs.map(r => `<button class="row rr" data-a="recipe" data-id="${esc(r.id)}">${thumb(r, 'th sm')}<span><b>${esc(r.title)}</b><small>${r.nut ? fmt(recipeVals(r).k) + ' cal · ' : ''}${r.min}'</small></span></button>`).join('') : '<p class="empty">Nessuna ricetta con questi prodotti.</p>'}</div>`);
}

/* ===== Mettere in dispensa con il codice a barre: nome e confezione da Open Food Facts, quantità modificabile ===== */
/* "500 g", "1 kg", "1,5 l", "33 cl", "6 x 125 g" → grammi o millilitri in tutto */
function parsePkg(s, pq, pu) {
  const t = String(s || '').toLowerCase().replace(',', '.');
  const conv = (n, u) => u === 'kg' ? [n * 1000, 'g'] : u === 'g' ? [n, 'g'] : u === 'l' ? [n * 1000, 'ml'] : u === 'cl' ? [n * 10, 'ml'] : u === 'ml' ? [n, 'ml'] : null;
  let m = t.match(/(\d+)\s*[x×]\s*(\d+(?:\.\d+)?)\s*(kg|g|ml|cl|l)\b/);
  if (m) { const c = conv(+m[2], m[3]); if (c) return { q: Math.round(c[0] * +m[1]), u: c[1], label: s, each: Math.round(c[0]) }; }
  m = t.match(/(\d+(?:\.\d+)?)\s*(kg|g|ml|cl|l)\b/);
  if (m) { const c = conv(+m[1], m[2]); if (c) return { q: Math.round(c[0]), u: c[1], label: s }; }
  if (+pq > 0) { const c = conv(+pq, String(pu || 'g').toLowerCase()); if (c) return { q: Math.round(c[0]), u: c[1], label: s || (pq + ' ' + pu) }; }
  return null;
}
function locFromCats(tags) {
  const t = (tags || []).join(' ');
  if (/frozen|surgel/.test(t)) return 'freezer';
  if (/dairies|cheeses|yogurts|fresh|meats|fishes|hams|sausages|creams|milks(?!-uht)|tofu|eggs/.test(t)) return 'frigo';
  return null;
}
async function pantryFromBarcode(code) {
  const known = (S.settings.codes || {})[code] || null; const food = S.foods.find(f => f.barcode === code) || null;
  const d = { code, n: '', b: '', pkgQ: null, pkgU: 'g', pkgLabel: '', loc: null, fid: food ? food.id : null, cats: [] };
  if (known) Object.assign(d, known);
  if (food) { d.n = d.n || food.n; d.b = d.b || food.b || ''; }
  let note = '';
  if (!known || !d.pkgQ) {
    scanMsg(`Codice ${code}: cerco su Open Food Facts…`);
    try {
      const j = await fetchJSON(`${OFF}/api/v2/product/${code}.json?fields=code,product_name,product_name_it,brands,quantity,product_quantity,product_quantity_unit,categories_tags,serving_size,serving_quantity,nutriments`);
      if (j && j.status === 1 && j.product) {
        const pr = j.product; d.n = d.n || String(pr.product_name_it || pr.product_name || '').trim(); d.b = d.b || String(pr.brands || '').split(',')[0].trim();
        const pk = parsePkg(pr.quantity, pr.product_quantity, pr.product_quantity_unit); if (pk) { d.pkgQ = pk.q; d.pkgU = pk.u; d.pkgLabel = pk.label; d.each = pk.each || null; }
        d.loc = d.loc || locFromCats(pr.categories_tags);
        if (!food) { const f = offToFood(pr, code); if (f && !f.incomplete) d.newFood = f; }
      } else note = 'Questo codice non è su Open Food Facts: scrivi nome e quantità, la prossima volta lo riconosco.';
    } catch (e) { note = navigator.onLine === false ? 'Sei offline: scrivi nome e quantità.' : window.claude ? 'Da questa anteprima non posso leggere Open Food Facts: scrivi nome e quantità (nell\'app installata li prendo dal codice).' : 'Open Food Facts non risponde: scrivi nome e quantità.'; }
  }
  replaceTop({ p: 'panadd', d: panDraft(d), note });
}
function panDraft(d) {
  const z = d.n ? NUTRI.food(d.n) : null; const loc = d.loc || (z && z.loc) || 'dispensa';
  const days = loc === 'freezer' ? LOC_DAYS_FREEZER : d.days || (z && z.d) || (loc === 'frigo' ? 7 : 180);
  // barattoli e scatolette: le ricette usano il peso sgocciolato (ceci 400 g → 240 g)
  let q = d.pkgQ || null; d.drained = false;
  if (q && d.n) { const { p, vi } = scanVariant(d.n, d.b); const pk = packFor(p.key, vi, p.a); const m = pk && /sgocciol/.test(pk.desc) && pk.desc.match(/da (\d+) g/); if (m) { q = Math.round(q * pk.size / +m[1]); d.drained = true; d.unitQ = q; } }
  return Object.assign(d, { packs: 1, q, u: d.pkgU || 'g', loc, exp: addD(today(), days), opened: false });
}
/* la variante si calcola dal nome senza la marca, così "Fusilli n°34" di una marca vale come "fusilli" delle ricette */
function scanVariant(n, b) {
  let s = String(n || ''); if (b) for (const w of String(b).split(/\s+/)) if (w.length > 2) s = s.replace(new RegExp('\\b' + w.replace(/[^\w]/g, '') + '\\b', 'ig'), ' ');
  const p = NUTRI.parse(s.replace(/\s+/g, ' ').trim() || n, 1); return { p, vi: variantOf(p) };
}
function shopMatch(d) {
  const { vi } = scanVariant(d.n, d.b);
  return (S.shop.items || []).find(x => !x.done && ((d.fid && x.fid === d.fid) || (vi && x.vi && (x.vi.v === vi.v || canServeVar(x.vi, vi))))) || null;
}
function viewPanAdd(pg) {
  const d = pg.d; const sm = d.n ? shopMatch(d) : null; const off = d.code ? `${OFF_IT}/product/${d.code}` : '';
  return `<div class="pg-h"><button class="ib" data-a="back" aria-label="Indietro">${IC.back}</button><h1>In dispensa</h1><span class="sp"></span></div>
  <div class="wrap">${pg.note ? `<div class="note">${esc(pg.note)}</div>` : ''}
  <form class="form card" data-f="panscan">
    <label class="full">Prodotto<input name="n" value="${esc(d.n)}" placeholder="es. Ceci lessati" required></label>
    <label>Marca<input name="b" value="${esc(d.b)}"></label><label>Confezione<input value="${d.pkgQ ? esc(d.pkgLabel || qtyText(d.pkgQ, d.pkgU)) : 'non indicata'}" disabled></label>
    ${off ? `<p class="full sub">Codice ${esc(d.code)} · <a class="offl" href="${off}" target="_blank" rel="noopener">Scheda su Open Food Facts ↗</a></p>` : ''}
    <div class="full"><div class="lab">Quante confezioni</div><div class="step sm left"><button type="button" data-a="pspk" data-d="-1">−</button><b id="pspn">${d.packs}</b><button type="button" data-a="pspk" data-d="1">+</button></div></div>
    <label>Quantità in casa${d.drained ? ' (sgocciolata)' : ''}<input id="psq" name="q" type="number" inputmode="decimal" step="any" value="${d.q != null ? r1(d.q) : ''}" placeholder="quanto ne hai"></label>
    <label>Unità<select name="u">${[['g', 'g'], ['ml', 'ml'], ['pz', 'pezzi']].map(([v, l]) => `<option value="${v}" ${d.u === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <p class="full sub">Cambiala se è diversa dalla confezione, per esempio un pacco già iniziato.</p>
    <label class="chk full"><input type="checkbox" id="psop" name="opened" ${d.opened ? 'checked' : ''}> Confezione già aperta (dura meno)</label>
    <label class="full">Dove<select name="loc">${Object.entries(LOC_LABEL).map(([v, l]) => `<option value="${v}" ${d.loc === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <label class="full">Da usare entro<input name="exp" type="date" value="${d.exp}"></label>
    <p class="full sub">Se sulla confezione c'è la data di scadenza, mettila: è più precisa della mia stima.</p>
    ${sm ? `<label class="chk full"><input type="checkbox" name="tick" checked> Spunta "${esc(sm.n)}" dalla lista della spesa</label>` : ''}
    <button class="btn full" type="submit" name="go" value="next">Metti in dispensa e scansiona il prossimo</button>
    <button class="btn ghost full" type="submit" name="go" value="done">Metti in dispensa</button>
  </form></div>`;
}
function savePanScan(fd, go) {
  const pg = top(); const d = pg.d;
  d.n = String(fd.get('n') || '').trim(); d.b = String(fd.get('b') || '').trim(); if (!d.n) { toast('Scrivi il nome del prodotto'); return; }
  const q = fd.get('q') === '' ? null : +fd.get('q'); const u = fd.get('u'); const loc = fd.get('loc'); const exp = fd.get('exp') || d.exp; const opened = !!fd.get('opened');
  const { p, vi } = scanVariant(d.n, d.b);
  let fid = d.fid; if (!fid && d.newFood) { d.newFood.n = d.n; const f = ensureFood(d.newFood); fid = f.id; reindex(); }
  const e = setVar({ id: 'd' + uid(), key: p.key || null, fid: fid || null, barcode: d.code || undefined, n: d.n, q, u, a: p.a || 'Altro', loc, added: today(), exp, base: !!p.base, from: 'scansione' }, vi);
  const pk = packFor(p.key, vi, p.a); if (pk) e.pack = pk; if (d.pkgQ) e.pkg = { q: d.pkgQ, u: d.pkgU };
  if (opened) markOpened(e);
  S.pantry.push(e);
  const sm = fd.get('tick') ? shopMatch(d) : null; if (sm) { sm.done = true; sm.pid = e.id; save.shop(); }
  if (d.code) { S.settings.codes = S.settings.codes || {}; S.settings.codes[d.code] = { n: d.n, b: d.b, pkgQ: d.pkgQ, pkgU: d.pkgU, pkgLabel: d.pkgLabel, each: d.each || null, loc, fid: fid || null }; save.settings(); }
  save.pantry();
  toast(`${d.n} in ${LOC_LABEL[loc].toLowerCase()}${sm ? ', spuntato dalla lista' : ''}`);
  if (go === 'next') replaceTop({ p: 'scan', target: 'pantry' }); else pop();
}

/* ===== Porzioni per gruppo di alimenti, confrontate con le frequenze consigliate (tabella Smartfood IEO) ===== */
const PORZ = [
  { id: 'frutta', l: 'Frutta', min: 2, max: 3, per: 'g', note: '150 g' },
  { id: 'verdura', l: 'Verdura', min: 2, max: 4, per: 'g', note: '200 g, insalata 80 g' },
  { id: 'latte', l: 'Latte e yogurt', min: 2, max: 3, per: 'g', note: '125 g' },
  { id: 'legumi', l: 'Legumi', min: 3, max: 4, per: 's', note: '150 g, secchi 50 g' },
  { id: 'pesce', l: 'Pesce', min: 3, max: 4, per: 's', note: '150 g' },
  { id: 'carneB', l: 'Carne bianca', min: 1, max: 2, per: 's', lim: true, note: '100 g' },
  { id: 'carneR', l: 'Carne rossa', min: 0, max: 1, per: 's', lim: true, note: '100 g' },
  { id: 'salumi', l: 'Salumi', min: 0, max: 0, per: 's', lim: true, note: '50 g, da limitare' },
  { id: 'uova', l: 'Uova', min: 2, max: 4, per: 's', lim: true, note: '1 uovo' },
  { id: 'formaggi', l: 'Formaggi', min: 2, max: 3, per: 's', lim: true, note: '100 g freschi, 50 g stagionati' }
];
const PORZ_SHORT = { frutta: 'Frutta', verdura: 'Verdura', latte: 'Latte/yogurt', legumi: 'Legumi', pesce: 'Pesce', carneB: 'Carne b.', carneR: 'Carne r.', salumi: 'Salumi', uova: 'Uova', formaggi: 'Formaggi' };
const FRUIT_RX = /^(Arance|Mandarini|Mele|Pere|Banane|Albicocche|Melograno|Pesche|Ananas|Fichi|Frutti di bosco)/;
const FRUIT_NAME_RX = /\b(mel[ae]|per[ae]|banan\w*|aranc\w*|mandarin\w*|clementin\w*|kiwi|uva|fragol\w*|ciliegi\w*|pesc(a|he)|albicocc\w*|prugn\w*|susin\w*|melone|anguria|cach[io]|ananas|mango|mirtill\w*|lampon\w*|melograno)\b/i;
const NOT_FRESH = /succo|estath|the\b|tè|marmellat|confettur|gelato|liofilizz|crema|mousse|dessert|biscott|torta|crostat|merendin|caramell|cioccolat|yogurt|barretta|secc|disidrat|sciroppat/i;
/* gruppo e grammi di una porzione per un ingrediente (nome della tabella NUTRI) */
function portionOf(key, aisle) {
  if (!key) return null;
  if (FRUIT_RX.test(key)) return ['frutta', 150];
  if (/^(Ceci secchi|Fagioli secchi|Lenticchie secche|Farina di ceci)/.test(key)) return ['legumi', 50];
  if (/^(Ceci|Fagioli(?!ni)|Lenticchie|Piselli|Fave|Edamame|Hummus|Tofu|Tempeh|Seitan)/.test(key)) return ['legumi', 150];
  if (/^(Tonno in scatola|Tonno al naturale|Acciughe sott)/.test(key)) return ['pesce', 50];
  if (aisle === 'Pesce' || /^Tonno fresco/.test(key)) return ['pesce', 150];
  if (/^(Pollo|Cosce di pollo|Tacchino|Coniglio)/.test(key)) return ['carneB', 100];
  if (/^(Manzo|Maiale|Agnello|Macinato|Salsiccia|Trippa|Fegato)/.test(key)) return ['carneR', 100];
  if (/^(Guanciale|Pancetta|Speck|Prosciutto|Bresaola|Mortadella)/.test(key)) return ['salumi', 50];
  if (/^Uova/.test(key)) return ['uova', 50];
  if (/^(Latte$|Yogurt)/.test(key)) return ['latte', 125];
  if (/^Ricotta$/.test(key)) return ['formaggi', 150];
  if (/^(Mozzarella|Burrata|Squacquerone|Feta)/.test(key)) return ['formaggi', 100];
  if (/^(Parmigiano|Pecorino|Formaggio|Ricotta salata)/.test(key)) return ['formaggi', 50];
  if (aisle === 'Frutta e verdura' && !/^(Patate|Aglio|Zenzero|Limoni|Lime|Erbe|Castagne|Avocado)/.test(key)) return ['verdura', /^(Insalata|Rucola)/.test(key) ? 80 : 200];
  return null;
}
const PORZ_G = { frutta: 150, verdura: 200, latte: 125, legumi: 150, pesce: 150, carneB: 100, carneR: 100, salumi: 50, uova: 50, formaggi: 75 };
const GRP_CACHE = new WeakMap();
function recipeGroups(r) {
  if (!r) return {};
  const rs = realServ(r); const sig = (r.ingr || []).join('\n') + '|' + r.servings + '|' + rs; const c = GRP_CACHE.get(r); if (c && c.sig === sig) return c.g;
  const g = {}; const sv = r.servings || 4;
  for (const line of r.ingr || []) { const p = NUTRI.parse(line, sv); if (p.hdr || p.opt || !p.key || !p.g) continue; const pg = portionOf(p.key, p.a); if (pg) g[pg[0]] = (g[pg[0]] || 0) + p.g * (p.ep || 1) / rs / pg[1]; }
  GRP_CACHE.set(r, { sig, g }); return g;
}
/* gruppo di un alimento del diario: quello scelto da te, altrimenti dedotto dal nome */
function foodGroup(f) {
  if (f.grp !== undefined && f.grp !== null) return f.grp ? [f.grp, PORZ_G[f.grp]] : null;
  const name = f.n + ' ' + (f.b || '');
  if (FRUIT_NAME_RX.test(f.n) && !NOT_FRESH.test(name)) return ['frutta', 150];
  const z = NUTRI.food(name); if (!z) return null;
  const pg = portionOf(z.n, z.a); if (!pg) return null;
  if ((pg[0] === 'frutta' || pg[0] === 'verdura') && NOT_FRESH.test(name)) return null;
  if (pg[0] === 'latte' && /gelato|crema|mousse|dessert|budino|cioccolat/i.test(name)) return null;
  return pg;
}
function foodPortions(f, q, into, k = 1) {
  const pg = foodGroup(f); if (!pg || !q) return;
  let g = q; if (f.u === 'pz') { const z = NUTRI.food(f.n); g = z && z.pw ? q * z.pw : (pg[0] === 'frutta' ? q * 150 : 0); }
  if (g > 0) into[pg[0]] = (into[pg[0]] || 0) + g / pg[1] * k;
}
function addGroups(into, g, k = 1) { for (const x in g) into[x] = (into[x] || 0) + g[x] * k; }
function entryGroups(e, into) {
  if (e.kind === 'recipe') addGroups(into, recipeGroups(S.rmap[e.ref]), e.f || 1);
  else if (e.kind === 'meal') { const m = S.mmap[e.ref]; if (m) for (const [fid, q] of m.items) { const f = S.fmap[fid]; if (f) foodPortions(f, q, into, e.f || 1); } }
  else if (e.kind === 'food') { const f = S.fmap[e.ref]; if (f) foodPortions(f, e.q || f.sv, into); }
}
function itemGroups(it, into) {
  if (it.t === 'recipe') addGroups(into, recipeGroups(S.rmap[it.ref]), it.f || 1);
  else if (it.t === 'meal') { const m = S.mmap[it.ref]; if (m) for (const [fid, q] of m.items) { const f = S.fmap[fid]; if (f) foodPortions(f, q, into, it.f || 1); } }
  else if (it.t === 'food') { const f = S.fmap[it.ref]; if (f) foodPortions(f, (it.q || f.sv) * (it.f || 1), into); }
}
/* settimana: registrate nel diario + ancora da mangiare secondo il piano (da oggi in poi) */
function weekPortions(wk) {
  const reg = {}, plan = {}; const t0 = today();
  for (let i = 0; i < 7; i++) {
    const dk = addD(wk, i); const d = S.days[dk]; if (d) for (const [m] of MEALS) for (const e of d[m] || []) entryGroups(e, reg);
    const pd = S.plan[dk]; if (pd) for (const [m] of MEALS) for (const it of pd[m] || []) if (isActive(it)) itemGroups(it, plan);
  }
  return { reg, plan };
}
function planPortions(wk) { const o = {}; for (let i = 0; i < 7; i++) { const pd = S.plan[addD(wk, i)]; if (pd) for (const [m] of MEALS) for (const it of pd[m] || []) itemGroups(it, o); } return o; }
function dayPortions(dk) { const reg = {}, plan = {}; const d = S.days[dk]; if (d) for (const [m] of MEALS) for (const e of d[m] || []) entryGroups(e, reg); const pd = S.plan[dk]; if (pd) for (const [m] of MEALS) for (const it of pd[m] || []) if (isActive(it)) itemGroups(it, plan); return { reg, plan }; }
const half = v => Math.round((v || 0) * 2) / 2;
function porzTarget(g, days) { return g.per === 'g' ? [g.min * days, g.max * days] : days === 7 ? [g.min, g.max] : null; }
function porzState(g, v, tg) { if (!tg) return ''; if (g.lim && v > tg[1] + 0.25) return 'hi'; if (v < tg[0] - 0.25) return 'lo'; return 'ok'; }
function portionChips(pp) {
  return PORZ.filter(g => g.id !== 'salumi' || pp.salumi > 0.25).map(g => { const v = half(pp[g.id]); const tg = porzTarget(g, 7); const st = porzState(g, v, tg); return `<span class="pch ${st}">${esc(PORZ_SHORT[g.id])} <b>${fmt(v, 1)}</b>${st === 'lo' ? ' ↓' : st === 'hi' ? ' ↑' : ''}</span>`; }).join('');
}
/* tabella con barre: registrate (piene) e nel piano (chiare), con la fascia consigliata */
function portionsCard(reg, plan, days, title, sub) {
  const rows = PORZ.map(g => {
    const a = reg[g.id] || 0, b = plan ? plan[g.id] || 0 : 0; const tg = porzTarget(g, days);
    if (!tg && a + b < 0.25) return '';
    const tot = a + b; const scale = Math.max(tg ? tg[1] * 1.35 : 1, tot, 1); const pc = v => Math.min(100, v / scale * 100);
    const st = porzState(g, half(tot), tg);
    return `<div class="porz"><span class="pl">${esc(g.l)}<small>${esc(g.note)}</small></span><div class="ptrk">${tg && tg[1] > 0 ? `<i class="pband" style="left:${pc(tg[0])}%;width:${Math.max(1.5, pc(tg[1]) - pc(tg[0]))}%"></i>` : ''}<i class="pfa" style="width:${pc(a)}%"></i>${b > 0.05 ? `<i class="pfb" style="left:${pc(a)}%;width:${pc(b)}%"></i>` : ''}</div><b class="${st}">${fmt(half(tot), 1)}</b><small class="pt">${tg ? (g.max === 0 ? 'meno possibile' : tg[0] === tg[1] ? tg[0] : (tg[0] ? tg[0] + '–' + tg[1] : 'max ' + tg[1])) : ''}</small></div>`;
  }).join('');
  return `<section class="card porzcard"><div class="lab">${esc(title)}</div>${sub ? `<p class="sub">${esc(sub)}</p>` : ''}${rows}<div class="legend"><span><i style="background:var(--blue)"></i>registrate</span>${plan ? '<span><i style="background:var(--blue);opacity:.35"></i>ancora nel piano</span>' : ''}<span><i style="background:var(--ok);opacity:.3"></i>consigliate</span></div><p class="sub">Frequenze consigliate dalla tabella Smartfood (IEO). Contano le tue porzioni, stimate dagli ingredienti delle ricette e dagli alimenti del diario.</p></section>`;
}

/* ===== I miei pasti (anche ristorante e take away), abitudini imparate dal diario, pasti del piano non rispettati ===== */

/* ---------- pagina "Nuovo pasto" / "Modifica pasto" ---------- */
function blankMeal(ml) { return { id: 'p-' + uid(), n: '', ml: ml || 'cena', items: [], out: false }; }
function viewMealEdit(p) {
  const m = p.draft; const v = mealVals(m); const isNew = !S.mmap[m.id];
  return `<div class="pg-h"><button class="ib" data-a="back" aria-label="Indietro">${IC.back}</button><h1>${isNew ? 'Nuovo pasto' : 'Modifica pasto'}</h1><button class="lnkb" data-a="mealsave">Salva</button></div>
  <div class="wrap"><div class="form card">
    <label class="full">Nome<input data-mf="n" value="${esc(m.n)}" placeholder="es. Sushi da asporto, Piadina in piadineria"></label>
    <label class="full">Di solito a<select data-mf="ml">${MEALS.map(([x, l]) => `<option value="${x}" ${m.ml === x ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <label class="chk full"><input type="checkbox" data-mf="out" ${m.out ? 'checked' : ''}> Lo compro fuori o lo mangio al ristorante (take away): nel piano non lo cucini e non va nella lista della spesa</label>
  </div>
  <div class="sec-h small"><h3>Cosa contiene</h3></div>
  <div class="card sl">${m.items.map(([fid, q], i) => { const f = S.fmap[fid]; return `<div class="si mi2"><span class="sn"><span>${esc(f ? f.n : 'Alimento')}</span><small>${f ? fmt(foodVals(f, q).k) + ' cal' + (f.b ? ' · ' + esc(f.b) : '') : ''}</small></span><span class="qin"><input type="number" inputmode="decimal" step="any" data-mi="${i}" value="${r1(q)}" aria-label="Quantità"> ${esc(f ? (f.u === 'pz' ? f.ul : f.u) : '')}</span><button class="ib" data-a="mirm" data-i="${i}" aria-label="Togli">${IC.trash}</button></div>`; }).join('')}
    <button class="lrow" data-a="miadd"><span class="ai">${IC.plus}</span><span><b>Aggiungi un alimento</b><small>Dallo storico, da Open Food Facts o con il codice a barre</small></span></button></div>
  <div class="sec-h small"><h3>Oppure i valori totali</h3></div>
  <div class="card form"><p class="sub">Al ristorante o da asporto spesso non conosci gli ingredienti: metti una stima del piatto. Si somma agli alimenti qui sopra.</p>
    ${[['k', 'Calorie'], ['C', 'Carboidrati g'], ['F', 'Grassi g'], ['P', 'Proteine g']].map(([k, l]) => `<label>${l}<input type="number" inputmode="decimal" step="any" data-mv="${k}" value="${m.v && m.v[k] ? r1(m.v[k]) : ''}"></label>`).join('')}</div>
  <div class="card kp"><div><b>${fmt(v.k)}</b><span>cal in tutto</span></div><div><b>${fmt(v.P)} g</b><span>proteine</span></div><div><b>${fmt(v.C)} g</b><span>carboidrati</span></div></div>
  ${isNew ? '' : `<div class="row2 pad"><button class="btn warn" data-a="mealdel" data-id="${esc(m.id)}">${IC.trash} Elimina il pasto</button></div>`}</div>`;
}
/* le voci del pasto nel diario, piatti del piano compresi */
function diaryList(k, m) { return activeItems(k, m).map(it => { const f = it.t === 'food' ? S.fmap[it.ref] : null; return { kind: it.t, ref: it.ref, f: it.f || 1, q: f ? (it.q || f.sv) * (it.f || 1) : null, n: itemName(it), v: itemVals(it) }; }).concat((S.days[k] || {})[m] || []); }
function mealDraftFromDiary(k, m) {
  const ents = diaryList(k, m); const d = blankMeal(m); const v = V0();
  for (const e of ents) {
    if (e.kind === 'food' && S.fmap[e.ref]) d.items.push([e.ref, e.q || S.fmap[e.ref].sv]);
    else if (e.kind === 'meal' && S.mmap[e.ref]) { const mm = S.mmap[e.ref]; for (const [f, q] of mm.items) d.items.push([f, q * (e.f || 1)]); if (mm.v) vadd(v, vmul(mm.v, e.f || 1)); if (mm.out) d.out = true; }
    else vadd(v, e.v || {}); // ricette e inserimenti rapidi: entrano come valori totali
  }
  if (v.k > 0) d.v = { k: v.k, C: v.C, F: v.F, P: v.P, fi: 0, su: 0, na: 0 };
  d.n = ents.length === 1 ? ents[0].n : ''; return d;
}
function mealEditorPage() { for (let i = S.stack.length - 1; i >= 0; i--) if (S.stack[i].p === 'mealedit') return i; return -1; }
function addToMealDraft(items, label) {
  const i = mealEditorPage(); if (i < 0) return false; const d = S.stack[i].draft;
  for (const [fid, q] of items) { const ex = d.items.find(x => x[0] === fid); if (ex) ex[1] += q; else d.items.push([fid, q]); }
  toast(label + ' nel pasto'); return true;
}
function saveMealPage(p) {
  const m = p.draft; m.n = String(m.n || '').trim(); if (!m.n) { toast('Dai un nome al pasto'); const i = $('[data-mf="n"]'); if (i) i.focus(); return; }
  m.items = m.items.filter(x => x[1] > 0);
  if (m.v && !(m.v.k > 0 || m.v.P > 0 || m.v.C > 0 || m.v.F > 0)) delete m.v; if (!m.out) delete m.out;
  if (!m.items.length && !m.v) { toast('Aggiungi almeno un alimento o i valori totali'); return; }
  const i = S.meals.findIndex(x => x.id === m.id); if (i >= 0) S.meals[i] = m; else S.meals.push(m);
  reindex(); save.meals(); pop(); toast(i >= 0 ? 'Pasto salvato' : `"${m.n}" è nei tuoi pasti`);
}

/* ---------- ricetta dal diario (es. la zuppa di ceci e maltagliati improvvisata) ---------- */
function recipeDraftFromDiary(k, m) {
  const ents = diaryList(k, m); const r = blankRecipe(); r.servings = 1; r.svMe = 1; r.courses = m === 'cena' || m === 'pranzo' ? ['Piatto unico'] : m === 'colazione' ? ['Colazione'] : [];
  const v = V0(); const line = (f, q) => `${qtyText(q, f.u, f.ul)} ${f.n.toLowerCase()}${f.b ? ' (' + f.b + ')' : ''}`;
  for (const e of ents) {
    vadd(v, e.v || {});
    if (e.kind === 'food' && S.fmap[e.ref]) r.ingr.push(line(S.fmap[e.ref], e.q || S.fmap[e.ref].sv));
    else if (e.kind === 'meal' && S.mmap[e.ref]) for (const [fid, q] of S.mmap[e.ref].items) { const f = S.fmap[fid]; if (f) r.ingr.push(line(f, q * (e.f || 1))); }
    else if (e.kind === 'recipe' && S.rmap[e.ref]) r.ingr.push(...(S.rmap[e.ref].ingr || []));
  }
  r.nut = { k: Math.round(v.k), P: Math.round(v.P), C: Math.round(v.C), F: Math.round(v.F), src: 'dal diario', rel: 'Buona' }; r.nutAuto = false;
  r.notes = [`Creata dal diario di ${dLabel(k).toLowerCase()}: dosi e valori per 1 porzione, la tua. Se la cucini per tutti, aumenta le porzioni.`];
  return r;
}

/* ---------- pasti del piano non rispettati ---------- */
function pendingIn(k, m) { return ((S.plan[k] || {})[m] || []).filter(it => !it.done); }
function devNote(k, m, ents) {
  if (k > today()) return '';
  const pend = pendingIn(k, m).filter(it => it.cook !== 'avanzo' || S.rmap[it.ref]); if (!pend.length) return '';
  const extra = ents.filter(e => !e.plan);
  const names = pend.filter(it => !it.side).map(itemName); const nm = names.length ? names.join(' e ') : itemName(pend[0]);
  if (extra.length) return `<div class="dev"><span>Hai mangiato altro al posto di <b>${esc(nm)}</b>?</span><button class="lnk" data-a="devmove" data-k="${k}" data-m="${m}">Spostalo a un altro giorno</button><button class="lnk" data-a="devskip" data-k="${k}" data-m="${m}">Toglilo, non l'ho mangiato</button></div>`;
  if (k < today() && !ents.length) return `<div class="dev"><span>Non registrato: l'hai mangiato?</span><button class="lnk" data-a="devmove" data-k="${k}" data-m="${m}">Spostalo</button><button class="lnk" data-a="devskip" data-k="${k}" data-m="${m}">Non l'ho mangiato</button></div>`;
  return '';
}
function devMoveSheet(k, m) {
  S.dv = { k, m, to: addD(today(), k < today() ? 0 : 1), tm: m === 'pranzo' || m === 'cena' ? m : 'cena', shift: true };
  const cur = (dk, tm) => ((S.plan[dk] || {})[tm] || []).filter(x => !x.done && !x.side).map(itemName)[0] || 'libero';
  const draw = () => `<h3>Sposta ${esc(MEAL_LABEL[m].toLowerCase())}</h3><p class="sub">Gli ingredienti li hai già comprati: scegli quando cucinarlo. Se aveva un avanzo per il pranzo dopo, sposto anche quello.</p>
    <div class="chips">${MEALS.filter(([x]) => x === 'pranzo' || x === 'cena').map(([x, l]) => `<button class="chip${x === S.dv.tm ? ' on' : ''}" data-a="dvk" data-f="tm" data-v="${x}">${l}</button>`).join('')}</div>
    <div class="dvdays">${[0, 1, 2, 3, 4, 5, 6].map(i => addD(today(), i)).map(x => `<button class="dvd${x === S.dv.to ? ' on' : ''}" data-a="dvk" data-f="to" data-v="${x}"><b>${esc(dLabel(x))}</b><small>${esc(cur(x, S.dv.tm))}</small></button>`).join('')}</div>
    <label class="chk"><input type="checkbox" id="dvshift" ${S.dv.shift ? 'checked' : ''}> Se quel giorno c'è già un piatto, fai slittare di un giorno quelli dopo (le sere fuori restano dove sono)</label>
    <div class="row2"><button class="btn" data-a="dvok">Sposta</button></div>`;
  S.dv.draw = draw; sheet(draw());
}
/* mette i piatti in un giorno; se è occupato e "slitta" è attivo, i piatti già previsti passano al giorno dopo, e così via */
function placeShift(items, to, tm, shift) {
  const end = addD(monday(to), 13); let cur = items, day = to;
  const moveLeft = (it, dk) => { for (const lo of leftoversOf(it.id)) { S.plan[lo.dk][lo.m] = S.plan[lo.dk][lo.m].filter(y => y !== lo.it); planDay(addD(dk, 1)).pranzo.push(lo.it); } };
  for (let guard = 0; cur.length && guard < 20; guard++) {
    const d = planDay(day); const slot = d[tm] || [];
    if (shift && day !== to && slot.some(x => x.cook === 'fuori' && !x.done)) { day = addD(day, 1); if (day > end) break; continue; }
    if (day === to) d[tm] = slot.filter(x => !(x.cook === 'fuori' && !x.done)); // hai scelto di cucinare in una sera fuori
    const occ = shift ? (d[tm] || []).filter(x => !x.done && x.cook !== 'avanzo' && x.t === 'recipe') : [];
    d[tm] = (d[tm] || []).filter(x => !occ.includes(x)).concat(cur);
    for (const it of cur) { it.lock = true; moveLeft(it, day); }
    if (!occ.length) return [];
    cur = occ; day = addD(day, 1); if (day > end) break;
  }
  for (const it of cur) { for (const lo of leftoversOf(it.id)) S.plan[lo.dk][lo.m] = S.plan[lo.dk][lo.m].filter(y => y !== lo.it); for (const dk in S.plan) for (const [mm] of MEALS) if (S.plan[dk][mm]) S.plan[dk][mm] = S.plan[dk][mm].filter(y => y !== it); }
  return cur;
}
function devMove() {
  const { k, m, to, tm } = S.dv; const shift = !!($('#dvshift') && $('#dvshift').checked); const snap = clone(S.plan);
  const items = pendingIn(k, m); const d = planDay(k); d[m] = d[m].filter(x => !items.includes(x));
  const out = placeShift(items, to, tm, shift);
  save.plan(); closeSheet(); render();
  toast(`Spostato a ${dLabel(to).toLowerCase()}, ${MEAL_LABEL[tm].toLowerCase()}${out.length ? '; ' + out.filter(x => !x.side).map(itemName).join(', ') + ' esce dal piano' : shift ? '; i successivi slittano' : ''}`, { label: 'Annulla', fn: () => { S.plan = snap; save.plan(); render(); } });
}
function devSkip(k, m) {
  const snap = clone(S.plan); const items = pendingIn(k, m); const d = planDay(k); let lo = 0;
  for (const it of items) {
    if (it.t === 'recipe' && it.cook !== 'avanzo') noteStat('skip', it.ref);
    for (const x of leftoversOf(it.id)) { S.plan[x.dk][x.m] = S.plan[x.dk][x.m].filter(y => y !== x.it); lo++; }
    d[m] = d[m].filter(x => x !== it);
  }
  save.plan(); render();
  toast(lo ? 'Tolto dal piano, con l\'avanzo previsto' : 'Tolto dal piano', { label: 'Annulla', fn: () => { S.plan = snap; save.plan(); render(); } });
}

/* ---------- abitudini imparate dal diario ---------- */
function learnHabits(weeks = 8) {
  const t0 = today(); const from = addD(t0, -7 * weeks); const days = Object.keys(S.days).filter(k => k >= from && k < t0 && dayHas(k)).sort();
  const res = { days: days.length, breakfasts: [], sunday: null, snacks: [], fruit: null, fuori: {}, newMeals: [] };
  if (days.length < 10) return res;
  const H = S.settings.habits || {};
  const singleMeal = {}; for (const m of S.meals) if (m.items.length === 1) singleMeal[m.items[0][0]] = m.id;
  // colazioni: ogni giorno lo attribuisco al pasto salvato più simile, il resto diventa una combinazione nuova
  const bCount = {}, sunCount = {}, combos = {}; let bDays = 0, sunDays = 0;
  for (const k of days) {
    const ents = (S.days[k].colazione || []); if (!ents.length) continue; bDays++; const sun = k2d(k).getDay() === 0; if (sun) sunDays++;
    const meals = new Set(ents.filter(e => e.kind === 'meal').map(e => e.ref)); const foods = new Set(ents.filter(e => e.kind === 'food').map(e => e.ref));
    let best = null, bs = 0;
    for (const m of S.meals) { if (m.out && m.ml !== 'colazione' && !meals.has(m.id)) continue; let sc = meals.has(m.id) ? 1 : 0; if (!sc && m.items.length) { const kc = ([f, q]) => S.fmap[f] ? foodVals(S.fmap[f], q).k : 0; const tot = m.items.reduce((a, x) => a + kc(x), 0) || 1; sc = m.items.filter(([f]) => foods.has(f)).reduce((a, x) => a + kc(x), 0) / tot; if (m.items.length === 1 && foods.size > 2) sc *= 0.6; } if (sc > bs) { bs = sc; best = m; } }
    if (best && bs >= 0.6) { bCount[best.id] = (bCount[best.id] || 0) + 1; if (sun) sunCount[best.id] = (sunCount[best.id] || 0) + 1; continue; }
    const main = ents.filter(e => e.kind === 'food' && S.fmap[e.ref] && e.v && e.v.k >= 30); if (main.length) combos[k] = { sun, q: Object.fromEntries(main.map(e => [e.ref, e.q || S.fmap[e.ref].sv])) };
  }
  // giorni non riconosciuti: parto dagli alimenti che tornano più spesso e aggiungo quelli che li accompagnano almeno una volta su due
  let un = Object.entries(combos); const fc = {}; for (const [, c] of un) for (const f in c.q) fc[f] = (fc[f] || 0) + 1;
  for (const [fid, n] of Object.entries(fc).sort((a, b) => b[1] - a[1])) {
    const ds = un.filter(([, c]) => c.q[fid] != null); if (ds.length < 4) continue;
    const co = {}; for (const [, c] of ds) for (const f in c.q) (co[f] = co[f] || []).push(c.q[f]);
    const items = Object.entries(co).filter(([, a]) => a.length >= ds.length * 0.5).sort((a, b) => b[1].length - a[1].length).slice(0, 5).map(([f, a]) => [f, Math.round(a.reduce((x, y) => x + y, 0) / a.length)]);
    const id = 'new:' + items.map(x => x[0]).sort().join('+'); const sunN = ds.filter(([, c]) => c.sun).length;
    res.newMeals.push({ id, n: items.map(([f]) => S.fmap[f].n).slice(0, 2).join(' e '), ml: 'colazione', items, count: ds.length });
    bCount[id] = ds.length; if (sunN) sunCount[id] = sunN; un = un.filter(([, c]) => c.q[fid] == null);
  }
  res.breakfasts = Object.entries(bCount).filter(([, n]) => n >= Math.max(3, bDays * 0.1)).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, n]) => ({ id, n, of: bDays }));
  const sTop = Object.entries(sunCount).sort((a, b) => b[1] - a[1])[0];
  if (sTop && sunDays >= 3 && sTop[1] >= sunDays * 0.35 && !res.breakfasts.slice(0, 1).some(b => b.id === sTop[0])) res.sunday = { id: sTop[0], n: sTop[1], of: sunDays };
  // spuntini: i pasti salvati o gli alimenti che tornano più spesso
  const snCount = {}; let snDays = 0; const gofun = H.gofun && S.mmap[H.gofun] ? S.mmap[H.gofun].items.map(x => x[0]) : [];
  for (const k of days) {
    const ents = S.days[k].snack || []; if (!ents.length) continue; snDays++; const seen = new Set();
    for (const e of ents) { if (e.grp) continue; let id = e.kind === 'meal' ? e.ref : e.kind === 'food' ? (singleMeal[e.ref] || 'food:' + e.ref) : null; if (!id || id === H.gofun || (e.kind === 'food' && gofun.includes(e.ref))) continue; if (S.mmap[id] && S.mmap[id].items.some(([f]) => gofun.includes(f))) continue; if (!seen.has(id)) { seen.add(id); snCount[id] = (snCount[id] || 0) + 1; } }
  }
  res.snacks = Object.entries(snCount).filter(([id, n]) => n >= Math.max(3, snDays * 0.15) && (!id.startsWith('food:') || (S.fmap[id.slice(5)] && S.fmap[id.slice(5)].per.k > 0))).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, n]) => ({ id, n, of: snDays }));
  for (const s of res.snacks) if (s.id.startsWith('food:')) { const f = S.fmap[s.id.slice(5)]; res.newMeals.push({ id: s.id, n: f.n, ml: 'snack', items: [[f.id, f.sv]], count: s.n }); }
  // frutta: quella che registri più spesso
  const fr = {}; for (const k of days) for (const [m] of MEALS) for (const e of S.days[k][m] || []) if (e.kind === 'food' && !e.grp && S.fmap[e.ref]) { const g = foodGroup(S.fmap[e.ref]); if (g && g[0] === 'frutta') fr[e.ref] = (fr[e.ref] || 0) + 1; }
  const fTop = Object.entries(fr).sort((a, b) => b[1] - a[1])[0];
  if (fTop && fTop[1] >= 3) { const id = singleMeal[fTop[0]] || 'food:' + fTop[0]; res.fruit = { id, n: fTop[1] }; if (!S.mmap[id] && !res.newMeals.some(x => x.id === id)) { const f = S.fmap[fTop[0]]; res.newMeals.push({ id, n: f.n, ml: 'snack', items: [[f.id, f.sv]], count: fTop[1] }); } }
  // cene fuori per giorno della settimana: take away e pasti comprati fuori che tornano lo stesso giorno
  const tk = takeawayPool().map(x => { if (x.t === 'meal') { const m = S.mmap[x.id]; return { id: x.id, match: ents => m.items.length && m.items.every(([f]) => ents.some(e => e.ref === f)) || ents.some(e => e.ref === x.id) }; } const r = S.rmap[x.id]; const kw = norm(r.title).split(' ').filter(w => w.length > 3 && !VSTOP.has(w)).slice(0, 2); return { id: x.id, match: ents => ents.some(e => e.ref === x.id) || (kw.length && ents.some(e => kw.every(w => norm(e.n).includes(w.slice(0, 5))))) }; });
  for (let wd = 0; wd < 7; wd++) {
    const ds = days.filter(k => k2d(k).getDay() === wd && (S.days[k].cena || []).length); if (ds.length < 3) continue; const cnt = {};
    for (const k of ds) { const ents = S.days[k].cena; for (const t of tk) if (t.match(ents)) { cnt[t.id] = (cnt[t.id] || 0) + 1; break; } }
    const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0]; if (top && top[1] >= ds.length * 0.4) res.fuori[wd] = { id: top[0], n: top[1], of: ds.length };
  }
  return res;
}
const learnedName = (id, res) => S.mmap[id] ? S.mmap[id].n : S.rmap[id] ? S.rmap[id].title : ((res.newMeals.find(x => x.id === id) || {}).n || id);
function habitsSheet() {
  const res = learnHabits(); S.learn = res;
  if (res.days < 10) { sheet(`<h3>Impara dal diario</h3><p class="sub">Servono almeno 10 giorni registrati nelle ultime 8 settimane: per ora ne vedo ${res.days}.</p>`); return; }
  const H = S.settings.habits || {}; const isNew = id => !S.mmap[id] && !S.rmap[id];
  const row = (key, id, txt, on) => `<label class="chk lrn"><input type="checkbox" data-lh="${esc(key)}" value="${esc(id)}" ${on ? 'checked' : ''}> <span>${txt}${isNew(id) ? ' <em class="tag">nuovo pasto</em>' : ''}</span></label>`;
  let h = `<h3>Impara dal diario</h3><p class="sub">Ultime 8 settimane, ${res.days} giorni registrati. Spunta quello che vuoi usare per i prossimi piani.</p>`;
  if (res.breakfasts.length) h += `<div class="lab">Colazioni a rotazione</div>` + res.breakfasts.map(b => row('breakfasts', b.id, `${esc(learnedName(b.id, res))} <small>${b.n} volte su ${b.of}</small>`, true)).join('');
  if (res.sunday) h += `<div class="lab">Colazione della domenica</div>` + row('sundayBreakfast', res.sunday.id, `${esc(learnedName(res.sunday.id, res))} <small>${res.sunday.n} domeniche su ${res.sunday.of}</small>`, true);
  if (res.snacks.length) h += `<div class="lab">Spuntini</div>` + res.snacks.map(b => row('snacks', b.id, `${esc(learnedName(b.id, res))} <small>${b.n} giorni su ${b.of}</small>`, true)).join('');
  if (res.fruit) h += `<div class="lab">Frutta</div>` + row('fruit', res.fruit.id, `${esc(learnedName(res.fruit.id, res))} <small>${res.fruit.n} volte</small>`, true);
  const fu = Object.entries(res.fuori); if (fu.length) h += `<div class="lab">Cene fuori o take away</div>` + fu.map(([wd, x]) => row('fuori:' + wd, x.id, `${GGL[wd]}: ${esc(learnedName(x.id, res))} <small>${x.n} su ${x.of}</small>`, true)).join('');
  h += `<label class="chk"><input type="checkbox" id="lhauto" ${H.autoLearn ? 'checked' : ''}> Aggiornale da sole quando genero un piano nuovo</label><div class="row2"><button class="btn" data-a="lhok">Usa queste abitudini</button></div>`;
  sheet(h);
}
function applyLearned(res, pick) {
  const H = S.settings.habits = S.settings.habits || {}; const made = {};
  const real = id => { if (S.mmap[id] || S.rmap[id]) return id; if (made[id]) return made[id]; const nm = res.newMeals.find(x => x.id === id); if (!nm) return null; const m = { id: 'p-' + uid(), n: nm.n, ml: nm.ml, items: nm.items.map(x => x.slice()) }; S.meals.push(m); made[id] = m.id; return m.id; };
  const ch = [];
  const br = res.breakfasts.filter(b => pick('breakfasts', b.id)).map(b => real(b.id)).filter(Boolean); if (br.length) { H.breakfasts = br; ch.push('colazioni'); }
  if (res.sunday && pick('sundayBreakfast', res.sunday.id)) { H.sundayBreakfast = real(res.sunday.id); ch.push('domenica'); }
  const sn = res.snacks.filter(b => pick('snacks', b.id)).map(b => real(b.id)).filter(Boolean); if (sn.length) { H.snacks = sn; ch.push('spuntini'); }
  if (res.fruit && pick('fruit', res.fruit.id)) { H.fruit = real(res.fruit.id); ch.push('frutta'); }
  const sc = S.settings.schedule = S.settings.schedule || defaultSchedule(H); H.quickDinners = H.quickDinners || {};
  for (const [wd, x] of Object.entries(res.fuori)) if (pick('fuori:' + wd, x.id)) { H.quickDinners[wd] = x.id; sc[wd] = Object.assign(sc[wd] || {}, { cena: 0 }); ch.push('cena del ' + GGL[wd].toLowerCase()); }
  reindex(); save.meals(); save.settings();
  return ch;
}

/* ===== Collegare i tuoi alimenti (anche quelli di MyFitnessPal) alle schede di Open Food Facts ===== */
const OFF_IT = 'https://it.openfoodfacts.org';
const OFF_FIELDS = 'code,product_name,product_name_it,brands,quantity,nutriments';
function offSearchUrl(f) { return `${OFF_IT}/cgi/search.pl?search_terms=${encodeURIComponent((f.n + ' ' + (f.b || '')).trim())}&search_simple=1&action=process`; }
function offLinks(f) {
  const c = String(f.barcode || '').replace(/\D/g, '');
  if (c.length >= 8) return `<a class="offl" href="${OFF_IT}/product/${c}" target="_blank" rel="noopener">Scheda su Open Food Facts ↗</a>`;
  if (!S.fmap[f.id]) return '';
  return `<span class="offr"><button class="lnk" data-a="offmatch" data-id="${esc(f.id)}">Collega a Open Food Facts</button><a class="offl" href="${offSearchUrl(f)}" target="_blank" rel="noopener">Cerca sul sito ↗</a></span>`;
}
const OFF_STOP = new Set(['con', 'per', 'gusto', 'alla', 'allo', 'agli', 'alle', 'del', 'della', 'dei', 'di', 'da', 'the', 'and', 'gr', 'gram', 'grammi', 'conf', 'pack']);
function offTok(s) { return norm(s || '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !OFF_STOP.has(w)); }
function offKcal(pr) { const n = pr.nutriments || {}; return n['energy-kcal_100g'] != null ? +n['energy-kcal_100g'] : n.energy_100g != null ? n.energy_100g / 4.184 : null; }
/* somiglianza tra un tuo alimento e un prodotto: parole del nome e della marca, e calorie per 100 g */
function offScore(f, pr) {
  const A = offTok(f.n + ' ' + (f.b || '')); const As = new Set(A);
  const B = offTok((pr.product_name_it || pr.product_name || '') + ' ' + (pr.brands || ''));
  const near = (w, set) => set.has(w) || [...set].some(a => a.length >= 5 && w.length >= 5 && (a.startsWith(w.slice(0, 5)) || w.startsWith(a.slice(0, 5))));
  const hit = new Set(B.filter(w => near(w, As))).size; let s = hit / Math.max(2, As.size);
  if (f.b && pr.brands && offTok(pr.brands).some(w => near(w, As))) s += 0.3;
  const k = offKcal(pr);
  if (k != null && f.u !== 'pz' && f.per && f.per.k) { const d = Math.abs(k - f.per.k) / Math.max(k, f.per.k, 1); s += d <= 0.08 ? 0.4 : d <= 0.2 ? 0.15 : -0.35; }
  return s;
}
async function offCandidates(f) {
  const j = await fetchJSON(`${OFF_IT}/cgi/search.pl?search_terms=${encodeURIComponent((f.n + ' ' + (f.b || '')).trim())}&search_simple=1&action=process&json=1&page_size=10&fields=${OFF_FIELDS}`, 15000);
  return ((j && j.products) || []).filter(p => p.code && (p.product_name || p.product_name_it)).map(pr => ({ pr, s: offScore(f, pr) })).sort((a, b) => b.s - a.s);
}
function offCandRows(f, cands) {
  return cands.slice(0, 6).map(({ pr, s }) => { const k = offKcal(pr); return `<button class="row rr" data-a="offpick" data-id="${esc(f.id)}" data-code="${esc(pr.code)}"><span><b>${esc(pr.product_name_it || pr.product_name)}</b><small>${esc([pr.brands, pr.quantity].filter(Boolean).join(' · '))}${k != null ? ` · ${fmt(k)} kcal/100 g` : ''}${s >= 1 ? ' · molto simile' : ''}</small></span></button>`; }).join('');
}
async function offMatchSheet(fid) {
  const f = S.fmap[fid]; if (!f) return;
  sheet(`<h3>Collega a Open Food Facts</h3><p class="sub">${esc(f.n)}${f.b ? ' · ' + esc(f.b) : ''}${f.u !== 'pz' ? ' · ' + fmt(f.per.k) + ' kcal/100 g' : ''}</p><div class="boot sm"><div class="spin"></div><p>Cerco…</p></div>`);
  try {
    const c = (S.offCache && S.offCache['m:' + fid]) || await offCandidates(f); (S.offCache = S.offCache || {})['m:' + fid] = c;
    sheet(`<h3>Collega a Open Food Facts</h3><p class="sub">${esc(f.n)}${f.b ? ' · ' + esc(f.b) : ''}${f.u !== 'pz' ? ' · tuoi valori: ' + fmt(f.per.k) + ' kcal/100 g' : ''}. Scegli il prodotto giusto: salvo il codice a barre, così ha la sua scheda e la scansione lo riconosce. I tuoi valori nutrizionali restano questi.</p>
      <div class="alts">${c.length ? offCandRows(f, c) : '<p class="empty">Nessun prodotto trovato con questo nome.</p>'}</div>
      <div class="menu"><button data-a="offnone" data-id="${esc(f.id)}">Nessuno di questi</button><a class="mbtn" href="${offSearchUrl(f)}" target="_blank" rel="noopener">Cerca sul sito ↗</a></div>`);
  } catch (e) { sheet(`<h3>Collega a Open Food Facts</h3><div class="note">${offFailText()}</div><div class="menu"><a class="mbtn" href="${offSearchUrl(f)}" target="_blank" rel="noopener">Cerca sul sito ↗</a></div>`); }
}
function offFailText() { return navigator.onLine === false ? 'Sei offline.' : window.claude ? 'Da questa anteprima non posso collegarmi a Open Food Facts: funziona nell\'app installata sul telefono. Intanto puoi cercare il prodotto sul sito e copiare il codice a barre nella scheda dell\'alimento (Modifica).' : 'Open Food Facts non risponde: riprova più tardi.'; }
function offPick(fid, code) {
  const f = S.fmap[fid]; if (!f) return; const other = S.foods.find(x => x !== f && x.barcode === code);
  f.barcode = code; delete f.offNo; save.foods(); closeSheet(); render();
  toast(other ? `Collegato. Attenzione: anche "${other.n}" aveva questo codice` : 'Collegato a Open Food Facts');
}
function offTodo() { return S.foods.filter(f => f.b && f.b.trim() && !f.barcode && !f.offNo && f.src !== 'off').sort((a, b) => (b.uses || 0) - (a.uses || 0)); }
/* collegamento automatico di tutti gli alimenti con marca: Open Food Facts chiede al massimo 10 ricerche al minuto */
async function offBulk() {
  const todo = offTodo(); if (!todo.length) { offReviewSheet(); return; }
  const run = S.offRun = { n: todo.length, i: 0, auto: 0, review: S.offReview || [], none: 0, stop: false };
  const draw = () => `<h3>Collego i tuoi alimenti</h3><p class="sub">Cerco su Open Food Facts gli alimenti con la marca, a partire dai più usati. Collego da solo quelli quasi certi; gli altri li controlli tu alla fine. Va piano per rispettare i limiti del servizio (circa 6 secondi ad alimento): puoi usare l'app intanto e interrompere quando vuoi.</p>
    <div class="kp"><div><b id="ofi">${run.i}/${run.n}</b><span>cercati</span></div><div><b id="ofa">${run.auto}</b><span>collegati</span></div><div><b id="ofr">${run.review.length}</b><span>da controllare</span></div></div>
    <div class="row2"><button class="btn ghost" data-a="offstop">Interrompi</button></div>`;
  sheet(draw());
  const up = () => { const s = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; }; s('ofi', run.i + '/' + run.n); s('ofa', run.auto); s('ofr', run.review.length); };
  for (const f of todo) {
    if (run.stop) break;
    try {
      const c = await offCandidates(f); (S.offCache = S.offCache || {})['m:' + f.id] = c;
      const [a, b] = c;
      if (a && a.s >= 1 && (!b || b.s < a.s - 0.2 || b.pr.code === a.pr.code)) { f.barcode = a.pr.code; f.offAuto = true; run.auto++; save.foods(); }
      else if (a && a.s >= 0.5) { if (!run.review.includes(f.id)) run.review.push(f.id); }
      else { f.offNo = today(); run.none++; save.foods(); }
    } catch (e) { if (run.i === 0) { sheet(`<h3>Collego i tuoi alimenti</h3><div class="note">${offFailText()}</div>`); S.offRun = null; return; } }
    run.i++; S.offReview = run.review; up();
    if (run.i < run.n && !run.stop) await new Promise(r => setTimeout(r, 6500));
  }
  S.offRun = null; if (!$('#sheet').hidden && $('#ofi')) offReviewSheet(); else toast(`Open Food Facts: ${run.auto} alimenti collegati, ${run.review.length} da controllare`);
  render();
}
function offReviewSheet() {
  const rv = (S.offReview || []).filter(id => S.fmap[id] && !S.fmap[id].barcode && !S.fmap[id].offNo); S.offReview = rv;
  const linked = S.foods.filter(f => f.barcode).length;
  sheet(`<h3>Open Food Facts</h3><p class="sub">${linked} alimenti collegati${offTodo().length ? `, ${offTodo().length} ancora da cercare` : ''}.</p>
    ${rv.length ? `<div class="lab">Da controllare (${rv.length})</div><div class="alts">${rv.map(id => { const f = S.fmap[id]; return `<button class="row rr" data-a="offmatch" data-id="${esc(id)}"><span><b>${esc(f.n)}</b><small>${esc(f.b || '')}</small></span></button>`; }).join('')}</div>` : '<p class="sub">Niente da controllare.</p>'}
    ${offTodo().length ? '<div class="row2"><button class="btn" data-a="offbulk">Continua a collegare</button></div>' : ''}`);
}

/* ===== Menu ⋯ del pasto, come MyFitnessPal: Copia da, Copia su, Salva pasto ===== */
IC.copy = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="8.5" y="8.5" width="11" height="11" rx="1.5"/><path d="M15.5 8.5V5.5a1 1 0 0 0-1-1h-9a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h3"/></svg>';
IC.bookmark = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/></svg>';
function closePop() { const p = document.getElementById('pop'); if (p) p.remove(); S.popFor = null; }
function popover(anchor, html) {
  closePop(); const r = anchor.getBoundingClientRect(); const el = document.createElement('div'); el.id = 'pop'; el.className = 'pop'; el.setAttribute('role', 'menu'); el.innerHTML = html; document.body.appendChild(el);
  const w = el.offsetWidth, h = el.offsetHeight; const left = Math.min(window.innerWidth - w - 12, Math.max(12, r.left + r.width / 2 - w / 2));
  let y = r.bottom + 6; if (y + h > window.innerHeight - 12) y = Math.max(12, r.top - h - 6);
  el.style.left = left + 'px'; el.style.top = (y + window.scrollY) + 'px'; S.popFor = anchor;
}
IC.move = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h14M13 6l6 6-6 6"/></svg>';
function mealMenu(m, anchor) {
  const any = ((S.days[S.day] || {})[m] || []).length + activeItems(S.day, m).length; const no = any ? '' : 'disabled';
  const ents = ((S.days[S.day] || {})[m] || []).length; const noE = ents || activeItems(S.day, m).some(it => it.t !== 'recipe') ? '' : 'disabled';
  const html = `<button data-a="cpfrom" data-m="${m}">${IC.copy}<span>Copia da</span></button><button data-a="cpto" data-m="${m}" ${no}>${IC.copy}<span>Copia su</span></button><button data-a="cpmv" data-m="${m}" ${no}>${IC.move}<span>Sposta su</span></button><button data-a="savemeal" data-m="${m}" ${noE}>${IC.bookmark}<span>Salva pasto</span></button>
    <hr><button data-a="saverec" data-m="${m}" ${noE}><span>Salva come ricetta</span></button><button data-a="quick" data-m="${m}"><span>Inserimento rapido</span></button><button class="danger" data-a="clearask" data-m="${m}" ${no}><span>Elimina</span></button>`;
  if (anchor) popover(anchor, html); else sheet(`<h3>${MEAL_LABEL[m]}</h3><div class="menu">${html.replace('<hr>', '')}</div>`);
}
const relDay = k => k === today() ? 'Oggi' : k === addD(today(), -1) ? 'Ieri' : k === addD(today(), 1) ? 'Domani' : dLabel(k);
function entryToItem(e) {
  const b = { id: 'p' + uid(), f: e.f || 1, cook: 'me', lock: true };
  if (e.kind === 'food') return Object.assign(b, { t: 'food', ref: e.ref, q: e.q });
  if (e.kind === 'meal') return Object.assign(b, { t: 'meal', ref: e.ref, cook: S.mmap[e.ref] && S.mmap[e.ref].out ? 'fuori' : 'me' });
  if (e.kind === 'recipe') return Object.assign(b, { t: 'recipe', ref: e.ref });
  return Object.assign(b, { t: 'quick', n: e.n, v: clone(e.v), f: 1 });
}
const MOVE_TO = { colazione: 'pranzo', snack: 'cena', pranzo: 'cena', cena: 'pranzo' };
function copySheet(mode, m) {
  if (!S.cp || S.cp.mode !== mode || S.cp.m !== m || S.cp.base !== S.day) S.cp = { mode, m, base: S.day, meal: mode === 'move' ? MOVE_TO[m] : m, day: mode === 'move' ? S.day : addD(S.day, mode === 'from' ? -1 : 1), other: false }; // sposta: di solito pranzo ↔ cena dello stesso giorno
  const cp = S.cp; const from = mode === 'from';
  const days = from ? [0, -1, -2, -3, -4, -5, -6, -7, -8, -9, -10, -11, -12, -13, -14] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, -1, -2, -3, -4, -5, -6, -7]; // lo stesso giorno in cima
  const opts = days.map(i => addD(S.day, i)).map(k => `<option value="${k}" ${!cp.other && cp.day === k ? 'selected' : ''}>${esc(k === S.day && !from ? 'Stesso giorno (' + relDay(k).toLowerCase() + ')' : relDay(k))}</option>`).join('') + `<option value="altro" ${cp.other ? 'selected' : ''}>Un altro giorno…</option>`;
  const sk = from ? cp.day : S.day, sm = from ? cp.meal : m;
  const ents = (S.days[sk] || {})[sm] || []; const items = activeItems(sk, sm);
  const same = cp.day === S.day && cp.meal === m; const tot = ents.reduce((a, e) => a + (e.v ? e.v.k : 0), 0) + items.reduce((a, it) => a + itemVals(it).k, 0);
  const rows = items.map(it => `<div><span>${esc(itemName(it))}<small>${esc(dishSub(it, sk))}</small></span><b>${fmt(itemVals(it).k)}</b></div>`).join('') + ents.map(e => `<div><span>${esc(e.n)}<small>${esc(entSub(e))}</small></span><b>${fmt(e.v ? e.v.k : 0)}</b></div>`).join('');
  const where = `${MEAL_LABEL[cp.meal].toLowerCase()} di ${esc(relDay(cp.day).toLowerCase())}`;
  const title = { from: 'Copia da', to: 'Copia su', move: 'Sposta su' }[mode];
  sheet(`<h3>${title}</h3>
    <div class="cpg"><label>Pasto<select data-cp="meal">${MEALS.map(([x, l]) => `<option value="${x}" ${cp.meal === x ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <label>Giorno<select data-cp="day">${opts}</select></label></div>
    ${cp.other ? `<input type="date" id="cpdate" data-cp="date" value="${cp.day}">` : ''}
    <div class="lab">${from ? `Da ${where}` : `${MEAL_LABEL[m]} di ${esc(relDay(S.day).toLowerCase())}`} · ${fmt(tot)} cal</div>
    <div class="cpl">${rows || '<p class="empty">Niente nel diario.</p>'}</div>
    <p class="sub">${same ? 'Scegli un altro pasto o un altro giorno.' : from ? `Li aggiungo a ${MEAL_LABEL[m].toLowerCase()} di ${esc(relDay(S.day).toLowerCase())}.` : mode === 'move' ? `Li tolgo da qui e li metto in ${where}. Anche la settimana si aggiorna; un avanzo collegato si sposta insieme.` : `Li copio in ${where}: sono piatti a sé, e se sono da cucinare entrano anche nella spesa di quel giorno.`}</p>
    <div class="row2"><button class="btn" data-a="cpok" ${!rows || same ? 'disabled' : ''}>${mode === 'move' ? 'Sposta' : 'Copia'}</button></div>`);
}
/* voci registrate a mano verso un giorno futuro: diventano piatti, così entrano nella spesa */
function entriesToItems(list, toK) { const out = []; const seen = new Set(); for (const e of list) { if (e.grp && (e.grp.t === 'recipe' ? S.rmap : S.mmap)[e.grp.ref]) { if (!seen.has(e.grp.id)) { seen.add(e.grp.id); out.push(entryToItem({ kind: e.grp.t, ref: e.grp.ref, f: e.grp.f })); } continue; } out.push(entryToItem(e)); } for (const it of out) if (it.t === 'recipe') it.cook = 'me'; return out; }
function copyOk() {
  const cp = S.cp; if (!cp) return; const from = cp.mode === 'from', move = cp.mode === 'move';
  const [fk, fm, tk, tm] = from ? [cp.day, cp.meal, S.day, cp.m] : [S.day, cp.m, cp.day, cp.meal];
  const ents = ((S.days[fk] || {})[fm] || []).slice(); const items = activeItems(fk, fm);
  const snapP = clone(S.plan), snapD = { [fk]: clone(S.days[fk] || null), [tk]: clone(S.days[tk] || null) };
  for (const it of items) { if (move) dishMove(fk, fm, it.id, tk, tm, false); else planDay(tk)[tm].push(dishCopy(it, tk)); }
  if (ents.length) {
    if (tk > today()) for (const it of entriesToItems(ents, tk)) planDay(tk)[tm].push(it);
    else for (const c of cloneEntries(ents)) logEntry(tk, tm, c);
    if (move) { const d = dayLog(fk); d[fm] = d[fm].filter(e => !ents.includes(e)); save.day(fk); }
  }
  save.plan(); closeSheet(); render(); S.cp = null;
  const n = ents.length + items.length; const msg = `${move ? 'Spostato' : 'Copiato'} su ${relDay(tk).toLowerCase()}, ${MEAL_LABEL[tm].toLowerCase()}`;
  if (move || !from) toast(msg, { label: 'Annulla', fn: () => { S.plan = snapP; for (const k in snapD) { S.days[k] = snapD[k] || { colazione: [], pranzo: [], cena: [], snack: [] }; save.day(k); } save.plan(); render(); } });
  else offerPantry(`${n} ${n === 1 ? 'voce copiata' : 'voci copiate'} in ${MEAL_LABEL[tm].toLowerCase()}`, tk === today() ? entriesTakeLines(ents) : []);
}

/* ===== Porzioni vere: 1 porzione nell'app è la TUA porzione (per esempio 150 g di pasta), non quella scritta sulla ricetta =====
   Molte ricette dicono "per 4" con 60 g di pasta a testa: le ricalcolo sull'ingrediente principale (pasta e cereali, legumi,
   carne, pesce, uova) confrontato con la tua porzione. Valori, piano, spesa, dispensa e diario usano tutti queste porzioni. */
const REF_DEF = { cer: 150, leg: 80, car: 200, pes: 200, uova: 2 };
const REF_ROWS = [['cer', 'Pasta, riso e cereali', 'crudi'], ['leg', 'Legumi secchi', 'in scatola circa il triplo'], ['car', 'Carne', 'cruda'], ['pes', 'Pesce', 'pulito'], ['uova', 'Uova', 'come secondo']];
const REF_WORD = { cer: 'di pasta o riso', leg: 'di legumi secchi', car: 'di carne', pes: 'di pesce', uova: 'uova' };
function famRef() { const f = S.settings.family || {}; return Object.assign({}, REF_DEF, f.ref || {}); }
/* l'ingrediente principale di una riga, in grammi "da crudo o secco" (o in uova) */
function mainPart(p) {
  if (!p || p.hdr || p.opt || !p.key || !(p.g > 0)) return null;
  const k100 = p.m ? p.m[0] / p.g * 100 : 0, P100 = p.m ? p.m[1] / p.g * 100 : 0;
  if (p.a === 'Pasta, riso e cereali' && !/^(Farina(?! di mais)|Amido)/.test(p.key)) return { g: 'cer', q: k100 > 0 ? p.g * k100 / 341 : p.g }; // gnocchi e riso cotto pesano di più
  const pg = portionOf(p.key, p.a);
  if (pg && pg[0] === 'legumi' && !/^(Hummus|Farina di ceci)/.test(p.key)) return { g: 'leg', q: /secch/i.test(p.key) ? p.g : p.g * (k100 || 110) / 330 };
  if (p.a === 'Carne') return { g: 'car', q: p.g * (P100 || 20) / 20 };
  if (p.a === 'Pesce' || /^Tonno fresco/.test(p.key)) return { g: 'pes', q: p.g * (P100 || 18) / 18 }; // cozze e vongole col guscio contano poco
  if (/^Uova/.test(p.key)) return { g: 'uova', q: p.g / 55 };
  return null;
}
const isMainDish = r => (r.courses || []).some(c => c === 'Primo' || c === 'Secondo' || c === 'Piatto unico');
const PV_CACHE = new WeakMap();
function refSig() { const f = famRef(); return [f.cer, f.leg, f.car, f.pes, f.uova].join(','); }
/* quanto c'è dell'ingrediente principale in una porzione della ricetta, rispetto alla tua */
function portionCheck(r) {
  const sv = r.servings || 4; const sig = (r.ingr || []).join('\n') + '|' + sv + '|' + refSig();
  const c = PV_CACHE.get(r); if (c && c.sig === sig) return c.v;
  const ref = famRef(); const parts = {}; let K = 0;
  for (const line of r.ingr || []) { const p = NUTRI.parse(line, sv); if (p.hdr || p.opt) continue; if (p.m) K += p.m[0]; const x = mainPart(p); if (x) { const o = parts[x.g] = parts[x.g] || { q: 0, k: 0 }; o.q += x.q; o.k += p.m ? p.m[0] : 0; } }
  // conta solo un ingrediente che fa una parte vera del piatto (le uova delle polpette o la carne dei ravioli no)
  const share = g => K > 0 ? parts[g].k / K : 0; const hasCer = parts.cer && share('cer') >= 0.15;
  let best = null; for (const g in parts) { if (share(g) < (g === 'cer' ? 0.25 : 0.2) || (g === 'uova' && hasCer)) continue; const per = parts[g].q / sv; const ratio = per / ref[g]; if (!best || ratio > best.ratio) best = { g, per, tot: parts[g].q, ratio, ref: ref[g] }; }
  PV_CACHE.set(r, { sig, v: best }); return best;
}
function autoServ(r) {
  const sv = r.servings || 4; if (r.takeaway || !isMainDish(r)) return sv;
  const c = portionCheck(r); if (!c) return sv;
  const cer = c.g === 'cer'; if (c.ratio >= (cer ? 0.9 : 0.65) && c.ratio <= (cer ? 1.1 : 1.5)) return sv; // la differenza è piccola: va bene com'è
  let rs = sv * c.ratio;
  if (!cer) rs = Math.min(sv * 2, Math.max(sv / 2, rs)); // carne, pesce, legumi, uova: correggo solo i casi estremi
  if (r.nut && r.nut.k > 0) { const k = r.nut.k * sv; if (k / rs > 1600) rs = k / 1600; if (k / rs < 300) rs = k / 300; } // una tua porzione resta un piatto credibile
  rs = Math.max(0.5, Math.round(rs * 10) / 10);
  return Math.abs(rs - sv) / sv < 0.1 ? sv : rs;
}
/* quante delle tue porzioni fa la ricetta così com'è scritta */
function realServ(r) { if (!r) return 4; return r.svMe > 0 ? r.svMe : autoServ(r); }
/* da "porzione della ricetta" a "tua porzione" */
const pScale = r => ((r && r.servings) || 4) / realServ(r);
const refQty = (g, v) => g === 'uova' ? fmt(v, 1) + ' uova' : fmt(v) + ' g ' + REF_WORD[g];
function portionNote(r) {
  const sv = r.servings || 4, rs = realServ(r), c = portionCheck(r);
  if (r.svMe > 0) return `Porzioni vere scelte da te: ${fmt(rs, 1)} (la ricetta dice ${sv}).`;
  if (!c || rs === sv) return c && isMainDish(r) ? `Le dosi tornano con le tue porzioni: ${refQty(c.g, c.per)} a porzione.` : '';
  return `La ricetta dice ${sv} porzioni, ma sono ${refQty(c.g, c.per)} a testa. Con la tua porzione (${refQty(c.g, c.ref)}) fa ${fmt(rs, 1)} porzioni: valori, piano e spesa sono calcolati così.`;
}
/* foglio per correggere a mano le porzioni vere di una ricetta */
function svMeSheet(id) {
  const r = S.rmap[id]; if (!r) return; S.svx = { id, v: realServ(r) };
  const draw = () => `<h3>Quante porzioni tue fa?</h3><p class="sub">${esc(r.title)} · la ricetta dice ${r.servings || 4}. ${esc(portionNote(r))}</p>
    <div class="step"><button data-a="svxf" data-d="-0.1" aria-label="Meno">−</button><b>${fmt(S.svx.v, 1)}</b><button data-a="svxf" data-d="0.1" aria-label="Più">+</button></div>
    <p class="sub">Una tua porzione: ${fmt(recipeVals(r, 1).k * realServ(r) / S.svx.v)} cal.</p>
    <div class="row2"><button class="btn" data-a="svxok">Salva</button>${r.svMe > 0 ? '<button class="btn ghost" data-a="svxauto">Calcola da sola</button>' : ''}</div>`;
  S.svx.draw = draw; sheet(draw());
}
function svMeSave(v) {
  const r = S.rmap[S.svx.id]; if (!r) return;
  if (v == null) delete r.svMe; else r.svMe = Math.max(0.3, r1(v));
  if (r.origin === 'core') r.edited = true; save.recipes(); closeSheet(); render(); toast('Porzioni aggiornate');
}
/* impostazioni: porzioni di riferimento e famiglia, in grammi di pasta */
function famHtml() {
  const fam = S.settings.family, ref = famRef();
  const gIn = (w, f) => `<span class="cwi sm"><input type="number" inputmode="numeric" min="0" step="5" value="${Math.round(f * ref.cer)}" data-famg="${w}" aria-label="Grammi di pasta"><i>g</i></span>`;
  return `<p class="sub">1 porzione nell'app è la tua. Se una ricetta "per 4" ha dosi piccole o grandi, la ricalcolo su queste.</p>
    <div class="lab">La tua porzione</div>
    ${REF_ROWS.map(([k, l, u]) => `<label class="frow2"><span>${l}<small>${u}</small></span><span class="cwi sm"><input type="number" inputmode="decimal" min="0" step="${k === 'uova' ? 1 : 10}" value="${ref[k]}" data-ref="${k}" aria-label="${l}"><i>${k === 'uova' ? 'pz' : 'g'}</i></span></label>`).join('')}
    <div class="lab">Quando cucini per tutti <small>· pasta a testa</small></div>
    <label class="frow2"><span>Tua moglie<small>${fmt(fam.partner || 0, 2)} porzioni</small></span>${gIn('partner', fam.partner || 0)}</label>
    ${(fam.kids || []).map((k, i) => `<label class="frow2"><span>Figlio ${i + 1}<small>${fmt(k, 2)} porzioni</small></span>${gIn(i, k)}</label>`).join('')}
    <div class="row2"><button class="btn ghost sm" data-a="famkid" data-d="1">+ Aggiungi un bambino</button>${(fam.kids || []).length ? '<button class="btn ghost sm" data-a="famkid" data-d="-1">Togli l\'ultimo</button>' : ''}</div>
    <p class="sub">Per carne, pesce e legumi uso le stesse proporzioni. In ogni piatto del piano puoi cambiarle e aggiungere l'avanzo per il pranzo dopo.</p>`;
}
function famChange(el) {
  const fam = S.settings.family; const ref = famRef(); const v = parseFloat(String(el.value).replace(',', '.'));
  if (!(v >= 0)) return;
  if (el.dataset.ref) {
    const k = el.dataset.ref; if (k !== 'uova' && v < 10) return;
    if (k === 'cer' && fam.partner != null) { const o = ref.cer; fam.partner = Math.round(fam.partner * o / v * 1e4) / 1e4; fam.kids = (fam.kids || []).map(x => Math.round(x * o / v * 1e4) / 1e4); } // gli altri restano agli stessi grammi
    fam.ref = Object.assign({}, fam.ref || {}, { [k]: v });
  } else if (el.dataset.famg != null) {
    const f = Math.round(Math.min(2.5, v / ref.cer) * 1e4) / 1e4;
    if (el.dataset.famg === 'partner') fam.partner = f; else fam.kids[+el.dataset.famg] = f;
  }
  save.settings(); const y = window.scrollY; render(); window.scrollTo(0, y);
}
/* versione 1.6: porzioni di famiglia in grammi (tu 150 g, tua moglie 100 g, i bambini 60 g) */
function migratePortions() {
  const fam = S.settings.family = S.settings.family || { partner: 0.8, kids: [0.5, 0.5] };
  if (fam.ref) return false;
  const old = fam.partner === 0.8 && JSON.stringify(fam.kids) === '[0.5,0.5]';
  fam.ref = Object.assign({}, REF_DEF);
  if (old) { fam.partner = 0.6667; fam.kids = [0.4, 0.4]; } // tu 150 g di pasta, tua moglie 100 g, i bambini 60 g
  save.settings(); return true;
}

/* ===== Ricette e pasti salvati nel diario come ingredienti singoli, modificabili uno per uno =====
   Per ogni ingrediente uso, se c'è, un prodotto vero con i valori dell'etichetta: quello che hai scelto tu,
   quello in dispensa (scansionato), un tuo alimento con codice a barre o che usi spesso; altrimenti i valori medi delle tabelle. */
const logByIngredients = () => (S.settings.logMode || 'ingredienti') === 'ingredienti';
const ingKey = (p, vi) => vi ? vi.v : 'k:' + norm(p.key || p.n || '');
const unitOk = (f, pu) => f.u !== 'pz' || pu === 'pz' || f.pw > 0;
const FVAR = new WeakMap();
function foodVar(f) { const sig = f.n + '|' + (f.b || ''); const c = FVAR.get(f); if (c && c.sig === sig) return c.v; const v = scanVariant(f.n, f.b).vi; FVAR.set(f, { sig, v }); return v; }
const varMatch = (vi, fv) => !!vi && !!fv && (fv.v === vi.v || canServeVar(vi, fv) || canServeVar(fv, vi));
/* tuoi alimenti adatti a un ingrediente: prima quelli con codice a barre, poi i più usati */
function productCands(vi, pu) {
  if (!vi) return [];
  return S.foods.filter(f => f.src !== 'nutri' && f.per && f.per.k > 0 && unitOk(f, pu) && varMatch(vi, foodVar(f)))
    .sort((a, b) => (b.barcode ? 1 : 0) - (a.barcode ? 1 : 0) || (b.uses || 0) - (a.uses || 0));
}
function ingProduct(p, vi) {
  const mp = (S.settings.ingMap || {})[ingKey(p, vi)]; if (mp === 'gen') return null; if (mp && S.fmap[mp]) return S.fmap[mp];
  if (vi) { // il prodotto che hai in casa: prima quello aperto, poi quello che scade prima
    const pan = S.pantry.filter(x => x.fid && S.fmap[x.fid] && S.fmap[x.fid].per && S.fmap[x.fid].per.k > 0 && unitOk(S.fmap[x.fid], p.u) && varMatch(vi, entryVar(x)));
    pan.sort((a, b) => (b.opened ? 1 : 0) - (a.opened ? 1 : 0) || String(a.exp || '9').localeCompare(String(b.exp || '9')));
    if (pan.length) { const L = S.settings.ingLast = S.settings.ingLast || {}; if (L[ingKey(p, vi)] !== pan[0].fid) { L[ingKey(p, vi)] = pan[0].fid; save.settings(); } return S.fmap[pan[0].fid]; }
    const last = (S.settings.ingLast || {})[ingKey(p, vi)]; if (last && S.fmap[last]) return S.fmap[last]; // l'ultimo che avevi in dispensa
  }
  const c = productCands(vi, p.u); return c.find(f => f.barcode) || c.find(f => (f.uses || 0) >= 3) || null;
}
/* alimento con i valori medi delle tabelle (quando non c'è un prodotto) */
function genericFood(p, vi) {
  const pz = p.u === 'pz' && p.q > 0; const name = (vi && vi.fmt ? vi.name : pz ? cap(p.n || p.key) : p.key) + (p.ep && p.ep < 1 ? ' (lordo)' : '');
  const id = 'n:' + norm(name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + (pz ? ':pz' : '');
  if (S.fmap[id]) return S.fmap[id];
  const base = pz ? p.q : p.g / 100;
  const f = { id, n: name, b: '', u: pz ? 'pz' : 'g', ul: pz ? '' : 'g', per: { k: r1(p.m[0] / base), P: r1(p.m[1] / base), C: r1(p.m[2] / base), F: r1(p.m[3] / base), fi: 0, su: 0, na: 0 }, sv: pz ? 1 : 100, src: 'nutri', uses: 0, last: null };
  if (pz) f.pw = r1(p.g / p.q);
  S.foods.push(f); S.fmap[id] = f; save.foods(); return f;
}
/* quantità di un alimento per i grammi (o i pezzi) dell'ingrediente */
function qtyFor(f, grams, pcs) { if (f.u === 'pz') return pcs != null ? pcs : f.pw > 0 && grams ? grams / f.pw : null; return grams || null; }
const roundQ = (q, u) => u === 'pz' ? Math.max(0.25, Math.round(q * 4) / 4) : Math.max(1, Math.round(q));
const ivOf = vi => vi ? { v: vi.v, fam: vi.fam, generic: !!vi.generic, fmt: vi.fmt } : null;
/* le voci della tua porzione: f tue porzioni della ricetta, o f volte il pasto salvato */
function ingredientEntries(t, ref, f, planId) {
  f = f || 1; const out = []; let g;
  if (t === 'meal') {
    const m = S.mmap[ref]; if (!m) return null; g = { id: 'g' + uid(), t, ref, n: m.n, f };
    for (const [fid, q] of m.items) { const fd = S.fmap[fid]; if (!fd) continue; const qq = roundQ(q * f, fd.u); out.push({ kind: 'food', ref: fid, n: fd.n, q: qq, u: fd.u, v: foodVals(fd, qq), grp: g }); }
    if (m.v && m.v.k) out.push({ kind: 'quick', n: 'Stima di ' + m.n.toLowerCase(), v: vmul(Object.assign(V0(), m.v), f), grp: g });
  } else {
    const r = S.rmap[ref]; if (!r) return null; const sv = r.servings || 4; const sc = f / realServ(r); let unknown = 0;
    g = { id: 'g' + uid(), t, ref, n: r.title, f };
    for (const line of r.ingr || []) {
      const p = NUTRI.parse(line, sv); if (p.hdr || p.opt) continue;
      if (!p.key || !p.g) { if (p.q != null) unknown++; continue; }
      if (p.m[0] < 1) continue; // sale, spezie, erbe: niente calorie
      const vi = variantOf(p); let fd = ingProduct(p, vi); const grams = p.g * sc, pcs = p.u === 'pz' && p.q ? p.q * sc : null;
      let q = fd ? qtyFor(fd, grams, pcs) : null; if (q == null) { fd = genericFood(p, vi); q = qtyFor(fd, grams, pcs); }
      const ex = out.find(e => e.ref === fd.id); if (ex) { ex.q += q; ex.ig += grams; } else out.push({ kind: 'food', ref: fd.id, n: fd.n, q, u: fd.u, grp: g, ig: grams, iv: ivOf(vi), in: vi && vi.fmt ? vi.name : p.key });
    }
    if (!out.length) return null;
    const sum = V0(); for (const e of out) { e.q = roundQ(e.q, e.u); e.ig = Math.round(e.ig); e.v = foodVals(S.fmap[e.ref], e.q); vadd(sum, e.v); }
    // ingredienti che non riconosco: la differenza con i valori della ricetta entra come stima
    if (r.nut && unknown) { const tg = recipeVals(r, f); if (tg.k - sum.k > 40) out.push({ kind: 'quick', n: 'Altri ingredienti (stima)', v: { k: tg.k - sum.k, P: Math.max(0, tg.P - sum.P), C: Math.max(0, tg.C - sum.C), F: Math.max(0, tg.F - sum.F), fi: 0, su: 0, na: 0 }, grp: g }); }
  }
  if (!out.length) return null;
  if (planId) out.forEach(e => { e.plan = planId; });
  return out;
}
/* registra un piatto (ricetta o pasto salvato) secondo l'impostazione; restituisce la prima voce */
function logDish(k, meal, t, ref, f, planId) {
  if ((t === 'recipe' || t === 'meal') && logByIngredients()) { const es = ingredientEntries(t, ref, f, planId); if (es) { es.forEach(e => logEntry(k, meal, e)); return es[0]; } }
  const it = { t, ref, f: f || 1 }; return logEntry(k, meal, Object.assign({ kind: t, ref, n: itemName(it), f: f || 1, v: itemVals(it) }, planId ? { plan: planId } : {}));
}
/* copiare voci in un altro pasto: i gruppi copiati restano gruppi a sé */
function cloneEntries(list) { const ids = {}; return list.map(e => { const c = clone(e); delete c.id; delete c.plan; if (c.grp) c.grp.id = ids[e.grp.id] = ids[e.grp.id] || 'g' + uid(); return c; }); }

/* --- nel diario --- */
function entRow(e, m, sub) { return `<button class="ent${sub ? ' sub' : ''}" data-a="editent" data-m="${m}" data-id="${e.id}"><span class="en">${esc(e.n)}<small>${esc(entSub(e))}</small></span><span class="ek">${fmt(e.v.k)}</span></button>`; }
function grpSub(g, list) { const n = list.filter(x => x.kind === 'food').length; return g.t === 'recipe' ? `${(g.f || 1) === 1 ? '1 porzione' : fmt(g.f, 2) + ' porzioni'} · ${n} ingredienti` : `I miei pasti${(g.f || 1) !== 1 ? ' ×' + fmt(g.f, 2) : ''} · ${n} alimenti`; }
function entriesHtml(ents, m) {
  let h = ''; const seen = new Set();
  for (const e of ents) {
    if (!e.grp) { h += entRow(e, m); continue; }
    if (seen.has(e.grp.id)) continue; seen.add(e.grp.id);
    const g = ents.filter(x => x.grp && x.grp.id === e.grp.id); const tv = V0(); g.forEach(x => vadd(tv, x.v));
    h += `<button class="ent grp" data-a="grpent" data-m="${m}" data-g="${e.grp.id}"><span class="en"><b>${esc(e.grp.n)}</b><small>${esc(grpSub(e.grp, g))}</small></span><span class="ek">${fmt(tv.k)}</span></button>` + g.map(x => entRow(x, m, true)).join('');
  }
  return h;
}
/* foglio del gruppo: porzioni (o peso del piatto) per tutti gli ingredienti insieme, prodotti, unisci, togli */
function grpEntries() { const x = S.gx; return dayLog(x.k)[x.m].filter(e => e.grp && e.grp.id === x.gid); }
function grpSheet(m, gid) {
  const k = S.day; const ents = dayLog(k)[m].filter(e => e.grp && e.grp.id === gid); if (!ents.length) return; const g = ents[0].grp;
  const gpp = diaryGpp(ents[0].plan);
  S.gx = { k, m, gid, f: g.f || 1, f0: g.f || 1, gpp };
  const dyn = () => { const fac = S.gx.f / S.gx.f0; const tv = V0(); ents.forEach(e => vadd(tv, vmul(e.v, fac))); return `<div class="step"><button data-a="gxf" data-d="-0.1" aria-label="Meno">−</button><b>${fmt(S.gx.f, 2)} ${g.t === 'recipe' ? (S.gx.f === 1 ? 'porzione' : 'porzioni') : '×'}</b><button data-a="gxf" data-d="0.1" aria-label="Più">+</button></div>
    <div class="mgrid4"><div><b>${fmt(tv.k)}</b><span>cal</span></div><div><b>${fmt(tv.C)}</b><span>carbo</span></div><div><b>${fmt(tv.F)}</b><span>grassi</span></div><div><b>${fmt(tv.P)}</b><span>proteine</span></div></div>`; };
  const nIng = ents.filter(e => e.iv).length;
  sheet(`<h3>${esc(g.n)}</h3><p class="sub">${MEAL_LABEL[m]} · ${esc(dLabel(k))}. Cambiando le porzioni aggiorno tutti gli ingredienti insieme; per cambiarne uno solo toccalo nel diario.</p>
    <div id="gxdyn">${dyn()}</div>${plateField('gxw', gpp, S.gx.f)}
    <div class="row2"><button class="btn" data-a="gxok">Salva</button></div>
    <div class="menu">${nIng ? '<button data-a="gxprod">Prodotti degli ingredienti</button>' : ''}${g.t === 'recipe' && S.rmap[g.ref] ? `<button data-a="recipe" data-id="${esc(g.ref)}">Apri la ricetta</button>` : ''}<button data-a="gxmerge">Unisci in una sola voce</button><button class="danger" data-a="gxdel">Togli ${g.t === 'recipe' ? 'tutta la ricetta' : 'tutto il pasto'}</button></div>`);
  S.gx.dyn = dyn;
}
function gxRedraw() { const d = $('#gxdyn'); if (d) d.innerHTML = S.gx.dyn(); const w = $('#gxw'); if (w && S.gx.gpp && document.activeElement !== w) w.value = Math.round(S.gx.gpp * S.gx.f); }
function grpSave() {
  const x = S.gx; const fac = x.f / x.f0;
  for (const e of grpEntries()) { if (e.kind === 'food' && S.fmap[e.ref]) { e.q = roundQ(e.q * fac, e.u); if (e.ig) e.ig = Math.round(e.ig * fac); e.v = foodVals(S.fmap[e.ref], e.q); } else e.v = vmul(e.v, fac); e.grp.f = Math.round(x.f * 100) / 100; }
  save.day(x.k); closeSheet(); render();
}
function grpMerge() {
  const x = S.gx; const list = grpEntries(); if (!list.length) return; const g = list[0].grp; const tv = V0(); list.forEach(e => vadd(tv, e.v));
  const d = dayLog(x.k); const i = Math.max(0, d[x.m].indexOf(list[0])); d[x.m] = d[x.m].filter(e => !list.includes(e));
  const ne = Object.assign({ id: 'e' + uid(), kind: g.t, ref: g.ref, n: g.n, f: g.f || 1, v: tv }, list[0].plan ? { plan: list[0].plan } : {}); d[x.m].splice(i, 0, ne);
  const it = list[0].plan && findPlanItem(list[0].plan); if (it) { it.it.logId = ne.id; save.plan(); }
  save.day(x.k); closeSheet(); render(); toast('Unito in una voce');
}
function grpDelete() {
  const x = S.gx; const list = grpEntries(); const snap = clone(dayLog(x.k)[x.m]);
  for (const e of list) removeEntry(x.k, x.m, e.id);
  closeSheet(); render();
  toast('Tolto dal diario', { label: 'Annulla', fn: () => { dayLog(x.k)[x.m] = snap; save.day(x.k); for (const e of snap) if (e.plan) { const f = findPlanItem(e.plan); if (f && !f.it.done) { f.it.done = true; f.it.logId = e.id; } } save.plan(); render(); } });
}
/* una voce "intera" già nel diario si può dividere negli ingredienti */
function splitEntry(k, m, id) {
  const d = dayLog(k); const e = d[m].find(x => x.id === id); if (!e || (e.kind !== 'recipe' && e.kind !== 'meal')) return;
  const es = ingredientEntries(e.kind, e.ref, e.f || 1, e.plan); if (!es) { toast('Non riconosco abbastanza ingredienti'); return; }
  es.forEach(x => { x.id = 'e' + uid(); });
  d[m].splice(d[m].indexOf(e), 1, ...es);
  if (e.plan) { const f = findPlanItem(e.plan); if (f && f.it.logId === e.id) { f.it.logId = es[0].id; save.plan(); } }
  save.day(k); closeSheet(); render(); toast('Diviso negli ingredienti: toccane uno per cambiare la quantità');
}

/* --- prodotti veri per gli ingredienti --- */
function prodLabel(f) { return f ? (f.b ? f.n + ' · ' + f.b : f.n) + (f.src === 'nutri' ? ' · valori medi' : f.barcode ? ' · codice a barre' : ' · tuo alimento') : ''; }
/* ricetta: ingrediente → prodotto che userò nel diario */
function ingProdHtml(r) {
  const rows = []; const sv = r.servings || 4;
  (r.ingr || []).forEach((line, i) => { const p = NUTRI.parse(line, sv); if (p.hdr || p.opt || !p.key || !p.g || p.m[0] < 1) return; const vi = variantOf(p); rows.push({ i, name: vi && vi.fmt ? vi.name : p.key, f: ingProduct(p, vi) }); });
  if (!rows.length) return '';
  const real = rows.filter(x => x.f && x.f.barcode).length;
  return `<details class="prods"><summary>Prodotti per il diario <small>${real} di ${rows.length} con codice a barre</small></summary><p class="sub">Quando registri questa ricetta ogni ingrediente diventa una voce del diario con i valori di questo prodotto. Uso quello che hai in dispensa o che hai scelto: tocca per cambiarlo.</p>
    <div class="card list">${rows.map(x => `<button class="lrow" data-a="ingpick" data-rid="${esc(r.id)}" data-i="${x.i}"><span><b>${esc(x.name)}</b><small>${x.f ? esc(prodLabel(x.f)) : 'valori medi (tabelle CREA)'}</small></span>${IC.chev}</button>`).join('')}</div></details>`;
}
/* scelta del prodotto per un ingrediente (da una ricetta o da una voce del diario) */
function ingCtxFromLine(rid, i) { const r = S.rmap[rid]; if (!r) return null; const p = NUTRI.parse(r.ingr[+i], r.servings || 4); const vi = variantOf(p); return { key: ingKey(p, vi), iv: ivOf(vi), name: vi && vi.fmt ? vi.name : p.key, pu: p.u, k100: p.g ? p.m[0] / p.g * 100 : 0 }; }
function ingCtxFromEntry(k, m, id) { const e = dayLog(k)[m].find(x => x.id === id); if (!e || !e.iv) return null; const f = S.fmap[e.ref]; return { key: e.iv.v, iv: e.iv, name: e.in || e.n, pu: f && f.u === 'pz' ? 'pz' : 'g', k100: f && f.u !== 'pz' ? f.per.k : 0, k, m, eid: id }; }
function ingPickSheet(c) {
  if (!c) return; S.ip = c; const cur = (S.settings.ingMap || {})[c.key];
  const cands = productCands(c.iv, c.pu).slice(0, 8);
  sheet(`<h3>Prodotto per: ${esc(c.name.toLowerCase())}</h3><p class="sub">Lo uso ogni volta che una ricetta ha questo ingrediente${c.eid ? ', e aggiorno subito questa voce del diario' : ''}. I prodotti che scansioni in dispensa li uso da soli finché ce li hai.</p>
    <div class="alts">${cands.map(f => `<button class="row rr${cur === f.id ? ' on' : ''}" data-a="ingset" data-id="${esc(f.id)}"><span><b>${esc(f.n)}</b><small>${esc([f.b, f.barcode ? 'codice a barre' : 'tuo alimento', f.u === 'pz' ? fmt(f.per.k) + ' kcal al pezzo' : fmt(f.per.k) + ' kcal/100 g'].filter(Boolean).join(' · '))}</small></span></button>`).join('') || '<p class="empty">Tra i tuoi alimenti non ce n\'è uno adatto.</p>'}</div>
    <div class="menu"><button data-a="ingscan">Scansiona il codice a barre</button><button data-a="ingoff">Cerca su Open Food Facts</button><button data-a="ingset" data-id="gen">Valori medi (tabelle CREA)</button>${cur ? '<button data-a="ingset" data-id="">Scelta automatica</button>' : ''}</div>`);
}
async function ingOffSheet() {
  const c = S.ip; if (!c) return; const pseudo = { id: 'ing', n: c.name, b: '', u: c.pu === 'pz' ? 'pz' : 'g', per: { k: c.k100 } };
  sheet(`<h3>${esc(c.name)} su Open Food Facts</h3><div class="boot sm"><div class="spin"></div><p>Cerco…</p></div>`);
  try {
    const cands = await offCandidates(pseudo); S.ipOff = {}; for (const x of cands) S.ipOff[x.pr.code] = x.pr;
    sheet(`<h3>${esc(c.name)} su Open Food Facts</h3><p class="sub">Scegli la confezione che compri: salvo il prodotto con i valori dell'etichetta e il codice a barre.</p>
      <div class="alts">${cands.slice(0, 10).map(({ pr }) => { const k = offKcal(pr); return `<button class="row rr" data-a="ingoffpick" data-code="${esc(pr.code)}"><span><b>${esc(pr.product_name_it || pr.product_name)}</b><small>${esc([pr.brands, pr.quantity].filter(Boolean).join(' · '))}${k != null ? ` · ${fmt(k)} kcal/100 g` : ''}</small></span></button>`; }).join('') || '<p class="empty">Nessun prodotto trovato.</p>'}</div>`);
  } catch (e) { sheet(`<h3>${esc(c.name)}</h3><div class="note">${offFailText()}</div>`); }
}
function ingOffPick(code) {
  const pr = (S.ipOff || {})[code]; if (!pr) return; const have = S.foods.find(x => x.barcode === code && x.per && x.per.k > 0);
  const f = have || offToFood(pr, code); if (!f || f.incomplete) { toast('Questo prodotto non ha i valori nutrizionali: scegline un altro'); return; }
  ingSet(ensureFood(f).id);
}
/* scansione del codice a barre per un ingrediente */
async function ingFromBarcode(code) {
  let f = S.foods.find(x => x.barcode === code && x.per && x.per.k > 0);
  if (!f) {
    scanMsg(`Codice ${code}: cerco su Open Food Facts…`);
    try { const j = await fetchJSON(`${OFF}/api/v2/product/${code}.json?fields=code,product_name,product_name_it,brands,quantity,serving_size,serving_quantity,nutriments`); if (j && j.status === 1 && j.product) { const nf = offToFood(j.product, code); if (nf && !nf.incomplete) f = ensureFood(nf); } } catch (e) { }
  }
  stopScan(); pop();
  if (!f) { toast('Non trovo i valori di questo prodotto: aggiungilo da "Aggiungi alimento" e poi sceglilo qui'); return; }
  ingSet(f.id);
}
function ingSet(fid) {
  const c = S.ip; if (!c) return; const M = S.settings.ingMap = S.settings.ingMap || {};
  if (fid) M[c.key] = fid; else delete M[c.key]; save.settings();
  if (c.dish) { dishSetProd(c, fid); closeSheet(); render(); const x = S.pctx; if (x) planItemSheet(x.dk, x.m, x.id); toast(fid === 'gen' ? 'Uso i valori medi' : fid ? 'Prodotto scelto: lo riproporrò la prossima volta' : 'Torno alla scelta automatica'); return; }
  if (c.eid) { // aggiorno la voce del diario con lo stesso peso dell'ingrediente
    const e = dayLog(c.k)[c.m].find(x => x.id === c.eid);
    let f = fid && fid !== 'gen' ? S.fmap[fid] : null;
    if (e && !f) { const r = e.grp && S.rmap[e.grp.ref]; const p = r && (r.ingr || []).map(l => NUTRI.parse(l, r.servings || 4)).find(x => x.key && x.g && ingKey(x, variantOf(x)) === c.key); if (p) f = genericFood(p, variantOf(p)); }
    const q = e && f ? qtyFor(f, e.ig, null) : null;
    if (f && q) { e.ref = f.id; e.n = f.n; e.u = f.u; e.q = roundQ(q, f.u); e.v = foodVals(f, e.q); save.day(c.k); }
  }
  closeSheet(); render(); toast(fid === 'gen' ? 'Uso i valori medi' : fid ? 'Prodotto scelto' : 'Torno alla scelta automatica');
}
function gxProdSheet() {
  const list = grpEntries().filter(e => e.iv);
  sheet(`<h3>Prodotti degli ingredienti</h3><p class="sub">Tocca un ingrediente per usare un prodotto vero: codice a barre e valori dell'etichetta.</p><div class="card list">${list.map(e => `<button class="lrow" data-a="ingpicke" data-id="${e.id}"><span><b>${esc(e.in || e.n)}</b><small>${esc(prodLabel(S.fmap[e.ref]) || e.n)}</small></span>${IC.chev}</button>`).join('')}</div>`);
}

/* ===== Porzioni di ognuno e peso dei piatti: pesi tutto il cotto e l'app dice quanto mettere in ogni piatto ===== */
/* porzioni di famiglia di questo piatto (se le hai cambiate qui) o quelle abituali delle impostazioni */
function famOf(it) { const f = (it && it.fam) || S.settings.family || {}; return { partner: f.partner || 0, kids: (f.kids || []).slice() }; }
const famSum = fm => fm.partner + fm.kids.reduce((a, b) => a + b, 0);
/* il piatto che hai cucinato da cui viene questa voce del piano (se stesso, o l'originale di un avanzo) */
function cookSrc(it) { if (!it) return null; if (it.cook === 'tutti' || it.cook === 'me') return it; if (it.cook === 'avanzo' && it.src) { const s = findPlanItem(it.src); return s ? s.it : null; } return null; }
const gPerPortion = s => s && s.cw > 0 ? s.cw / (cookPortions(s) || 1) : 0;
/* grammi del tuo piatto per una voce del piano, se hai pesato il cotto */
function plateGrams(it) { const s = cookSrc(it); const g = gPerPortion(s); return g ? Math.round(g * (it.f || 1)) : 0; }
const dayName = dk => (GGL[k2d(dk).getDay()] || '').toLowerCase() + ' ' + k2d(dk).getDate();
function cwHint(it) {
  const g = gPerPortion(it);
  return g ? `1 porzione pesa ${fmt(g)} g: accanto a ognuno trovi i grammi del suo piatto, avanzi compresi.` : 'Quando è pronto e condito, pesalo tutto (fai la tara della pentola o della ciotola) e scrivi il peso: ti dico quanti grammi mettere in ogni piatto e nel contenitore per il pranzo dopo.';
}
const famZero = () => ({ partner: 0, kids: (famOf(null).kids || []).map(() => 0) });
/* "Per chi cucini": tu, tua moglie, i figli, l'avanzo per il giorno dopo (collegato), in più; e il peso del cotto */
function portionsBlock(dk, m, it) {
  const fm = it.cook === 'me' ? famZero() : famOf(it); const lefts = leftoversOf(it.id).filter(x => !x.it.skip); const g = gPerPortion(it);
  const gr = p => `<span class="pwg" data-p="${p}">${g && p > 0 ? fmt(g * p) + ' g' : ''}</span>`;
  const row = (who, sub, w, val, ex = '', more = '') => `<div class="pw"><span class="pwn"><b>${who}</b>${sub ? `<small>${esc(sub)}${more}</small>` : ''}</span><span class="step sm"><button data-a="pwf" data-w="${w}"${ex} data-d="-0.1" aria-label="Meno">−</button><b>${fmt(val, 2)}</b><button data-a="pwf" data-w="${w}"${ex} data-d="0.1" aria-label="Più">+</button></span>${gr(val)}</div>`;
  let h = row('Tu', MEAL_LABEL[m].toLowerCase() + ' di ' + dayName(dk), 'me', it.f || 1);
  h += row('Tua moglie', '', 'partner', fm.partner);
  fm.kids.forEach((k, i) => { h += row('Figlio ' + (i + 1), '', String(i), k); });
  for (const x of lefts) h += row('Avanzo', MEAL_LABEL[x.m].toLowerCase() + ' di ' + dayName(x.dk), 'lo', x.it.f || 1, ` data-id="${x.it.id}"`, ` · <button class="lnk" data-a="plorm" data-id="${x.it.id}">togli</button>`);
  if (!lefts.length) h += `<button class="pw addlo" data-a="pleft"><span class="pwn"><b>+ Avanzo per domani</b><small>pranzo di ${esc(dayName(addD(dk, 1)))}: lo trovi già nel diario</small></span></button>`;
  h += row('In più', 'ospiti, un altro pranzo…', 'extra', it.extra || 0);
  h += `<div class="pw tot"><span class="pwn"><b>Da cucinare</b></span><b class="pwt">${fmt(cookPortions(it), 2)} porzioni</b><span class="pwg t">${it.cw > 0 ? fmt(it.cw) + ' g' : ''}</span></div>`;
  const same = it.cook === 'me' || !it.fam || JSON.stringify(famOf(it)) === JSON.stringify(famOf(null));
  return `<div class="lab">Per chi cucini <small>· porzioni di ognuno</small></div><div class="porzw">${h}</div>
    <label class="cwl">Peso del cotto<span class="cwi"><input id="cwin" type="number" inputmode="numeric" min="0" step="1" placeholder="es. 1000" value="${it.cw > 0 ? it.cw : ''}" aria-label="Peso totale cotto in grammi"><i>g</i></span></label>
    <p class="sub" id="cwhint">${cwHint(it)}</p>
    ${same ? '' : '<div class="row2"><button class="btn ghost sm" data-a="pwdef">Usa queste porzioni di famiglia anche per gli altri piatti</button></div>'}`;
}
/* per un avanzo: quanto pesa il tuo contenitore */
function leftoverNote(it) {
  const s = cookSrc(it); if (!s) return '';
  const f = findPlanItem(s.id); const where = f ? MEAL_LABEL[f.m].toLowerCase() + ' di ' + dayName(f.dk) : 'quando lo cucini';
  const g = plateGrams(it);
  return g ? `<p class="pwbig"><b>${fmt(g)} g</b> nel tuo contenitore <small>(${fmt(it.f || 1, 2)} porzioni, dal cotto pesato a ${esc(where)})</small></p>` : `<p class="sub">Quando cucini (${esc(where)}) pesa tutto il cotto e scrivi il peso nella sua scheda: qui vedrai quanti grammi mettere nel contenitore.</p>`;
}
function pwStep(d) {
  const c = planCtx(); if (!c.it) return; const it = c.it; const st = +d.d; const r2 = x => Math.round(x * 100) / 100;
  if (it.cook === 'me' && d.w !== 'me' && d.w !== 'lo') { it.cook = 'tutti'; it.fam = famZero(); } // aggiungi qualcuno: ora cucini per più persone
  if (d.w === 'me') it.f = Math.max(0.1, r2((it.f || 1) + st));
  else if (d.w === 'lo') { const x = findPlanItem(d.id); if (x) { x.it.f = Math.max(0.1, r2((x.it.f || 1) + st)); x.it.lock = true; } } // toccato da te: "rifai" non lo cambia più
  else if (d.w === 'extra') it.extra = Math.max(0, r2((it.extra || 0) + st));
  else {
    const fm = it.fam || (it.fam = famOf(it));
    if (d.w === 'partner') fm.partner = Math.max(0, Math.min(2, r2(fm.partner + st))); else fm.kids[+d.w] = Math.max(0, Math.min(2, r2((fm.kids[+d.w] || 0) + st)));
    if (JSON.stringify(famOf(it)) === JSON.stringify(famOf(null))) delete it.fam;
    if (famSum(famOf(it)) === 0 && !it.extra) { it.cook = 'me'; delete it.fam; } // di nuovo solo per te
  }
  if (!it.extra) delete it.extra;
  touch(it); save.plan(); render(); refreshSheet(() => planItemSheet(c.dk, c.m, c.id));
}
function pwDefault() { const c = planCtx(); if (!c.it || !c.it.fam) return; S.settings.family = famOf(c.it); delete c.it.fam; save.settings(); save.plan(); render(); refreshSheet(() => planItemSheet(c.dk, c.m, c.id)); toast('Porzioni di famiglia aggiornate'); }
/* mentre scrivi il peso aggiorno i grammi di ogni piatto senza ridisegnare la scheda */
function cwInput(el) {
  const c = planCtx(); if (!c.it) return; const v = parseFloat(String(el.value).replace(',', '.'));
  if (v > 0) c.it.cw = Math.round(v); else delete c.it.cw; touch(c.it); save.plan();
  const g = gPerPortion(c.it);
  document.querySelectorAll('#sheet .pwg[data-p]').forEach(s => { s.textContent = g && +s.dataset.p > 0 ? fmt(g * +s.dataset.p) + ' g' : ''; });
  const t = $('#sheet .pwg.t'); if (t) t.textContent = c.it.cw ? fmt(c.it.cw) + ' g' : '';
  const hn = $('#cwhint'); if (hn) hn.textContent = cwHint(c.it);
}
/* nel diario: peso del piatto che hai davanti → porzioni */
function diaryGpp(planId) { if (!planId) return 0; const x = findPlanItem(planId); return x ? gPerPortion(cookSrc(x.it)) : 0; }
function plateField(id, gpp, f) { return gpp ? `<label class="cwl">Peso del tuo piatto<span class="cwi"><input id="${id}" type="number" inputmode="numeric" min="0" step="1" value="${Math.round(gpp * f)}" aria-label="Peso del piatto in grammi"><i>g</i></span></label><p class="sub">1 porzione pesa ${fmt(gpp)} g (dal cotto pesato): se il piatto pesa di più o di meno, scrivilo e aggiorno le quantità.</p>` : ''; }
/* dosi da cucinare per le porzioni di questo piatto */
function dosesHtml(it) {
  const r = S.rmap[it.ref]; const por = cookPortions(it); if (!r || !por) return '';
  const sc = por / realServ(r);
  return `<details class="doses"><summary>Dosi per ${fmt(por, 1)} porzioni</summary><ul class="ingl">${(r.ingr || []).map(l => scaledLine(l, sc, r.servings)).join('')}</ul></details>`;
}

/* ===== Diario → dispensa: quello che registri lo tolgo dalla dispensa =====
   Alimenti: una spunta nella pagina dell'alimento (o il pulsante nell'avviso, per l'aggiunta veloce).
   Ricette e pasti: la quantità cucinata viene tolta quando li registri, anche se in dispensa ce n'è solo una parte.
   Ogni volta l'avviso ha "Annulla", che rimette la dispensa com'era. */
function foodTakeLine(f, q) {
  const sv = scanVariant(f.n, f.b);
  return { fid: f.id, vi: sv.vi, q, u: f.u, g: f.u === 'pz' ? (f.pw ? q * f.pw : null) : q, key: sv.p && sv.p.key };
}
function recipeTakeLines(r, portions) {
  const sc = portions / realServ(r); const out = [];
  for (const line of r.ingr || []) {
    const p = NUTRI.parse(line, r.servings); if (p.hdr || p.opt || (p.base && p.q == null)) continue; // sale, olio "q.b.": non li conto
    const vi = variantOf(p); if (!vi) continue;
    out.push({ vi, q: p.q == null ? null : p.q * sc, u: p.u, g: p.g ? p.g * sc : null, key: p.key });
  }
  return out;
}
function mealTakeLines(m, f) { return ((m && m.items) || []).filter(([fid]) => S.fmap[fid]).map(([fid, q]) => foodTakeLine(S.fmap[fid], q * (f || 1))); }
function itemTakeLines(it) {
  if (it.t === 'recipe') { // gli ingredienti della scheda del piatto, per le porzioni cucinate (avanzi compresi)
    if (!S.rmap[it.ref] || !isCookable(it)) return []; const por = cookPortions(it); const out = [];
    for (const L of dishLines(it)) {
      if (L.hdr || L.opt || (L.base && L.q == null)) continue; // sale, olio "q.b.": non li conto
      const vi = L.key ? variantOf(L) : null; const fid = L.fid && L.fid !== 'gen' && S.fmap[L.fid] ? L.fid : null; if (!vi && !fid) continue;
      out.push({ fid, vi, q: L.q == null ? null : L.q * por, u: L.u, g: lineG(L) ? lineG(L) * por : null, key: L.key });
    }
    return out;
  }
  if (it.t === 'meal') return mealTakeLines(S.mmap[it.ref], it.f);
  if (it.t === 'food') { const f = S.fmap[it.ref]; return f ? [foodTakeLine(f, (it.q || f.sv) * (it.f || 1))] : []; }
  return [];
}
/* toglie una riga: prima il prodotto scansionato (stesso alimento), poi la stessa variante; restituisce il nome usato */
function takeLine(l, opened) {
  if (l.fid) { const x = S.pantry.find(y => y.fid === l.fid); if (x && takePantry(y => y.fid === l.fid, l.q, l.u, l.g, l.key, opened)) return x.n; }
  if (!l.vi) return null;
  const res = takeVar(l.vi, l.q, l.u, l.g, l.key); if (!res) return null;
  opened.push(...res.opened); return res.name;
}
/* cosa toglierei, senza toccare la dispensa */
function pantryPreview(lines) {
  const real = S.pantry; S.pantry = clone(real); let fin;
  try { const op = []; for (const l of lines) takeLine(l, op); fin = S.pantry; } finally { S.pantry = real; }
  const after = new Map(fin.map(x => [x.id, x])); const out = [];
  for (const x of real) { const a = after.get(x.id); if (!a) out.push({ x, took: x.q, gone: true }); else if (x.q != null && a.q != null && x.q - a.q > 0.0001) out.push({ x, took: x.q - a.q, left: a.q }); }
  return out;
}
function pantryApply(lines) {
  const before = clone(S.pantry); const opened = [], used = [];
  for (const l of lines) { const n = takeLine(l, opened); if (n && !used.includes(n)) used.push(n); }
  if (!used.length) return null;
  save.pantry(); return { before, used, opened };
}
function pantryUndo(res) { return { label: 'Annulla', fn: () => { S.pantry = res.before; save.pantry(); render(); toast('Dispensa come prima'); } }; }
function pantryToast(prefix, res) { toast(`${prefix ? prefix + ' · ' : ''}tolto dalla dispensa: ${res.used.slice(0, 3).join(', ').toLowerCase()}${res.used.length > 3 ? '…' : ''}`, pantryUndo(res)); }
const panQ = (q, u) => q == null ? '' : u === 'pz' ? fmt(q, 1) : fmt(q) + ' ' + (u || 'g');
function previewText(list, max = 4) {
  const t = list.slice(0, max).map(({ x, took, gone, left }) => `${x.n}: ${gone ? (took != null ? panQ(took, x.u) + ', la finisci' : 'la finisci') : panQ(took, x.u) + ' (restano ' + panQ(left, x.u) + ')'}`);
  return t.join(' · ') + (list.length > max ? ` · e altri ${list.length - max}` : '');
}
/* pagina dell'alimento: la spunta */
function foodPanHtml(p, f, q) {
  if (p.eid || p.target === 'plan' || p.target === 'meal' || p.target === 'pantry') return '';
  const nd = (p.days || [p.k]).length; const prev = pantryPreview([foodTakeLine(f, q * nd)]); if (!prev.length) return '';
  if (p.pan == null) p.pan = true;
  return `<label class="panchk"><input type="checkbox" id="fdpan" ${p.pan ? 'checked' : ''}><span><b>Togli dalla dispensa</b><small>${esc(previewText(prev))}</small></span></label>`;
}
/* foglio di ricetta o pasto salvato: quanto togliere */
function psPanOpts(o) {
  if (S.ps.kind === 'meal') return [['no', 'No'], ['me', 'Sì']];
  const fam = famSum(famOf(null)); return [['no', 'Niente'], ['me', 'La tua porzione'], ['tutti', `Per tutti · ${fmt(S.ps.f + fam, 1)}`], ['lo', `+ pranzo dopo · ${fmt(S.ps.f + fam + 1, 1)}`]];
}
function psPanLines() {
  const ps = S.ps; if (!ps || ps.pan === 'no') return [];
  if (ps.kind === 'meal') return mealTakeLines(S.mmap[ps.id], ps.f);
  const r = S.rmap[ps.id]; if (!r) return [];
  const fam = famSum(famOf(null)); const por = ps.pan === 'me' ? ps.f : ps.pan === 'lo' ? ps.f + fam + 1 : ps.f + fam;
  return recipeTakeLines(r, por);
}
function psPanHtml() {
  const ps = S.ps; if (!ps || ps.target === 'plan' || ps.kind === 'recipe') return ''; // le ricette: "Cucinato" nella scheda del piatto
  const o = ps.kind === 'recipe' ? S.rmap[ps.id] : S.mmap[ps.id]; if (!o) return '';
  if (ps.pan == null) { // per tutti se è un piatto principale a pranzo o cena, come nel piano
    const all = ps.kind === 'recipe' ? recipeTakeLines(o, ps.f + famSum(famOf(null)) + 1) : mealTakeLines(o, ps.f);
    if (!pantryPreview(all).length) { ps.pan = 'none'; return ''; }
    ps.pan = ps.kind === 'meal' ? 'me' : isMainDish(o) && (ps.m === 'pranzo' || ps.m === 'cena') ? 'tutti' : 'me';
  }
  if (ps.pan === 'none') return '';
  const prev = ps.pan === 'no' ? [] : pantryPreview(psPanLines());
  return `<div class="pansec"><div class="lab">Togli dalla dispensa</div><div class="chips">${psPanOpts(o).map(([k, l]) => `<button class="chip sm${ps.pan === k ? ' on' : ''}" data-a="pspan" data-v="${k}">${esc(l)}</button>`).join('')}</div>
    <p class="sub">${ps.pan === 'no' ? 'La dispensa resta com\'è.' : prev.length ? esc(previewText(prev, 6)) : 'Con queste dosi in dispensa non c\'è niente da togliere.'}</p></div>`;
}
/* avviso dopo un'aggiunta veloce: un tocco per togliere dalla dispensa */
function offerPantry(msg, lines) {
  const prev = lines.length ? pantryPreview(lines) : []; if (!prev.length) { toast(msg); return; }
  toast(`${msg} · in dispensa: ${prev.slice(0, 2).map(y => y.x.n.toLowerCase()).join(', ')}${prev.length > 2 ? '…' : ''}`, { label: 'Togli', fn: () => { const res = pantryApply(lines); if (res) { render(); pantryToast('', res); } } });
}
function entriesTakeLines(list) { return list.filter(e => e.kind === 'food' && !e.grp && S.fmap[e.ref]).map(e => foodTakeLine(S.fmap[e.ref], e.q)); }

/* ===== Valori nutrizionali verificati (1.6.2): ricette ricalcolate dagli ingredienti con le tabelle CREA =====
   Le ricette stimate dagli ingredienti si ricalcolano sempre. Quelle con i valori del sito o del database passano al calcolo
   quando riconosco quasi tutti gli ingredienti (85%); il valore del sito resta visibile per confronto. I valori inseriti da te non cambiano. */
const NUT_V = 2;
function migrateNut() {
  if ((S.settings.nutV || 1) >= NUT_V) return 0;
  let n = 0;
  for (const r of S.recipes) {
    const o = r.nut; if (o && /inserit|diario/i.test(o.src || '')) continue;
    const a = NUTRI.analyze(r.ingr || [], r.servings || 4); if (!(a.m[0] > 0)) continue;
    const est = !o || r.nutAuto || /^Ingredienti/.test(o.src || '');
    if (!est && a.cov < 0.85) continue; // valori del sito: li tengo se non riconosco quasi tutti gli ingredienti
    if (o && !est) r.nut = Object.assign({}, o, { site: { k: Math.round(o.k || 0), src: o.src } });
    r.nutAuto = true; prepRecipe(r); n++;
  }
  // gli alimenti "valori medi" usati nel diario per ingredienti prendono i valori nuovi
  for (const f of S.foods) if (f.src === 'nutri' && !/\(lordo\)/.test(f.n)) {
    const p = NUTRI.parse((f.u === 'pz' ? '1 ' : '100 g ') + f.n, 4); if (!p.key || !(p.g > 0) || !p.m) continue;
    const base = f.u === 'pz' ? 1 : p.g / 100;
    f.per = Object.assign({}, f.per, { k: r1(p.m[0] / base), P: r1(p.m[1] / base), C: r1(p.m[2] / base), F: r1(p.m[3] / base) });
  }
  S.settings.nutV = NUT_V; save.settings(); save.foods(); if (n) save.recipes();
  return n;
}
function nutSrcText(nut) {
  if (!nut) return '';
  const s = /^Ingredienti/.test(nut.src || '') ? 'calcolati dagli ingredienti con le tabelle CREA' : nut.src === 'RecipeKeeper' ? 'indicati dal sito della ricetta' : nut.src === 'Database' ? 'presi dal database' : 'da ' + String(nut.src || '').toLowerCase();
  return s + (nut.site && nut.site.k ? ` (il sito indicava ${fmt(nut.site.k)} cal a porzione della ricetta)` : '');
}

/* ===== 1.7 · Un solo diario: i piatti del piano sono già nel diario del giorno e contano come mangiati =====
   La scheda del piatto aperta dal diario fa fede per spesa e dispensa: ingredienti per 1 porzione
   (valgono solo per quel giorno, o anche per la ricetta con la spunta), per chi cucini (con l'avanzo per il
   giorno dopo, che resta collegato), tempi, peso del cotto e la spunta "Cucinato". */
const isActive = it => !!it && !it.done && !it.skip;
function activeItems(k, m) { return ((S.plan[k] || {})[m] || []).filter(isActive); }
const isCookable = it => !!it && it.t === 'recipe' && (it.cook === 'tutti' || it.cook === 'me');
const touch = it => { it.lock = true; };
const delMeal = m => m === 'pranzo' ? 'del pranzo' : m === 'snack' ? 'dello snack' : 'della ' + MEAL_LABEL[m].toLowerCase();

/* ---------- righe di ingrediente per 1 tua porzione ---------- */
const DL_CACHE = new Map();
function scaleP(p, s) { const o = Object.assign({}, p); if (o.q != null) o.q *= s; o.g = (o.g || 0) * s; if (o.m) o.m = o.m.map(x => x * s); return o; }
function recipeLines(r) {
  if (!r) return [];
  const sv = r.servings || 4, rs = realServ(r); const sig = (r.ingr || []).join('\n') + '|' + sv + '|' + rs;
  const c = DL_CACHE.get(r.id); if (c && c.sig === sig) return c.v;
  const v = (r.ingr || []).map(l => { const p = NUTRI.parse(l, sv); return p.hdr ? { t: p.t || l, hdr: true } : scaleP(p, 1 / rs); });
  DL_CACHE.set(r.id, { sig, v }); return v;
}
/* le righe del piatto: quelle cambiate per quel giorno, altrimenti quelle della ricetta (che segue le modifiche alla ricetta) */
function dishLines(it) { const src = it && it.cook === 'avanzo' && it.src ? (findPlanItem(it.src) || {}).it : null; const x = src || it; return x.ing || recipeLines(S.rmap[x.ref]); }
const LK = new WeakMap();
function lineKey(L) { let k = LK.get(L); if (k === undefined) { k = ingKey(L, L.key ? variantOf(L) : null); LK.set(L, k); } return k; }
/* prodotto di una riga: quello scelto per il piatto, altrimenti quello che hai scelto per l'ingrediente */
function lineProd(L) {
  if (L.hdr) return null;
  if (L.fid) return L.fid === 'gen' ? null : S.fmap[L.fid] || null;
  const M = S.settings.ingMap; if (!M) return null; const id = M[lineKey(L)];
  return id && id !== 'gen' ? S.fmap[id] || null : null;
}
const lineG = L => L.g || ((L.u === 'g' || L.u === 'ml') && L.q ? L.q : 0);
function lineM(L) { const o = V0(); if (L.hdr || !L.m) return o; o.k = L.m[0]; o.P = L.m[1]; o.C = L.m[2]; o.F = L.m[3]; return o; }
function lineVals(L) {
  if (L.hdr) return V0(); const f = lineProd(L);
  if (f && f.per) { const q = qtyFor(f, lineG(L), L.u === 'pz' ? L.q : null); if (q) return foodVals(f, q); }
  return lineM(L);
}
function hasIngMap() { const M = S.settings.ingMap; return !!M && Object.keys(M).length > 0; }
/* valori di 1 tua porzione del piatto: quelli della ricetta, più la differenza fatta dagli ingredienti cambiati o dai prodotti veri */
function dishPV(it) {
  if (!it) return V0();
  if (it.pv) return Object.assign(V0(), it.pv);
  const r = S.rmap[it.ref]; if (!r) return V0();
  if (!it.ing && !hasIngMap()) return recipeVals(r, 1);
  const base = recipeLines(r), cur = it.ing || base;
  const sc = V0(); for (const L of cur) vadd(sc, lineVals(L));
  if (!r.nut) return sc;
  const sb = V0(); for (const L of base) vadd(sb, lineM(L));
  const o = recipeVals(r, 1); vadd(o, sc); vadd(o, sb, -1); for (const x in o) o[x] = Math.max(0, o[x]); return o;
}
function dishMat(it) { if (!it.ing) it.ing = clone(recipeLines(S.rmap[it.ref])); delete it.ingFz; return it.ing; }
function dishSetQ(L, q) {
  if (L.q != null && L.q > 0) { const s = q / L.q; L.q = q; L.g = (L.g || 0) * s; if (L.m) L.m = L.m.map(x => x * s); }
  else if (L.g > 0) { const s = q / L.g; L.q = q; L.u = 'g'; L.g = q; if (L.m) L.m = L.m.map(x => x * s); L.qb = false; }
  else { const p = NUTRI.parse(q + ' g ' + (L.n || ''), 1); Object.assign(L, { q, u: 'g', g: p.g || q, m: p.m || null, key: L.key || p.key || null, qb: false }); }
  L.ch = true; LK.delete(L);
}
/* quantità in grammi: la riga diventa "N g ingrediente" (valori e prodotti a codice a barre restano coerenti) */
function dishSetG(L, g) {
  const G = lineG(L); if (!(G > 0)) { dishSetQ(L, g); return; }
  const s = g / G; if (L.m) L.m = L.m.map(x => x * s); L.g = g; L.q = g; L.u = 'g'; L.qb = false; L.ch = true; LK.delete(L);
}
/* testo di una riga per la ricetta (dosi per tutta la ricetta) */
function lineText(L, rs) {
  if (L.hdr) return L.t;
  if (!L.ch && !L.add && L.t) return L.t;
  const n = String(L.n || L.key || '').toLowerCase();
  if (L.q == null) return n + ' q.b.';
  const q = L.q * rs; const qs = L.u === 'g' || L.u === 'ml' ? String(Math.max(1, Math.round(q))) : String(Math.round(q * 100) / 100).replace('.', ',');
  const u = { g: 'g', ml: 'ml', pz: '', cucchiaio: q > 1 ? 'cucchiai di' : 'cucchiaio di', cucchiaino: q > 1 ? 'cucchiaini di' : 'cucchiaino di', confezione: q > 1 ? 'confezioni di' : 'confezione di' }[L.u];
  return `${qs} ${u == null ? (L.u || '') : u} ${n}`.replace(/\s+/g, ' ').trim();
}
/* con la spunta accesa le modifiche vanno anche nella ricetta del ricettario */
function dishSync(it) {
  const r = S.rmap[it.ref]; if (!r || !it.ing) return;
  const rs = realServ(r); r.ingr = it.ing.map(L => lineText(L, rs));
  r.svMe = rs; // le dosi restano quelle della tua porzione
  if (r.nut) r.nutAuto = true; prepRecipe(r); if (r.origin === 'core') r.edited = true; r.updated = today(); save.recipes();
  const nl = clone(recipeLines(r)); nl.forEach((L, j) => { const o = it.ing[j]; if (o && o.fid) L.fid = o.fid; }); it.ing = nl;
}
function dishAfterEdit(it) { touch(it); if (it.syncRec) dishSync(it); save.plan(); }

/* ---------- dispensa: Cucinato e "Togli dalla dispensa", sempre reversibili ---------- */
function pantryDiff(before) {
  const now = new Map(S.pantry.map(x => [x.id, x])); const out = [];
  for (const x of before) { const a = now.get(x.id); if (!a) { out.push({ x }); continue; } const dq = x.q != null && a.q != null ? x.q - a.q : 0; const op = !x.opened && a.opened ? 1 : 0; if (dq > 1e-4 || op) out.push({ id: x.id, q: dq > 1e-4 ? dq : 0, op }); }
  return out;
}
function pantryRestore(list) {
  for (const d of list || []) { if (d.x) { if (!S.pantry.some(y => y.id === d.x.id)) S.pantry.push(d.x); continue; } const a = S.pantry.find(y => y.id === d.id); if (!a) continue; if (a.q != null && d.q) a.q += d.q; if (d.op) delete a.opened; }
  save.pantry();
}
function dishCook(it, on) {
  if (on && !it.cooked) {
    const res = pantryApply(itemTakeLines(it)); it.took = res ? pantryDiff(res.before) : [];
    if (!it.ing) { it.ing = clone(recipeLines(S.rmap[it.ref])); it.ingFz = 1; } // cucinato: non cambia più se modifichi la ricetta
    const pv = dishPV(it); it.pv = { k: r1(pv.k), P: r1(pv.P), C: r1(pv.C), F: r1(pv.F), fi: 0, su: 0, na: 0 };
    it.cooked = today(); save.plan(); return res;
  }
  if (!on && it.cooked) { pantryRestore(it.took); delete it.cooked; delete it.took; delete it.pv; if (it.ingFz) { delete it.ing; delete it.ingFz; } save.plan(); }
  return null;
}
function itemPan(it, on) {
  if (on && !it.pan) { const res = pantryApply(itemTakeLines(it)); it.pan = 1; it.took = res ? pantryDiff(res.before) : []; save.plan(); return res; }
  if (!on && it.pan) { pantryRestore(it.took); delete it.pan; delete it.took; save.plan(); }
  return null;
}

/* ---------- copiare, spostare, eliminare un piatto ---------- */
function dishCopy(it, toK) {
  const c = clone(it); c.id = 'p' + uid(); if (c.ingFz) delete c.ing;
  for (const k of ['done', 'logId', 'src', 'leftover', 'cooked', 'took', 'pv', 'ingFz', 'pan', 'skip', 'auto', 'syncRec']) delete c[k];
  if (c.cook === 'avanzo') { c.cook = 'me'; const s = findPlanItem(it.src); if (s && s.it.ing && !s.it.ingFz) c.ing = clone(s.it.ing); }
  c.lock = true; if (toK < today() && isCookable(c)) c.cooked = toK; // copiato su un giorno passato: era già cucinato
  return c;
}
function dishMove(dk, m, id, toK, toM, copy) {
  const d = planDay(dk); const it = (d[m] || []).find(x => x.id === id); if (!it) return null;
  if (copy) { const c = dishCopy(it, toK); planDay(toK)[toM].push(c); return c; }
  const delta = dayDiff(dk, toK); const lo = delta ? leftoversOf(id) : [];
  d[m] = d[m].filter(x => x !== it); planDay(toK)[toM].push(it); touch(it);
  for (const x of lo) { S.plan[x.dk][x.m] = S.plan[x.dk][x.m].filter(y => y !== x.it); planDay(addD(x.dk, delta))[x.m].push(x.it); }
  return it;
}
function dishDelete(dk, m, id, mode) {
  const d = planDay(dk); const it = (d[m] || []).find(x => x.id === id); if (!it) return;
  const lo = leftoversOf(id).filter(x => !x.it.skip);
  if (lo.length && !mode) {
    S.delCtx = { dk, m, id };
    sheet(`<h3>Elimino ${esc(itemName(it).toLowerCase())}?</h3><p class="sub">Ha un avanzo collegato: ${esc(lo.map(x => MEAL_LABEL[x.m].toLowerCase() + ' di ' + relDay(x.dk).toLowerCase()).join(', '))}.</p>
      <div class="menu"><button class="danger" data-a="pdelok" data-v="all">Elimina anche l'avanzo</button><button data-a="pdelok" data-v="keep">Tieni l'avanzo come piatto a sé</button><button data-a="${S.rmBack ? 'rmopen' : 'closesheet'}">Annulla</button></div>`);
    return;
  }
  if (it.auto && it.t === 'recipe' && it.cook !== 'avanzo') noteStat('rej', it.ref);
  const snap = clone(S.plan), psnap = clone(S.pantry);
  if (it.cooked) dishCook(it, false); if (it.pan) itemPan(it, false);
  d[m] = d[m].filter(x => x !== it);
  for (const x of lo) { if (mode === 'keep') { x.it.cook = 'me'; delete x.it.src; if (it.ing && !it.ingFz) x.it.ing = clone(it.ing); } else S.plan[x.dk][x.m] = S.plan[x.dk][x.m].filter(y => y !== x.it); }
  save.plan(); S.delCtx = null;
  const back = S.rmBack; S.rmBack = false;
  if (back && pendingCook().length) reminderSheet(); else closeSheet();
  render();
  toast(lo.length && mode !== 'keep' ? 'Eliminato, con il suo avanzo' : 'Eliminato dal diario', { label: 'Annulla', fn: () => { S.plan = snap; S.pantry = psnap; save.plan(); save.pantry(); render(); } });
}
/* avanzo per il giorno dopo: va nel diario del pranzo di domani, collegato a questo piatto */
function leftoverAdd(c, how) {
  const nk = addD(c.dk, 1); const occ = activeItems(nk, 'pranzo');
  if (occ.length && !how) {
    S.loCtx = { dk: c.dk, m: c.m, id: c.id };
    sheet(`<h3>Domani a pranzo c'è già qualcosa</h3><p class="sub">${esc(dLong(nk))}: ${esc(occ.map(itemName).join(', '))}.</p>
      <div class="menu"><button data-a="plok" data-v="swap">Metti l'avanzo al suo posto</button><button data-a="plok" data-v="add">Aggiungilo accanto</button><button data-a="plok" data-v="cena">Mettilo a cena</button><button data-a="plok" data-v="no">Annulla</button></div>`);
    return;
  }
  const snap = clone(S.plan); const tm = how === 'cena' ? 'cena' : 'pranzo';
  if (how === 'swap') { const pd = planDay(nk); for (const x of occ) for (const lo of leftoversOf(x.id)) S.plan[lo.dk][lo.m] = S.plan[lo.dk][lo.m].filter(y => y !== lo.it); pd.pranzo = pd.pranzo.filter(x => !occ.includes(x)); }
  planDay(nk)[tm].push(mk('recipe', c.it.ref, 'avanzo', { src: c.it.id, lock: true })); c.it.leftover = 1; touch(c.it); save.plan(); render();
  planItemSheet(c.dk, c.m, c.id);
  toast(`Avanzo nel diario: ${MEAL_LABEL[tm].toLowerCase()} di ${dLabel(nk).toLowerCase()}`, how === 'swap' ? { label: 'Annulla', fn: () => { S.plan = snap; save.plan(); render(); } } : undefined);
}

/* ---------- la scheda del piatto ---------- */
function dishSub(it, k) {
  const p = [];
  if (it.t === 'recipe') {
    if (it.cook === 'avanzo') { const s = findPlanItem(it.src); p.push(s ? `avanzo di ${MEAL_LABEL[s.m].toLowerCase()} di ${relDay(s.dk).toLowerCase()}` : 'avanzo'); if ((it.f || 1) !== 1) p.push(fmt(it.f, 2) + ' porzioni'); }
    else if (it.cook === 'fuori') p.push('fuori o take away');
    else { const por = cookPortions(it); p.push(por > (it.f || 1) + 0.01 ? 'per ' + fmt(por, 1) + ' porzioni' : 'solo per te'); if ((it.f || 1) !== 1) p.push('la tua ×' + fmt(it.f, 2)); }
    const pg = plateGrams(it); if (pg) p.push('piatto ' + fmt(pg) + ' g');
    if (it.ing && !it.ingFz) p.push('ingredienti cambiati');
  } else if (it.t === 'meal') { p.push('I miei pasti' + ((it.f || 1) !== 1 ? ' ×' + fmt(it.f, 2) : '')); if (it.cook === 'fuori') p.push('fuori'); }
  else if (it.t === 'food') { const f = S.fmap[it.ref]; if (f) p.push((f.b ? f.b + ', ' : '') + qtyText((it.q || f.sv) * (it.f || 1), f.u, f.ul)); }
  else p.push(it.cook === 'fuori' ? 'fuori · stima' : 'stima');
  if (it.pan) p.push('tolto dalla dispensa');
  return p.join(' · ');
}
function dishTag(it, k) {
  if (isCookable(it)) return it.cooked ? `<i class="tag ok">${IC.check}cucinato</i>` : k <= today() ? '<i class="tag">da cucinare</i>' : '';
  if (it.cook === 'avanzo') return '<i class="tag lk">collegato</i>';
  return '';
}
function dishRow(k, m, it) {
  const v = itemVals(it);
  return `<button class="ent dish" data-a="planitem" data-k="${k}" data-m="${m}" data-id="${it.id}"><span class="en">${esc(itemName(it))}<small>${esc(dishSub(it, k))}</small></span>${dishTag(it, k)}<span class="ek">${fmt(v.k)}</span></button>`;
}
const vgrid = v => `<div class="mgrid4"><div><b>${fmt(v.k)}</b><span>cal</span></div><div><b>${fmt(v.C)}</b><span>carbo</span></div><div><b>${fmt(v.F)}</b><span>grassi</span></div><div><b>${fmt(v.P)}</b><span>proteine</span></div></div>`;
const UNIT_SH = { g: 'g', ml: 'ml', pz: 'pz', cucchiaio: 'cucch.', cucchiaino: 'cucchiaino', confezione: 'conf.' };
function qIn(q, u) { if (q == null) return ''; if (u === 'g' || u === 'ml') return q < 10 ? r1(q) : Math.round(q); return Math.round(q * 100) / 100; }
/* sotto la riga: fuori stagione → alternative; oppure "al posto di …" per tornare indietro */
function seasRow(L, i, ro) {
  if (L.orig) return `<div class="dlse">${IC.check} di stagione, al posto di ${esc(String(L.sw || '').toLowerCase())}${ro ? '' : ` · <button class="lnk" data-a="dlunsw" data-i="${i}">rimetti</button>`}</div>`;
  const m = S.pctx ? monthOf(S.pctx.dk) : monthOf(today()); if (!offSeason(L, m)) return '';
  if (L.keep || ro) return `<div class="dlse off">fuori stagione a ${MESI[m - 1]}</div>`;
  return `<div class="dlse off"><button class="seasb" data-a="dlseas" data-i="${i}">Fuori stagione a ${MESI[m - 1]} · scegli un'alternativa</button></div>`;
}
function dishIngHtml(it) {
  const lines = dishLines(it); const por = cookPortions(it) || 1; const all = S.dmode === 'cook'; const sc = all ? por : 1; const ro = !!it.cooked;
  const rows = lines.map((L, i) => {
    if (L.hdr) return `<div class="dlh">${esc(L.t)}</div>`;
    const f = lineProd(L); const v = lineVals(L); const name = L.n || L.key || L.t;
    const info = [f ? f.n + (f.barcode ? ' · codice a barre' : '') : L.key ? 'valori medi (tabelle CREA)' : 'non lo riconosco: tocca per scansionarlo', v.k >= 0.5 ? fmt(v.k * sc) + ' cal' : '', L.ch || L.add ? (L.add ? 'aggiunto' : 'cambiato') : ''].filter(Boolean).join(' · ');
    // in grammi, come le etichette dei prodotti; tocca l'unità per vedere quella della ricetta (2 uova, 1 cucchiaio…)
    const G = lineG(L); const orig = L.q != null && L.u !== 'g'; const useG = G > 0 && !(S.dqu && S.dqu.has(i));
    const unit = useG ? 'g' : L.q == null ? 'g' : (UNIT_SH[L.u] || L.u || '');
    const qv = useG ? qIn(G * sc, 'g') : L.q == null ? '' : qIn(L.q * sc, L.u);
    const hint = useG && orig ? 'ricetta: ' + fmt(qIn(L.q * sc, L.u), 2) + ' ' + (UNIT_SH[L.u] || L.u || '') : useG && L.q == null ? 'q.b., stima' : '';
    const ub = orig && G > 0 ? `<button type="button" class="dlu" data-a="dlu" data-i="${i}" aria-label="Cambia unità di ${esc(name)}">${esc(unit)}</button>` : `<i>${esc(unit)}</i>`;
    return `<div class="dl"><button class="dln" data-a="dlprod" data-i="${i}" ${ro ? 'disabled' : ''}><b>${esc(name)}</b><small>${esc(info)}${hint ? ' · ' + esc(hint) : ''}</small></button>`
      + (ro ? `<span class="dlq">${qv === '' ? 'q.b.' : esc(fmt(qv, 2) + ' ' + unit)}</span>` : `<span class="cwi sm"><input type="number" inputmode="decimal" step="any" min="0" data-dl="${i}" data-dm="${useG ? 'g' : 'q'}" value="${qv}" placeholder="${qv === '' ? 'q.b.' : ''}" aria-label="Quantità di ${esc(name)} in ${esc(unit)}">${ub}</span><button class="dlx" data-a="dlrm" data-i="${i}" aria-label="Togli ${esc(name)}">×</button>`) + '</div>' + seasRow(L, i, ro);
  }).join('');
  return `<div class="lab">Ingredienti <small>· fanno fede per spesa e dispensa</small></div>
    <div class="seg sm dmode"><button class="${all ? '' : 'on'}" data-a="dmode" data-v="one">1 porzione</button><button class="${all ? 'on' : ''}" data-a="dmode" data-v="cook">Da cucinare · ${fmt(por, 1)}</button></div>
    <div class="dls">${rows || '<p class="empty">Nessun ingrediente.</p>'}</div>
    ${ro ? '<p class="sub">Già cucinato: per cambiare gli ingredienti togli prima la spunta Cucinato.</p>' : `<form class="addline" data-f="dladd"><input name="t" placeholder="Aggiungi${all ? '' : ' per 1 porzione'}, es. 30 g pancetta" autocomplete="off" enterkeyhint="done"><button class="ib acc" aria-label="Aggiungi">${IC.plus}</button><button type="button" class="ib acc" data-a="dlscan" aria-label="Aggiungi con il codice a barre">${IC.barcode}</button></form>
    <label class="panchk"><input type="checkbox" id="dlsync" ${it.syncRec ? 'checked' : ''}><span><b>Salva queste modifiche anche nella ricetta</b><small>Spenta: valgono solo per questo giorno. Accesa: cambia anche la ricetta nel ricettario.</small></span></label>
    ${it.ing && !it.ingFz ? '<div class="row2"><button class="btn ghost sm" data-a="dlreset">Torna agli ingredienti della ricetta</button></div>' : ''}`}`;
}
function dishTimesHtml(r) {
  const pr = r.prep != null ? r.prep : r.cook != null ? 0 : (r.min || 30), ck = r.cook || 0;
  const st = (f, v) => `<span class="step sm"><button data-a="dtime" data-f="${f}" data-d="-5" aria-label="Meno 5 minuti">−</button><b>${v}'</b><button data-a="dtime" data-f="${f}" data-d="5" aria-label="Più 5 minuti">+</button></span>`;
  return `<div class="lab">Tempi <small>· li salvo nella ricetta</small></div><div class="porzw"><div class="pw tm"><span class="pwn"><b>Preparazione</b></span>${st('prep', pr)}</div><div class="pw tm"><span class="pwn"><b>Cottura</b></span>${st('cook', ck)}</div></div>`;
}
function dishCookHtml(it) {
  if (it.cooked) return `<button class="btn full okb" data-a="dcook">${IC.check} Cucinato${it.cooked !== true && it.cooked !== today() ? ' · ' + esc(dLabel(it.cooked).toLowerCase()) : ''}</button><p class="sub">Ho tolto gli ingredienti dalla dispensa. Tocca per togliere la spunta e rimetterli.</p>`;
  const prev = pantryPreview(itemTakeLines(it));
  return `<button class="btn full" data-a="dcook">Cucinato</button><p class="sub">${prev.length ? 'Tolgo dalla dispensa: ' + esc(previewText(prev, 5)) : 'In dispensa non c\'è niente da togliere per questo piatto.'}</p>`;
}
function planItemSheet(dk, m, id) {
  const d = planDay(dk); const it = (d[m] || []).find(x => x.id === id); if (!it) { closeSheet(); return; }
  if (!S.pctx || S.pctx.id !== id) S.dqu = null;
  S.pctx = { dk, m, id }; S.dmode = S.dmode || 'one';
  const r = it.t === 'recipe' ? S.rmap[it.ref] : null; const v = itemVals(it); const where = `${esc(dLong(dk))} · ${MEAL_LABEL[m]}`;
  if (it.done) { // registrato con la versione 1.6: le voci sono nel diario
    sheet(`<h3>${esc(itemName(it))}</h3><p class="sub">${where} · registrato nel diario come ingredienti</p>${vgrid(v)}<div class="menu"><button data-a="punlog">Togli dal diario e torna piatto</button>${r ? `<button data-a="recipe" data-id="${esc(r.id)}">Apri la ricetta</button>` : ''}</div>`); return;
  }
  if (it.t === 'recipe' && it.cook === 'avanzo') {
    const s = findPlanItem(it.src);
    if (!s) { it.cook = 'me'; delete it.src; save.plan(); }
    else {
      const sw = delMeal(s.m) + ' di ' + dayName(s.dk);
      sheet(`<h3>${esc(itemName(it))}</h3><p class="sub">${where} · avanzo collegato</p>${vgrid(v)}
        <div class="note">È l'avanzo <b>${esc(sw)}</b>: ${fmt(it.f || 1, 2)} ${(it.f || 1) === 1 ? 'porzione' : 'porzioni'}. La quantità la cambi dalla scheda di quel piatto, in "Per chi cucini": così tornano anche spesa e dispensa.</div>
        ${leftoverNote(it)}
        <div class="menu"><button data-a="psrc">Apri il piatto ${esc(sw)}</button><button data-a="pmove">Sposta su un altro giorno o pasto</button><button class="danger" data-a="pdel">Elimina l'avanzo</button></div>`);
      return;
    }
  }
  if (it.t === 'recipe' && it.cook !== 'fuori') {
    const tag = it.cooked ? '' : '<span class="tag">da cucinare</span>';
    sheet(`<h3>${esc(itemName(it))}</h3><p class="sub">${where}${r ? ' · ' + (r.min || '?') + "'" : ''} ${tag}</p>
      <div class="lab">La tua porzione</div>${vgrid(v)}
      ${portionsBlock(dk, m, it)}
      ${r ? dishIngHtml(it) + dishTimesHtml(r) : '<p class="note">La ricetta non c\'è più.</p>'}
      <div class="lab">Cucinato</div>${dishCookHtml(it)}
      <div class="menu"><button data-a="palt">Cambia piatto</button><button data-a="pmove">Sposta su un altro giorno o pasto</button><button data-a="pcopy">Copia su un altro giorno</button>${r ? `<button data-a="recipe" data-id="${esc(r.id)}">Apri la ricetta</button>` : ''}<button data-a="pcook" data-c="fuori">Non lo cucino: mangio fuori</button><button class="danger" data-a="pdel">Elimina</button></div>`);
    return;
  }
  // pasti salvati, alimenti, stime, pasti fuori
  const prev = (it.t === 'meal' || it.t === 'food') && it.cook !== 'fuori' && !it.pan ? pantryPreview(itemTakeLines(it)) : [];
  const pan = it.t === 'meal' || it.t === 'food' ? `<label class="panchk"><input type="checkbox" id="dishpan" ${it.pan ? 'checked' : ''}><span><b>Togli dalla dispensa</b><small>${it.pan ? 'Tolto. Togli la spunta per rimetterlo.' : prev.length ? esc(previewText(prev)) : 'In dispensa non trovo questi alimenti.'}</small></span></label>` : '';
  sheet(`<h3>${esc(itemName(it))}</h3><p class="sub">${where}${it.cook === 'fuori' ? ' · fuori o take away' : ''}</p>${vgrid(v)}
    <div class="lab">La tua porzione</div><div class="step"><button data-a="pf" data-d="-0.1" aria-label="Meno">−</button><b>×${fmt(it.f || 1, 2)}</b><button data-a="pf" data-d="0.1" aria-label="Più">+</button></div>
    ${it.cook === 'fuori' ? '<p class="sub">Non lo cucini e non va nella lista della spesa.</p>' : pan}
    <div class="menu">${it.cook === 'fuori' ? `<button data-a="palt">Scegli un take away</button>${it.t === 'recipe' ? '<button data-a="pcook" data-c="tutti">Lo cucino io</button>' : ''}` : ''}${it.t === 'meal' && S.mmap[it.ref] ? `<button data-a="mealedit" data-id="${esc(it.ref)}">Modifica il pasto salvato</button>` : ''}<button data-a="pmove">Sposta su un altro giorno o pasto</button><button data-a="pcopy">Copia su un altro giorno</button><button class="danger" data-a="pdel">Elimina</button></div>`);
}
function reDish() { const c = S.pctx; if (!c) return; render(); refreshSheet(() => planItemSheet(c.dk, c.m, c.id)); }
function dishQtyInput(el) {
  const c = planCtx(); if (!c.it || c.it.cooked) return; const v = parseFloat(String(el.value).replace(',', '.')); if (!(v > 0)) return;
  const sc = S.dmode === 'cook' ? (cookPortions(c.it) || 1) : 1; const L = dishMat(c.it)[+el.dataset.dl]; if (!L || L.hdr) return;
  if (el.dataset.dm === 'g') dishSetG(L, v / sc); else dishSetQ(L, v / sc); dishAfterEdit(c.it); reDish();
}
function dishAddLine(txt) {
  const c = planCtx(); if (!c.it || c.it.cooked) return; txt = String(txt || '').trim(); if (!txt) return;
  const p = NUTRI.parse(txt, 1); if (p.hdr) { toast('Scrivi la quantità e l\'ingrediente, es. 30 g pancetta'); return; }
  const sc = S.dmode === 'cook' ? (cookPortions(c.it) || 1) : 1; const L = scaleP(p, 1 / sc); if (!L.g && L.q && (L.u === 'g' || L.u === 'ml')) L.g = L.q; L.add = 1;
  dishMat(c.it).push(L); dishAfterEdit(c.it); reDish(); const i = $('form[data-f="dladd"] input'); if (i) i.focus();
  if (!L.key) toast('Non lo riconosco: tocca la riga per scegliere il prodotto o scansionarlo');
}
function dishProdPick(i) {
  const c = planCtx(); if (!c.it) return; const L = dishLines(c.it)[+i]; if (!L || L.hdr) return; const vi = L.key ? variantOf(L) : null;
  const g = lineG(L); ingPickSheet({ key: lineKey(L), iv: ivOf(vi), name: vi && vi.fmt ? vi.name : L.key || L.n || 'ingrediente', pu: L.u, k100: g && L.m ? L.m[0] / g * 100 : 0, dish: { id: c.id, i: +i } });
}
/* prodotto scelto per una riga del piatto (anche dalla scansione) */
function dishSetProd(c, fid) {
  const x = findPlanItem(c.dish.id); if (!x) return; const L = dishMat(x.it)[c.dish.i];
  if (L) { if (fid) L.fid = fid; else delete L.fid; LK.delete(L); }
  dishAfterEdit(x.it); S.pctx = { dk: x.dk, m: x.m, id: x.it.id };
}
/* nuova riga dal codice a barre: il prodotto con la sua porzione */
async function dishFromBarcode(code) {
  let f = S.foods.find(x => x.barcode === code && x.per && x.per.k > 0);
  if (!f) { scanMsg(`Codice ${code}: cerco su Open Food Facts…`); try { const j = await fetchJSON(`${OFF}/api/v2/product/${code}.json?fields=code,product_name,product_name_it,brands,quantity,serving_size,serving_quantity,nutriments`); if (j && j.status === 1 && j.product) { const nf = offToFood(j.product, code); if (nf && !nf.incomplete) f = ensureFood(nf); } } catch (e) { } }
  stopScan(); pop();
  const c = S.pctx; const x = c && findPlanItem(c.id);
  if (!f || !x) { toast('Non trovo i valori di questo prodotto: aggiungilo da "Aggiungi alimento" e poi sceglilo qui'); return; }
  const sv = scanVariant(f.n, f.b); const q = f.u === 'pz' ? 1 : (f.sv || 100);
  const L = { t: f.n, n: f.n, key: (sv.p && sv.p.key) || null, q, u: f.u === 'pz' ? 'pz' : (f.u || 'g'), g: f.u === 'pz' ? (f.pw ? f.pw : 0) : q, m: null, a: (sv.p && sv.p.a) || foodShelf(f).a, loc: foodShelf(f).loc, d: foodShelf(f).d, fid: f.id, add: 1 };
  dishMat(x.it).push(L); dishAfterEdit(x.it); render(); planItemSheet(x.dk, x.m, x.it.id); toast(f.n + ' aggiunto: correggi la quantità');
}

/* ===== 1.7 · Promemoria del mattino, passaggio dalla 1.6, ricette da foto ===== */
/* piatti dei giorni scorsi (ultima settimana) ancora senza la spunta Cucinato */
function pendingCook() {
  const out = []; const t0 = today();
  for (let i = 7; i >= 1; i--) { const dk = addD(t0, -i); for (const [m] of MEALS) for (const it of activeItems(dk, m)) if (isCookable(it) && !it.cooked) out.push({ dk, m, it }); }
  return out;
}
function reminderSheet() {
  const list = pendingCook(); S.rmBack = false; if (!list.length) { closeSheet(); render(); return; }
  sheet(`<h3>Hai cucinato?</h3><p class="sub">${list.length === 1 ? 'Questo piatto è' : 'Questi piatti sono'} nel diario ma senza la spunta Cucinato. Spuntali per aggiornare la dispensa; se non li hai cucinati, spostali o eliminali.</p>
    <div class="rmd">${list.map(x => `<div class="rmi"><span><b>${esc(itemName(x.it))}</b><small>${esc(MEAL_LABEL[x.m] + ' di ' + relDay(x.dk).toLowerCase() + ' · per ' + fmt(cookPortions(x.it), 1) + ' porzioni')}</small></span>
      <div class="rmb"><button class="chip sm on" data-a="rmcook" data-k="${x.dk}" data-m="${x.m}" data-id="${x.it.id}">Cucinato</button><button class="chip sm" data-a="rmmove" data-k="${x.dk}" data-m="${x.m}" data-id="${x.it.id}">Sposta</button><button class="chip sm" data-a="rmdel" data-k="${x.dk}" data-m="${x.m}" data-id="${x.it.id}">Elimina</button></div></div>`).join('')}</div>
    <div class="row2"><button class="btn" data-a="rmall">Tutto cucinato</button><button class="btn ghost" data-a="rmlater">Più tardi</button></div>`);
}
function rmCook(d) { const x = findPlanItem(d.id); if (!x) return; const res = dishCook(x.it, true); render(); reminderSheet(); toast(itemName(x.it) + (res ? ': dispensa aggiornata' : ': cucinato')); }
function rmAll() { const list = pendingCook(); let n = 0; for (const x of list) { if (dishCook(x.it, true)) n++; } closeSheet(); render(); toast(`${list.length} ${list.length === 1 ? 'piatto cucinato' : 'piatti cucinati'}${n ? ', dispensa aggiornata' : ''}`); }

/* ---------- dalla 1.6 alla 1.7, una volta sola, senza cambiare il passato ---------- */
function migrate17() {
  if (S.settings.v17) return false;
  const t0 = today();
  for (const dk in S.plan) for (const [m] of MEALS) for (const it of S.plan[dk][m] || []) {
    if (it.done) continue;
    if (dk < t0) it.skip = 1; // non registrato nella 1.6: resta fuori dal diario, come prima
  }
  const fix = sc => { for (const d in sc || {}) for (const m in sc[d] || {}) if (sc[d][m] === 'avanzo') sc[d][m] = 15; };
  fix(S.settings.schedule); for (const wk in S.weeks) fix((S.weeks[wk] || {}).sched);
  S.settings.v17 = t0; save.settings(); save.plan(); save.weeks();
  return true;
}

/* ---------- nuova ricetta da foto: il testo lo legge il telefono (Tesseract), poi lo controlli ---------- */
const OCR_JS = 'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js';
const OCR_WORKER = 'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/worker.min.js';
const OCR_CORE = 'https://cdn.jsdelivr.net/npm/tesseract.js-core@7.0.0';
const OCR_LANG = 'https://cdn.jsdelivr.net/npm/@tesseract.js-data/ita@1.0.0/4.0.0_best_int';
function ocrStatus(m) {
  const st = { 'loading tesseract core': 'Preparo il lettore…', 'initializing tesseract': 'Preparo il lettore…', 'loading language traineddata': 'Carico l\'italiano…', 'initializing api': 'Quasi pronto…', 'recognizing text': 'Leggo il testo' }[m.status] || 'Lavoro…';
  return m.status === 'recognizing text' || m.status === 'loading language traineddata' ? st + (m.progress ? ' ' + Math.round(m.progress * 100) + '%' : '') : st;
}
function ocrClean(t) {
  return String(t || '').replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n')
    .split('\n').map(l => l.replace(/^[•·*‣◦-]\s*/, '• ')).join('\n').trim();
}
async function importPhoto(file) {
  closeSheet();
  sheet(`<h3>Ricetta da foto</h3><div class="boot sm"><div class="spin"></div><p id="ocrmsg">Preparo la foto…</p></div><p class="sub">Il testo lo legge il telefono: la foto non viene mandata a nessuno. La prima volta scarico il lettore (circa 4,5 MB), poi funziona anche senza connessione.</p>`);
  let w = null;
  try {
    S.ocrImg = await resizeImage(file);
    const big = await resizeImage(file, 2200, 0.92);
    const msg = t => { const e = $('#ocrmsg'); if (e) e.textContent = t; };
    msg('Preparo il lettore…');
    if (!window.Tesseract) await loadScript(OCR_JS);
    const mk = window.Tesseract.createWorker('ita', 1, { workerPath: OCR_WORKER, corePath: OCR_CORE, langPath: OCR_LANG, logger: m => msg(ocrStatus(m)) });
    w = await Promise.race([mk, new Promise((_, no) => setTimeout(() => no(new Error('lettore non scaricato')), 120000))]);
    const res = await w.recognize(big);
    const text = ocrClean(res && res.data && res.data.text);
    if (text.replace(/\W/g, '').length < 20) { sheet(`<h3>Ricetta da foto</h3><div class="note">Non riesco a leggere abbastanza testo. Prova con più luce e la pagina dritta, oppure copia il testo con Google Lens e usa "Incolla il testo di una ricetta".</div><div class="menu"><button data-a="pasterec">Incolla il testo di una ricetta</button></div>`); return; }
    sheet(`<h3>Ricetta da foto</h3><p class="sub">Ecco il testo letto. Controllalo e correggi quello che serve: la prima riga è il titolo, poi ingredienti e preparazione. La foto diventa l'immagine della ricetta.</p><textarea id="pastetxt" rows="14">${esc(text.slice(0, 20000))}</textarea><div class="row2"><button class="btn" data-a="pasteok">Continua</button></div>`);
  } catch (e) {
    console.error(e);
    sheet(`<h3>Ricetta da foto</h3><div class="note">Non sono riuscito a leggere la foto${navigator.onLine === false ? ': la prima volta serve la connessione per scaricare il lettore' : ''}. In alternativa copia il testo con Google Lens e incollalo.</div><div class="menu"><button data-a="pasterec">Incolla il testo di una ricetta</button></div>`);
  } finally { if (w) try { await w.terminate(); } catch (e) { } }
}

/* ===== Progresso: come "Nutrizione" di MyFitnessPal (calorie, nutrienti, macro; giorno o settimana) ===== */
const MEAL_COL = { colazione: 'var(--m1)', pranzo: 'var(--m2)', cena: 'var(--m3)', snack: 'var(--m4)' };
const MAC = [['C', 'Carboidrati', 'var(--carb)', 4], ['F', 'Grassi', 'var(--fat)', 9], ['P', 'Proteine', 'var(--prot)', 4]];
/* nei progressi contano i giorni fino a oggi: diario e piatti del piano (che contano come mangiati) */
function mealTotals(k) { const d = S.days[k]; const o = {}; const fut = k > today(); for (const [m] of MEALS) { o[m] = V0(); if (fut) continue; for (const e of (d && d[m]) || []) vadd(o[m], e.v); for (const it of activeItems(k, m)) vadd(o[m], itemVals(it)); } return o; }
const progT = k => k > today() ? V0() : dayTotals(k);
function niceStep(max) { for (const s of [5, 10, 20, 25, 50, 100, 250, 500, 1000, 2500, 5000]) if (max / s <= 4) return s; return 10000; }
function barsSVG(cols, opt) {
  const W = 340, H = opt.h || 190, L = 36, B = 32, T = 8, n = cols.length, slot = (W - L) / n, bw = Math.min(26, slot * 0.62);
  const top = Math.max(1, ...cols.map(c => Math.max(c.segs.reduce((a, s) => a + s[0], 0), c.goal || 0)));
  const step = opt.max ? opt.step : niceStep(top * 1.05); const max = opt.max || Math.ceil(top * 1.05 / step) * step;
  const y = v => T + (H - T - B) * (1 - Math.min(v, max) / max);
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opt.label)}">`;
  for (let t = 0; t <= max + 0.001; t += step) s += `<line x1="${L}" x2="${W}" y1="${r1(y(t))}" y2="${r1(y(t))}" class="${t === 0 ? 'base' : 'grid'}"/><text x="${L - 6}" y="${r1(y(t) + 3.5)}" class="ax" text-anchor="end">${opt.tick ? opt.tick(t) : fmt(t)}</text>`;
  cols.forEach((c, i) => {
    const cx = L + slot * i + slot / 2, x = r1(cx - bw / 2); const segs = c.segs.filter(z => z[0] > 0); let acc = 0;
    segs.forEach(([v, col], j) => {
      const y0 = y(acc), y1 = y(acc + v); acc += v; const h = Math.max(0, y0 - y1 - (j > 0 ? 2 : 0));
      if (h <= 0) return;
      if (j === segs.length - 1) { const rr = Math.min(4, h, bw / 2); s += `<path d="M${x},${r1(y1 + h)}V${r1(y1 + rr)}Q${x},${r1(y1)} ${r1(+x + rr)},${r1(y1)}H${r1(+x + bw - rr)}Q${r1(+x + bw)},${r1(y1)} ${r1(+x + bw)},${r1(y1 + rr)}V${r1(y1 + h)}Z" fill="${col}"/>`; }
      else s += `<rect x="${x}" y="${r1(y1)}" width="${r1(bw)}" height="${r1(h)}" fill="${col}"/>`;
    });
    if (c.goal) s += `<line x1="${r1(cx - slot * 0.44)}" x2="${r1(cx + slot * 0.44)}" y1="${r1(y(c.goal))}" y2="${r1(y(c.goal))}" class="goal"/>`;
    s += `<text x="${r1(cx)}" y="${H - B + 14}" class="xl${c.on ? ' on' : ''}" text-anchor="middle">${esc(c.lab)}</text>${c.sub != null ? `<text x="${r1(cx)}" y="${H - B + 27}" class="xs${c.on ? ' on' : ''}" text-anchor="middle">${esc(c.sub)}</text>` : ''}`;
    if (opt.act) s += `<rect class="hit" x="${r1(L + slot * i)}" y="0" width="${r1(slot)}" height="${H}" data-a="${opt.act}" data-i="${i}"><title>${esc(c.title || c.lab)}</title></rect>`;
  });
  return s + '</svg>';
}
function legend(items) { return `<div class="legend">${items.map(([l, c, v]) => `<span><i style="background:${c}"></i>${esc(l)}${v != null ? ` <b>${esc(v)}</b>` : ''}</span>`).join('')}</div>`; }
function topFoods(keys, x, n = 6) {
  const o = {};
  for (const k of keys) { const d = S.days[k]; if (!d) continue; for (const [m] of MEALS) for (const e of d[m] || []) { const a = o[e.n] || (o[e.n] = { n: e.n, v: 0, c: 0 }); a.v += e.v[x] || 0; a.c++; } }
  return Object.values(o).filter(a => a.v > 0).sort((a, b) => b.v - a.v).slice(0, n);
}
function topList(keys, x, unit, title) {
  const t = topFoods(keys, x); if (!t.length) return '';
  return `<section class="card"><div class="lab">${esc(title)}</div><div class="tl">${t.map(a => `<div><span>${esc(a.n)}${a.c > 1 ? ` <small>×${a.c}</small>` : ''}</span><b>${fmt(a.v)}${unit}</b></div>`).join('')}</div></section>`;
}
function weekKeys(wk) { return [0, 1, 2, 3, 4, 5, 6].map(i => addD(wk, i)); }

function viewProgresso() {
  const tab = S.progTab, mode = S.progMode;
  let h = `<div class="pg-h tab"><h1>Progresso</h1><span class="sp"></span></div><div class="wrap prog">
  <div class="tabs3">${[['calorie', 'Calorie'], ['nutrienti', 'Nutrienti'], ['macro', 'Macro'], ['porzioni', 'Porzioni']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-a="progtab" data-t="${k}">${l}</button>`).join('')}</div>
  <div class="pnav"><div class="seg sm">${[['giorno', 'Giorno'], ['settimana', 'Settimana']].map(([k, l]) => `<button class="${mode === k ? 'on' : ''}" data-a="progmode" data-m="${k}">${l}</button>`).join('')}</div>
  <div class="wknav"><button class="ib" data-a="prognav" data-d="-1" aria-label="Precedente">${IC.chevL}</button><b>${esc(mode === 'giorno' ? dLabel(S.progDay || S.day) : wkLabel(S.progWk))}</b><button class="ib" data-a="prognav" data-d="1" aria-label="Successivo">${IC.chev}</button></div></div>`;
  h += mode === 'giorno' ? progDay(tab, S.progDay || S.day) : progWeek(tab, S.progWk);
  return h + '</div>';
}
function progWeek(tab, wk) {
  const keys = weekKeys(wk); const logged = keys.filter(dayHas); const sel = S.progSel != null ? S.progSel : null;
  if (tab === 'porzioni') { const { reg, plan } = weekPortions(wk); return portionsCard(reg, plan, 7, 'Porzioni della settimana', wk <= today() && today() <= addD(wk, 6) ? 'Quelle registrate nel diario e quelle che restano nel piano fino a domenica.' : ''); }
  if (!logged.length) return `<div class="card emptyc"><h2>Nessun pasto registrato</h2><p class="sub">In questa settimana non ci sono pasti nel diario.</p></div>`;
  const tot = V0(), goal = V0(); for (const k of keys) { if (!dayHas(k)) continue; vadd(tot, progT(k)); vadd(goal, goalFor(k)); }
  const nd = logged.length, avg = vmul(tot, 1 / nd), avgG = vmul(goal, 1 / nd);
  let h = '';
  if (tab === 'calorie') {
    const cols = keys.map((k, i) => { const mt = mealTotals(k); const d = k2d(k); return { lab: GG[d.getDay()].slice(0, 3), sub: d.getDate(), segs: MEALS.map(([m]) => [mt[m].k, MEAL_COL[m]]), goal: goalFor(k).k, on: sel === i, title: dLabel(k) + ': ' + fmt(progT(k).k) + ' cal' }; });
    h += `<section class="card"><div class="kp"><div><b>${fmt(avg.k)}</b><span>media al giorno</span></div><div><b>${fmt(avgG.k)}</b><span>obiettivo medio</span></div><div><b class="${tot.k > goal.k ? 'hi' : 'ok'}">${tot.k > goal.k ? '+' : '−'}${fmt(Math.abs(tot.k - goal.k))}</b><span>sulla settimana</span></div></div>
      ${barsSVG(cols, { label: 'Calorie per giorno e per pasto', act: 'progsel' })}${legend(MEALS.map(([m, l]) => [l, MEAL_COL[m]]).concat([['Obiettivo', 'var(--ink2)']]))}${sel != null ? progSelLine(keys[sel]) : '<p class="sub c">Tocca una barra per il dettaglio del giorno.</p>'}</section>`;
    const mt = V0(); const per = {}; for (const [m] of MEALS) { per[m] = 0; for (const k of keys) per[m] += mealTotals(k)[m].k; }
    h += `<section class="card"><div class="lab">Calorie per pasto</div><div class="tl">${MEALS.map(([m, l]) => `<div><span><i class="dot" style="background:${MEAL_COL[m]}"></i>${l}</span><b>${Math.round(per[m] / Math.max(1, tot.k) * 100)}% · ${fmt(per[m] / nd)} cal</b></div>`).join('')}</div><p class="sub">Media su ${nd} ${nd === 1 ? 'giorno registrato' : 'giorni registrati'}.</p></section>`;
    h += dayByDay(keys) + trendCard(wk) + topList(logged, 'k', ' cal', 'Con più calorie');
  } else if (tab === 'macro') {
    const cols = keys.map((k, i) => { const t = progT(k); const kc = t.C * 4 + t.F * 9 + t.P * 4; const d = k2d(k); return { lab: GG[d.getDay()].slice(0, 3), sub: d.getDate(), segs: kc ? MAC.map(([x, , c, f]) => [t[x] * f / kc * 100, c]) : [], on: sel === i, title: dLabel(k) }; });
    const kc = avg.C * 4 + avg.F * 9 + avg.P * 4 || 1; const gk = avgG.C * 4 + avgG.F * 9 + avgG.P * 4 || 1;
    h += `<section class="card">${barsSVG(cols, { label: 'Ripartizione dei macronutrienti per giorno', max: 100, step: 25, tick: t => t + '%', act: 'progsel' })}${legend(MAC.map(([x, l, c, f]) => [l, c, Math.round(avg[x] * f / kc * 100) + '%']))}${sel != null ? progSelLine(keys[sel]) : ''}</section>`;
    h += `<section class="card"><div class="ntab4 head"><span></span><b>Media</b><b>Obiettivo</b><b>g al giorno</b></div>${MAC.map(([x, l, c, f]) => `<div class="ntab4"><span><i class="dot" style="background:${c}"></i>${l}</span><b>${Math.round(avg[x] * f / kc * 100)}%</b><b>${Math.round(avgG[x] * f / gk * 100)}%</b><b>${fmt(avg[x])} / ${fmt(avgG[x])}</b></div>`).join('')}</section>`;
    h += dayByDay(keys) + topList(logged, 'P', ' g', 'Con più proteine');
  } else h += nutTable(avg, avgG, true, nd) + dayByDay(keys);
  return h;
}
function progSelLine(k) { const mt = mealTotals(k); const t = progT(k); return `<p class="selline"><b>${esc(dLong(k))}: ${fmt(t.k)} cal</b> · P ${fmt(t.P)} g · C ${fmt(t.C)} g · G ${fmt(t.F)} g<br>${MEALS.map(([m, l]) => `${l} ${fmt(mt[m].k)}`).join(' · ')} <button class="lnk" data-a="progopen" data-k="${k}">Apri il diario</button></p>`; }
function trendCard(wk) {
  const cols = []; for (let i = 7; i >= 0; i--) { const w = addD(wk, -7 * i); const ks = weekKeys(w).filter(dayHas); const t = V0(), g = V0(); for (const k of ks) { vadd(t, progT(k)); vadd(g, goalFor(k)); } const n = ks.length; const d = k2d(w); cols.push({ lab: d.getDate() + '', sub: MM[d.getMonth()], segs: n ? [[t.k / n, 'var(--m1)']] : [], goal: n ? g.k / n : 0, on: w === wk, title: `Settimana del ${dLabel(w)}: ${n ? fmt(t.k / n) + ' cal al giorno' : 'nessun dato'}`, p: n ? t.P / n : null }); }
  const withP = cols.filter(c => c.p != null);
  return `<section class="card"><div class="lab">Ultime 8 settimane</div><p class="sub">Media delle calorie al giorno, con la linea dell'obiettivo. Conta la tendenza, non la singola settimana.</p>${barsSVG(cols, { label: 'Media calorica giornaliera per settimana', h: 170 })}${withP.length ? `<p class="sub c">Proteine medie: ${withP.map(c => fmt(c.p)).join(' · ')} g</p>` : ''}</section>`;
}
function progDay(tab, k) {
  const t = progT(k), g = goalFor(k);
  if (tab === 'porzioni') { const { reg, plan } = dayPortions(k); return portionsCard(reg, plan, 1, 'Porzioni del giorno', 'Frutta, verdura e latte hanno una quantità al giorno; gli altri gruppi si contano sulla settimana (scheda Settimana).'); }
  if (!dayHas(k)) return `<div class="card emptyc"><h2>Nessun pasto registrato</h2><p class="sub">${esc(dLong(k))} il diario è vuoto.</p></div>`;
  let h = '';
  if (tab === 'calorie') {
    const mt = mealTotals(k);
    h += `<section class="card dring">${ring(t.k, MEALS.map(([m]) => [mt[m].k, MEAL_COL[m]]), 120)}<div class="tl">${MEALS.map(([m, l]) => `<div><span><i class="dot" style="background:${MEAL_COL[m]}"></i>${l}</span><b>${Math.round(mt[m].k / Math.max(1, t.k) * 100)}% · ${fmt(mt[m].k)}</b></div>`).join('')}</div></section>
    <section class="card"><div class="tl"><div><span>Calorie totali</span><b>${fmt(t.k)}</b></div><div><span>Obiettivo</span><b>${fmt(g.k)}</b></div><div><span>${t.k > g.k ? 'In più' : 'Rimanenti'}</span><b class="${t.k > g.k ? 'hi' : 'ok'}">${fmt(Math.abs(g.k - t.k))}</b></div></div></section>`;
    h += topList([k], 'k', ' cal', 'Con più calorie');
  } else if (tab === 'macro') {
    const kc = t.C * 4 + t.F * 9 + t.P * 4 || 1, gk = g.C * 4 + g.F * 9 + g.P * 4 || 1;
    h += `<section class="card dring">${ring(t.k, MAC.map(([x, , c, f]) => [t[x] * f, c]), 120)}<div class="tl">${MAC.map(([x, l, c, f]) => `<div><span><i class="dot" style="background:${c}"></i>${l}</span><b>${Math.round(t[x] * f / kc * 100)}% <small>(obiettivo ${Math.round(g[x] * f / gk * 100)}%)</small></b></div>`).join('')}</div></section>`;
    h += `<section class="card">${MAC.map(([x, l, c]) => `<div class="mrow"><span>${l}</span><b>${fmt(t[x])} / ${fmt(g[x])} g</b>${bar(t[x], g[x], x === 'C' ? 'carb' : x === 'F' ? 'fat' : 'prot')}</div>`).join('')}</section>`;
    h += topList([k], 'C', ' g', 'Con più carboidrati') + topList([k], 'F', ' g', 'Con più grassi') + topList([k], 'P', ' g', 'Con più proteine');
  } else h += nutTable(t, g, false, 1);
  return h;
}
function nutTable(v, g, avg, nd) {
  const S2 = S.settings.goals; const rows = [['k', 'Calorie', '', g.k], ['P', 'Proteine', ' g', g.P], ['C', 'Carboidrati', ' g', g.C], ['fi', 'Fibre', ' g', S2.fi || 30], ['su', 'Zuccheri', ' g', S2.su || 78], ['F', 'Grassi', ' g', g.F], ['na', 'Sodio', ' mg', S2.na || 2300]];
  const max = { su: 1, na: 1 };
  return `<section class="card"><div class="ntab4 head"><span></span><b>${avg ? 'Media' : 'Totale'}</b><b>Obiettivo</b><b>${avg ? 'Differenza' : 'Rimanenti'}</b></div>${rows.map(([x, l, u, gg]) => { const d = gg - v[x]; const bad = max[x] ? d < 0 : (x === 'P' || x === 'fi') ? d > gg * 0.15 : d < -gg * 0.05; const shown = avg ? -d : d; return `<div class="ntab4"><span>${l}</span><b>${fmt(v[x])}${u}</b><b>${fmt(gg)}${u}</b><b class="${bad ? 'hi' : ''}">${shown > 0 && avg ? '+' : shown < 0 ? '−' : ''}${fmt(Math.abs(shown))}${u}</b></div>`; }).join('')}
  ${avg ? `<p class="sub">Media sui ${nd} giorni registrati. Fibre, zuccheri e sodio contano solo dove il diario li ha.</p>` : '<p class="sub">Fibre, zuccheri e sodio contano solo dove l\'alimento li riporta.</p>'}</section>`;
}
/* tabella della settimana: calorie e macro di ogni giorno, colorati rispetto all'obiettivo di quel giorno */
function dayByDay(keys) {
  const cls = (v, g, lo, hiOk) => v > g * 1.07 && !hiOk ? 'hi' : v < g * lo ? 'lo' : 'ok';
  return `<section class="card"><div class="lab">Giorno per giorno</div><div class="dbd head"><span></span><b>Calorie</b><b>Carbo</b><b>Grassi</b><b>Prot.</b></div>${keys.map(k => { const t = progT(k), g = goalFor(k); const has = dayHas(k); const d = k2d(k);
    return `<button class="dbd" data-a="progopen" data-k="${k}"><span>${GG[d.getDay()]} ${d.getDate()}${k === today() ? ' <small>oggi</small>' : ''}</span>${has ? `<b class="${cls(t.k, g.k, 0.9)}">${fmt(t.k)}</b><b class="${cls(t.C, g.C, 0.8)}">${fmt(t.C)}</b><b class="${cls(t.F, g.F, 0.7)}">${fmt(t.F)}</b><b class="${cls(t.P, g.P, 0.85, true)}">${fmt(t.P)}</b>` : '<b class="mut">—</b><b class="mut">—</b><b class="mut">—</b><b class="mut">—</b>'}</button>`; }).join('')}
  <p class="sub"><span class="ok">verde</span> in linea con l'obiettivo del giorno, <span class="lo">arancione</span> sotto, <span class="hi">rosso</span> sopra. Tocca un giorno per aprire il diario.</p></section>`;
}

/* ===== 1.8 · Pasto veloce: un carboidrato, una proteina, un grasso, verdura e un frutto =====
   Il metodo: ~280 kcal di carboidrati magri, ~150 di proteina magra, ~100 di grassi, ~200 g di verdura e 1 frutto.
   Scegli la fonte, i grammi li calcola l'app sulle calorie del gruppo (tabelle CREA quando le conosce). */
const PV = {
  c: { t: 'Carboidrati magri', kcal: 280, step: 10, color: '#e0a04c', L: [
    ['pasta', 'Pasta', 'pasta', 350, 12, 72, 1.5], ['riso', 'Riso', 'riso', 350, 7, 79, 0.6], ['pane', 'Pane', 'pane', 280, 9, 55, 2], ['patate', 'Patate', 'patate', 85, 2, 18, 0.1], ['gnocchi', 'Gnocchi di patate', 'gnocchi di patate', 140, 3.5, 30, 0.5],
    ['integrale', 'Pane integrale', 'pane integrale', 245, 9, 45, 2.5], ['farro', 'Farro', 'farro', 335, 15, 67, 2.5], ['orzo', 'Orzo perlato', 'orzo perlato', 320, 10, 70, 1.4], ['couscous', 'Cous cous', 'cous cous', 355, 13, 72, 1.5],
    ['quinoa', 'Quinoa', 'quinoa', 370, 14, 64, 6], ['avena', 'Fiocchi d\'avena', 'fiocchi d\'avena', 370, 13, 60, 7], ['gallette', 'Gallette di riso', 'gallette di riso', 380, 8, 81, 3], ['dolci', 'Patate dolci', 'patate dolci', 86, 1.6, 20, 0.1]] },
  p: { t: 'Proteina magra', kcal: 150, step: 5, color: '#4c8dff', L: [
    ['sgombro', 'Sgombro al naturale', 'sgombro al naturale', 167, 23, 0, 8], ['pollo', 'Petto di pollo', 'petto di pollo', 110, 23, 0, 1.5], ['fiocchi', 'Fiocchi di latte', 'fiocchi di latte', 75, 11, 3, 2], ['macinato', 'Macinato magro', 'macinato magro di manzo', 125, 20, 0, 5],
    ['seitan', 'Seitan', 'seitan', 130, 23, 4, 2], ['albume', 'Albume', 'albume', 50, 11, 0.7, 0.2], ['maiale', 'Filetto di maiale', 'filetto di maiale', 115, 21, 0, 3.5], ['manzo', 'Filetto di manzo', 'filetto di manzo', 110, 21, 0, 2.5],
    ['whey', 'Proteine in polvere', 'proteine in polvere', 430, 80, 6, 6], ['calamari', 'Calamari', 'calamari', 75, 13, 1.5, 1.5], ['mazzancolle', 'Mazzancolle', 'mazzancolle', 80, 17, 0.5, 1], ['merluzzo', 'Merluzzo', 'merluzzo', 75, 17, 0, 0.5],
    ['tonno', 'Tonno al naturale', 'tonno al naturale', 105, 24, 0, 1], ['tacchino', 'Petto di tacchino', 'petto di tacchino', 107, 24, 0, 1.2], ['greco', 'Yogurt greco 0%', 'yogurt greco magro', 57, 10, 4, 0.2], ['bresaola', 'Bresaola', 'bresaola', 150, 32, 0, 2.6],
    ['tofu', 'Tofu', 'tofu', 120, 13, 2, 7], ['polpo', 'Polpo', 'polpo', 57, 11, 1.4, 1], ['skyr', 'Skyr', 'skyr', 63, 11, 4, 0.2]] },
  f: { t: 'Grassi', kcal: 100, step: 1, color: '#c77dde', L: [
    ['burro', 'Burro', 'burro', 760, 0.8, 0.5, 84], ['olio', 'Olio d\'oliva', 'olio extravergine di oliva', 900, 0, 0, 100], ['pesto', 'Pesto', 'pesto', 400, 5, 5, 40], ['olive', 'Olive taggiasche', 'olive taggiasche', 285, 1.5, 1, 30], ['secca', 'Frutta secca', 'frutta secca mista', 600, 18, 10, 53],
    ['avocado', 'Avocado', 'avocado', 230, 2, 2, 23], ['semi', 'Semi di lino o chia', 'semi di lino', 520, 19, 6, 40], ['parmigiano', 'Parmigiano', 'parmigiano', 390, 33, 0, 28], ['arachidi', 'Burro di arachidi', 'burro di arachidi', 590, 25, 15, 50], ['fondente', 'Cioccolato fondente', 'cioccolato fondente', 550, 8, 35, 40]] },
  v: { t: 'Fibre: verdure', g: 200, step: 25, color: '#5cbf7d', L: [
    ['carote', 'Carote', 'carote', 35, 1, 8, 0.2], ['insalata', 'Insalata', 'insalata', 15, 1.5, 2, 0.3], ['rucola', 'Rucola', 'rucola', 28, 2.6, 2, 0.7], ['zucchine', 'Zucchine', 'zucchine', 15, 1.3, 2, 0.1], ['broccoli', 'Broccoli', 'broccoli', 30, 3, 3, 0.4],
    ['pomodori', 'Pomodori', 'pomodori', 19, 1, 3.5, 0.2], ['spinaci', 'Spinaci', 'spinaci', 25, 3, 1, 0.4], ['fagiolini', 'Fagiolini', 'fagiolini', 25, 2, 3, 0.1], ['peperoni', 'Peperoni', 'peperoni', 26, 1, 4.5, 0.3], ['finocchi', 'Finocchi', 'finocchi', 15, 1.2, 1, 0],
    ['cavolfiore', 'Cavolfiore', 'cavolfiore', 25, 3, 3, 0.2], ['cetrioli', 'Cetrioli', 'cetrioli', 14, 0.7, 2, 0.1], ['melanzane', 'Melanzane', 'melanzane', 18, 1.1, 2.6, 0.1], ['funghi', 'Funghi', 'funghi champignon', 22, 3, 1, 0.3], ['asparagi', 'Asparagi', 'asparagi', 29, 3.6, 3.3, 0.2],
    ['carciofi', 'Carciofi', 'carciofi', 33, 2.7, 2.5, 0.2], ['bietole', 'Bietole', 'bietole', 17, 1.3, 2.8, 0.1], ['verza', 'Verza o cappuccio', 'verza', 22, 2, 3, 0.1], ['radicchio', 'Radicchio', 'radicchio', 13, 1.4, 1.6, 0.1], ['misto', 'Verdure miste surgelate', 'verdure miste surgelate', 30, 2, 4, 0.3]] },
  fr: { t: 'Un frutto', L: [
    ['mela', 'Mela', 'mela', 53, 0.2, 13, 0.1, 150], ['arancia', 'Arancia', 'arancia', 40, 0.7, 8, 0.2, 180], ['banana', 'Banana', 'banana', 70, 1.2, 15, 0.3, 120], ['kiwi', 'Kiwi', 'kiwi', 45, 1, 9, 0.5, 100], ['pera', 'Pera', 'pera', 40, 0.3, 9, 0.1, 160],
    ['mandarini', '2 mandarini', 'mandarini', 53, 0.8, 12, 0.3, 140], ['fragole', 'Fragole', 'fragole', 30, 0.9, 5, 0.4, 150], ['ananas', 'Ananas', 'ananas', 40, 0.5, 10, 0.1, 150], ['no', 'Nessuno', '', 0, 0, 0, 0, 0]] }
};
const PV_KEYS = ['c', 'p', 'f', 'v'];
/* valori per 100 g: dalle tabelle CREA se le conosco (parte edibile), altrimenti quelli medi del metodo */
const PVF_CACHE = {};
function pvPer(k, r) {
  const id = k + ':' + r[0]; if (PVF_CACHE[id]) return PVF_CACHE[id];
  let o = { k: r[3], P: r[4], C: r[5], F: r[6], src: 'metodo' };
  try { if (r[2]) { const p = NUTRI.parse('100 g ' + r[2], 1); if (p && p.key && p.m && p.m[0] > r[3] * 0.6 && p.m[0] < r[3] * 1.6 && (!p.ep || p.ep >= 0.98)) o = { k: p.m[0], P: p.m[1], C: p.m[2], F: p.m[3], src: 'CREA', key: p.key }; } } catch (e) { }
  return (PVF_CACHE[id] = o);
}
/* le fonti che hai in dispensa vengono prima */
function pvInPantry(r) { const w = norm(r[1]).split(' ')[0]; return S.pantry.some(x => x.q !== 0 && norm(x.n || x.key || '').includes(w)); }
function pvState(p) {
  if (!p.s) { const last = S.settings.pvLast || {}; p.s = { c: last.c || 'pasta', p: last.p || 'sgombro', f: last.f || 'olio', v: last.v || 'carote', fr: last.fr || 'mela', g: {}, gv: PV.v.g, pan: false, keep: false }; }
  return p.s;
}
function pvRow(k, id) { return PV[k].L.find(r => r[0] === id) || PV[k].L[0]; }
function pvAutoG(k, r) { const d = PV[k], per = pvPer(k, r); return Math.max(d.step, Math.round(d.kcal / per.k * 100 / d.step) * d.step); }
/* le righe del pasto: nome, grammi, valori */
function pvLines(s) {
  const out = [];
  for (const k of ['c', 'p', 'f']) { const r = pvRow(k, s[k]); const auto = pvAutoG(k, r); const g = s.g[k] != null ? s.g[k] : auto; out.push({ k, r, g, auto, per: pvPer(k, r) }); }
  const vr = pvRow('v', s.v); out.push({ k: 'v', r: vr, g: s.gv, auto: PV.v.g, per: pvPer('v', vr) });
  const fr = pvRow('fr', s.fr); if (fr[0] !== 'no') out.push({ k: 'fr', r: fr, g: fr[7], auto: fr[7], per: pvPer('fr', fr) });
  for (const L of out) { const m = L.g / 100; L.v = Object.assign(V0(), { k: L.per.k * m, P: L.per.P * m, C: L.per.C * m, F: L.per.F * m }); }
  return out;
}
function viewPastoVeloce(p) {
  const s = pvState(p); const lines = pvLines(s); const tot = V0(); lines.forEach(L => vadd(tot, L.v)); const T = tot.k || 1;
  const kc = k => lines.filter(L => L.k === k || (k === 'v' && L.k === 'fr')).reduce((a, L) => a + L.v.k, 0);
  const chips = k => { const L = PV[k].L.slice(); const home = L.filter(r => r[0] !== 'no' && pvInPantry(r)); const rest = L.filter(r => !home.includes(r));
    return home.concat(rest).map(r => `<button class="chip${s[k] === r[0] ? ' on' : ''}" data-a="pvpick" data-k="${k}" data-id="${r[0]}" aria-pressed="${s[k] === r[0]}">${esc(r[1])}${home.includes(r) ? ' <i class="pvh">in casa</i>' : ''}</button>`).join(''); };
  const qrow = L => { const changed = L.g !== L.auto; return `<div class="pvq"><span class="pvqn"><b>${esc(L.r[1])}</b><small class="${changed ? 'warn' : ''}">${fmt(L.v.k)} kcal${changed ? ` · il metodo dice ${L.auto} g` : L.k === 'v' ? ' · la quantità del metodo' : ` · calcolato sulle ${PV[L.k].kcal}`}</small></span><span class="step sm"><button data-a="pvg" data-k="${L.k}" data-d="-1" aria-label="Meno">−</button><b>${fmt(L.g)} g</b><button data-a="pvg" data-k="${L.k}" data-d="1" aria-label="Più">+</button></span></div>`; };
  const grp = (k, n, head) => { const L = lines.find(x => x.k === k); return `<section class="card pvs"><div class="pvt"><i style="background:${PV[k].color}"></i><h2>${n} · ${PV[k].t}</h2><span>${head}</span></div><div class="chips">${chips(k)}</div>${qrow(L)}</section>`; };
  const frL = lines.find(x => x.k === 'fr');
  return `<div class="pg-h"><button class="ib" data-a="back" aria-label="Indietro">${IC.back}</button><h1>Pasto veloce</h1><span class="sp"></span></div>
  <div class="wrap pv"><p class="sub">${esc(MEAL_LABEL[p.m])} di ${esc(relDay(p.k).toLowerCase())}. Scegli una fonte per gruppo: i grammi li calcolo io sulle calorie del gruppo; puoi cambiarli con − e +.</p>
  ${s.man ? `<section class="card pvtot man"><div class="pvtag"><span>Valori a mano</span><button class="lnk" data-a="pvsrc">Torna alle fonti</button></div>
  <button class="pvtb" data-a="pvman" aria-label="Cambia i valori a mano"><span class="pvk"><b class="udl">${fmt(s.man.k)}</b> kcal ${IC.edit || ''}</span>
  <span class="mgrid4 m3"><span><b>${fmt(s.man.C)} g</b><span>carbo</span></span><span><b>${fmt(s.man.P)} g</b><span>proteine</span></span><span><b>${fmt(s.man.F)} g</b><span>grassi</span></span></span></button></section>
  <p class="sub warn">Le fonti qui sotto non contano: aggiungo solo i valori scritti a mano. Scegline una per tornare alle fonti.</p><div class="pvoff">`
  : `<section class="card pvtot"><button class="pvtb" data-a="pvman" aria-label="Scrivi kcal e macro a mano"><span class="pvk"><b class="udl">${fmt(tot.k)}</b> kcal<span>metodo: ~530 + fibre · tocca per scriverli a mano</span></span>
  <span class="pvbar">${['c', 'p', 'f', 'v'].map(k => `<i style="width:${(kc(k) / T * 100).toFixed(1)}%;background:${PV[k].color}"></i>`).join('')}</span>
  <span class="mgrid4"><span><b class="udl">${fmt(tot.C)} g</b><span>carbo</span></span><span><b class="udl">${fmt(tot.P)} g</b><span>proteine</span></span><span><b class="udl">${fmt(tot.F)} g</b><span>grassi</span></span><span><b>${fmt(kc('v'))}</b><span>kcal fibre</span></span></span></button></section>`}
  ${grp('c', 1, '~280 kcal')}${grp('p', 2, '~150 kcal')}${grp('f', 3, '~100 kcal')}${grp('v', 4, '~200 g')}
  <section class="card pvs"><div class="pvt"><i style="background:#8fd3a4"></i><h2>+ Un frutto</h2><span>1 pezzo</span></div><div class="chips">${chips('fr')}</div><p class="sub">${frL ? `${esc(frL.r[1])} · circa ${frL.g} g · ${fmt(frL.v.k)} kcal` : 'Nessun frutto'}</p></section>
  ${s.man ? '</div>' : ''}
  <section class="card pvo"${s.man ? ' hidden' : ''}><label class="panchk"><input type="checkbox" id="pvpan" ${s.pan ? 'checked' : ''}><span><b>Togli dalla dispensa</b><small>Spenta: la dispensa non cambia</small></span></label>
  <label class="panchk"><input type="checkbox" id="pvkeep" ${s.keep ? 'checked' : ''}><span><b>Salva tra i miei pasti</b><small>${s.keep ? esc('Lo salvo come "' + pvName(lines) + '"') : 'Per ritrovarlo pronto la prossima volta'}</small></span></label></section>
  <p class="sub">Valori: ${lines.every(L => L.per.src === 'CREA') ? 'tabelle CREA' : 'tabelle CREA dove le conosco, altrimenti valori medi'}. <button class="lnk" data-a="quickold" data-m="${p.m}">Solo una stima delle calorie</button></p>
  <div class="stickyb"><button class="btn" data-a="pvok">Aggiungi a ${esc(MEAL_LABEL[p.m])} · ${fmt(s.man ? s.man.k : tot.k)} kcal</button></div></div>`;
}
function pvName(lines) { const n = lines.filter(L => L.k === 'c' || L.k === 'p').map(L => L.r[1].toLowerCase()); return cap(n.join(' e ')); }
/* un alimento per ogni fonte, con i valori per 100 g */
function pvFood(L) {
  const id = 'pv:' + L.k + ':' + L.r[0]; const per = L.per;
  const f = S.fmap[id] || { id, n: L.r[1], b: '', u: 'g', ul: 'g', sv: 100, src: 'pasto veloce', uses: 0, last: null };
  f.per = { k: r1(per.k), P: r1(per.P), C: r1(per.C), F: r1(per.F), fi: 0, su: 0, na: 0 }; return ensureFood(f);
}
/* Valori a mano: come l'aggiunta rapida, senza fonti. Le kcal seguono i macro (4 · 4 · 9) finché non le scrivi tu:
   partendo dal pasto delle fonti tengo la piccola differenza delle sue kcal vere (fibre, valori delle tabelle), poi ogni grammo in più o in meno vale 4 o 9 kcal. */
const PVM = [['k', 'Calorie', 'kcal', 10], ['C', 'Carboidrati', 'g', 5], ['P', 'Proteine', 'g', 5], ['F', 'Grassi', 'g', 1]];
const kcalOf = v => Math.round((v.C || 0) * 4 + (v.P || 0) * 4 + (v.F || 0) * 9);
function pvManSheet() {
  const p = top(); if (!p || p.p !== 'pv') return; const s = pvState(p);
  let d; if (s.man) d = Object.assign({}, s.man); else { const t = V0(); pvLines(s).forEach(L => vadd(t, L.v)); d = { k: Math.round(t.k), C: Math.round(t.C), P: Math.round(t.P), F: Math.round(t.F), kFree: false }; d.off = d.k - kcalOf(d); }
  if (d.off == null) d.off = 0;
  S.pvm = d;
  sheet(`<h3>Valori a mano</h3><p class="sub">Come l'aggiunta rapida: scrivi i numeri, nessuna fonte. Parto dai valori del pasto attuale.</p>
  <div class="pvm">${PVM.map(([f, l, u]) => `<div class="pvmr"><span class="pvml"><b>${l}</b><small id="pvmn-${f}">${f === 'k' ? '' : f === 'F' ? '9 kcal per grammo' : '4 kcal per grammo'}</small></span>
  <button class="stp" data-a="pvmstep" data-f="${f}" data-d="-1" aria-label="Meno ${l.toLowerCase()}">−</button><label class="pvmi"><input id="pvm-${f}" type="text" inputmode="decimal" value="${d[f]}" aria-label="${l}"><span>${u}</span></label><button class="stp" data-a="pvmstep" data-f="${f}" data-d="1" aria-label="Più ${l.toLowerCase()}">+</button></div>`).join('')}</div>
  <button class="lnk" id="pvmrel" data-a="pvmrel" hidden></button>
  <div class="row2"><button class="btn ghost" data-a="closesheet">Annulla</button><button class="btn" data-a="pvmok">Usa questi valori</button></div>`);
  pvmNote();
}
function pvmNum(f) { const el = $('#pvm-' + f); const v = parseFloat(String(el ? el.value : '').replace(',', '.')); return isNaN(v) || v < 0 ? 0 : v; }
function pvmNote() {
  const d = S.pvm; if (!d) return; const a = kcalOf(d) + (d.off || 0); const n = $('#pvmn-k'), b = $('#pvmrel');
  if (n) { n.textContent = d.kFree ? (Math.round(d.k) === a ? 'scritte da te' : 'scritte da te · dai macro sarebbero ' + a) : 'seguono i macro (4 · 4 · 9)'; n.className = d.kFree && Math.round(d.k) !== a ? 'warn' : ''; }
  if (b) { b.hidden = !d.kFree; b.textContent = 'Ricalcola le kcal dai macro (' + a + ')'; }
}
function pvmSync(f) { // un campo è cambiato: aggiorno lo stato; le kcal seguono i macro se non le hai scritte tu
  const d = S.pvm; if (!d) return; d[f] = pvmNum(f);
  if (f === 'k') d.kFree = true; else if (!d.kFree) { d.k = kcalOf(d) + (d.off || 0); const k = $('#pvm-k'); if (k) k.value = d.k; }
  pvmNote();
}
function pvmStep(f, dir) { const st = PVM.find(x => x[0] === f)[3]; const el = $('#pvm-' + f); if (!el) return; el.value = Math.max(0, Math.round((pvmNum(f) + st * dir) / st) * st); pvmSync(f); }
function pvmRelink() { const d = S.pvm; if (!d) return; d.kFree = false; d.k = kcalOf(d) + (d.off || 0); const k = $('#pvm-k'); if (k) k.value = d.k; pvmNote(); }
function pvmOk() { const p = top(); if (!p || p.p !== 'pv' || !S.pvm) return; for (const [f] of PVM) S.pvm[f] = pvmNum(f); if (!S.pvm.kFree) S.pvm.k = kcalOf(S.pvm) + (S.pvm.off || 0); pvState(p).man = Object.assign({}, S.pvm); S.pvm = null; closeSheet(); render(); }
function pvOk() {
  const p = top(); if (!p || p.p !== 'pv') return; const s = pvState(p);
  if (s.man) { const v = Object.assign(V0(), { k: s.man.k, C: s.man.C, P: s.man.P, F: s.man.F }); logEntry(p.k, p.m, { kind: 'quick', n: 'Pasto veloce (valori a mano)', v }); pop(); toast('Pasto veloce nel diario: ' + fmt(v.k) + ' kcal'); return; }
  const lines = pvLines(s);
  S.settings.pvLast = { c: s.c, p: s.p, f: s.f, v: s.v, fr: s.fr }; save.settings();
  const items = [];
  for (const L of lines) { const f = pvFood(L); f.uses = (f.uses || 0) + 1; f.last = today(); items.push([f.id, L.g]); logEntry(p.k, p.m, { kind: 'food', ref: f.id, n: f.n, q: L.g, u: 'g', v: foodVals(f, L.g) }); }
  save.foods();
  let msg = `Pasto veloce nel diario: ${fmt(lines.reduce((a, L) => a + L.v.k, 0))} kcal`;
  if (s.keep) { const n = pvName(lines); S.meals.push({ id: 'p-' + uid(), n, ml: p.m, items }); reindex(); save.meals(); msg += ', salvato in I miei pasti'; }
  let undo;
  if (s.pan) {
    const take = lines.map(L => { const q = NUTRI.parse(`${L.g} g ${L.r[2]}`, 1); return { fid: null, vi: q.key ? variantOf(q) : null, q: L.g, u: 'g', g: L.g, key: q.key }; }).filter(x => x.vi);
    const res = pantryApply(take); if (res) { msg += ' · tolto dalla dispensa: ' + res.used.slice(0, 3).join(', ').toLowerCase(); undo = pantryUndo(res); }
  }
  pop(); toast(msg, undo);
}

/* ===== 1.8 · Condividere la settimana · Mettere via la spesa ===== */
/* il menu della settimana come testo, da mandare su WhatsApp, Keep, email… */
function weekShareSheet() {
  const o = S.ws = S.ws || { all: false, kcal: false, from: 'tutta' };
  const chip = (a, v, l, on) => `<button class="chip${on ? ' on' : ''}" data-a="wsopt" data-o="${a}" data-v="${v}">${l}</button>`;
  sheet(`<h3>Condividi la settimana</h3><p class="sub">${esc(wkLabel(S.planWk))}. Lo mando con Condividi (WhatsApp, Keep, email…) oppure lo copio.</p>
    <div class="lab">Pasti</div><div class="chips">${chip('all', '0', 'Pranzo e cena', !o.all)}${chip('all', '1', 'Tutti i pasti', o.all)}</div>
    <div class="lab">Giorni</div><div class="chips">${chip('from', 'tutta', 'Tutta la settimana', o.from === 'tutta')}${chip('from', 'oggi', 'Da oggi in poi', o.from === 'oggi')}</div>
    <div class="lab">Calorie</div><div class="chips">${chip('kcal', '0', 'Senza', !o.kcal)}${chip('kcal', '1', 'Con le calorie', o.kcal)}</div>
    <textarea class="copybox" rows="9" readonly>${esc(weekText(S.planWk, o))}</textarea>
    <div class="row2"><button class="btn" data-a="wsgo">Condividi o copia</button></div>`);
}
function weekText(wk, o) {
  const out = ['Menu ' + wkLabel(wk)]; const meals = o.all ? MEALS : MEALS.filter(([m]) => m === 'pranzo' || m === 'cena');
  for (let i = 0; i < 7; i++) {
    const dk = addD(wk, i); if (o.from === 'oggi' && dk < today()) continue;
    const rows = [];
    for (const [m, l] of meals) {
      const names = activeItems(dk, m).map(it => {
        let n = itemName(it);
        if (it.cook === 'avanzo') n = 'avanzo: ' + n.toLowerCase();
        else if (it.cook === 'fuori') n += ' (fuori)';
        else if (it.side) n = 'contorno: ' + n.toLowerCase();
        else if (isCookable(it) && cookPortions(it) > (it.f || 1) + 0.01) n += ` (per ${fmt(cookPortions(it), 1)})`;
        return o.kcal ? n + ' · ' + fmt(itemVals(it).k) + ' kcal' : n;
      }).concat(((S.days[dk] || {})[m] || []).filter(e => !e.plan).map(e => o.kcal ? e.n + ' · ' + fmt(e.v ? e.v.k : 0) + ' kcal' : e.n));
      if (names.length) rows.push(`${l}: ${names.join(', ')}`);
    }
    if (!rows.length) continue;
    out.push('', cap(dLong(dk)) + (o.kcal ? ' · ' + fmt(dayTotals(dk).k) + ' kcal' : ''), ...rows);
  }
  return out.join('\n');
}

/* dopo la spesa: quello che hai spuntato è già in dispensa; qui correggi quantità e scadenze, e vedi cosa resta in lista */
function putawaySheet() {
  const items = S.shop.items || []; const done = items.filter(x => x.done), left = items.filter(x => !x.done);
  if (!done.length) { toast('Spunta prima quello che hai comprato'); return; }
  const row = x => { const pe = S.pantry.find(y => y.id === x.pid);
    return `<div class="pwy"><span class="pwyn"><b>${esc(x.n)}</b><small>${pe ? esc(LOC_LABEL[pe.loc || 'dispensa']) : 'non in dispensa'}</small></span>
      ${pe ? `<span class="cwi sm"><input type="number" inputmode="decimal" step="any" min="0" data-pq="${pe.id}" value="${pe.q != null ? r1(pe.q) : ''}" placeholder="q" aria-label="Quantità di ${esc(x.n)}"><i>${esc(pe.u === 'pz' ? 'pz' : pe.u || 'g')}</i></span>
      <input class="pwyd" type="date" data-pexp="${pe.id}" value="${esc(pe.exp || '')}" aria-label="Scadenza di ${esc(x.n)}">` : ''}
      <button class="dlx" data-a="pwyun" data-id="${x.id}" aria-label="Non l'ho preso: ${esc(x.n)}">×</button></div>`; };
  sheet(`<h3>Metti via la spesa</h3><p class="sub">Quello che hai spuntato è già in dispensa. Correggi quantità e scadenze se serve; con × lo togli (non l'hai preso).</p>
    <div class="pwys">${done.map(row).join('')}</div>
    ${left.length ? `<div class="lab">Non trovati · ${left.length} <small>· restano nella lista</small></div><div class="pwys">${left.map(x => `<div class="pwy"><span class="pwyn"><b>${esc(x.n)}</b><small>${x.q != null ? esc(qtyText(x.q, x.u, x.ul)) : ''}</small></span><button class="btn ghost sm" data-a="pwysub" data-id="${x.id}">Sostituisci</button></div>`).join('')}</div>` : ''}
    <div class="row2"><button class="btn" data-a="pwyok">Fatto: togli gli spuntati dalla lista</button><button class="btn ghost" data-a="closesheet">Lo faccio dopo</button></div>`);
}
function putawaySub(id) {
  const x = (S.shop.items || []).find(y => y.id === id); if (!x) return;
  sheet(`<h3>Sostituisci ${esc(x.n)}</h3><p class="sub">Cosa hai preso al suo posto? Lo metto in dispensa al posto di ${esc(x.n.toLowerCase())}.</p>
    <form class="form" data-f="pwysub" data-id="${x.id}"><label class="full">Al suo posto<input name="n" placeholder="Es. pak choi → spinaci" required></label><label class="full">Quantità<input name="q" placeholder="${x.q != null ? esc(qtyText(x.q, x.u, x.ul)) : 'es. 300 g'}"></label><button class="btn full" type="submit">Metti in dispensa</button></form>
    <div class="row2"><button class="btn ghost" data-a="pwyback">Indietro</button></div>`);
}
function putawaySubOk(id, name, qtxt) {
  const x = (S.shop.items || []).find(y => y.id === id); if (!x || !name) return;
  const p = NUTRI.parse((qtxt || '') + ' ' + name, 1);
  x.n = cap(name.trim()); x.key = p.key ? 'k:' + p.key : null; x.nkey = p.key || null; delete x.vi; delete x.fid; delete x.pack;
  if (p.q != null) { x.q = p.q; x.u = p.u || 'g'; } else if (qtxt) { x.q = null; }
  const sh = NUTRI.shelf(p.key || ''); x.a = p.a || x.a; x.loc = sh.loc || x.loc; x.d = sh.d || x.d;
  shopCheck(id); putawaySheet();
}

/* ===== 1.8 · Importare da foto o PDF come in RecipeKeeper: selezioni una zona e scegli a cosa serve =====
   Titolo, porzioni, tempi, ingredienti, preparazione, note o la foto della ricetta. Si possono aggiungere altre foto o
   pagine. Il testo lo legge il telefono (dalle foto con Tesseract; dai PDF prendo il testo vero della pagina). */
const IMP_FIELDS = [['title', 'Titolo'], ['serv', 'Porzioni'], ['prep', 'Tempo di prep.'], ['cook', 'Cottura'], ['ingr', 'Ingredienti'], ['steps', 'Preparazione'], ['notes', 'Note'], ['photo', 'Foto']];
const IMP_TABS = [['img', 'Selezione'], ['rie', 'Riepilogo'], ['ingr', 'Ingredienti'], ['steps', 'Preparazione']];

/* ---------- pulizia del testo delle ricette (vale per foto, PDF, siti e testo incollato) ---------- */
const EMOJI_RX = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}\u{1F1E6}-\u{1F1FF}]/gu;
const ALT_RX = /\s*(?:🔄|🔁|↔|⇄|⇆|\bo in alternativa\b|\boppure\b|\bin alternativa\b|\s\/\s)\s*/iu;
function stripEmoji(s) { return String(s || '').replace(/[0-9#*]️?⃣/g, '').replace(EMOJI_RX, '').replace(/\s{2,}/g, ' ').trim(); }
/* "1 cucchiaio di yogurt (~75 g)" diventa "75 g yogurt"; "1 Uovo 🔄 55g Albume" tiene l'uovo e mette l'albume nelle alternative */
function cleanIngrLines(lines, notes) {
  const out = [];
  for (let l0 of lines || []) {
    let l = String(l0 || '').replace(/^[\s\-*•·‣◦–]+/, '').replace(/[;.,]\s*$/, '').trim();
    const parts = l.split(ALT_RX).map(x => stripEmoji(x).replace(/[;.,]\s*$/, '').trim()).filter(Boolean);
    if (!parts.length) continue;
    l = parts[0];
    if (parts.length > 1 && notes) notes.push('Alternativa: ' + parts[0] + ' → ' + parts.slice(1).join(' oppure '));
    const w = l.match(/\(\s*(?:~|≈|circa\s*)?(\d+(?:[.,]\d+)?)\s*(g|ml)\s*\)/i);
    if (w && /^\s*(\d+(?:[.,/]\d+)?|un|uno|una|mezzo|mezza)\s+(cucchia\w*|tazz\w*|bicchier\w*|vasett\w*|manciat\w*|pizzic\w*)\s+(di\s+|d')?/i.test(l)) {
      l = l.replace(w[0], '').replace(/^\s*(\d+(?:[.,/]\d+)?|un|uno|una|mezzo|mezza)\s+(cucchia\w*|tazz\w*|bicchier\w*|vasett\w*|manciat\w*|pizzic\w*)\s+(di\s+|d')?/i, `${w[1].replace(',', '.')} ${w[2].toLowerCase()} `);
    }
    l = l.replace(/(\d)(g|kg|ml|l)\b/gi, '$1 $2').replace(/\s{2,}/g, ' ').trim();
    if (l) out.push(l);
  }
  return out;
}
/* la preparazione letta da una foto va a capo a metà frase: riunisco le righe di uno stesso passaggio */
function joinStepLines(lines) {
  const out = []; let cur = '';
  for (const l0 of lines) { const l = stripEmoji(l0).trim(); if (!l) { if (cur) { out.push(cur); cur = ''; } continue; }
    const newStep = /^(\d+[.)]|[-•*])\s/.test(l0.trim()); if (newStep && cur) { out.push(cur); cur = ''; }
    cur = cur ? cur + ' ' + l.replace(/^(\d+[.)]|[-•*])\s*/, '') : l.replace(/^(\d+[.)]|[-•*])\s*/, '');
    if (/[.!?:]$/.test(l)) { out.push(cur); cur = ''; } }
  if (cur) out.push(cur); return out;
}
const minsOf = l => { const h = String(l).match(/(\d+)\s*(ore|ora|h)\b/i), m = String(l).match(/(\d+)\s*(minuti|min|m\b|')/i); const n = (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0); return n || (+(String(l).match(/\d+/) || [])[0] || 0); };

/* ---------- la pagina ---------- */
function impStart(kind, file) {
  const p = { p: 'imp', kind, imgs: [], i: 0, tab: 'img', f: { title: '', serv: '', prep: '', cook: '', ingr: '', steps: '', notes: '' }, photo: null, done: {} };
  push(p); if (kind === 'photo') impAddPhoto(file); else impAddPdf(file);
}
async function impAddPhoto(file) {
  const p = top(); if (!p || p.p !== 'imp') return;
  try { const url = await resizeImage(file, 2200, 0.9); p.imgs.push({ url, kind: 'photo' }); p.i = p.imgs.length - 1; p.tab = 'img'; render(); }
  catch (e) { toast('Non riesco ad aprire questa foto'); }
}
async function impAddPdf(file) {
  const p = top(); if (!p || p.p !== 'imp') return;
  if (file.size > 60 * 1048576) { toast('Il PDF è troppo grande (oltre 60 MB)'); return; }
  S.impBusy = 'Apro il PDF…'; render();
  try {
    if (!window.pdfjsLib) await loadScript(PDFJS + 'pdf.min.js');
    const L = window.pdfjsLib; L.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js';
    const doc = await L.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise; S.impPdf = doc;
    const N = Math.min(doc.numPages, 40); for (let i = 1; i <= N; i++) p.imgs.push({ kind: 'pdf', page: i, url: null });
    p.i = p.imgs.length - N; await impRenderPdf(p.imgs[p.i]);
  } catch (e) { toast('Non riesco a leggere questo PDF'); }
  S.impBusy = null; render();
}
async function impRenderPdf(im) {
  if (im.url || !S.impPdf) return;
  const page = await S.impPdf.getPage(im.page); const v0 = page.getViewport({ scale: 1 }); const vp = page.getViewport({ scale: Math.min(2.5, 1400 / v0.width) });
  const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
  await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; im.url = c.toDataURL('image/jpeg', 0.85); im.w = c.width; im.h = c.height;
  const tc = await page.getTextContent(); im.items = [];
  for (const it of tc.items) { if (!it.str || !it.str.trim()) continue; const [x, y] = vp.convertToViewportPoint(it.transform[4], it.transform[5]); const hgt = Math.abs(it.transform[3]) * vp.scale; im.items.push({ x: x / c.width, x1: (x + (it.width || 0) * vp.scale) / c.width, y0: (y - hgt) / c.height, y1: y / c.height, y: (y - hgt / 2) / c.height, s: it.str }); }
}
function viewImport(p) {
  const im = p.imgs[p.i]; const n = p.imgs.length;
  const tabs = IMP_TABS.map(([k, l]) => `<button class="${p.tab === k ? 'on' : ''}" data-a="imptab" data-v="${k}">${l}</button>`).join('');
  let body = '';
  if (p.tab === 'img') {
    body = `<p class="sub">Trascina il dito sulla foto per selezionare una zona, poi scegli cosa contiene. ${Object.keys(p.done).length ? 'Fatto: ' + esc(IMP_FIELDS.filter(([k]) => p.done[k]).map(x => x[1].toLowerCase()).join(', ')) + '.' : ''}</p>
      ${S.impBusy ? `<div class="boot sm"><div class="spin"></div><p id="impmsg">${esc(S.impBusy)}</p></div>` : ''}
      ${im && im.url ? `<div class="impwrap"><div class="impbox" id="impbox"><img src="${im.url}" alt="${p.kind === 'pdf' ? 'Pagina ' + im.page : 'Foto della ricetta'}" draggable="false"><div class="impsel" id="impsel" hidden></div></div></div>` : !S.impBusy ? '<p class="empty">Nessuna immagine.</p>' : ''}
      ${n > 1 ? `<div class="impnav"><button class="ib" data-a="impgo" data-d="-1" ${p.i ? '' : 'disabled'} aria-label="Precedente">${IC.chevL}</button><span>${p.kind === 'pdf' ? 'Pagina' : 'Foto'} ${p.i + 1} di ${n}</span><button class="ib" data-a="impgo" data-d="1" ${p.i < n - 1 ? '' : 'disabled'} aria-label="Successiva">${IC.chev}</button></div>` : ''}
      <div class="row2">${p.kind === 'photo' ? `<label class="btn ghost sm">Scansiona foto aggiuntiva<input type="file" id="impmore" accept="image/*" hidden></label>` : ''}<button class="btn ghost sm" data-a="impall">Leggi tutta la ${p.kind === 'pdf' ? 'pagina' : 'foto'} in automatico</button></div>`;
  } else if (p.tab === 'rie') {
    body = `<form class="form impf">${[['title', 'Titolo'], ['serv', 'Porzioni'], ['prep', 'Tempo di preparazione'], ['cook', 'Cottura']].map(([k, l]) => `<label class="full">${l}<input data-impf="${k}" value="${esc(p.f[k])}"></label>`).join('')}
      <label class="full">Note<textarea data-impf="notes" rows="4">${esc(p.f.notes)}</textarea></label></form>
      <div class="lab">Foto della ricetta</div>${p.photo ? `<img class="impph" src="${p.photo}" alt="Foto della ricetta"><div class="row2"><button class="btn ghost sm" data-a="impnophoto">Togli la foto</button></div>` : '<p class="sub">Nessuna: in Selezione scegli una zona e poi "Foto".</p>'}`;
  } else {
    const k = p.tab; body = `<p class="sub">${k === 'ingr' ? 'Un ingrediente per riga. Emoji e alternative (🔄, "oppure") le sistemo io quando continui.' : 'Un passaggio per riga.'}</p><textarea class="impta" data-impf="${k}" rows="16">${esc(p.f[k])}</textarea>`;
  }
  return `<div class="pg-h"><button class="ib" data-a="back" aria-label="Indietro">${IC.back}</button><h1>${p.kind === 'pdf' ? 'Ricetta da PDF' : 'Ricetta da foto'}</h1><button class="lnkb" data-a="impdone">Avanti</button></div>
    <div class="wrap imp"><div class="seg impt">${tabs}</div>${body}</div>`;
}
/* selezione col dito sulla foto */
function impBind() {
  const box = $('#impbox'), sel = $('#impsel'); if (!box || box._b) return; box._b = 1; let st = null;
  const pt = e => { const r = box.getBoundingClientRect(); return { x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) }; };
  const draw = (a, b) => { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y), w = Math.abs(a.x - b.x), h = Math.abs(a.y - b.y); Object.assign(sel.style, { left: x * 100 + '%', top: y * 100 + '%', width: w * 100 + '%', height: h * 100 + '%' }); sel.hidden = false; return { x, y, w, h }; };
  box.addEventListener('pointerdown', e => { e.preventDefault(); box.setPointerCapture(e.pointerId); st = pt(e); draw(st, st); });
  box.addEventListener('pointermove', e => { if (st) draw(st, pt(e)); });
  box.addEventListener('pointerup', e => { if (!st) return; const r = draw(st, pt(e)); st = null; if (r.w < 0.03 || r.h < 0.015) { sel.hidden = true; return; } top().sel = r; impFieldSheet(); });
}
function impFieldSheet() {
  const p = top(); sheet(`<h3>Cosa c'è in questa zona?</h3><div class="menu">${IMP_FIELDS.map(([k, l]) => `<button data-a="impfield" data-k="${k}">${p.done[k] ? IC.check : '+'} ${l}</button>`).join('')}</div>`);
}
async function impCrop(im, r, scale = 1) {
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = im.url; });
  const sx = r.x * img.naturalWidth, sy = r.y * img.naturalHeight, sw = r.w * img.naturalWidth, sh = r.h * img.naturalHeight;
  const k = scale === 'ocr' ? Math.min(3, Math.max(1, 1400 / sw)) : scale; const c = document.createElement('canvas'); c.width = Math.round(sw * k); c.height = Math.round(sh * k);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height); return c;
}
async function ocrWorker() {
  if (S.ocrW) return S.ocrW;
  if (!window.Tesseract) await loadScript(OCR_JS);
  const mk = window.Tesseract.createWorker('ita', 1, { workerPath: OCR_WORKER, corePath: OCR_CORE, langPath: OCR_LANG, logger: m => { const e = $('#impmsg'); if (e) e.textContent = ocrStatus(m); } });
  S.ocrW = await Promise.race([mk, new Promise((_, no) => setTimeout(() => no(new Error('lettore non scaricato')), 120000))]); return S.ocrW;
}
/* il testo di una zona: dal PDF il testo vero, dalle foto la lettura del telefono */
async function impRegionText(im, r) {
  if (im.items && im.items.length) {
    const ov = (a0, a1, b0, b1) => Math.max(0, Math.min(a1, b1) - Math.max(a0, b0)); const inside = im.items.filter(t => ov(t.y0, t.y1, r.y, r.y + r.h) >= (t.y1 - t.y0) * 0.4 && ov(t.x, Math.max(t.x1, t.x + 0.001), r.x, r.x + r.w) > 0);
    if (inside.length) { const rows = []; for (const t of inside.sort((a, b) => a.y - b.y)) { let row = rows.find(x => Math.abs(x.y - t.y) < 0.006); if (!row) rows.push(row = { y: t.y, p: [] }); row.p.push(t); } return rows.map(x => x.p.sort((a, b) => a.x - b.x).map(t => t.s).join(' ').replace(/\s+/g, ' ').trim()).join('\n'); }
  }
  const c = await impCrop(im, r, 'ocr'); const w = await ocrWorker(); const res = await w.recognize(c); return ocrClean(res && res.data && res.data.text);
}
async function impField(k) {
  const p = top(); if (!p || p.p !== 'imp' || !p.sel) return; const im = p.imgs[p.i]; closeSheet();
  if (k === 'photo') { const c = await impCrop(im, p.sel, 1); const s = Math.min(1, 500 / Math.max(c.width, c.height)); const d = document.createElement('canvas'); d.width = Math.round(c.width * s); d.height = Math.round(c.height * s); d.getContext('2d').drawImage(c, 0, 0, d.width, d.height); p.photo = d.toDataURL('image/jpeg', 0.7); p.done.photo = 1; p.sel = null; render(); toast('Foto della ricetta scelta'); return; }
  S.impBusy = 'Leggo la zona…'; render();
  try {
    const t = (await impRegionText(im, p.sel)).trim();
    if (!t) toast('Non leggo testo in questa zona');
    else {
      const one = t.replace(/\s*\n\s*/g, ' ');
      if (k === 'title') p.f.title = stripEmoji(one).replace(/^#+\s*/, '').slice(0, 120);
      else if (k === 'serv') p.f.serv = String(+(one.match(/\d+/) || [])[0] || '') || stripEmoji(one);
      else if (k === 'prep' || k === 'cook') p.f[k] = String(minsOf(one) || stripEmoji(one));
      else p.f[k] = (p.f[k] ? p.f[k] + '\n' : '') + t;
      p.done[k] = 1; toast(IMP_FIELDS.find(x => x[0] === k)[1] + ': letto');
    }
  } catch (e) { console.error(e); toast(navigator.onLine === false ? 'La prima volta serve la connessione per scaricare il lettore' : 'Non sono riuscito a leggere la zona'); }
  S.impBusy = null; p.sel = null; render();
}
/* tutta la foto o la pagina in automatico, come prima: riempio i campi vuoti */
async function impAll() {
  const p = top(); const im = p.imgs[p.i]; if (!im || !im.url) return;
  S.impBusy = 'Leggo tutto…'; render();
  try {
    const t = await impRegionText(im, { x: 0, y: 0, w: 1, h: 1 }); const r = parsePasted(t);
    if (!p.f.title) p.f.title = r.title; if (!p.f.serv && r.servings) p.f.serv = String(r.servings); if (!p.f.prep && r.prep) p.f.prep = String(r.prep); if (!p.f.cook && r.cook) p.f.cook = String(r.cook);
    if (r.ingr.length) p.f.ingr = (p.f.ingr ? p.f.ingr + '\n' : '') + r.ingr.join('\n'); if (r.steps.length) p.f.steps = (p.f.steps ? p.f.steps + '\n' : '') + r.steps.join('\n');
    if (r.notes.length) p.f.notes = (p.f.notes ? p.f.notes + '\n' : '') + r.notes.join('\n');
    Object.assign(p.done, { title: 1, ingr: 1, steps: 1 }); p.tab = 'rie'; toast('Letto: controlla i campi');
  } catch (e) { toast('Non sono riuscito a leggere'); }
  S.impBusy = null; render();
}
function impDraft(p) {
  const r = blankRecipe(); const f = p.f; const notes = [];
  r.title = stripEmoji(f.title) || 'Ricetta'; const hd = String(f.ingr).match(/ingredienti[^\n]*?per\s+(\d+)/i); const sv = +(String(f.serv).match(/\d+/) || [])[0] || (hd ? +hd[1] : 0); r.servings = sv && sv <= 20 ? sv : 4;
  r.prep = minsOf(f.prep) || 0; r.cook = minsOf(f.cook) || 0; r.min = r.prep + r.cook || 30;
  r.ingr = cleanIngrLines(String(f.ingr).split('\n').filter(l => !/^ingredienti\b/i.test(l.trim())), notes);
  r.steps = joinStepLines(String(f.steps).split('\n').filter(l => !/^(preparazione|procedimento)\s*:?$/i.test(l.trim())));
  r.notes = String(f.notes).split('\n').map(stripEmoji).filter(Boolean).concat(notes);
  if (p.photo) r._imgData = p.photo; return r;
}
function impOk() {
  const p = top(); if (!p || p.p !== 'imp') return;
  if (!String(p.f.ingr).trim() && !String(p.f.steps).trim()) { toast('Seleziona almeno gli ingredienti o la preparazione'); return; }
  const r = impDraft(p); S.stack.pop(); push({ p: 'recedit', draft: r }); toast('Controlla e salva: calorie e valori li calcolo io');
}

/* ===== 1.8.2 · Stagionalità di frutta e verdura fresche =====
   Le ricette restano tutte, tutto l'anno. Nella scheda del piatto un ingrediente fresco fuori stagione
   propone alternative di stagione da scegliere (o lo tieni); il generatore propone più di rado i piatti
   in cui l'ingrediente fuori stagione è il protagonista. Conserve e surgelati vanno bene sempre. */
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const rng = (a, b) => { const o = []; for (let m = a; ; m = m % 12 + 1) { o.push(m); if (m === b) break; } return o; };
/* mesi di stagione in Italia (1 = gennaio) e alternative: [nome mostrato, testo per riconoscere l'ingrediente] */
const STAGIONI = {
  'Pomodori': { m: rng(6, 9), alt: [['Pomodori pelati', 'pomodori pelati'], ['Passata di pomodoro', 'passata di pomodoro'], ['Peperoni', 'peperoni'], ['Carote', 'carote']] },
  'Zucchine': { m: rng(5, 9), alt: [['Zucca', 'zucca'], ['Broccoli', 'broccoli'], ['Cavolfiore', 'cavolfiore'], ['Zucchine surgelate', 'zucchine surgelate'], ['Carote', 'carote']] },
  'Melanzane': { m: rng(6, 9), alt: [['Zucca', 'zucca'], ['Funghi', 'funghi champignon'], ['Melanzane grigliate surgelate', 'melanzane grigliate surgelate'], ['Zucchine', 'zucchine']] },
  'Peperoni': { m: rng(6, 10), alt: [['Zucca', 'zucca'], ['Carote', 'carote'], ['Peperoni grigliati surgelati', 'peperoni grigliati surgelati'], ['Pomodori', 'pomodori']] },
  'Friggitelli': { m: rng(6, 9), alt: [['Zucchine', 'zucchine'], ['Broccoli', 'broccoli'], ['Cime di rapa', 'cime di rapa']] },
  'Fagiolini': { m: rng(6, 9), alt: [['Fagiolini surgelati', 'fagiolini surgelati'], ['Piselli surgelati', 'piselli surgelati'], ['Broccoli', 'broccoli'], ['Cavolfiore', 'cavolfiore']] },
  'Cetrioli': { m: rng(6, 9), alt: [['Finocchi', 'finocchi'], ['Sedano', 'sedano'], ['Ravanelli', 'ravanelli'], ['Carote', 'carote']] },
  'Fiori di zucca': { m: rng(5, 8), alt: [['Spinaci', 'spinaci'], ['Funghi', 'funghi champignon'], ['Carciofi', 'carciofi']] },
  'Zucca': { m: [9, 10, 11, 12, 1, 2], alt: [['Carote', 'carote'], ['Patate dolci', 'patate dolci'], ['Zucchine', 'zucchine'], ['Zucca surgelata', 'zucca surgelata']] },
  'Carciofi': { m: [11, 12, 1, 2, 3, 4], alt: [['Zucchine', 'zucchine'], ['Carciofi surgelati', 'carciofi surgelati'], ['Melanzane', 'melanzane'], ['Fagiolini', 'fagiolini'], ['Asparagi', 'asparagi']] },
  'Finocchi': { m: [10, 11, 12, 1, 2, 3, 4], alt: [['Sedano', 'sedano'], ['Cetrioli', 'cetrioli'], ['Zucchine', 'zucchine']] },
  'Cavolfiore': { m: [10, 11, 12, 1, 2, 3], alt: [['Zucchine', 'zucchine'], ['Fagiolini', 'fagiolini'], ['Cavolfiore surgelato', 'cavolfiore surgelato'], ['Broccoli surgelati', 'broccoli surgelati']] },
  'Broccoli': { m: [10, 11, 12, 1, 2, 3, 4], alt: [['Zucchine', 'zucchine'], ['Fagiolini', 'fagiolini'], ['Broccoli surgelati', 'broccoli surgelati'], ['Asparagi', 'asparagi']] },
  'Cavolo nero': { m: [10, 11, 12, 1, 2, 3], alt: [['Bietole', 'bietole'], ['Spinaci surgelati', 'spinaci surgelati'], ['Zucchine', 'zucchine']] },
  'Verza': { m: [10, 11, 12, 1, 2, 3], alt: [['Zucchine', 'zucchine'], ['Fagiolini', 'fagiolini'], ['Bietole', 'bietole'], ['Spinaci surgelati', 'spinaci surgelati']] },
  'Cavolo viola': { m: [10, 11, 12, 1, 2, 3], alt: [['Carote', 'carote'], ['Cetrioli', 'cetrioli'], ['Insalata', 'lattuga']] },
  'Cavolo cappuccio': { m: [10, 11, 12, 1, 2, 3, 4], alt: [['Zucchine', 'zucchine'], ['Fagiolini', 'fagiolini'], ['Insalata', 'lattuga'], ['Carote', 'carote']] },
  'Spinaci': { m: [10, 11, 12, 1, 2, 3, 4, 5], alt: [['Bietole', 'bietole'], ['Spinaci surgelati', 'spinaci surgelati'], ['Rucola', 'rucola'], ['Zucchine', 'zucchine']] },
  'Scarola': { m: [9, 10, 11, 12, 1, 2, 3], alt: [['Insalata', 'lattuga'], ['Rucola', 'rucola'], ['Bietole', 'bietole']] },
  'Radicchio': { m: [10, 11, 12, 1, 2, 3], alt: [['Insalata', 'lattuga'], ['Rucola', 'rucola'], ['Cavolo viola', 'cavolo viola']] },
  'Asparagi': { m: [3, 4, 5, 6], alt: [['Fagiolini', 'fagiolini'], ['Broccoli', 'broccoli'], ['Zucchine', 'zucchine'], ['Asparagi surgelati', 'asparagi surgelati']] },
  'Topinambur': { m: [10, 11, 12, 1, 2, 3], alt: [['Patate', 'patate'], ['Carote', 'carote']] },
  'Ravanelli': { m: [3, 4, 5, 6], alt: [['Finocchi', 'finocchi'], ['Carote', 'carote'], ['Cetrioli', 'cetrioli']] },
  'Arance': { m: [11, 12, 1, 2, 3, 4], alt: [['Pesche', 'pesche'], ['Albicocche', 'albicocche'], ['Mele', 'mele'], ['Succo d\'arancia', 'succo d\'arancia']] },
  'Mandarini': { m: [11, 12, 1, 2], alt: [['Mele', 'mele'], ['Pesche', 'pesche'], ['Albicocche', 'albicocche']] },
  'Pesche': { m: rng(6, 9), alt: [['Mele', 'mele'], ['Pere', 'pere'], ['Arance', 'arance'], ['Pesche sciroppate', 'pesche sciroppate']] },
  'Albicocche': { m: [5, 6, 7], alt: [['Mele', 'mele'], ['Pere', 'pere'], ['Arance', 'arance'], ['Albicocche secche', 'albicocche secche']] },
  'Fichi': { m: [8, 9], alt: [['Pere', 'pere'], ['Mele', 'mele'], ['Fichi secchi', 'fichi secchi']] },
  'Castagne': { m: [10, 11, 12], alt: [['Patate dolci', 'patate dolci'], ['Castagne secche', 'castagne secche']] },
  'Melograno': { m: [10, 11, 12], alt: [['Mirtilli surgelati', 'mirtilli surgelati'], ['Arance', 'arance']] }
};
const FRAGOLE = { m: [4, 5, 6], alt: [['Mele', 'mele'], ['Arance', 'arance'], ['Frutti di bosco surgelati', 'frutti di bosco surgelati'], ['Pere', 'pere']] };
const CONSERVA_RX = /surgel|congelat|pelat|passata|polpa|in scatola|conserv|sott.?olio|sott.?aceto|secch|essiccat|disidrat|in succo|barattolo|sciroppat|confettur|marmellat|purea|succo|grigliat\w* surgel|in polvere/i;
const monthOf = k => k2d(k).getMonth() + 1;
function seasonInfo(L) {
  if (!L || L.hdr || !L.key) return null;
  const txt = String(L.t || '') + ' ' + String(L.n || '');
  if (CONSERVA_RX.test(txt)) return null;
  if (/fragol/i.test(txt)) return FRAGOLE;
  return STAGIONI[L.key] || null;
}
/* fuori stagione nel mese m? */
function offSeason(L, m) { const s = seasonInfo(L); return !!s && !s.m.includes(m); }
function seasonRange(s) { const a = s.m[0], b = s.m[s.m.length - 1]; return a === b ? MESI[a - 1] : `da ${MESI[a - 1]} a ${MESI[b - 1]}`; }
/* alternative di stagione per quel mese (le conserve e i surgelati sempre) */
function seasonAlts(L, m) {
  const s = seasonInfo(L); if (!s) return [];
  return s.alt.filter(([, txt]) => { const p = NUTRI.parse('100 g ' + txt, 1); return p.key && !offSeason(p, m); });
}
/* quanto pesa il fuori stagione in una ricetta (0..1), per il generatore */
const OFF_CACHE = new Map();
/* peso sconosciuto ("branzino 2 medi"): conto 100 g */
function recipeOffShare(r, m) {
  const ck = r.id + '|' + m + '|' + (r.ingr || []).length; if (OFF_CACHE.has(ck)) return OFF_CACHE.get(ck);
  let tot = 0, off = 0; for (const L of recipeLines(r)) { if (L.hdr) continue; if (L.key === 'Acqua' || L.qb || L.opt) continue; const g = lineG(L) || (L.q != null || /\d/.test(L.t || '') ? 100 : 0); if (!(g > 0)) continue; tot += g; if (offSeason(L, m)) off += g; }
  const v = tot ? off / tot : 0; OFF_CACHE.set(ck, v); return v;
}
function seasonPenalty(r, m) { const sh = recipeOffShare(r, m); return sh >= 0.25 ? 0.8 : sh >= 0.1 ? 0.35 : 0; }
function offList(r, m) { const o = []; for (const L of recipeLines(r)) if (offSeason(L, m) && !o.includes(L.key)) o.push(L.key); return o; }

/* ---------- scheda: scegli l'alternativa ---------- */
function seasonSheet(i) {
  const c = planCtx(); if (!c.it) return; const L = dishLines(c.it)[+i]; const m = monthOf(c.dk); const s = seasonInfo(L); if (!s) return;
  const G = lineG(L); const alts = seasonAlts(L, m); const name = L.n || L.key;
  const kc = txt => { const p = NUTRI.parse(Math.round(G || 100) + ' g ' + txt, 1); return p.m ? Math.round(p.m[0]) : 0; };
  S.seasCtx = { i: +i };
  sheet(`<h3>${esc(name)} a ${MESI[m - 1]}</h3><p class="sub">${esc(L.key)} freschi: di stagione ${esc(seasonRange(s))}. Scegli con cosa farli in questo piatto${G ? ` (${fmt(G)} g a porzione)` : ''}: vale solo per questo giorno, oppure anche per la ricetta se accendi la spunta nella scheda.</p>
    <div class="menu">${alts.map(([lab, txt], j) => `<button data-a="dlswap" data-v="${j}"><span>${esc(lab)}</span>${G ? `<small>${fmt(kc(txt))} cal</small>` : ''}</button>`).join('')}
    <button data-a="dlkeep">Tengo questo ingrediente</button><button data-a="dlback">Indietro</button></div>`);
}
function dishSwap(j) {
  const c = planCtx(); const sc = S.seasCtx; if (!c.it || !sc || c.it.cooked) return; const ing = dishMat(c.it); const L = ing[sc.i]; if (!L) return;
  const alt = seasonAlts(L, monthOf(c.dk))[+j]; if (!alt) return; const G = lineG(L) || 100;
  const N = Object.assign(NUTRI.parse(`${Math.round(G * 10) / 10} g ${alt[1]}`, 1), { ch: 1, sw: L.n || L.key, orig: clone(L) });
  if (L.fid) delete N.fid; ing[sc.i] = N; dishAfterEdit(c.it); planItemSheet(c.dk, c.m, c.id); render(); toast(`${alt[0]} al posto di ${String(L.n || L.key).toLowerCase()}`);
}
function dishUnswap(i) { const c = planCtx(); if (!c.it || c.it.cooked) return; const ing = dishMat(c.it); const L = ing[+i]; if (!L || !L.orig) return; ing[+i] = L.orig; dishAfterEdit(c.it); reDish(); }
function dishKeep() { const c = planCtx(); const sc = S.seasCtx; if (!c.it || !sc) return; const L = dishMat(c.it)[sc.i]; if (L) L.keep = 1; save.plan(); planItemSheet(c.dk, c.m, c.id); }

/* ===== 1.9 · Piano equilibrato: piramide come priorità, proteine e grassi del giorno, regola 80/20 =====
   Nessuna ricetta viene esclusa per questi criteri: cambiano solo le priorità del generatore.
   Obiettivi del giorno: proteine 100–150 g, grassi al massimo 65 g, il resto carboidrati (calorie: le tue). */
const MACRO_DEF = { pMin: 100, pMax: 150, fMax: 65 };
const macroGoal = () => Object.assign({}, MACRO_DEF, S.settings.macro || {});
const SFIZIO_RX = /fritt|frittur|pizza|burger|hamburger|panin|lasagn|carbonara|tiramis|cheesecake|nutella|caramell|cioccolat|panna|crem[ae] pasticc|bomb[eo]l|ciambell|churros|donut|brownie|cookie|biscott|torta|crostat|gelat|dolc/i;
/* sfizio (il 20%): dolci, fritti, pizza e simili, o piatti molto grassi */
function isSfizio(r) {
  if (!r) return false; if ((r.courses || []).includes('Dolce')) return true;
  if (SFIZIO_RX.test(r.title)) return true;
  const v = recipeVals(r, 1); return v.k > 0 && (v.F * 9 / v.k > 0.45 || v.k > 950);
}
/* quanto è equilibrata 1 porzione per un pasto principale */
function macroScore(r, ctx) {
  const v = recipeVals(r, 1); if (!(v.k > 0)) return -1;
  const g = macroGoal(); const fPct = v.F * 9 / v.k;
  const pMeal = ctx.mode === 'mains' ? 40 : 35; // proteine che vorrei in un pasto principale
  let s = Math.max(-1.5, Math.min(2.2, (v.P - 20) / (pMeal - 20) * 2)) * (ctx.pBoost || 1);
  if (fPct > 0.33) s -= Math.min(3, (fPct - 0.33) * 14); // grassi oltre ~1/3 delle calorie (65 g su ~1.900 kcal)
  if (v.F > g.fMax * 0.55) s -= 1; // da solo si mangerebbe più di metà dei grassi del giorno
  if (ctx.fLeft != null) { const over = v.F - ctx.fLeft; if (over > 0) s -= Math.min(3, over / 6); } // grassi rimasti nella giornata
  return s;
}
/* piramide: verdura, cereali integrali e varietà di cereali */
const INTEGRALE_RX = /integral|farro|orzo|avena|grano saraceno|quinoa|miglio|bulgur|segale/i;
function pyramidScore(r, ctx) {
  let s = 0; if ((r.veg || 0) >= 150) s += 0.7; else if ((r.veg || 0) >= 80) s += 0.3;
  if ((r.ingr || []).some(l => INTEGRALE_RX.test(l))) s += 0.4;
  if (ctx.cer) for (const x of recipeVars(r)) if (x.dry && ctx.cer[x.vi.v]) s -= 0.7 * ctx.cer[x.vi.v]; // stesso cereale più volte nella settimana
  return s;
}
function sfizioScore(r, ctx) {
  if (!isSfizio(r)) return 0;
  if (ctx.mode === 'mains') return -2.5; // solo pranzi o cene: il più possibile equilibrati
  return (ctx.sfz || 0) < (ctx.sfzMax || 0) ? -0.2 : -3; // 80/20: lo sfizio ha il suo spazio, poi basta
}
const NO_AVANZO_RX = /fritt|insalat|tartar|carpacc|crud|panzanell|bruschett|piadin|tramezz|panin|toast|crepe|pizza|burger|soufflé|souffle/i;
function balanceScore(r, ctx) { return macroScore(r, ctx) + pyramidScore(r, ctx) + sfizioScore(r, ctx) - (ctx.leftNext && NO_AVANZO_RX.test(r.title) ? 1.5 : 0); } // cena che diventa il pranzo di domani: meglio un piatto che regge il giorno dopo
function notePick(ctx, r) {
  if (isSfizio(r)) ctx.sfz = (ctx.sfz || 0) + 1;
  ctx.cer = ctx.cer || {}; for (const x of recipeVars(r)) if (x.dry) ctx.cer[x.vi.v] = (ctx.cer[x.vi.v] || 0) + 1;
}
/* proteine già nel giorno → spinta sulle proteine del prossimo pasto principale */
function proteinBoost(dk, mainsLeft) {
  const g = macroGoal(); const have = dayTotals(dk).P; const need = Math.max(0, g.pMin - have) / Math.max(1, mainsLeft);
  return Math.max(0.8, Math.min(2.2, need / 35));
}
/* dolci come spuntino: 1–2 a settimana quando generi tutti i pasti */
function sweetPool() { return S.recipes.filter(r => r.nut && !r.noPlan && ((r.courses || []).some(c => c === 'Dolce' || c === 'Merenda' || c === 'Snack')) && recipeVals(r, 1).k >= 100 && recipeVals(r, 1).k <= 380); }
function pickSweet(ctx) {
  let best = null, bs = -1e9; for (const r of sweetPool()) { if (ctx.used.has(r.id)) continue; let s = Math.random() * 2; const w = ctx.recent[r.id]; if (w != null) s -= w <= 2 ? 2 : 0.8; const v = recipeVals(r, 1); s += Math.min(1.5, v.P / 10); s -= Math.min(2, Math.max(0, v.F * 9 / v.k - 0.4) * 8); if (s > bs) { bs = s; best = r; } }
  if (best) ctx.used.add(best.id); return best;
}
/* porzioni di un pasto principale quando generi solo pranzi/cene: circa il 35% delle calorie del giorno */
function tuneMains(dk) {
  const d = planDay(dk), g = goalFor(dk); const free = it => !it.lock && !it.done && !it.cooked && !it.ing && !it.skip;
  for (const m of ['pranzo', 'cena']) for (const it of d[m]) if (it.t === 'recipe' && !it.side && free(it) && isCookable(it)) {
    it.f = 1; const k = itemVals(it).k; const side = d[m].filter(x => x.side && isActive(x)).reduce((a, x) => a + itemVals(x).k, 0);
    if (k > 0) it.f = Math.max(0.7, Math.min(1.4, Math.round((g.k * 0.35 - side) / k * 20) / 20));
  }
}
/* riepilogo del giorno per la Settimana */
function macroDay(dk) { const t = dayTotals(dk), g = macroGoal(); return { P: t.P, F: t.F, okP: t.P >= g.pMin && t.P <= g.pMax, okF: t.F <= g.fMax }; }

/* ---------- stagione: esclusa solo se il fuori stagione è il piatto; la stagione scritta a mano vale sempre ---------- */
const SEASON_MONTHS = { Inverno: [12, 1, 2], Primavera: [3, 4, 5], Estate: [6, 7, 8], Autunno: [9, 10, 11] };
function calcSeasons(r) { const o = []; for (const [s, ms] of Object.entries(SEASON_MONTHS)) { const sh = ms.reduce((a, m) => a + recipeOffShare(r, m), 0) / ms.length; if (sh < 0.5) o.push(s); } return o.length === 4 ? ["Tutto l'anno"] : o; }
function manualSeasons(r) { return r.seasonSet ? (r.colls || []).filter(c => SEASON_NAMES.includes(c)) : []; }
function seasonHardOk(r, wk) {
  const ms = manualSeasons(r); const s = season(wk);
  if (ms.length) return ms.includes(s) || ms.includes("Tutto l'anno");
  const mid = monthOf(addD(wk, 3)); return recipeOffShare(r, mid) < 0.5;
}
/* stagione dichiarata (collezioni, note di Ricette Felici, "estiva" nel titolo): solo più di rado */
function seasonSoft(r, wk) {
  if (r.seasonSet) return 0; const s = season(wk); let p = 0;
  for (const [k, rx] of Object.entries(SEASON_RX)) if (k !== s && rx.test(r.title)) p += 1.5;
  const c = seasonsOf(r); if (c.length && !c.includes(s) && !c.includes("Tutto l'anno")) p += 1;
  return p;
}
function seasonLine(r) {
  const ms = manualSeasons(r); const m = monthOf(today()); const off = offList(r, m);
  const st = ms.length ? ms.join(', ') : calcSeasons(r).join(', ') || 'nessuna';
  return `<p class="seasl">Stagione: <b>${esc(st)}</b>${ms.length ? '' : ' · calcolata dagli ingredienti'}${off.length ? ` · fuori stagione a ${MESI[m - 1]}: ${esc(off.join(', ').toLowerCase())}` : ''}</p>`;
}

/* ---------- categorie automatiche dagli ingredienti (solo dove mancano) ---------- */
const PASTA_RX = /\b(pasta|spaghett\w*|penne|fusilli|rigatoni|linguine|tagliatell\w*|farfalle|orecchiette|maccheron\w*|paccheri|mezze maniche|calamarata|gnocch\w*|lasagn\w*|tortellin\w*|raviol\w*|udon|noodles?|bucatini|trofie|pappardelle|ditalini|tubetti|conchiglie)\b/i;
const CEREALI_RX = /\b(riso|farro|orzo|quinoa|cous ?cous|avena|bulgur|miglio|grano saraceno|polenta)\b/i;
const ANIMALE_RX = /\b(burro|panna|latte|yogurt|miele|uov\w*|albume|tuorl\w*|formagg\w*|parmigian\w*|grana|ricotta|mozzarell\w*|pecorino|fiocchi di latte|stracchino|robiola|mascarpone|philadelphia|skyr|gelatina)\b/i;
function autoCats(r) {
  const c = new Set(); const ing = (r.ingr || []).join('\n'); const gr = recipeGroups(r);
  const p = r.prot; if (p === 'pesce' || gr.pesce) c.add('Pesce'); if (p === 'legumi' || gr.legumi) c.add('Legumi');
  if (p === 'carne bianca' || gr.carneB) c.add(/pollo|tacchino/i.test(ing) ? 'Pollo' : 'Carne'); if (p === 'carne rossa' || gr.carneR || gr.salumi) c.add('Carne');
  if (p === 'uova') c.add('Uovo'); if (p === 'formaggi') c.add('Latticini');
  const big = recipeLines(r).filter(L => !L.hdr && L.key && (lineG(L) >= 40 || (!lineG(L) && /\d/.test(L.t || '')))).map(L => L.key + ' ' + (L.n || '')).join('\n'); // solo ingredienti con un peso vero: "pasta di sesamo" o "pasta madre" non fanno un primo
  if (PASTA_RX.test(big) && !/pasta (madre|matta|per pizza|di sesamo|di mandorl|di nocciol|frolla|sfoglia|brisè|brisee|fillo)/i.test(big)) c.add('Pasta'); if (CEREALI_RX.test(big)) c.add('Cereali');
  if (/zupp|vellutat|minestr|crema di|passato di/i.test(r.title)) c.add('Zuppa'); if (/insalat/i.test(r.title)) c.add('Insalata');
  if ((r.courses || []).includes('Dolce')) c.add('Dolce');
  const meat = c.has('Pesce') || c.has('Carne') || c.has('Pollo') || /\b(prosciutt|speck|pancett|salam|wurstel|bresaola|tonno|acciugh|alici|salmone|gamber|cozz|vongol)/i.test(ing);
  if (!meat) { c.add('Vegetariano'); if (!ANIMALE_RX.test(ing) && !c.has('Uovo') && !c.has('Latticini')) c.add('Vegano'); }
  if (!c.size && meat) c.add(/tonno|acciugh|alici|salmone|gamber|cozz|vongol/i.test(ing) ? 'Pesce' : 'Carne');
  return [...c];
}
/* una volta: categorie dove mancano; pesce e carne non le metto se non ci sono */
function migrateCats() { let n = 0; for (const r of S.recipes) if (!r.cats || !r.cats.length) { r.cats = autoCats(r); r.catsAuto = 1; n++; } if (n) save.recipes(); return n; }

/* ===== Peso e misure (Impostazioni → Peso e misure) =====
   S.body = { log: [{ id, d: 'AAAA-MM-GG', w: kg, c: { vita: cm, … }, bf: % massa grassa }], sites: ['collo', 'vita', 'fianchi'] }
   - la linea di tendenza è una media mobile esponenziale che tiene conto dei giorni tra una pesata e l'altra
     (ogni giorno pesa il 10%: un etto d'acqua in più non sposta quasi niente);
   - il ritmo è la retta delle pesate delle ultime 6 settimane;
   - il consumo stimato confronta le kcal medie del diario con quel ritmo (7.700 kcal ≈ 1 kg). */
const BODY_SITES = [['collo', 'Collo'], ['petto', 'Petto'], ['vita', 'Vita'], ['fianchi', 'Fianchi'], ['braccio', 'Braccio'], ['coscia', 'Coscia'], ['polpaccio', 'Polpaccio']];
const SITE_LABEL = Object.fromEntries(BODY_SITES);
const KCAL_KG = 7700;
function bodyDef() { return { log: [], sites: ['collo', 'vita', 'fianchi'] }; }
function bodyLog() { return (S.body && S.body.log || []).slice().sort((a, b) => a.d.localeCompare(b.d)); }
function numIt(v) { const x = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(x) ? null : x; }
const bLabel = k => dLabel(k) + (k.slice(0, 4) !== today().slice(0, 4) ? ' ' + k.slice(0, 4) : '');
const kg1 = x => (Math.round(x * 10) / 10).toFixed(1).replace('.', ',');
/* tendenza a ogni pesata */
function bodyTrend(log) {
  let t = null, prev = null; const out = [];
  for (const e of log) { if (e.w == null) continue; if (t == null) t = e.w; else { const days = Math.max(1, dayDiff(prev, e.d)); t += (1 - Math.pow(0.9, days)) * (e.w - t); } prev = e.d; out.push({ d: e.d, w: e.w, t }); }
  return out;
}
/* retta delle pesate tra due date: kg al giorno */
function bodySlope(pts) {
  if (pts.length < 3) return null; const x0 = pts[0].d; const X = pts.map(p => dayDiff(x0, p.d)), Y = pts.map(p => p.w); if (X[X.length - 1] < 14) return null;
  const mx = X.reduce((a, b) => a + b, 0) / X.length, my = Y.reduce((a, b) => a + b, 0) / Y.length;
  let n = 0, d = 0; X.forEach((x, i) => { n += (x - mx) * (Y[i] - my); d += (x - mx) * (x - mx); }); return d ? n / d : null;
}
function bodyRate(days = 42) {
  const log = bodyLog().filter(e => e.w != null); if (!log.length) return null;
  const end = log[log.length - 1].d; let from = addD(end, -days); let pts = log.filter(e => e.d >= from);
  if (pts.length < 3) { from = addD(end, -days * 2); pts = log.filter(e => e.d >= from); }
  const s = bodySlope(pts); return s == null ? null : { perWeek: s * 7, from: pts[0].d, to: end, n: pts.length };
}
/* consumo stimato: kcal medie dei giorni registrati + quello che dice il peso */
function bodyTdee() {
  const r = bodyRate(42); if (!r) return null; const t0 = today(); let n = 0, k = 0;
  for (let d = r.from; d <= r.to && d < t0; d = addD(d, 1)) if (dayHas(d)) { k += dayTotals(d).k; n++; }
  if (n < 14) return null; const intake = k / n; return { intake, tdee: intake - r.perWeek / 7 * KCAL_KG, rate: r, days: n };
}
/* grafico a linea: valori (punti) e tendenza (linea) */
function lineSVG(pts, opt) {
  const W = 340, H = opt.h || 200, L = 34, B = 26, T = 10, R = 6;
  if (!pts.length) return '';
  const xs = pts.map(p => dayDiff(pts[0].d, p.d)), span = Math.max(1, xs[xs.length - 1]);
  const vals = pts.map(p => p.v).concat(pts.filter(p => p.t != null).map(p => p.t));
  let lo = Math.min(...vals), hi = Math.max(...vals); const pad = Math.max(opt.minSpan || 1, hi - lo) * 0.15; lo -= pad; hi += pad;
  const st = [0.5, 1, 2, 5, 10, 20].find(s => (hi - lo) / s <= 5) || 50; lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st;
  const x = i => L + (W - L - R) * (xs[i] / span), y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
  let s = `<svg class="chart wchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opt.label)}">`;
  for (let v = lo; v <= hi + 1e-6; v += st) s += `<line x1="${L}" x2="${W - R}" y1="${r1(y(v))}" y2="${r1(y(v))}" class="grid"/><text x="${L - 6}" y="${r1(y(v) + 3.5)}" class="ax" text-anchor="end">${String(Math.round(v * 10) / 10).replace('.', ',')}</text>`;
  // mesi sull'asse x
  let mk = null, lx = -99; pts.forEach(p => { const m = p.d.slice(0, 7); if (m !== mk) { mk = m; const xi = Math.max(L, L + (W - L - R) * Math.max(0, dayDiff(pts[0].d, m + '-01')) / span); if (xi <= W - R - 14 && xi - lx >= 24) { s += `<text x="${r1(xi)}" y="${H - 8}" class="xs">${MM[+m.slice(5) - 1]}</text>`; lx = xi; } } }); // un mese per etichetta, senza sovrapporle
  if (pts.some(p => p.t != null)) s += `<path class="trend" d="${pts.map((p, i) => (i ? 'L' : 'M') + r1(x(i)) + ',' + r1(y(p.t))).join('')}"/>`;
  else if (pts.length > 1) s += `<path class="trend thin" d="${pts.map((p, i) => (i ? 'L' : 'M') + r1(x(i)) + ',' + r1(y(p.v))).join('')}"/>`;
  pts.forEach((p, i) => { s += `<circle cx="${r1(x(i))}" cy="${r1(y(p.v))}" r="3.2" class="pt"><title>${esc(bLabel(p.d))}: ${String(p.v).replace('.', ',')} ${opt.unit}</title></circle>`; });
  return s + '</svg>';
}
function bodyMetrics() { // cosa si può vedere nel grafico
  const log = bodyLog(); const out = [['w', 'Peso']];
  for (const [k, l] of BODY_SITES) if (log.some(e => e.c && e.c[k] != null)) out.push([k, l]);
  if (log.some(e => e.bf != null)) out.push(['bf', 'Massa grassa']);
  return out;
}
function viewPeso(p) {
  if (!S.body) S.body = bodyDef();
  const log = bodyLog(), wl = log.filter(e => e.w != null), last = wl[wl.length - 1], tr = bodyTrend(wl), tl = tr[tr.length - 1];
  const range = p.range || '6m', metric = p.metric || 'w'; const t0 = today();
  const from = range === 'all' ? '0000' : addD(t0, -({ '3m': 91, '6m': 182, '1a': 365 }[range]));
  let chart = '', head = '';
  if (metric === 'w') {
    const pts = tr.filter(q => q.d >= from).map(q => ({ d: q.d, v: q.w, t: q.t }));
    chart = pts.length ? lineSVG(pts, { label: 'Peso e tendenza', unit: 'kg' }) : '';
    if (pts.length > 1) { const dv = pts[pts.length - 1].t - pts[0].t; head = `Tendenza nel periodo: <b>${dv > 0 ? '+' : ''}${kg1(dv)} kg</b>`; }
  } else {
    const get = e => metric === 'bf' ? e.bf : e.c && e.c[metric];
    const pts = log.filter(e => e.d >= from && get(e) != null).map(e => ({ d: e.d, v: get(e) }));
    chart = pts.length ? lineSVG(pts, { label: metric === 'bf' ? 'Massa grassa' : SITE_LABEL[metric], unit: metric === 'bf' ? '%' : 'cm', minSpan: 2 }) : '';
    if (pts.length > 1) { const dv = pts[pts.length - 1].v - pts[0].v; head = `Nel periodo: <b>${dv > 0 ? '+' : ''}${kg1(dv)} ${metric === 'bf' ? 'punti' : 'cm'}</b>`; }
  }
  const rate = bodyRate(), td = bodyTdee();
  const lastC = k => { for (let i = log.length - 1; i >= 0; i--) if (log[i].c && log[i].c[k] != null) return log[i]; return null; };
  const firstC = (k, d0) => log.find(e => e.d >= d0 && e.c && e.c[k] != null);
  const lastBf = [...log].reverse().find(e => e.bf != null);
  let h = `<div class="pg-h"><button class="ib" data-a="back" aria-label="Indietro">${IC.back}</button><h1>Peso e misure</h1><span class="sp"></span></div><div class="wrap peso">`;
  if (!wl.length) h += `<section class="card"><p class="sub">Ancora nessuna pesata. Aggiungine una o importa le pesate da MyFitnessPal (il file "Riepilogo-misure" dell'esportazione).</p></section>`;
  else {
    h += `<section class="card wsum"><div class="wbig"><span><b>${kg1(last.w)}</b> kg</span><small>ultima pesata · ${esc(bLabel(last.d))}</small></div>
    <div class="wgrid"><div><b>${kg1(tl.t)} kg</b><span>tendenza</span></div><div><b>${rate ? (rate.perWeek > 0 ? '+' : '') + kg1(rate.perWeek) : '–'}</b><span>kg a settimana</span></div><div><b>${(tl.t - wl[0].w > 0 ? '+' : '') + kg1(tl.t - wl[0].w)} kg</b><span>dal ${esc(wl[0].d.slice(8, 10) + ' ' + MM[+wl[0].d.slice(5, 7) - 1])}</span></div></div></section>`;
  }
  h += `<div class="row2 pad0"><button class="btn" data-a="wadd">${IC.plus} Aggiungi pesata o misure</button></div>`;
  const ms = bodyMetrics();
  if (log.length) {
    h += `<section class="card"><div class="chips">${ms.map(([k, l]) => `<button class="chip sm${metric === k ? ' on' : ''}" data-a="wmet" data-v="${k}">${l}</button>`).join('')}</div>
    ${chart || '<p class="sub">Nessun dato in questo periodo.</p>'}${head ? `<p class="sub wh">${head}${metric === 'w' ? ' · i punti sono le pesate, la linea la tendenza' : ''}</p>` : ''}
    <div class="seg wrange">${[['3m', '3 mesi'], ['6m', '6 mesi'], ['1a', 'Un anno'], ['all', 'Tutto']].map(([k, l]) => `<button class="${range === k ? 'on' : ''}" data-a="wrange" data-v="${k}">${l}</button>`).join('')}</div></section>`;
  }
  if (td) h += `<section class="card"><div class="lab">Consumo stimato</div><p class="wtd"><b>circa ${fmt(Math.round(td.tdee / 10) * 10)} kcal al giorno</b></p>
    <p class="sub">Nelle ultime settimane hai registrato in media ${fmt(td.intake)} kcal (${td.days} giorni) e il peso è andato ${rate.perWeek > 0.02 ? 'su' : rate.perWeek < -0.02 ? 'giù' : 'quasi fermo'} di ${kg1(Math.abs(rate.perWeek))} kg a settimana. È il consumo misurato con il tuo modo di registrare: utile per decidere le calorie, non un valore di laboratorio.</p></section>`;
  // circonferenze e massa grassa
  const sites = S.body.sites || [];
  const d30 = addD(t0, -30);
  h += `<h3 class="sech">Misure facoltative</h3><section class="card"><p class="sub">Le circonferenze sono marcatori: se la vita scende mentre il peso resta fermo, stai perdendo grasso. Misura sempre nello stesso punto e alla stessa ora.</p>
    <div class="wsites">${sites.map(k => { const e = lastC(k); const f = e && firstC(k, d30); const dv = e && f && f !== e ? e.c[k] - f.c[k] : null; return `<button class="wsite" data-a="wmet" data-v="${k}"><span>${SITE_LABEL[k]}</span><b>${e ? kg1(e.c[k]) + ' cm' : '–'}</b><small>${dv != null ? (dv > 0 ? '+' : '') + kg1(dv) + ' cm in 30 giorni' : e ? esc(bLabel(e.d)) : 'nessuna misura'}</small></button>`; }).join('')}
    <button class="wsite" data-a="wmet" data-v="bf"><span>Massa grassa</span><b>${lastBf ? kg1(lastBf.bf) + '%' : '–'}</b><small>${lastBf ? (lastBf.w ? 'magra ' + kg1(lastBf.w * (1 - lastBf.bf / 100)) + ' kg · ' : '') + esc(bLabel(lastBf.d)) : 'dal nutrizionista'}</small></button></div>
    <div class="lab">Circonferenze da seguire</div><div class="chips">${BODY_SITES.map(([k, l]) => `<button class="chip sm${sites.includes(k) ? ' on' : ''}" data-a="wsitet" data-v="${k}">${l}</button>`).join('')}</div></section>`;
  if (log.length) h += `<h3 class="sech">Tutte le misure</h3><div class="card list">${log.slice().reverse().slice(0, p.all ? 999 : 15).map(e => { const ex = []; for (const [k, l] of BODY_SITES) if (e.c && e.c[k] != null) ex.push(l.toLowerCase() + ' ' + kg1(e.c[k])); if (e.bf != null) ex.push('grassa ' + kg1(e.bf) + '%');
    return `<button class="lrow" data-a="wedit" data-id="${esc(e.id)}"><span><b>${e.w != null ? kg1(e.w) + ' kg' : 'Solo misure'}</b><small>${esc(bLabel(e.d))}${ex.length ? ' · ' + esc(ex.join(' · ')) : ''}</small></span>${IC.chev}</button>`; }).join('')}</div>${log.length > 15 && !p.all ? '<button class="lnk" data-a="wall">Mostra tutte</button>' : ''}`;
  h += `<h3 class="sech">Importa</h3><div class="card list"><label class="lrow"><span><b>Importa pesate da un file</b><small>CSV di MyFitnessPal ("Riepilogo-misure") o di un'altra app: data e peso. Le date già presenti vengono aggiornate.</small></span>${IC.chev}<input type="file" id="wfile" accept=".csv,.txt,text/csv,text/plain" hidden></label></div>`;
  return h + '</div>';
}
/* scheda per aggiungere o cambiare una misura */
function weightSheet(id) {
  const e = id ? (S.body.log || []).find(x => x.id === id) : null; const c = (e && e.c) || {}; const sites = S.body.sites || [];
  const shown = BODY_SITES.filter(([k]) => sites.includes(k) || c[k] != null);
  const open = e && (Object.keys(c).length || e.bf != null);
  sheet(`<h3>${e ? 'Cambia la misura' : 'Nuova pesata'}</h3><form class="form" data-f="weight" data-id="${esc(id || '')}">
  <label>Data<input name="d" type="date" value="${e ? e.d : today()}" max="${today()}" required></label>
  <label>Peso (kg)<input name="w" type="text" inputmode="decimal" value="${e && e.w != null ? String(e.w).replace('.', ',') : ''}" placeholder="es. 72,3"></label>
  <details class="full wdet"${open ? ' open' : ''}><summary>Misure facoltative</summary>
  <div class="wfi">${shown.map(([k, l]) => `<label>${l} (cm)<input name="c_${k}" type="text" inputmode="decimal" value="${c[k] != null ? String(c[k]).replace('.', ',') : ''}"></label>`).join('')}
  <label>Massa grassa (%)<input name="bf" type="text" inputmode="decimal" value="${e && e.bf != null ? String(e.bf).replace('.', ',') : ''}" placeholder="dal nutrizionista"></label>
  <p class="sub full">La massa magra è il resto: 100 − massa grassa. Le circonferenze da mostrare si scelgono nella pagina Peso e misure.</p></div></details>
  <div class="row2 full">${e ? `<button type="button" class="btn warn" data-a="wdel" data-id="${esc(e.id)}">Elimina</button>` : ''}<button class="btn" type="submit">Salva</button></div></form>`);
}
function weightSave(fd, id) {
  if (!S.body) S.body = bodyDef();
  const d = String(fd.get('d') || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) { toast('Manca la data'); return false; }
  const w = numIt(fd.get('w')); if (w != null && (w < 25 || w > 300)) { toast('Il peso non sembra giusto'); return false; }
  const c = {}; for (const [k] of BODY_SITES) { const v = numIt(fd.get('c_' + k)); if (v != null && v > 0) c[k] = v; }
  const bf = numIt(fd.get('bf')); if (bf != null && (bf <= 2 || bf >= 70)) { toast('La massa grassa va in percentuale (es. 18)'); return false; }
  if (w == null && !Object.keys(c).length && bf == null) { toast('Scrivi almeno il peso o una misura'); return false; }
  let e = id ? S.body.log.find(x => x.id === id) : null;
  if (e) { e.d = d; e.w = w; e.c = c; e.bf = bf; } // cambio: vale quello che c'è nella scheda
  else { e = S.body.log.find(x => x.d === d); if (!e) { e = { id: 'w' + uid(), d }; S.body.log.push(e); } if (w != null) e.w = w; e.c = Object.assign({}, e.c || {}, c); if (bf != null) e.bf = bf; } // stesso giorno: unisco
  if (e.w == null) delete e.w; if (!e.c || !Object.keys(e.c).length) delete e.c; if (e.bf == null) delete e.bf;
  save.body(); return true;
}
/* import: CSV con data e peso (MyFitnessPal: "Data,Peso" con 2026-09-10,73.9) */
function parseWeightCSV(txt) {
  const out = []; const lines = String(txt).replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim());
  if (!lines.length) return out;
  const delim = lines[0].includes(';') ? ';' : lines[0].includes('\t') ? '\t' : ',';
  const split = l => { const r = []; let cur = '', q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === delim && !q) { r.push(cur); cur = ''; } else cur += ch; } r.push(cur); return r.map(x => x.trim()); };
  const head = split(lines[0]).map(x => x.toLowerCase()); let wi = head.findIndex(x => /peso|weight|kg/.test(x)); const di = head.findIndex(x => /data|date|giorno/.test(x));
  for (const l of lines) {
    const cells = split(l); let d = null, w = null;
    const dc = di >= 0 ? cells[di] : cells.find(x => /\d{4}-\d{2}-\d{2}|\d{1,2}[\/.-]\d{1,2}[\/.-]\d{4}/.test(x)); if (!dc) continue;
    let m = dc.match(/(\d{4})-(\d{2})-(\d{2})/); if (m) d = `${m[1]}-${m[2]}-${m[3]}`; else { m = dc.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/); if (m) d = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; }
    if (!d) continue;
    const cand = wi >= 0 ? [cells[wi]] : cells.filter(x => x !== dc);
    for (const x of cand) { const v = numIt(String(x || '').replace(/[^\d.,]/g, '')); if (v != null && v >= 25 && v <= 300) { w = v; break; } }
    if (w != null) out.push({ d, w: Math.round(w * 10) / 10 });
  }
  return out;
}
async function importWeights(file) {
  if (!S.body) S.body = bodyDef();
  let rows; try { rows = parseWeightCSV(await file.text()); } catch (e) { rows = []; }
  if (!rows.length) { toast('Nel file non ho trovato date e pesi'); return; }
  let n = 0, u = 0;
  for (const r of rows) { const e = S.body.log.find(x => x.d === r.d); if (e) { if (e.w !== r.w) { e.w = r.w; u++; } } else { S.body.log.push({ id: 'w' + uid(), d: r.d, w: r.w }); n++; } }
  save.body(); render(); toast(`Pesate: ${n} nuove${u ? ', ' + u + ' aggiornate' : ''}, ${rows.length - n - u} già presenti`);
}
function bodySummary() { const wl = bodyLog().filter(e => e.w != null); if (!wl.length) return 'Pesate, circonferenze e massa grassa'; const l = wl[wl.length - 1]; const r = bodyRate(); return `${kg1(l.w)} kg il ${dLabel(l.d).toLowerCase()}${r ? ' · ' + (r.perWeek > 0 ? '+' : '') + kg1(r.perWeek) + ' kg a settimana' : ''}`; }

/* ===== Impostazioni, i miei pasti, dati nel telefono, primo avvio ===== */
const WD = [1, 2, 3, 4, 5, 6, 0];
function goalLine(g) { return `${fmt(g.k)} cal · C ${fmt(g.C)} · P ${fmt(g.P)} · G ${fmt(g.F)}`; }
function viewSettings() {
  const st = S.settings, G = st.goals, H = st.habits || {}, fam = st.family;
  const mealOpts = (sel, none = 'Nessuno') => `<option value="">${none}</option>` + S.meals.map(m => `<option value="${esc(m.id)}" ${sel === m.id ? 'selected' : ''}>${esc(m.n)}</option>`).join('');
  const tk = takeawayPool();
  const qdOpts = sel => `<option value="">A rotazione tra i take away</option>${tk.map(x => { const o = x.t === 'recipe' ? S.rmap[x.id] : S.mmap[x.id]; return `<option value="${esc(x.id)}" ${sel === x.id ? 'selected' : ''}>${esc(o.title || o.n)}</option>`; }).join('')}`;
  const sch = S.settings.schedule || defaultSchedule(H);
  const sopts = (v, m) => SLOT_OPTS.filter(o => m === 'pranzo' || o[0] !== 'avanzo').map(([k, l]) => `<option value="${k}" ${String(v) === k ? 'selected' : ''}>${l}</option>`).join('');
  const gf = st.gofun || {};
  let h = `<div class="pg-h"><button class="ib" data-a="back" aria-label="Indietro">${IC.back}</button><h1>Impostazioni</h1><span class="sp"></span></div><div class="wrap set">
  <div class="card list"><button class="lrow" data-a="peso"><span class="ai">${IC.progresso}</span><span><b>Peso e misure</b><small>${esc(bodySummary())}</small></span>${IC.chev}</button></div>
  <h3 class="sech">Obiettivi giornalieri</h3><div class="card list">
    <button class="lrow" data-a="goal" data-d="def"><span><b>Predefinito</b><small>${goalLine(G.def)}</small></span>${IC.chev}</button>
    ${WD.map(d => { const own = G.days && G.days[d]; return `<button class="lrow" data-a="goal" data-d="${d}"><span><b>${GGL[d]}</b><small>${own ? goalLine(Object.assign({}, G.def, own)) : 'come il predefinito'}</small></span>${own ? '<em class="tag">personalizzato</em>' : ''}${IC.chev}</button>`; }).join('')}
  </div><p class="sub">Come in MyFitnessPal: i giorni con un obiettivo diverso (per te sabato e domenica) valgono per diario, piano e progressi.</p>
  <h3 class="sech">Porzioni</h3><div class="card">${famHtml()}</div>
  <h3 class="sech">Diario</h3><div class="card"><label class="fr"><span>Ricette e pasti salvati</span><select data-lm="1">${[['ingredienti', 'Per ingredienti'], ['piatto', 'Come una sola voce']].map(([k, l]) => `<option value="${k}" ${(st.logMode || 'ingredienti') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <p class="sub">Per ingredienti: ogni ingrediente diventa una voce che puoi cambiare (olio 10 g, pasta 100 g…). Uso i prodotti con codice a barre che hai in dispensa o che hai scelto nella ricetta, altrimenti i valori medi.</p></div>
  <h3 class="sech">Abitudini per il piano</h3><div class="card">
    <button class="card online" data-a="lhsheet"><span class="ai">${IC.progresso}</span><span><b>Impara dal diario</b><small>Colazioni, spuntini, frutta e cene fuori che registri più spesso${H.autoLearn ? ' · aggiornamento automatico attivo' : ''}</small></span></button>
    <div class="lab">Colazioni a rotazione</div><div class="chips">${S.meals.map(m => `<button class="chip sm${(H.breakfasts || []).includes(m.id) ? ' on' : ''}" data-a="hab" data-f="breakfasts" data-id="${esc(m.id)}">${esc(m.n)}</button>`).join('')}</div>
    <label class="fr"><span>Colazione della domenica</span><select data-hab="sundayBreakfast">${mealOpts(H.sundayBreakfast, 'Come gli altri giorni')}</select></label>
    <div class="lab">Spuntini</div><div class="chips">${S.meals.map(m => `<button class="chip sm${(H.snacks || []).includes(m.id) ? ' on' : ''}" data-a="hab" data-f="snacks" data-id="${esc(m.id)}">${esc(m.n)}</button>`).join('')}</div>
    <label class="fr"><span>Frutta per arrivare all'obiettivo</span><select data-hab="fruit">${mealOpts(H.fruit)}</select></label>
  </div>
  <h3 class="sech">Tempo per cucinare</h3><div class="card">
    <p class="sub">La tua settimana tipo. Prima di generare un piano puoi cambiarla solo per quella settimana.</p>
    <div class="gsg"><span></span><b>Pranzo</b><b>Cena</b>${WD.map(d => `<span class="gsd">${GG[d]}</span><select data-sch="${d}" data-m="pranzo" aria-label="${GGL[d]} pranzo">${sopts((sch[d] || {}).pranzo, 'pranzo')}</select><select data-sch="${d}" data-m="cena" aria-label="${GGL[d]} cena">${sopts((sch[d] || {}).cena, 'cena')}</select>`).join('')}</div>
    <div class="lab">Quando ceni fuori o prendi da asporto</div>
    ${WD.filter(d => +(sch[d] || {}).cena === 0).map(d => `<label class="fr"><span>${GGL[d]}</span><select data-qd="${d}">${qdOpts((H.quickDinners || {})[d])}</select></label>`).join('') || '<p class="sub">Nessuna cena fuori nella settimana tipo.</p>'}
    <p class="sub">I take away sono le ricette segnate "fuori o take away" (piadina, rosticceria…) e i tuoi pasti "comprati fuori" (pizza). Non li cucini e non vanno nella spesa.</p>
  </div>
  <h3 class="sech">Go&amp;fun</h3><div class="card">
    <p class="sub">Piano per ridurre gradualmente la bevanda energetica: il numero massimo a settimana, una settimana dopo l'altra. Il piano lo rispetta e in Oggi vedi il contatore.</p>
    <label class="fr"><span>Pasto nel piano</span><select data-hab="gofun">${mealOpts(H.gofun, 'Non metterla nel piano')}</select></label>
    <label class="fr"><span>Settimane (max a settimana)</span><input id="gfplan" inputmode="numeric" value="${esc((gf.plan || []).join(', '))}"></label>
    <label class="fr"><span>Dalla settimana del</span><input id="gfstart" type="date" value="${esc(gf.start || '')}"></label>
    ${gf.start ? `<p class="sub">Questa settimana: massimo ${gofunLimit(monday(today()))}.</p>` : ''}
  </div>
  <h3 class="sech">I miei pasti</h3><div class="card list"><button class="lrow" data-a="mealnew"><span class="ai">${IC.plus}</span><span><b>Nuovo pasto</b><small>Anche ristorante o take away: con gli alimenti o una stima dei valori</small></span></button>${S.meals.map(m => { const v = mealVals(m); return `<button class="lrow" data-a="mealedit" data-id="${esc(m.id)}"><span><b>${esc(m.n)}${m.out ? ' <em class="tag">fuori</em>' : ''}</b><small>${fmt(v.k)} cal · P ${fmt(v.P)} g · ${m.items.length} alimenti</small></span>${IC.chev}</button>`; }).join('') || ''}</div>
  <h3 class="sech">Dati nel telefono</h3><div class="card list">
    <div class="lrow static"><span><b>Spazio usato</b><small id="stinfo">calcolo…</small></span></div>
    <button class="lrow" data-a="persist"><span><b>Proteggi i dati</b><small id="pstinfo">Chiede al telefono di non cancellarli quando manca spazio</small></span></button>
    <button class="lrow" data-a="offreview"><span><b>Collega gli alimenti a Open Food Facts</b><small>${S.foods.filter(f => f.barcode).length} collegati · ${offTodo().length} con marca da cercare (anche quelli di MyFitnessPal)</small></span>${IC.chev}</button>
    <button class="lrow" data-a="export"><span><b>Esporta un backup</b><small>Un file .json con diario, ricette, foto, piano e dispensa</small></span>${IC.chev}</button>
    <label class="lrow"><span><b>Importa un backup o il file dei tuoi dati</b><small>Sostituisce i dati in questo telefono</small></span>${IC.chev}<input type="file" id="impfile" accept=".json,application/json" hidden></label>
    <label class="lrow"><span><b>Importa ricette da RecipeKeeper</b><small>Il file .zip di "Esporta" in RecipeKeeper: aggiunge solo le ricette nuove</small></span>${IC.chev}<input type="file" id="rkfile" accept=".zip,application/zip" hidden></label>
    <button class="lrow danger" data-a="wipe"><span><b>Cancella tutto</b><small>Svuota l'app in questo telefono</small></span></button>
  </div>
  <p class="sub c">Cucina di casa · versione ${APP_VERSION}. Niente account e niente server: i dati stanno solo qui.</p></div>`;
  return h;
}
async function fillStorage() {
  const e = $('#stinfo'); if (!e) return;
  try { const s = await navigator.storage.estimate(); e.textContent = `${fmt((s.usage || 0) / 1048576, 1)} MB su circa ${fmt((s.quota || 0) / 1073741824, 1)} GB disponibili`; } catch (x) { e.textContent = 'Non disponibile in questo browser'; }
  const p = $('#pstinfo'); if (p) try { if (navigator.storage && navigator.storage.persisted && await navigator.storage.persisted()) p.textContent = 'Attivo: il telefono non li cancella da solo'; } catch (x) { }
}
function goalSheet(d) {
  const G = S.settings.goals; const isDef = d === 'def'; const g = isDef ? G.def : Object.assign({}, G.def, (G.days || {})[d] || {});
  sheet(`<h3>${isDef ? 'Obiettivo predefinito' : GGL[d]}</h3><form class="form" data-f="goal" data-d="${d}">
  <label>Calorie<input name="k" type="number" inputmode="numeric" value="${g.k}"></label><label>Carboidrati g<input name="C" type="number" inputmode="numeric" value="${g.C}"></label>
  <label>Proteine g<input name="P" type="number" inputmode="numeric" value="${g.P}"></label><label>Grassi g<input name="F" type="number" inputmode="numeric" value="${g.F}"></label>
  ${isDef ? `<label>Fibre g<input name="fi" type="number" value="${G.fi || 30}"></label><label>Zuccheri g<input name="su" type="number" value="${G.su || 78}"></label><label class="full">Sodio mg<input name="na" type="number" value="${G.na || 2300}"></label>` : ''}
  <p class="full sub" id="gchk"></p><button class="btn full" type="submit">Salva</button></form>
  ${!isDef && G.days && G.days[d] ? `<div class="menu"><button data-a="goalreset" data-d="${d}">Usa il predefinito</button></div>` : ''}`, sh => { const f = sh.querySelector('form'); const up = () => { const v = n => +f.elements[n].value || 0; const k = v('C') * 4 + v('P') * 4 + v('F') * 9; sh.querySelector('#gchk').textContent = `I macro valgono ${fmt(k)} cal (${k > v('k') * 1.05 ? 'più' : k < v('k') * 0.95 ? 'meno' : 'in linea con'} ${k > v('k') * 1.05 || k < v('k') * 0.95 ? 'delle calorie' : 'le calorie'}).`; }; f.addEventListener('input', up); up(); });
}
function mealEditSheet(id) {
  const m = S.mmap[id]; if (!m) return;
  sheet(`<h3>${esc(m.n)}</h3><form class="form" data-f="meal" data-id="${esc(m.id)}"><label class="full">Nome<input name="n" value="${esc(m.n)}"></label>
  ${m.items.map(([fid, q], i) => { const f = S.fmap[fid]; return `<label class="full mi"><span>${esc(f ? f.n : 'Alimento')}</span><span class="qin"><input name="q${i}" type="number" inputmode="decimal" step="any" value="${q}"> ${esc(f ? (f.u === 'pz' ? f.ul : f.u) : '')}</span></label>`; }).join('')}
  <label class="full">Pasto di solito<select name="ml">${MEALS.map(([x, l]) => `<option value="${x}" ${m.ml === x ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  <label class="chk full"><input type="checkbox" name="out" ${m.out ? 'checked' : ''}> Lo compro fuori (pasticceria, pizzeria): non va nella lista della spesa</label>
  <p class="sub full">Per togliere un alimento metti 0.</p><button class="btn full" type="submit">Salva</button></form>
  <div class="menu"><button class="danger" data-a="mealdel" data-id="${esc(m.id)}">Elimina il pasto</button></div>`);
}
function saveMealFromDiary(m) {
  const ents = (S.days[S.day] || {})[m] || []; const items = [];
  for (const e of ents) if (e.kind === 'food' && S.fmap[e.ref]) items.push([e.ref, e.q || S.fmap[e.ref].sv]); else if (e.kind === 'meal' && S.mmap[e.ref]) for (const [f, q] of S.mmap[e.ref].items) items.push([f, q * (e.f || 1)]);
  if (!items.length) { toast('Si possono salvare solo pasti fatti di alimenti'); return; }
  S.newMeal = { m, items };
  sheet(`<h3>Salva in I miei pasti</h3><p class="sub">${esc(items.map(([f]) => S.fmap[f].n).join(', '))}</p><form class="form" data-f="savemeal"><label class="full">Nome<input name="n" value="${esc(MEAL_LABEL[m])}" required></label><button class="btn full" type="submit">Salva</button></form>`);
}
function saveMealOk(name) {
  const nm = S.newMeal; if (!nm) return;
  S.meals.push({ id: 'p-' + uid(), n: String(name || '').trim() || MEAL_LABEL[nm.m], ml: nm.m, items: nm.items }); delete S.newMeal; reindex(); save.meals(); closeSheet(); render(); toast('Salvato in I miei pasti');
}
async function downloadFile(name, blob) {
  try { if (window.claude && window.claude.use) { const dl = await window.claude.use('downloads'); if (dl) { await dl.save({ filename: name, data: blob }); return true; } } } catch (e) { if (e && e.code === 'host_unavailable') { toast('Qui non posso salvare file: apri la pagina nel browser'); return false; } if (e && e.code && e.code !== 'unavailable') { toast('Download annullato'); return false; } }
  const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); return true;
}
async function doExport() {
  const p = await exportPack(); const blob = new Blob([JSON.stringify(p)], { type: 'application/json' });
  if (await downloadFile(`cucina-di-casa-backup-${today()}.json`, blob)) toast('Backup pronto: tienilo in Drive o sul computer');
}
async function doImport(file, sure) {
  let pack;
  try { pack = JSON.parse(await file.text()); } catch (e) { toast('Non riesco a leggere il file'); return; }
  if (!pack || pack.app !== 'cucina-di-casa') { toast('Questo file non è un archivio di Cucina di casa'); return; }
  if (S.hasData && !sure) { S.pendingPack = pack; sheet(`<h3>Sostituire i dati?</h3><p class="sub">Il file ha ${Object.keys(pack.days || {}).length} giorni di diario e ${(pack.recipes || []).length} ricette. Sostituisce quello che c'è in questo telefono: se non hai un backup, esportalo prima.</p><div class="row2"><button class="btn" data-a="impok">Sostituisci</button><button class="btn ghost" data-a="closesheet">Annulla</button></div>`); return; }
  await importNow(pack);
}
async function importNow(pack) {
  closeSheet(); S.ready = false; S.welcome = false; render(); $('#app').querySelector('p').textContent = 'Importo i tuoi dati…';
  try { await importPack(pack, 'replace'); try { migrate(); } catch (e) { } S.tab = 'oggi'; S.stack = []; S.day = today(); S.ready = true; render(); toast('Dati importati'); }
  catch (e) { S.ready = true; S.welcome = !S.hasData; render(); toast(e && e.message ? e.message : 'Importazione non riuscita'); }
}

/* ---------- primo avvio ---------- */
function viewWelcome() {
  return `<div class="welcome"><div class="wl-in"><div class="logo">${IC.ricette}</div><h1>Cucina di casa</h1>
  <p>Diario dei pasti, piano della settimana dalle tue ricette, lista della spesa e dispensa. Tutto resta in questo telefono.</p>
  <label class="btn">Importa il file dei tuoi dati<input type="file" id="impfile" accept=".json,application/json" hidden></label>
  <button class="btn ghost" data-a="startempty">Inizia da zero</button>
  <p class="sub">Il file dei tuoi dati (dati.json) contiene il diario degli ultimi mesi, le ricette di RecipeKeeper con le foto e le tue abitudini.</p></div></div>`;
}

/* ===== Avvio, disegno delle schermate, gestione dei tocchi ===== */
const APP_VERSION = '1.10';
const TABS = [['oggi', 'Diario'], ['ricette', 'Ricette'], ['spesa', 'Spesa'], ['progresso', 'Progresso']];
function viewTab(t) { if (t === 'piano') { S.tab = 'oggi'; S.diaryView = 'settimana'; } return t === 'piano' || (t === 'oggi' && S.diaryView === 'settimana') ? viewPiano() : t === 'ricette' ? viewRicette() : t === 'spesa' ? viewSpesa() : t === 'progresso' ? viewProgresso() : viewOggi(); }
function viewPage(p) {
  switch (p.p) {
    case 'add': return viewAdd(p); case 'food': return viewFood(p); case 'foodedit': return viewFoodEdit(p); case 'scan': return viewScan(p);
    case 'recipe': return viewRecipe(p); case 'recedit': return viewRecEdit(p); case 'settings': return viewSettings(); case 'peso': return viewPeso(p); case 'mealedit': return viewMealEdit(p); case 'panadd': return viewPanAdd(p); case 'pv': return viewPastoVeloce(p); case 'imp': return viewImport(p);
  }
  return '';
}
function navBar() { const n = (S.shop.items || []).filter(x => !x.done).length; return `<nav class="bnav">${TABS.map(([t, l]) => `<button class="${S.tab === t ? 'on' : ''}" data-a="tab" data-t="${t}" aria-label="${l}">${t === 'oggi' ? IC.piano : IC[t]}<span>${l}</span>${t === 'spesa' && n ? `<i class="badge">${n}</i>` : ''}</button>`).join('')}</nav>`; }
function render() {
  closePop(); const app = $('#app'); const p = top();
  if (!S.ready) { app.innerHTML = '<div class="boot"><div class="spin"></div><p>Apro i tuoi dati…</p></div>'; return; }
  if (S.welcome) { app.className = 'page'; app.innerHTML = viewWelcome(); return; }
  app.className = p ? 'page p-' + p.p : 'tabv t-' + S.tab;
  app.innerHTML = p ? viewPage(p) : viewTab(S.tab) + navBar();
  if (p && p.p === 'scan' && !S.scanStream && !S.scanBusy) { S.scanBusy = true; startScan().finally(() => { S.scanBusy = false; }); }
  if (p && p.p === 'settings') fillStorage();
  if (p && p.p === 'imp') impBind();
}
function refreshSheet(fn) { const y = $('#sheet').scrollTop; fn(); $('#sheet').scrollTop = y; }
function planCtx() { const c = S.pctx; if (!c) return {}; const d = planDay(c.dk); const it = (d[c.m] || []).find(x => x.id === c.id); return { ...c, d, it }; }
function popToBeforeAdd() { const n = S.stack.findIndex(x => x.p === 'add'); if (n >= 0) pop(S.stack.length - n); else render(); }

function entrySheet(m, id) {
  const k = S.day; const e = ((S.days[k] || {})[m] || []).find(x => x.id === id); if (!e) return;
  if (e.kind === 'food' && S.fmap[e.ref]) { push({ p: 'food', fid: e.ref, k, m, eid: e.id, em: m, q: e.q }); return; }
  const gpp = e.kind === 'recipe' ? diaryGpp(e.plan) : 0;
  S.es = { k, m, id, f: e.f || 1, base: e.kind === 'quick' ? null : vmul(e.v, 1 / (e.f || 1)), gpp };
  const dyn = () => { const v = S.es.base ? vmul(S.es.base, S.es.f) : e.v; return `${S.es.base ? `<div class="step"><button data-a="esf" data-d="-0.1">−</button><b>${fmt(S.es.f, 2)} ${e.kind === 'recipe' ? (S.es.f === 1 ? 'porzione' : 'porzioni') : '×'}</b><button data-a="esf" data-d="0.1">+</button></div>` : ''}
    <div class="mgrid4"><div><b>${fmt(v.k)}</b><span>cal</span></div><div><b>${fmt(v.C)}</b><span>carbo</span></div><div><b>${fmt(v.F)}</b><span>grassi</span></div><div><b>${fmt(v.P)}</b><span>proteine</span></div></div>`; };
  const canSplit = (e.kind === 'recipe' && S.rmap[e.ref]) || (e.kind === 'meal' && S.mmap[e.ref]);
  const draw = () => `<h3>${esc(e.n)}</h3><p class="sub">${MEAL_LABEL[m]} · ${esc(dLabel(k))}${e.grp ? ' · ' + esc(e.grp.n) : ''}</p>
    <div id="esdyn">${dyn()}</div>${S.es.base ? plateField('esw', gpp, S.es.f) : ''}
    <div class="row2">${S.es.base ? '<button class="btn" data-a="esok">Salva</button>' : ''}<button class="btn warn" data-a="esdel">${IC.trash} Elimina</button></div>
    ${canSplit || (e.kind === 'recipe' && S.rmap[e.ref]) ? `<div class="menu">${canSplit ? '<button data-a="esplit">Dividi in ingredienti (modifichi le quantità una per una)</button>' : ''}${e.kind === 'recipe' && S.rmap[e.ref] ? `<button data-a="recipe" data-id="${esc(e.ref)}">Apri la ricetta</button>` : ''}</div>` : ''}`;
  S.es.draw = draw; S.es.dyn = dyn; sheet(draw());
}
function copyPrevWeek() {
  const wk = S.planWk; const idmap = {}; let n = 0;
  for (let i = 0; i < 7; i++) { const from = S.plan[addD(wk, i - 7)]; if (!from) continue; const dk = addD(wk, i); if (dk < today()) continue; const d = planDay(dk); for (const [m] of MEALS) for (const it of from[m] || []) { if (it.skip) continue; const src = it.src; const c = dishCopy(it, dk); if (it.cook === 'avanzo') { c.cook = 'avanzo'; c.src = src; } c.auto = it.auto; c.lock = it.lock; idmap[it.id] = c.id; d[m].push(c); n++; } }
  for (let i = 0; i < 7; i++) { const d = S.plan[addD(wk, i)]; if (d) for (const [m] of MEALS) for (const it of d[m] || []) if (it.src) it.src = idmap[it.src] || null; }
  for (let i = 0; i < 7; i++) tuneDay(addD(wk, i));
  save.plan(); return n;
}
function recipeText(r, sv) {
  const sc = sv / realServ(r);
  return `${r.title}\nPer ${fmt(sv, 1)} porzioni\n\nINGREDIENTI\n` + (r.ingr || []).map(l => { const p = NUTRI.parse(l, r.servings); return p.hdr ? '\n' + l : '• ' + (p.q != null && sc !== 1 ? qtyText(p.q * sc, p.u) + ' ' + p.n : l); }).join('\n') + '\n\nPREPARAZIONE\n' + (r.steps || []).map((s, i) => (i + 1) + '. ' + s.replace(/^\d+\.\s*/, '')).join('\n') + (r.source ? '\n\n' + r.source : '');
}
async function shareText(title, t) {
  try { if (navigator.share) { await navigator.share({ title, text: t }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(t); toast('Copiata: incollala dove vuoi'); } catch (e) { sheet(`<h3>${esc(title)}</h3><textarea class="copybox" rows="14" readonly>${esc(t)}</textarea>`); }
}

/* ---------- azioni ---------- */
const A = {
  tab: d => setTab(d.t), back: () => back(), closesheet: () => closeSheet(),
  // Oggi
  pickdate: () => pickDate(), day: d => { S.day = d.k; S.diaryView = 'giorno'; closeSheet(); render(); window.scrollTo(0, 0); },
  dview: d => { S.diaryView = d.v; if (d.v === 'settimana') S.planWk = monday(S.day); render(); window.scrollTo(0, 0); }, dpgo: () => { const v = $('#dp').value; if (v) S.day = v; closeSheet(); render(); },
  settings: () => push({ p: 'settings' }), macroswap: () => { S.settings.macroView = (macroView() + 1) % 3; save.settings(); render(); }, macroview: d => { S.settings.macroView = +d.v; save.settings(); render(); },
  gopantry: () => { S.shopTab = 'dispensa'; setTab('spesa'); },
  add: d => { S.addTab = 'tutti'; push({ p: 'add', k: S.day, m: d.m || guessMeal(), q: '' }); },
  mealmenu: (d, el) => { if (S.popFor === el) { closePop(); return; } mealMenu(d.m, el); }, editent: d => entrySheet(d.m, d.id),
  esf: d => { S.es.f = Math.max(0.1, r1(S.es.f + +d.d)); refreshSheet(() => { $('#sheet .sheet-in').innerHTML = S.es.draw(); }); },
  esplit: () => { const { k, m, id } = S.es; splitEntry(k, m, id); },
  grpent: d => grpSheet(d.m, d.g), gxf: d => { S.gx.f = Math.max(0.1, r1(S.gx.f + +d.d)); gxRedraw(); }, gxok: () => grpSave(), gxmerge: () => grpMerge(), gxdel: () => grpDelete(), gxprod: () => gxProdSheet(),
  ingpick: d => ingPickSheet(ingCtxFromLine(d.rid, d.i)), ingpicke: d => ingPickSheet(ingCtxFromEntry(S.gx.k, S.gx.m, d.id)), ingset: d => ingSet(d.id), ingoff: () => ingOffSheet(), ingoffpick: d => ingOffPick(d.code),
  ingscan: () => { closeSheet(); push({ p: 'scan', target: 'ing', k: S.day, m: 'cena' }); },
  esok: () => { const { k, m, id, f, base } = S.es; const e = dayLog(k)[m].find(x => x.id === id); if (e) { e.f = f; e.v = vmul(base, f); save.day(k); } closeSheet(); render(); },
  esdel: () => { const { k, m, id } = S.es; removeEntry(k, m, id); closeSheet(); render(); toast('Voce eliminata'); },
  logplan: d => { const it = (planDay(S.day)[d.m] || []).find(x => x.id === d.id); if (!it) return; logFromPlan(S.day, d.m, it); render(); if (!(it.cook === 'tutti' || it.cook === 'me')) toast(itemName(it) + ' registrato'); },
  planitem: d => planItemSheet(d.k, d.m, d.id),
  again: d => { const k = S.day; const y = (S.days[addD(k, -1)] || {})[d.m] || []; for (const it of activeItems(addD(k, -1), d.m)) planDay(k)[d.m].push(dishCopy(it, k)); save.plan(); for (const c of cloneEntries(y)) logEntry(k, d.m, c); closeSheet(); render(); if (!y.length) { toast('Copiato da ieri'); return; } offerPantry(`${y.length} ${y.length === 1 ? 'voce copiata' : 'voci copiate'} da ieri`, k === today() ? entriesTakeLines(y) : []); },
  savemeal: d => push({ p: 'mealedit', draft: mealDraftFromDiary(S.day, d.m) }),
  saverec: d => { push({ p: 'recedit', draft: recipeDraftFromDiary(S.day, d.m) }); toast('Dai un nome alla ricetta e salva'); }, quick: d => { const t = top(); const m = d.m || (t && t.m) || guessMeal(); const k = (t && t.k) || S.day; closeSheet(); push({ p: 'pv', k, m }); }, quickold: d => quickSheet(d.m || guessMeal()),
  peso: () => push({ p: 'peso' }), wadd: () => weightSheet(null), wedit: d => weightSheet(d.id),
  wdel: d => { const i = S.body.log.findIndex(x => x.id === d.id); if (i < 0) return; const [e] = S.body.log.splice(i, 1); save.body(); closeSheet(); render(); toast('Misura eliminata', () => { S.body.log.push(e); save.body(); render(); }); },
  wmet: d => { const p = top(); if (p && p.p === 'peso') { p.metric = d.v; render(); } }, wrange: d => { const p = top(); if (p && p.p === 'peso') { p.range = d.v; render(); } }, wall: () => { const p = top(); if (p) { p.all = true; render(); } },
  wsitet: d => { const s = S.body.sites || (S.body.sites = []); const i = s.indexOf(d.v); if (i >= 0) s.splice(i, 1); else s.splice(BODY_SITES.findIndex(x => x[0] === d.v), 0, d.v); S.body.sites = BODY_SITES.map(x => x[0]).filter(k => s.includes(k)); save.body(); render(); },
  pvman: () => pvManSheet(), pvsrc: () => { const s = pvState(top()); s.man = null; render(); },
  pvmstep: d => pvmStep(d.f, +d.d), pvmrel: () => pvmRelink(), pvmok: () => pvmOk(),
  pvpick: d => { const p = top(); const s = pvState(p); s.man = null; s[d.k] = d.id; if (d.k === 'v') s.gv = PV.v.g; else delete s.g[d.k]; render(); },
  pvg: d => { const p = top(); const s = pvState(p); s.man = null; const L = pvLines(s).find(x => x.k === d.k); if (!L) return; const st = PV[d.k].step; const g = Math.max(st, L.g + st * +d.d); if (d.k === 'v') s.gv = g; else s.g[d.k] = g; render(); },
  pvok: () => pvOk(),
  imptab: d => { top().tab = d.v; render(); window.scrollTo(0, 0); }, impfield: d => impField(d.k), impall: () => impAll(), impdone: () => impOk(), impnophoto: () => { const p = top(); p.photo = null; delete p.done.photo; render(); },
  impgo: async d => { const p = top(); p.i = Math.max(0, Math.min(p.imgs.length - 1, p.i + +d.d)); const im = p.imgs[p.i]; if (im.kind === 'pdf' && !im.url) { S.impBusy = 'Apro la pagina…'; render(); try { await impRenderPdf(im); } catch (e) { } S.impBusy = null; } render(); },
  wsshare: () => weekShareSheet(), wsopt: d => { const o = S.ws; if (d.o === 'from') o.from = d.v; else o[d.o] = d.v === '1'; weekShareSheet(); }, wsgo: () => { closeSheet(); shareText('Menu ' + wkLabel(S.planWk), weekText(S.planWk, S.ws)); },
  pwyun: d => { shopUncheck(d.id); putawaySheet(); }, pwysub: d => putawaySub(d.id), pwyback: () => putawaySheet(), pwyok: () => { S.shop.items = (S.shop.items || []).filter(x => !x.done); save.shop(); closeSheet(); render(); toast('Spesa messa via'); },
  cpfrom: d => copySheet('from', d.m), cpto: d => copySheet('to', d.m), cpmv: d => copySheet('move', d.m), cpok: () => copyOk(),
  clearask: d => { const k = S.day; const its = activeItems(k, d.m); const n = ((S.days[k] || {})[d.m] || []).length + its.length; const lo = its.some(it => leftoversOf(it.id).some(x => !x.it.skip)); sheet(`<h3>Elimino ${MEAL_LABEL[d.m].toLowerCase()}?</h3><p class="sub">Tolgo ${n} ${n === 1 ? 'voce' : 'voci'} dal diario di ${esc(relDay(k).toLowerCase())}${lo ? ', con l\'avanzo collegato' : ''}. Anche la settimana si aggiorna.</p><div class="row2"><button class="btn warn" data-a="clearok" data-m="${d.m}">Elimina</button><button class="btn ghost" data-a="closesheet">Annulla</button></div>`); },
  clearok: d => { const k = S.day; const snapP = clone(S.plan), snapD = clone(S.days[k] || null), snapX = clone(S.pantry); for (const e of [...((S.days[k] || {})[d.m] || [])]) removeEntry(k, d.m, e.id); for (const it of activeItems(k, d.m)) { if (it.cooked) dishCook(it, false); if (it.pan) itemPan(it, false); for (const x of leftoversOf(it.id)) S.plan[x.dk][x.m] = S.plan[x.dk][x.m].filter(y => y !== x.it); planDay(k)[d.m] = planDay(k)[d.m].filter(y => y !== it); } save.plan(); closeSheet(); render(); toast('Eliminato dal diario', { label: 'Annulla', fn: () => { S.plan = snapP; S.days[k] = snapD || { colazione: [], pranzo: [], cena: [], snack: [] }; S.pantry = snapX; save.plan(); save.day(k); save.pantry(); render(); } }); },
  clearmeal: (d, el) => { if (!confirmTap(el, 'Tocca di nuovo per svuotare')) return; const k = S.day; for (const e of [...((S.days[k] || {})[d.m] || [])]) removeEntry(k, d.m, e.id); closeSheet(); render(); },
  // Aggiungi alimento
  addmeal: () => sheet(`<h3>Pasto</h3><div class="menu">${MEALS.map(([m, l]) => `<button data-a="addm" data-m="${m}">${l}</button>`).join('')}</div>`),
  addm: d => { const p = top(); if (p) p.m = d.m; closeSheet(); render(); },
  addtab: d => { S.addTab = d.t; render(); }, scan: () => { const p = top(); push({ p: 'scan', k: p.k, m: p.m, target: p.target }); },
  offsearch: () => offSearch(top()),
  food: d => { const p = top(); push({ p: 'food', fid: d.id, k: p.k, m: p.m, target: p.target }); },
  offfood: d => { const p = top(); push({ p: 'food', food: S.offCache[d.id], k: p.k, m: p.m, target: p.target }); },
  qadd: d => quickAddFood(d.id, top()),
  mealt: d => { const p = top(); if (p.target === 'meal') { const m = S.mmap[d.id]; addToMealDraft(m.items, m.n); pop(S.stack.length - 1 - mealEditorPage()); return; } portionSheet('meal', d.id, p); },
  qaddm: d => { const p = top(); if (p.target === 'meal') { const m = S.mmap[d.id]; addToMealDraft(m.items, m.n); return; } const it = { id: 'p' + uid(), t: 'meal', ref: d.id, f: 1, cook: 'me', lock: true }; if (p.target === 'plan') { planDay(p.k)[p.m].push(it); save.plan(); } else logDish(p.k, p.m, 'meal', d.id, 1); toast(`${itemName(it)} in ${MEAL_LABEL[p.m].toLowerCase()}`); },
  qaddr: d => { const p = top(); const r = S.rmap[d.id]; const it = { id: 'p' + uid(), t: 'recipe', ref: d.id, f: 1, cook: r && isMainDish(r) && (p.m === 'pranzo' || p.m === 'cena') ? 'tutti' : 'me', lock: true }; planDay(p.k)[p.m].push(it); save.plan(); toast(`${itemName(it)}: 1 porzione in ${MEAL_LABEL[p.m].toLowerCase()}`); },
  newfood: () => { const p = top(); push({ p: 'foodedit', draft: blankFood(''), ctx: { k: p.k, m: p.m, target: p.target } }); },
  foodok: () => foodOk(top()),
  fdday: d => { const p = top(); const s = new Set(p.days || [p.k]); if (s.has(d.k) && s.size > 1) s.delete(d.k); else s.add(d.k); p.days = [...s].sort(); render(); },
  editfood: () => { const p = top(); const f = p.food || S.fmap[p.fid]; if (!f) return; push({ p: 'foodedit', draft: clone(f), fid: S.fmap[f.id] ? f.id : null, ctx: { k: p.k, m: p.m, target: p.target, back: true } }); },
  delent: () => { const p = top(); removeEntry(p.k, p.em, p.eid); pop(); toast('Voce eliminata'); },
  delfood: (d, el) => { if (!confirmTap(el, 'Tocca di nuovo per eliminare')) return; S.foods = S.foods.filter(f => f.id !== d.id); reindex(); save.foods(); const n = S.stack.findIndex(x => x.p === 'food'); pop(n >= 0 ? S.stack.length - n : 1); toast('Alimento eliminato'); },
  psf: d => { S.ps.f = Math.max(0.25, r1(S.ps.f + +d.d)); const m = $('#psm') && $('#psm').value; if (m) S.ps.m = m; refreshSheet(() => { $('#sheet .sheet-in').innerHTML = S.ps.draw(); }); },
  psok: () => psOk(),
  pspan: d => { S.ps.pan = d.v; const m = $('#psm') && $('#psm').value; if (m) S.ps.m = m; refreshSheet(() => { $('#sheet .sheet-in').innerHTML = S.ps.draw(); }); },
  typecode: () => sheet(`<h3>Codice a barre</h3><p class="sub">Le cifre sotto le barre (8 o 13).</p><form class="form" data-f="code"><label class="full">Codice<input name="c" inputmode="numeric" pattern="[0-9]*" autocomplete="off" required></label><button class="btn full" type="submit">Cerca</button></form>`, sh => setTimeout(() => sh.querySelector('input').focus(), 50)),
  // Piano
  pwk: d => { S.planWk = addD(S.planWk, +d.d); render(); },
  planmenu: () => sheet(`<h3>Settimana ${esc(wkLabel(S.planWk))}</h3><div class="menu"><button data-a="gen">Genera i pasti della settimana</button>${S.plan[addD(S.planWk, -7)] ? '<button data-a="copyprev">Copia la settimana prima</button>' : ''}<button data-a="wsshare">Condividi o copia la settimana</button><button data-a="mkshop">Crea la lista della spesa</button><button class="danger" data-a="pclear">Svuota la settimana</button></div>`),
  gen: () => genSheet(),
  gok: () => {
    const wk = S.gs.wk; const meals = S.gs.meals; if (!meals.size) { toast('Scegli almeno un pasto'); return; } const redo = !!($('#gsre') && $('#gsre').checked);
    let learned = []; if ((S.settings.habits || {}).autoLearn) { const res = learnHabits(); if (res.days >= 10) learned = applyLearned(res, () => true); }
    S.settings.genMeals = [...meals]; S.weeks[wk] = Object.assign(S.weeks[wk] || {}, { sched: clone(S.gs.sched) }); if ($('#gsdef') && $('#gsdef').checked) S.settings.schedule = clone(S.gs.sched); save.settings(); save.weeks();
    closeSheet(); const g = generateWeek(wk, { meals, redo }); S.gs = null; render(); window.scrollTo(0, 0);
    if (g) toast(`${g.added.length} piatti nel diario${learned.length ? ', con le abitudini aggiornate' : ''}`, { label: 'Annulla', fn: () => genUndo() });
  },
  gsm: (d, el) => { const s = S.gs.meals; if (s.has(d.m)) s.delete(d.m); else s.add(d.m); el.classList.toggle('on', s.has(d.m)); },
  genundo: () => genUndo(),
  porzsheet: () => { const { reg, plan } = weekPortions(S.planWk); sheet(portionsCard(reg, plan, 7, 'Porzioni della settimana ' + wkLabel(S.planWk), 'Registrate nel diario più quelle che restano nel piano.')); },
  copyprev: () => { closeSheet(); const n = copyPrevWeek(); render(); toast(`${n} pasti copiati`); },
  pclear: (d, el) => { if (!confirmTap(el, 'Tocca di nuovo per svuotare')) return; const snap = clone(S.plan); for (let i = 0; i < 7; i++) { const k = addD(S.planWk, i); const dd = S.plan[k]; if (dd && k >= today()) for (const [m] of MEALS) dd[m] = (dd[m] || []).filter(x => x.done || x.cooked || x.pan); } for (const dk in S.plan) for (const [m] of MEALS) if (S.plan[dk][m]) S.plan[dk][m] = S.plan[dk][m].filter(x => !(x.cook === 'avanzo' && x.src && !findPlanItem(x.src))); save.plan(); closeSheet(); render(); toast('Settimana svuotata da oggi in poi', { label: 'Annulla', fn: () => { S.plan = snap; save.plan(); render(); } }); },
  padd: d => { S.addTab = 'tutti'; push({ p: 'add', k: d.k, m: d.m, target: 'plan', q: '' }); },
  mkshop: () => mkShopSheet(),
  pwf: d => pwStep(d), pwdef: () => pwDefault(),
  pf: d => { const c = planCtx(); if (!c.it) return; c.it.f = Math.max(0.1, Math.round(((c.it.f || 1) + +d.d) * 100) / 100); touch(c.it); save.plan(); render(); refreshSheet(() => planItemSheet(c.dk, c.m, c.id)); },
  pcook: d => { const c = planCtx(); if (!c.it) return; if (c.it.cooked) dishCook(c.it, false); if (d.c === 'fuori') { for (const x of leftoversOf(c.it.id)) S.plan[x.dk][x.m] = S.plan[x.dk][x.m].filter(y => y !== x.it); } c.it.cook = d.c; delete c.it.src; touch(c.it); save.plan(); render(); refreshSheet(() => planItemSheet(c.dk, c.m, c.id)); },
  dmode: d => { S.dmode = d.v; reDish(); },
  dlprod: d => dishProdPick(d.i),
  dlseas: d => seasonSheet(d.i), dlswap: d => dishSwap(d.v), dlkeep: () => dishKeep(), dlunsw: d => dishUnswap(d.i), dlback: () => { const c = planCtx(); if (c.it) planItemSheet(c.dk, c.m, c.id); },
  dlu: d => { S.dqu = S.dqu || new Set(); const i = +d.i; if (S.dqu.has(i)) S.dqu.delete(i); else S.dqu.add(i); reDish(); },
  dlrm: d => { const c = planCtx(); if (!c.it || c.it.cooked) return; dishMat(c.it).splice(+d.i, 1); dishAfterEdit(c.it); reDish(); },
  dlreset: () => { const c = planCtx(); if (!c.it || c.it.cooked) return; delete c.it.ing; save.plan(); reDish(); toast('Ingredienti come nella ricetta'); },
  dlscan: () => { closeSheet(); push({ p: 'scan', target: 'dish', k: S.day, m: 'cena' }); },
  dtime: d => { const c = planCtx(); const r = c.it && S.rmap[c.it.ref]; if (!r) return; const pr = r.prep != null ? r.prep : r.cook != null ? 0 : (r.min || 30); r.prep = pr; r.cook = r.cook || 0; r[d.f] = Math.max(0, r[d.f] + +d.d); r.min = Math.max(5, r.prep + r.cook); if (r.origin === 'core') r.edited = true; save.recipes(); reDish(); },
  dcook: () => { const c = planCtx(); if (!c.it) return; if (c.it.cooked) { dishCook(c.it, false); reDish(); toast('Tolta la spunta: ingredienti di nuovo in dispensa'); return; } const res = dishCook(c.it, true); reDish(); toast(res ? 'Cucinato · tolto dalla dispensa: ' + res.used.slice(0, 3).join(', ').toLowerCase() + (res.used.length > 3 ? '…' : '') : 'Cucinato', { label: 'Annulla', fn: () => { const x = findPlanItem(c.id); if (x) { dishCook(x.it, false); render(); } } }); },
  plorm: d => { const x = findPlanItem(d.id); if (!x) return; S.plan[x.dk][x.m] = S.plan[x.dk][x.m].filter(y => y !== x.it); save.plan(); reDish(); toast('Avanzo tolto'); },
  plok: d => { const c = S.loCtx; if (!c) return; const x = findPlanItem(c.id); if (d.v === 'no' || !x) { if (x) planItemSheet(x.dk, x.m, x.it.id); else closeSheet(); return; } leftoverAdd({ dk: x.dk, m: x.m, id: x.it.id, it: x.it }, d.v); },
  pdelok: d => { const c = S.delCtx; if (c) dishDelete(c.dk, c.m, c.id, d.v); },
  psrc: () => { const c = planCtx(); const s = c.it && findPlanItem(c.it.src); if (s) planItemSheet(s.dk, s.m, s.it.id); },
  pcopy: () => planMoveSheet(true),
  rmopen: () => reminderSheet(), rmcook: d => rmCook(d), rmall: () => rmAll(), rmlater: () => { S.rmSnooze = true; closeSheet(); toast('Te lo ricordo la prossima volta che apri l\'app'); },
  rmmove: d => { S.pctx = { dk: d.k, m: d.m, id: d.id, toK: today(), back: 'rm' }; planMoveSheet(false); },
  rmdel: d => { S.rmBack = true; dishDelete(d.k, d.m, d.id); },
  plog: () => { const c = planCtx(); if (!c.it) return; closeSheet(); logFromPlan(c.dk, c.m, c.it); render(); },
  punlog: () => { const c = planCtx(); if (!c.it) return; unlogPlan(c.dk, c.m, c.it); closeSheet(); render(); },
  palt: () => planAltSheet(),
  paltpick: d => { const c = planCtx(); if (!c.it) return; if (c.it.auto && c.it.ref !== d.id) noteStat('rej', c.it.ref); noteStat('pick', d.id); c.it.auto = false; if (c.it.cooked) dishCook(c.it, false); delete c.it.ing; delete c.it.ingFz; delete c.it.syncRec; if (c.it.t !== 'recipe') { c.it.t = 'recipe'; delete c.it.n; delete c.it.v; } c.it.ref = d.id; if (c.it.cook === 'fuori' && !(S.rmap[d.id] || {}).takeaway) c.it.cook = 'tutti'; for (const x of leftoversOf(c.it.id)) x.it.ref = d.id; c.it.lock = true; save.plan(); closeSheet(); render(); toast('Piatto sostituito (e bloccato)'); },
  pleft: () => { const c = planCtx(); if (!c.it) return; leftoverAdd(c); },
  pmove: () => planMoveSheet(false),
  pmvd: (d, el) => { S.pctx.toK = d.k; el.parentNode.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el)); },
  pmvm: d => {
    const c = planCtx(); if (!c.it) return; const to = S.pctx.toK || c.dk; const copy = !!S.pctx.copy; const back = S.pctx.back; const snap = clone(S.plan);
    const it = dishMove(c.dk, c.m, c.id, to, d.m, copy); if (!it) return; save.plan(); render();
    if (back === 'rm' && pendingCook().length) reminderSheet(); else closeSheet();
    toast(`${copy ? 'Copiato' : 'Spostato'} su ${relDay(to).toLowerCase()}, ${MEAL_LABEL[d.m].toLowerCase()}`, { label: 'Annulla', fn: () => { S.plan = snap; save.plan(); render(); } });
  },
  plock: () => { const c = planCtx(); if (!c.it) return; c.it.lock = !c.it.lock; save.plan(); closeSheet(); render(); },
  pdel: () => { const c = planCtx(); if (!c.it) return; dishDelete(c.dk, c.m, c.id); },
  // Ricette
  ricmenu: () => sheet(`<h3>Ricette</h3><div class="menu"><button data-a="newrec">Nuova ricetta</button><label class="mbtn">Nuova ricetta da foto<input type="file" id="photofile" accept="image/*" hidden></label><button data-a="webrec">Importa da un sito</button><label class="mbtn">Importa da un PDF<input type="file" id="pdffile" accept="application/pdf,.pdf" hidden></label><button data-a="pasterec">Incolla il testo di una ricetta</button><label class="mbtn">Importa da RecipeKeeper (.zip)<input type="file" id="rkfile" accept=".zip,application/zip" hidden></label></div>`),
  newrec: () => push({ p: 'recedit', draft: blankRecipe() }),
  webrec: () => urlSheet(''),
  pasterec: () => { S.ocrImg = null; sheet(`<h3>Incolla una ricetta</h3><p class="sub">Copia da un sito o da un messaggio: titolo nella prima riga, poi ingredienti e preparazione. Dopo puoi sistemare tutto.</p><textarea id="pastetxt" rows="12"></textarea><div class="row2"><button class="btn" data-a="pasteok">Continua</button></div>`); },
  pasteok: () => { const t = $('#pastetxt').value; if (!t.trim()) return; const dr = parsePasted(t); if (S.ocrImg) { dr._imgData = S.ocrImg; S.ocrImg = null; } push({ p: 'recedit', draft: dr }); },
  ricf: d => { if (S.ricF.has(d.k)) S.ricF.delete(d.k); else S.ricF.add(d.k); render(); },
  recipe: d => { const p = top(); if (p && p.p === 'add' && $('#sheet').hidden) { portionSheet('recipe', d.id, p); return; } push({ p: 'recipe', id: d.id }); },
  sharerec: () => { const p = top(); const r = S.rmap[p.id]; if (r) shareText(r.title, recipeText(r, p.por || realServ(r))); },
  editrec: d => push({ p: 'recedit', draft: clone(S.rmap[d.id]) }),
  rsv: d => { const p = top(); p.por = Math.max(0.5, r1((p.por || 1) + +d.d)); const y = window.scrollY; render(); window.scrollTo(0, y); },
  rsv0: () => { const p = top(); p.por = realServ(S.rmap[p.id]); const y = window.scrollY; render(); window.scrollTo(0, y); },
  rsvf: d => { const p = top(); p.por = +d.v; const y = window.scrollY; render(); window.scrollTo(0, y); },
  svme: d => svMeSheet(d.id), svxf: d => { S.svx.v = Math.max(0.3, r1(S.svx.v + +d.d)); refreshSheet(() => { $('#sheet .sheet-in').innerHTML = S.svx.draw(); }); }, svxok: () => svMeSave(S.svx.v), svxauto: () => svMeSave(null),
  rshop: () => { const p = top(); const r = S.rmap[p.id]; const n = shopFromRecipe(r, p.por || realServ(r)); render(); toast(`${n} ingredienti in lista`, { label: 'Vedi', fn: () => { S.shopTab = 'lista'; setTab('spesa'); } }); },
  rplan: () => recPlanSheet(top().id),
  rpk: d => { S.rp[d.f] = d.v; refreshSheet(() => recPlanSheet(S.rp.id)); },
  rpok: () => { const rp = S.rp; planDay(rp.dk)[rp.m].push(mk('recipe', rp.id, rp.cook, { lock: true })); save.plan(); closeSheet(); toast(`Nel piano: ${dLabel(rp.dk).toLowerCase()}, ${MEAL_LABEL[rp.m].toLowerCase()}`, { label: 'Vedi', fn: () => { S.planWk = monday(rp.dk); S.diaryView = 'settimana'; setTab('oggi'); } }); },
  rfav: () => { const r = S.rmap[top().id]; r.fav = !r.fav; if (r.origin === 'core') r.edited = true; save.recipes(); const y = window.scrollY; render(); window.scrollTo(0, y); toast(r.fav ? 'Tra le preferite' : 'Tolta dalle preferite'); },
  rlog: () => { const p = top(); portionSheet('recipe', p.id, { m: guessMeal(), k: S.day }); },
  rc: (d, el) => { const r = top().draft; const i = r.courses.indexOf(d.v); if (i >= 0) r.courses.splice(i, 1); else r.courses.push(d.v); el.classList.toggle('on', i < 0); },
  rseas: (d, el) => { const r = top().draft; const cur = manualSeasons(r); let ns = cur.includes(d.v) ? cur.filter(x => x !== d.v) : d.v === "Tutto l'anno" ? ["Tutto l'anno"] : cur.filter(x => x !== "Tutto l'anno").concat(d.v); r.colls = (r.colls || []).filter(c => !SEASON_NAMES.includes(c)).concat(ns); r.seasonSet = ns.length ? 1 : 0; el.parentNode.querySelectorAll('[data-a=rseas]').forEach(b => b.classList.toggle('on', ns.includes(b.dataset.v))); const h = el.parentNode.nextElementSibling; if (h) h.textContent = ns.length ? 'Scelta a mano: il piano la propone solo in queste stagioni.' : 'Nessuna scelta: calcolata dagli ingredienti (' + (calcSeasons(r).join(', ') || 'nessuna') + ').'; },
  rcat: (d, el) => { const r = top().draft; r.cats = r.cats || []; const i = r.cats.indexOf(d.v); if (i >= 0) r.cats.splice(i, 1); else r.cats.push(d.v); el.classList.toggle('on', i < 0); },
  recsave: () => saveRecForm(top()),
  delrec: (d, el) => { if (!confirmTap(el, 'Tocca di nuovo per eliminare')) return; const r = S.rmap[d.id]; if (r && r.origin === 'core') { S.settings.hiddenCore = [...(S.settings.hiddenCore || []), r.id]; save.settings(); } S.recipes = S.recipes.filter(x => x.id !== d.id); reindex(); save.recipes(); const n = S.stack.findIndex(x => x.p === 'recipe' && x.id === d.id); pop(n >= 0 ? S.stack.length - n : 1); toast('Ricetta eliminata'); },
  // Spesa e dispensa
  shoptab: d => { S.shopTab = d.t; render(); },
  shopmenu: () => sheet(`<h3>${S.shopTab === 'lista' ? 'Lista della spesa' : 'Dispensa'}</h3><div class="menu">${S.shopTab === 'lista' ? `<button data-a="mkshop">Crea dal piano</button><button data-a="shareshop">Condividi o copia la lista</button><button data-a="sclear">Togli gli spuntati</button><button class="danger" data-a="sempty">Svuota la lista</button>` : `<button data-a="pideasall">Idee con quello che ho in casa</button><button class="danger" data-a="pempty">Svuota la dispensa</button>`}</div>`),
  shareshop: () => { closeSheet(); shareShop(); },
  sck: d => shopCheck(d.id), sitem: d => shopItemSheet(d.id),
  sbase: d => { const b = S.shop.base[+d.i]; if (!b) return; S.shop.items.push({ id: 's' + uid(), key: b.key, n: b.n, q: null, u: null, a: b.a, d: b.d, loc: b.loc, recs: b.recs, done: false, manual: true }); S.shop.base.splice(+d.i, 1); save.shop(); render(); },
  sclear: () => { closeSheet(); putawaySheet(); },
  sempty: (d, el) => { if (!confirmTap(el, 'Tocca di nuovo per svuotare')) return; S.shop = { items: [] }; save.shop(); closeSheet(); render(); },
  sdel: d => { S.shop.items = S.shop.items.filter(x => x.id !== d.id); save.shop(); closeSheet(); render(); },
  pitem: d => pantryItemSheet(d.id),
  pscan: () => push({ p: 'scan', target: 'pantry', k: S.day, m: 'cena' }),
  pspk: d => { const pg = top(); const x = pg.d; x.packs = Math.max(1, (x.packs || 1) + +d.d); $('#pspn').textContent = x.packs; if (x.pkgQ) { x.q = (x.unitQ || x.pkgQ) * x.packs; $('#psq').value = r1(x.q); } },
  ssub: d => { const it = S.shop.items.find(x => x.id === d.id); if (!it || !it.alt) return; S.shop.items = S.shop.items.filter(x => x !== it); (S.shop.have = S.shop.have || []).push({ n: it.n + ' → ' + it.alt.n, q: it.need, u: 'g', recs: it.recs }); save.shop(); render(); toast(`Per ${it.recs[0] || it.n} usi ${it.alt.n}`); },
  pmerge: d => mergeScraps(d.g), pscrapideas: () => scrapIdeasSheet(),
  pused: d => { const p = S.pantry.find(x => x.id === d.id); if (!p) return; S.pantry = S.pantry.filter(x => x !== p); save.pantry(); closeSheet(); render(); toast(p.n + ' tolto dalla dispensa', { label: 'Annulla', fn: () => { S.pantry.push(p); save.pantry(); render(); } }); },
  panby: d => { S.settings.panBy = d.v; save.settings(); render(); },
  pideas: () => { const { soon } = pantryGroups(); ideasSheet(soon, 'Da usare presto'); },
  pideasall: () => { ideasSheet(S.pantry.filter(p => !p.base && p.loc !== 'freezer'), 'Con quello che hai'); },
  pidea: d => { const p = S.pantry.find(x => x.id === d.id); if (p) ideasSheet([p], 'Idee con ' + p.n.toLowerCase()); },
  pempty: (d, el) => { if (!confirmTap(el, 'Tocca di nuovo per svuotare')) return; S.pantry = []; save.pantry(); closeSheet(); render(); },
  msk: d => { S.ms[d.f] = d.v; if (S.ms.to < S.ms.from) S.ms.to = S.ms.from; refreshSheet(() => mkShopSheet()); },
  msok: () => { S.ms.pantry = $('#mspan').checked; const n = makeShop(S.ms.from, S.ms.to, S.ms.pantry); closeSheet(); S.shopTab = 'lista'; setTab('spesa'); toast(n ? `${n} articoli da comprare` : 'Non manca niente: hai già tutto'); },
  // Progresso
  progtab: d => { S.progTab = d.t; render(); }, progmode: d => { S.progMode = d.m; S.progSel = null; if (d.m === 'giorno' && !S.progDay) S.progDay = S.day; render(); },
  prognav: d => { if (S.progMode === 'giorno') S.progDay = addD(S.progDay || S.day, +d.d); else S.progWk = addD(S.progWk, 7 * d.d); S.progSel = null; render(); },
  progsel: d => { S.progSel = S.progSel === +d.i ? null : +d.i; render(); },
  progopen: d => { S.day = d.k; S.diaryView = 'giorno'; setTab('oggi'); },
  // Impostazioni
  goal: d => goalSheet(d.d === 'def' ? 'def' : +d.d),
  goalreset: d => { delete S.settings.goals.days[d.d]; save.settings(); closeSheet(); render(); },
  fam: d => { const f = S.settings.family; if (d.w === 'partner') f.partner = Math.max(0, Math.min(1.5, r1((f.partner || 0) + +d.d))); else f.kids[+d.w] = Math.max(0.1, Math.min(1.5, r1(f.kids[+d.w] + +d.d))); save.settings(); render(); },
  famkid: d => { const f = S.settings.family; f.kids = f.kids || []; if (+d.d > 0) f.kids.push(0.4); else f.kids.pop(); save.settings(); const y = window.scrollY; render(); window.scrollTo(0, y); },
  hab: d => { const H = S.settings.habits; const a = H[d.f] = H[d.f] || []; const i = a.indexOf(d.id); if (i >= 0) a.splice(i, 1); else a.push(d.id); save.settings(); render(); },
  mealedit: d => { if (S.mmap[d.id]) push({ p: 'mealedit', draft: clone(S.mmap[d.id]) }); },
  mealnew: d => push({ p: 'mealedit', draft: blankMeal(d.m) }),
  mealsave: () => saveMealPage(top()),
  mirm: d => { const p = top(); p.draft.items.splice(+d.i, 1); render(); },
  miadd: () => { S.addTab = 'tutti'; push({ p: 'add', k: S.day, m: top().draft.ml, target: 'meal', q: '' }); },
  devmove: d => devMoveSheet(d.k, d.m), devskip: d => devSkip(d.k, d.m),
  dvk: d => { S.dv[d.f] = d.v; refreshSheet(() => { $('#sheet .sheet-in').innerHTML = S.dv.draw(); }); }, dvok: () => devMove(),
  pskip: () => { const c = planCtx(); if (!c.it) return; if (c.it.t === 'recipe' && c.it.cook !== 'avanzo') noteStat('skip', c.it.ref); const snap = clone(S.plan); for (const x of leftoversOf(c.it.id)) S.plan[x.dk][x.m] = S.plan[x.dk][x.m].filter(y => y !== x.it); c.d[c.m] = c.d[c.m].filter(x => x !== c.it); save.plan(); closeSheet(); render(); toast('Tolto dal piano', { label: 'Annulla', fn: () => { S.plan = snap; save.plan(); render(); } }); },
  lhsheet: () => habitsSheet(),
  lhok: () => { const res = S.learn; const boxes = [...document.querySelectorAll('#sheet [data-lh]')]; const pick = (key, id) => boxes.some(b => b.dataset.lh === key && b.value === id && b.checked); const ch = applyLearned(res, pick); S.settings.habits.autoLearn = !!($('#lhauto') && $('#lhauto').checked); save.settings(); closeSheet(); render(); toast(ch.length ? 'Abitudini aggiornate: ' + ch.slice(0, 4).join(', ') : 'Nessuna modifica'); },
  offmatch: d => offMatchSheet(d.id), offpick: d => offPick(d.id, d.code), offnone: d => { const f = S.fmap[d.id]; if (f) { f.offNo = today(); save.foods(); } S.offReview = (S.offReview || []).filter(x => x !== d.id); closeSheet(); render(); },
  offbulk: () => { if (S.offRun) return; offBulk(); }, offstop: () => { if (S.offRun) S.offRun.stop = true; closeSheet(); toast('Interrotto: riprendi quando vuoi dalle Impostazioni'); }, offreview: () => S.offRun ? toast('Sto già collegando…') : offReviewSheet(),
  mealdel: (d, el) => { if (!confirmTap(el, 'Tocca di nuovo per eliminare')) return; if (top() && top().p === 'mealedit') pop(); S.meals = S.meals.filter(m => m.id !== d.id); const H = S.settings.habits; for (const k of ['breakfasts', 'snacks']) H[k] = (H[k] || []).filter(x => x !== d.id); for (const k of ['sundayBreakfast', 'fruit', 'gofun']) if (H[k] === d.id) H[k] = null; reindex(); save.meals(); save.settings(); closeSheet(); render(); },
  persist: async () => { try { const ok = navigator.storage && navigator.storage.persist && await navigator.storage.persist(); toast(ok ? 'Fatto: il telefono non cancellerà i dati da solo' : 'Il browser non l\'ha concesso: installa l\'app nella schermata Home e riprova'); fillStorage(); } catch (e) { toast('Non disponibile qui'); } },
  export: () => doExport(),
  impok: () => importNow(S.pendingPack),
  wipe: async (d, el) => { if (!confirmTap(el, 'Tocca di nuovo: cancella tutto')) return; await Store.clear(); Object.assign(S, { settings: clone(DEF_SETTINGS), weeks: {}, stats: { rej: {}, pick: {} }, foods: [], meals: [], plan: {}, days: {}, shop: { items: [] }, pantry: [], imgs: {}, imgURL: {}, stack: [], tab: 'oggi', hasData: false, welcome: true }); S.recipes = mergeCore([]); reindex(); render(); },
  startempty: async () => { await Store.put('kv', 'imported', 'vuoto'); S.hasData = true; S.welcome = false; S.recipes = mergeCore(S.recipes.filter(r => r.origin !== 'core')); reindex(); render(); }
};

document.addEventListener('click', e => {
  if (e.target.id === 'scrim') { closeSheet(); return; }
  const pop = document.getElementById('pop');
  if (pop && !pop.contains(e.target)) { const a = S.popFor; closePop(); if (!(a && a.contains(e.target))) { e.preventDefault(); return; } }
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  if (pop && pop.contains(el)) closePop();
  const f = A[el.dataset.a]; if (!f) return;
  e.preventDefault();
  try { const r = f(el.dataset, el); if (r && r.catch) r.catch(err => { console.error(err); toast('Qualcosa non ha funzionato'); }); } catch (err) { console.error(err); toast('Qualcosa non ha funzionato'); }
});
document.addEventListener('submit', e => {
  const f = e.target.closest('form[data-f]'); if (!f) return; e.preventDefault();
  const fd = new FormData(f); const t = f.dataset.f;
  try {
    if (t === 'quick') {
      const p = top(); const m = fd.get('m'); const v = { k: +fd.get('k') || 0, C: +fd.get('C') || 0, F: +fd.get('F') || 0, P: +fd.get('P') || 0, fi: 0, su: 0, na: 0 }; const n = String(fd.get('n') || '').trim() || 'Inserimento rapido';
      if (p && p.target === 'plan') { planDay(p.k)[m].push({ id: 'p' + uid(), t: 'quick', n, v, f: 1, cook: 'me', lock: true }); save.plan(); }
      else logEntry(p && p.k ? p.k : S.day, m, { kind: 'quick', n, v });
      closeSheet(); popToBeforeAdd(); toast(n + ': ' + fmt(v.k) + ' cal');
    } else if (t === 'weight') { if (weightSave(fd, f.dataset.id)) { closeSheet(); render(); toast('Salvato'); } }
    else if (t === 'food') saveFoodForm(fd, top());
    else if (t === 'code') { const c = String(fd.get('c') || '').replace(/\D/g, ''); if (c.length < 8) { toast('Servono almeno 8 cifre'); return; } closeSheet(); stopScan(); scanMsg('Cerco ' + c + '…'); onBarcode(c); }
    else if (t === 'goal') {
      const G = S.settings.goals; const v = { k: +fd.get('k') || 0, C: +fd.get('C') || 0, P: +fd.get('P') || 0, F: +fd.get('F') || 0 };
      if (f.dataset.d === 'def') { G.def = v; G.fi = +fd.get('fi') || G.fi; G.su = +fd.get('su') || G.su; G.na = +fd.get('na') || G.na; } else { G.days = G.days || {}; G.days[f.dataset.d] = v; }
      save.settings(); closeSheet(); render(); toast('Obiettivo salvato');
    } else if (t === 'meal') {
      const m = S.mmap[f.dataset.id]; if (!m) return; m.n = String(fd.get('n') || '').trim() || m.n; m.ml = fd.get('ml'); m.out = !!fd.get('out');
      m.items = m.items.map(([fid, q], i) => [fid, fd.get('q' + i) === '' ? q : +fd.get('q' + i)]).filter(x => x[1] > 0);
      save.meals(); closeSheet(); render(); toast('Pasto salvato');
    } else if (t === 'savemeal') saveMealOk(fd.get('n'));
    else if (t === 'url') importUrlUI(fd.get('u'));
    else if (t === 'panscan') savePanScan(fd, e.submitter ? e.submitter.value : 'done');
    else if (t === 'dladd') dishAddLine(fd.get('t'));
    else if (t === 'pwysub') putawaySubOk(f.dataset.id, fd.get('n'), fd.get('q'));
    else if (t === 'shopadd') { shopAddText(fd.get('t')); render(); const i = $('form[data-f="shopadd"] input'); if (i) i.focus(); }
    else if (t === 'panadd') { pantryAddText(fd.get('t')); render(); const i = $('form[data-f="panadd"] input'); if (i) i.focus(); }
    else if (t === 'sitem') {
      const it = S.shop.items.find(x => x.id === f.dataset.id); if (!it) return; it.n = String(fd.get('n') || '').trim() || it.n; it.q = fd.get('q') === '' ? null : +fd.get('q'); it.u = fd.get('u') || null; it.a = fd.get('a'); it.loc = fd.get('loc'); it.manual = true;
      save.shop(); closeSheet(); render();
    } else if (t === 'pan') {
      const p = S.pantry.find(x => x.id === f.dataset.id); if (!p) return; const loc = fd.get('loc'); const exp = fd.get('exp');
      p.q = fd.get('q') === '' ? null : +fd.get('q'); p.u = fd.get('u'); delete p.q0;
      if (loc !== p.loc && exp === p.exp) p.exp = addD(today(), loc === 'freezer' ? LOC_DAYS_FREEZER : Math.min(NUTRI.shelf(p.key || '').d || 7, 7)); else p.exp = exp || p.exp;
      p.loc = loc; save.pantry(); closeSheet(); render();
    }
  } catch (err) { console.error(err); toast('Qualcosa non ha funzionato'); }
});
let inputT;
function syncMealField(el) {
  const p = top(); if (!p || p.p !== 'mealedit') return false; const m = p.draft;
  if (el.dataset.mf) { m[el.dataset.mf] = el.type === 'checkbox' ? el.checked : el.value; return true; }
  if (el.dataset.mi != null) { const v = parseFloat(String(el.value).replace(',', '.')); if (m.items[+el.dataset.mi] && v >= 0) m.items[+el.dataset.mi][1] = v; return true; }
  if (el.dataset.mv) { const v = parseFloat(String(el.value).replace(',', '.')) || 0; m.v = Object.assign({ k: 0, C: 0, F: 0, P: 0, fi: 0, su: 0, na: 0 }, m.v || {}, { [el.dataset.mv]: v }); return true; }
  return false;
}
document.addEventListener('input', e => {
  const el = e.target; if (syncMealField(el)) return;
  if (el.id && el.id.startsWith('pvm-')) { pvmSync(el.id.slice(4)); return; }
  if (el.id === 'cwin') { cwInput(el); return; }
  if (el.dataset.impf) { const p = top(); if (p && p.p === 'imp') p.f[el.dataset.impf] = el.value; return; }
  if (el.id === 'gxw' || el.id === 'esw') { const o = el.id === 'gxw' ? S.gx : S.es; const v = parseFloat(String(el.value).replace(',', '.')); if (o && o.gpp && v > 0) { o.f = Math.round(v / o.gpp * 100) / 100; if (el.id === 'gxw') gxRedraw(); else { const d = $('#esdyn'); if (d) d.innerHTML = S.es.dyn(); } } return; }
  if (el.id === 'psq') { const pg = top(); if (pg && pg.d) { const v = parseFloat(el.value); pg.d.q = isNaN(v) ? null : v; const x = pg.d; const whole = x.each && v > 0 && Math.abs(v / x.each - Math.round(v / x.each)) < 0.05; if (x.pkgQ && v > 0 && !whole && v < (x.unitQ || x.pkgQ) * (x.packs || 1) * 0.97) { const c = $('#psop'); if (c) c.checked = true; } } return; }
  if (el.id === 'addq') { clearTimeout(inputT); inputT = setTimeout(() => { const p = top(); if (!p || p.p !== 'add') return; p.q = el.value; p.off = null; const r = $('#addres'); if (r) r.innerHTML = addResults(p); const tb = $('.twobtn'); if (tb) tb.hidden = !!el.value; }, 120); }
  else if (el.id === 'ricq') { clearTimeout(inputT); inputT = setTimeout(() => { S.ricQ = el.value; const r = $('#riclist'); if (r) r.innerHTML = ricList(S.recipes.filter(ricMatch).sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0) || a.title.localeCompare(b.title, 'it'))); }, 120); }
});
document.addEventListener('change', e => {
  const el = e.target; const p = top();
  if (syncMealField(el)) { if (el.dataset.mi != null || el.dataset.mv) { const y = window.scrollY; render(); window.scrollTo(0, y); } return; }
  if (el.id === 'fdn' && p) { const v = parseFloat(String(el.value).replace(',', '.')); if (v > 0) { p.n = v; render(); } }
  else if (el.id === 'fds' && p) { p.size = +el.value; render(); }
  else if (el.id === 'fdm' && p) p.m = el.value;
  else if (el.id === 'fdpan' && p) p.pan = el.checked;
  else if (el.id === 'scanfile' && el.files[0]) scanPhoto(el.files[0]);
  else if (el.id === 'impfile' && el.files[0]) doImport(el.files[0]);
  else if (el.id === 'wfile' && el.files[0]) importWeights(el.files[0]);
  else if (el.id === 'rkfile' && el.files[0]) { closeSheet(); importRecipeKeeper(el.files[0]); }
  else if (el.id === 'pdffile' && el.files[0]) { S.ocrImg = null; closeSheet(); impStart('pdf', el.files[0]); }
  else if (el.id === 'photofile' && el.files[0]) { closeSheet(); impStart('photo', el.files[0]); }
  else if (el.id === 'impmore' && el.files[0]) impAddPhoto(el.files[0]);
  else if (el.dataset.impf) { const p = top(); if (p && p.p === 'imp') p.f[el.dataset.impf] = el.value; }
  else if (el.id === 'pvpan' || el.id === 'pvkeep') { const s = pvState(top()); s[el.id === 'pvpan' ? 'pan' : 'keep'] = el.checked; render(); }
  else if (el.dataset.pq) { const x = S.pantry.find(y => y.id === el.dataset.pq); const v = parseFloat(String(el.value).replace(',', '.')); if (x) { x.q = v >= 0 ? v : null; save.pantry(); } }
  else if (el.dataset.pexp) { const x = S.pantry.find(y => y.id === el.dataset.pexp); if (x && el.value) { x.exp = el.value; save.pantry(); } }
  else if (el.dataset.dl != null) dishQtyInput(el);
  else if (el.id === 'dlsync') { const c = planCtx(); if (c.it) { c.it.syncRec = el.checked ? 1 : 0; if (!c.it.syncRec) delete c.it.syncRec; if (el.checked && c.it.ing) { dishSync(c.it); toast('Ricetta aggiornata con questi ingredienti'); } save.plan(); reDish(); } }
  else if (el.id === 'dishpan') { const c = planCtx(); if (c.it) { const res = itemPan(c.it, el.checked); reDish(); toast(el.checked ? (res ? 'Tolto dalla dispensa: ' + res.used.slice(0, 3).join(', ').toLowerCase() : 'In dispensa non c\'era') : 'Rimesso in dispensa'); } }
  else if (el.dataset.cp && S.cp) { const f = el.dataset.cp; if (f === 'meal') S.cp.meal = el.value; else if (f === 'date') { if (el.value) S.cp.day = el.value; } else if (el.value === 'altro') S.cp.other = true; else { S.cp.other = false; S.cp.day = el.value; } refreshSheet(() => copySheet(S.cp.mode, S.cp.m)); }
  else if (el.dataset.gs != null && S.gs) { const d = el.dataset.gs; S.gs.sched[d] = Object.assign(S.gs.sched[d] || {}, { [el.dataset.m]: slotVal(el.value) }); }
  else if (el.dataset.sch != null) { const sc = S.settings.schedule = S.settings.schedule || defaultSchedule(S.settings.habits); const d = el.dataset.sch; sc[d] = Object.assign(sc[d] || {}, { [el.dataset.m]: slotVal(el.value) }); save.settings(); render(); }
  else if (el.dataset.hab) { S.settings.habits[el.dataset.hab] = el.value || null; save.settings(); }
  else if (el.dataset.qd != null) { const q = S.settings.habits.quickDinners = S.settings.habits.quickDinners || {}; if (el.value) q[el.dataset.qd] = el.value; else delete q[el.dataset.qd]; save.settings(); }
  else if (el.dataset.ref || el.dataset.famg != null) famChange(el);
  else if (el.dataset.lm) { S.settings.logMode = el.value; save.settings(); }
  else if (el.id === 'gfplan') { const a = el.value.split(/[^\d]+/).filter(Boolean).map(Number).slice(0, 20); S.settings.gofun.plan = a; save.settings(); render(); }
  else if (el.id === 'gfstart') { S.settings.gofun.start = el.value ? monday(el.value) : null; save.settings(); render(); }
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') Saver.flush(); });
window.addEventListener('scroll', () => { if (S.popFor) closePop(); }, { passive: true });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.popFor) closePop(); if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });

/* correzioni ai dati delle versioni precedenti, senza reimportare niente */
function migrate() {
  if (!S.hasData) return;
  const GRP = { 'Total 0%': 'latte', 'Pro High Protein Crema dessert cacao': 'latte', 'Mousse al gusto cioccolato': 'latte', 'piacersi mousse cacao': 'latte', 'Pizza Bufala': '', 'estathe': '', 'Vb Whey 104 9.8': '', 'Gelato al cacao sz sl': '', 'Pistacchio gelato': '', 'ciambelline al vino e nocciole': '', "Albume D'uovo (Eurovo Srl)": '', 'Albume': '' };
  let ch = false; for (const f of S.foods) if (f.grp === undefined && GRP[f.n] !== undefined) { f.grp = GRP[f.n]; ch = true; }
  if (ch) save.foods();
  let rc = false;
  for (const r of S.recipes) { const t = r.title.replace(/:\s*(la\s+)?ricett[ae]\b.*$/i, '').replace(/\s*\|\s*(Romagna a Tavola|Acad[èe]mia\.tv)\s*$/i, '').replace(/\s*\|\s*o vegetariano$/, ' (o vegetariano)').trim(); if (t !== r.title && t.length > 3) { r.title = t; rc = true; } }
  if (rc) { reindex(); save.recipes(); }
  // dispensa: nomi che ora riconosco (es. "tortiglioni" scritti a mano) diventano il prodotto giusto
  let pc = false; for (const x of S.pantry) if (!x.key && !x.fid && x.n) { const p = NUTRI.parse(x.n, 1); if (!p.key) continue; const sh = NUTRI.shelf(p.key); const d0 = NUTRI.shelf(''); x.key = p.key; x.a = sh.a || x.a; setVar(x, variantOf(p)); if (x.added && x.exp === addD(x.added, d0.d)) { x.exp = addD(x.added, sh.d); x.loc = sh.loc || x.loc; } pc = true; }
  if (pc) save.pantry();
  if (migrateNut()) reindex();
  if (migratePortions()) { const t0 = today(); for (const dk in S.plan) if (dk >= t0) tuneDay(dk); save.plan(); S.pvNew = true; }
  if (migrate17()) S.v17New = true;
  if (!S.settings.cats19) { migrateCats(); S.settings.cats19 = 1; save.settings(); }
  if (!S.settings.riso195) { // fino alla 1.9.4 il riso secco era trattato come riso cotto: frigo e 2 giorni
    let n = 0; for (const x of S.pantry) if (x.key === 'Riso' && !/cott/i.test(x.n || '') && x.loc === 'frigo' && (!x.exp || !x.added || dayDiff(x.added, x.exp) <= 3)) { x.loc = 'dispensa'; x.exp = addD(x.added || today(), 365); n++; }
    if (n) save.pantry(); S.settings.riso195 = 1; save.settings();
  }
}
async function boot() {
  render();
  await Store.open();
  try { await loadAll(); migrate(); } catch (e) { console.error(e); }
  if (!S.hasData && /[?&]dati\b/.test(location.search)) { // solo per le prove: carica dati.json accanto alla pagina
    try { const r = await fetch('dati.json', { cache: 'no-store' }); if (r.ok) { const pack = await r.json(); await importPack(pack, 'replace'); } } catch (e) { }
  }
  if (!S.hasData) S.welcome = true;
  if (!Store.ok) setTimeout(() => toast('Questo browser non lascia salvare: i dati restano solo finché la pagina è aperta'), 800);
  S.ready = true; render();
  if (S.v17New) setTimeout(() => toast('Novità 1.7: i piatti del piano sono già nel diario. La settimana è in Diario › Settimana'), 900);
  else if (!S.welcome && pendingCook().length) setTimeout(() => { if ($('#sheet').hidden && !S.stack.length) reminderSheet(); }, 700);
  if (S.pvNew) setTimeout(() => toast('Porzioni vere: 1 porzione ora è la tua (150 g di pasta). Le trovi in Impostazioni', { label: 'Vedi', fn: () => push({ p: 'settings' }) }), 900);
  // ricetta condivisa da un'altra app (Condividi → Cucina di casa)
  const sp = new URLSearchParams(location.search); const shared = sp.get('url') || ((sp.get('text') || '').match(/https?:\/\/\S+/) || [])[0];
  if (shared && !S.welcome) { try { history.replaceState(null, '', location.pathname); } catch (e) { } S.tab = 'ricette'; render(); importUrlUI(shared); }
  if ('serviceWorker' in navigator && !window.claude && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => { reg.update().catch(() => { }); }).catch(() => { });
    // una versione nuova si è installata: basta riaprire
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) toast('Aggiornamento installato', { label: 'Riapri ora', fn: () => location.reload() }); });
  }
}
boot();

window.__cdc = { version: APP_VERSION, recipesUsing, ideaItem, ideasSheet, panAisle, copySheet, copyOk, pantryHtml, macroView, pvManSheet, pvmOk, pvmStep, parseWeightCSV, bodyTrend, bodyRate, bodyTdee, weightSheet, importWeights, importPack, exportPack, alternatives, loadScript, pieceW, save, Store, migrate, macroGoal, isSfizio, balanceScore, seasonHardOk, seasonSoft, calcSeasons, autoCats, migrateCats, macroDay, sweetPool, planCtx0, scoreRecipe, mainPool, offSeason, seasonAlts, recipeOffShare, STAGIONI, monthOf, pvLines, pvState, pvPer, cleanIngrLines, stripEmoji, joinStepLines, weekText, impDraft, impField, impStart, putawaySheet, shopCheck, dishPV, dishLines, recipeLines, dishCook, itemPan, dishCopy, dishMove, dishDelete, pendingCook, migrate17, activeItems, dayTotals, itemVals, needsFor, itemTakeLines, cookPortions, genUndo, dishSync, dishSetQ, dishMat, leftoverAdd, findPlanItem, leftoversOf, ocrClean, planItemSheet, reminderSheet, NUTRI, S, render, generateWeek, makeShop, Store, variantOf, pantryAddText, consumePantry, logFromPlan, reindex, prepRecipe, planDay, mk, mergeScraps, isScrap, entryVar, realServ, portionCheck, ingredientEntries, logDish, cookPortions, famOf, ingProduct, recipeVals, needsFor, tuneDay, famRef, plateGrams, gPerPortion, findPlanItem, pantryPreview, foodTakeLine, consumePantry, setVar, scanVariant, NUTRI };
})();
