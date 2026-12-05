export { entry_choosefromlibrary2 as "entry.chooseFromLibrary" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Choosefromlibrary2Inputs = {};
/**
* | output |
* | --- |
* | "Choose from library" |
*
* @param {Entry_Choosefromlibrary2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_choosefromlibrary2: ((inputs?: Entry_Choosefromlibrary2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Choosefromlibrary2Inputs, {
    locale?: "en" | "pt";
}, {}>;
