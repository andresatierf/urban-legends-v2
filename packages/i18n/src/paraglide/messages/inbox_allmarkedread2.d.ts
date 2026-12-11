export { inbox_allmarkedread2 as "inbox.allMarkedRead" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Inbox_Allmarkedread2Inputs = {};
/**
* | output |
* | --- |
* | "All marked read" |
*
* @param {Inbox_Allmarkedread2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const inbox_allmarkedread2: ((inputs?: Inbox_Allmarkedread2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Inbox_Allmarkedread2Inputs, {
    locale?: "en" | "pt";
}, {}>;
