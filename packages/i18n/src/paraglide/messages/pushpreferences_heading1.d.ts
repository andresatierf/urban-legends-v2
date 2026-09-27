export { pushpreferences_heading1 as "pushPreferences.heading" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Pushpreferences_Heading1Inputs = {};
/**
* | output |
* | --- |
* | "Push notifications" |
*
* @param {Pushpreferences_Heading1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const pushpreferences_heading1: ((inputs?: Pushpreferences_Heading1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Pushpreferences_Heading1Inputs, {
    locale?: "en" | "pt";
}, {}>;
