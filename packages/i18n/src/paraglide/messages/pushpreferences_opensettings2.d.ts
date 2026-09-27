export { pushpreferences_opensettings2 as "pushPreferences.openSettings" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Pushpreferences_Opensettings2Inputs = {};
/**
* | output |
* | --- |
* | "Open system settings" |
*
* @param {Pushpreferences_Opensettings2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const pushpreferences_opensettings2: ((inputs?: Pushpreferences_Opensettings2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Pushpreferences_Opensettings2Inputs, {
    locale?: "en" | "pt";
}, {}>;
