export { notification_entryapproved_title1 as "notification.entryApproved.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Entryapproved_Title1Inputs = {};
/**
* | output |
* | --- |
* | "Entry approved" |
*
* @param {Notification_Entryapproved_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_entryapproved_title1: ((inputs?: Notification_Entryapproved_Title1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Entryapproved_Title1Inputs, {
    locale?: "en" | "pt";
}, {}>;
