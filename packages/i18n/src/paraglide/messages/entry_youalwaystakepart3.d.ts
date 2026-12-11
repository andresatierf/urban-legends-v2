export { entry_youalwaystakepart3 as "entry.youAlwaysTakePart" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Youalwaystakepart3Inputs = {};
/**
* | output |
* | --- |
* | "You recorded it, so you take part." |
*
* @param {Entry_Youalwaystakepart3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_youalwaystakepart3: ((inputs?: Entry_Youalwaystakepart3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Youalwaystakepart3Inputs, {
    locale?: "en" | "pt";
}, {}>;
