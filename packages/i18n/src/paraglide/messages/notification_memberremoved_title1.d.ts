export { notification_memberremoved_title1 as "notification.memberRemoved.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Memberremoved_Title1Inputs = {};
/**
* | output |
* | --- |
* | "Removed from team" |
*
* @param {Notification_Memberremoved_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_memberremoved_title1: ((inputs?: Notification_Memberremoved_Title1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Memberremoved_Title1Inputs, {
    locale?: "en" | "pt";
}, {}>;
