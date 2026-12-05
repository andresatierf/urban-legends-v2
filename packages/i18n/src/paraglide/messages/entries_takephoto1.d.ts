export { entries_takephoto1 as "entries.takePhoto" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Takephoto1Inputs = {};
/**
* | output |
* | --- |
* | "Take photo" |
*
* @param {Entries_Takephoto1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_takephoto1: ((inputs?: Entries_Takephoto1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Takephoto1Inputs, {
    locale?: "en" | "pt";
}, {}>;
