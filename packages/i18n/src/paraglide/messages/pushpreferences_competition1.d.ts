export { pushpreferences_competition1 as "pushPreferences.competition" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Pushpreferences_Competition1Inputs = {};
/**
* | output |
* | --- |
* | "Competition" |
*
* @param {Pushpreferences_Competition1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const pushpreferences_competition1: ((inputs?: Pushpreferences_Competition1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Pushpreferences_Competition1Inputs, {
    locale?: "en" | "pt";
}, {}>;
