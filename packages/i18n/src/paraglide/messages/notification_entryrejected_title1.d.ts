export { notification_entryrejected_title1 as "notification.entryRejected.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Entryrejected_Title1Inputs = {};
/**
* | output |
* | --- |
* | "Entry rejected" |
*
* @param {Notification_Entryrejected_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_entryrejected_title1: ((inputs?: Notification_Entryrejected_Title1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Entryrejected_Title1Inputs, {
    locale?: "en" | "pt";
}, {}>;
