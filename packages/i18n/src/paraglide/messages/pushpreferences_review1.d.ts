export { pushpreferences_review1 as "pushPreferences.review" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Pushpreferences_Review1Inputs = {};
/**
* | output |
* | --- |
* | "Review" |
*
* @param {Pushpreferences_Review1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const pushpreferences_review1: ((inputs?: Pushpreferences_Review1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Pushpreferences_Review1Inputs, {
    locale?: "en" | "pt";
}, {}>;
