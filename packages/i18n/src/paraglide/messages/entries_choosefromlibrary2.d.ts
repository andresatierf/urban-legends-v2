export { entries_choosefromlibrary2 as "entries.chooseFromLibrary" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Choosefromlibrary2Inputs = {};
/**
* | output |
* | --- |
* | "Choose from library" |
*
* @param {Entries_Choosefromlibrary2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_choosefromlibrary2: ((inputs?: Entries_Choosefromlibrary2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Choosefromlibrary2Inputs, {
    locale?: "en" | "pt";
}, {}>;
