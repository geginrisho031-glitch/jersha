/**
 * English Content & Birthday Letter Store for Jersha
 */
(() => {
  "use strict";

  const STORAGE_KEY = "jersha_lang";

  const DICTIONARY = {
    en: {
      opening_label: "MADE BY GEGIN, JUST FOR YOU ♡",
      opening_heading: "My Dearest Jersha...",
      opening_supporting: "I created a little world filled with love, memories and surprises, just for you.",
      env_to: "My Dearest Jersha,",
      env_note: "Every glowing heart, flower, and wish inside this world was made just to see you smile.",
      env_sig: "With all my love — Gegin 🤍💗",
      open_btn: "Open Your Surprise ♡",
      enter_btn: "Enter Your Surprise",

      bow_eyebrow: "Aim With Love",
      bow_title: "A Little Arrow For Your Heart",
      bow_hint: "Pull back & aim for the heart ❤️",
      bow_cue: "Reveal Your Birthday Wish",

      bday_kicker: "make a wish...",
      bday_title_top: "Happy Birthday,",
      bday_title_name: "Jersha!",
      bday_sub: "to someone worth celebrating 🤍",
      bday_cue: "Watch Your Heart Tree Grow",

      tree_eyebrow: "Growing For You",
      tree_kicker: "It's officially your day",
      tree_title: "Happy Birthday, Jersha 🤍💗",
      tree_sub: "And we're celebrating every beautiful part of you — may every season bring blooming smiles.",
      tree_cue: "Time For Your Cake",

      reasons_eyebrow: "5 Little Truths",
      reasons_title: "Reasons You Are Special",
      reasons_sub: "Tap each glass card to flip it over and reveal what makes you unforgettable.",
      reasons_cue: "Visit Your Flower Garden",
      reason_prefix: "Reason",
      reason_flip_hint: "Tap to flip",

      garden_eyebrow: "Blooming For You",
      garden_title: "Your Secret Garden",
      garden_sub: "Tap any rose or blossom below to watch it bloom and uncover a sweet note.",
      garden_prompt: "Tap any flower to make it bloom 🤍",
      garden_cue: "Open Your Love Letter",

      letter_eyebrow: "From My Heart",
      letter_title: "A Letter for Jersha",
      letter_skip: "Show Full Letter",
      letter_replay: "Replay Letter",
      letter_cue: "Make a Birthday Wish",

      cake_eyebrow: "Birthday Wish",
      cake_title: "A Cake Just for You",
      cake_sub: "Close your eyes, make your sweetest wish, and tap to blow out the candles.",
      cake_wish_title: "Make a wish, Jersha! 🎂",
      cake_wish_sub: "May every dream in your heart come true 🤍💗",
      cake_blow_btn: "Blow Out Candles ✨",
      cake_relight_btn: "Light Candles Again",
      cake_cue: "See 5 Reasons You're Special",

      wish_eyebrow: "Your Secret Wish",
      wish_heading: "✨ Make a Wish, Jersha ✨",
      wish_desc: "If you could make one beautiful wish for your new year, what would it be?",
      wish_from: "From Jersha 🤍💗",
      wish_placeholder: "I wish for...",
      wish_save_btn: "Save Wish ❤️",
      wish_saving_btn: "Saving…",
      wish_empty_err: "Please write a wish before saving 💗",
      wish_saved_ok: "Wish saved ❤️",
      wish_offline_err: "You appear to be offline. Please reconnect and tap Save Wish again.",
      wish_cue: "Your Day Awaits",

      cd_eyebrow: "Counting Every Second",
      cd_title: "Until Your Birthday",
      cd_date: "January 4, 2027 • Asia/Kolkata",
      cd_days: "Days",
      cd_hours: "Hours",
      cd_minutes: "Minutes",
      cd_seconds: "Seconds",
      cd_bday_tag: "IT'S YOUR SPECIAL DAY!",
      cd_bday_title: "HAPPY BIRTHDAY, JERSHA! 🤍💗",
      cd_note: "Every moment leading up to midnight in IST brings your special day closer.",
      cd_note_bday: "Happy January 4, 2027! Wishing you the sweetest birthday ever.",
      cd_cue: "One Last Surprise",

      finale_l1: "Jersha,",
      finale_l2: "If I could make one wish for you, it would be that life always gives you reasons to smile.",
      finale_l3: "May your dreams come true, your heart stay happy, and your life be filled with beautiful moments.",
      finale_l4: "You deserve all the happiness in this world.",
      finale_l5: "Happy Birthday, my love. 🤍💗",
      hug_btn: "One Last Hug 🤗",
      hug_overlay: "Sending you the warmest hug, Jersha! 🤍💗",
      replay_btn: "Replay From the Beginning ↑",
      finale_sig: "Made with love by Gegin exclusively for Jersha • Jan 2027"
    }
  };

  const ARRAYS = {
    en: {
      reasons: [
        "Your beautiful smile.",
        "Your lovely personality.",
        "The happiness you bring into my life.",
        "The little things that make you so special.",
        "Simply because you are YOU. ❤️"
      ],
      flowers: [
        { label: "Blush Rose", message: "You make every ordinary day bloom with joy, Jersha. 💗" },
        { label: "White Rose", message: "Your kindness is the softest, purest kind of magic. 🤍" },
        { label: "Sweet Peony", message: "Just thinking of your smile makes everything brighter. 💗" },
        { label: "Star Blossom", message: "Every moment with you is a treasure I never take for granted. 🤍" },
        { label: "Pearl Rose", message: "Wishing you a year filled with peace, love, and gentle mornings. 🤍" },
        { label: "Heart Rose", message: "Happy Birthday, my favorite person in the whole world. 🤍💗" }
      ],
      letter: [
        "En chella Jersha ❤️,",
        "Unakku birthday wish panna oru special message sollanum nu romba naala nenachittu irundhen. Enakku theriyum, namma innum direct-ah meet pannadhu illa. Instagram-la konjam chats, phone-la oru rendu moonu times pesirukkom. Aana theriyala, epdi nu... unna pathi yosikkumbodhu oru special happiness irukku. ❤️",
        "Unna innum nerla paakala, un kooda time spend pannadhu illa. Aana oru naal unna direct-ah paakanum, un kooda neraya pesanum, konjam time spend pannanum nu aasai irukku.",
        "Sila per namma life-la romba kammi time dhaan pesiruppanga. Aana avanga namakku konjam special-ah maariduvanga. Nee appadi enakku special-ah irukka. ❤️",
        "Un birthday-la nee romba happy-ah irukkanum. Un dreams ellam nenaicha maadhiri nadakkanum. Un face-la irukkura smile eppavum appadiye irukkanum.",
        "Maybe one day namma direct-ah meet pannuvom. Andha naal nalla memorable-ah irukkum nu namburen. Until then, indha chinna birthday wish unakku oru smile kuduthaa adhuve enakku romba happy.",
        "Happy Birthday, Jersha! ❤️",
        "Take care, keep smiling, and always be happy.",
        "With lots of love! 💗"
      ]
    }
  };

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }

  function t(key) {
    return DICTIONARY.en[key] || key;
  }

  function getArrays() {
    return ARRAYS.en;
  }

  function applyTranslations() {
    document.documentElement.lang = "en";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key) el.setAttribute("placeholder", t(key));
    });
  }

  window.JERSHA_I18N = {
    getLang: () => "en",
    setLanguage: () => {},
    t,
    getArrays,
    applyTranslations
  };

  document.addEventListener("DOMContentLoaded", applyTranslations);
})();
