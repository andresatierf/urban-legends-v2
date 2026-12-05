export { entries_recordcomingsoon2 as "entries.recordComingSoon" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Recordcomingsoon2Inputs = {};
/**
* | output |
* | --- |
* | "Recording entries on the phone is on its way." |
*
* @param {Entries_Recordcomingsoon2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_recordcomingsoon2: ((inputs?: Entries_Recordcomingsoon2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Recordcomingsoon2Inputs, {
    locale?: "en" | "pt";
}, {}>;
