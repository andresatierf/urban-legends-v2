export { pushpreferences_all1 as "pushPreferences.all" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Pushpreferences_All1Inputs = {};
/**
* | output |
* | --- |
* | "All categories" |
*
* @param {Pushpreferences_All1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const pushpreferences_all1: ((inputs?: Pushpreferences_All1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Pushpreferences_All1Inputs, {
    locale?: "en" | "pt";
}, {}>;
