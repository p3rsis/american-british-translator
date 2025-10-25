const americanOnly = require('./american-only.js');
const americanToBritishSpelling = require('./american-to-british-spelling.js');
const americanToBritishTitles = require('./american-to-british-titles.js');
const britishOnly = require('./british-only.js');

class Translator {
  constructor() {
    this.britishToAmericanSpelling = Object.fromEntries(
      Object.entries(americanToBritishSpelling).map(([k, v]) => [v, k])
    );
    this.britishToAmericanTitles = Object.fromEntries(
      Object.entries(americanToBritishTitles).map(([k, v]) => [v, k])
    );
  }

  translate(text, locale) {
    if (!text) return { error: "No text to translate" };
    if (!locale) return { error: "Required field(s) missing" };
    if (locale !== "american-to-british" && locale !== "british-to-american") {
      return { error: "Invalid value for locale field" };
    }

    let translation = text;
    const highlight = (word) => `<span class="highlight">${word}</span>`;

    const translateWithDict = (dict) => {
      for (let [word, translated] of Object.entries(dict)) {
        const regex = new RegExp(`\\b${word}\\b`, "gi");
        translation = translation.replace(regex, (match) =>
          highlight(
            match[0] === match[0].toUpperCase()
              ? translated.charAt(0).toUpperCase() + translated.slice(1)
              : translated
          )
        );
      }
    };

    // ---------------------
    //  American → British
    // ---------------------
    if (locale === "american-to-british") {
      translateWithDict(americanOnly);
      translateWithDict(americanToBritishSpelling);

 
      for (let [key, val] of Object.entries(americanToBritishTitles)) {
        const regex = new RegExp(`\\b${key}`, "gi");
        translation = translation.replace(regex, (match) =>
          highlight(
            match[0] === match[0].toUpperCase()
              ? val.charAt(0).toUpperCase() + val.slice(1)
              : val
          )
        );
      }

      // Time format
      translation = translation.replace(
        /(\d{1,2}):(\d{2})/g,
        highlight("$1.$2")
      );
    }

    // ---------------------
    //  British → American
    // ---------------------
    else if (locale === "british-to-american") {
      translateWithDict(britishOnly);
      translateWithDict(this.britishToAmericanSpelling);

      for (let [key, val] of Object.entries(this.britishToAmericanTitles)) {
        const regex = new RegExp(`\\b${key}\\b`, "gi");
        translation = translation.replace(regex, (match) =>
          highlight(
            match[0] === match[0].toUpperCase()
              ? val.charAt(0).toUpperCase() + val.slice(1)
              : val
          )
        );
      }

      // Time format
      translation = translation.replace(
        /(\d{1,2})\.(\d{2})/g,
        highlight("$1:$2")
      );
    }

    if (translation === text) {
      return { text, translation: "Everything looks good to me!" };
    }

    return { text, translation };
  }
}

module.exports = Translator;
