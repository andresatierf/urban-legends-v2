export { notification_participationrequested_title1 as "notification.participationRequested.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Participationrequested_Title1Inputs = {};
/**
* | output |
* | --- |
* | "Confirm your participation" |
*
* @param {Notification_Participationrequested_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_participationrequested_title1: ((inputs?: Notification_Participationrequested_Title1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Participationrequested_Title1Inputs, {
    locale?: "en" | "pt";
}, {}>;
