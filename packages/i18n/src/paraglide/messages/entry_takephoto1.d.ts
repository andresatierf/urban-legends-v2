export { entry_takephoto1 as "entry.takePhoto" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Takephoto1Inputs = {};
/**
* | output |
* | --- |
* | "Take photo" |
*
* @param {Entry_Takephoto1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_takephoto1: ((inputs?: Entry_Takephoto1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Takephoto1Inputs, {
    locale?: "en" | "pt";
}, {}>;
