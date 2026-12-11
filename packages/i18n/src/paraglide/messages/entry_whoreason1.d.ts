export { entry_whoreason1 as "entry.whoReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Whoreason1Inputs = {};
/**
* | output |
* | --- |
* | "Everyone who took part adds their own evidence." |
*
* @param {Entry_Whoreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_whoreason1: ((inputs?: Entry_Whoreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Whoreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
