export const THEME_STORAGE_KEY = "vartilo_theme";

/** Inline script executed in <head> before paint to prevent theme flash. */
export const THEME_BOOT_SCRIPT = `(function(){try{var k='${THEME_STORAGE_KEY}';var s=localStorage.getItem(k);var m=(s==='light'||s==='dark'||s==='system')?s:'system';var d=m==='system'?(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):m;document.documentElement.setAttribute('data-theme',d);document.documentElement.setAttribute('data-glow','on');}catch(e){}})();`;

