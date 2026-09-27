export { inbox_emptybody1 as "inbox.emptyBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Inbox_Emptybody1Inputs = {};
/**
* | output |
* | --- |
* | "Updates about your teams, entries and competitions will show up here." |
*
* @param {Inbox_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const inbox_emptybody1: ((inputs?: Inbox_Emptybody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Inbox_Emptybody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
