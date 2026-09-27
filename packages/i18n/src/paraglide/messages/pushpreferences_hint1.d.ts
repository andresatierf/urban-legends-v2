export { pushpreferences_hint1 as "pushPreferences.hint" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Pushpreferences_Hint1Inputs = {};
/**
* | output |
* | --- |
* | "Sent to the mobile app. Your inbox keeps everything." |
*
* @param {Pushpreferences_Hint1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const pushpreferences_hint1: ((inputs?: Pushpreferences_Hint1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Pushpreferences_Hint1Inputs, {
    locale?: "en" | "pt";
}, {}>;
