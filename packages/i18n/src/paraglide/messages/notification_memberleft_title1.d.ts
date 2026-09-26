export { notification_memberleft_title1 as "notification.memberLeft.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Memberleft_Title1Inputs = {};
/**
* | output |
* | --- |
* | "Member left" |
*
* @param {Notification_Memberleft_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_memberleft_title1: ((inputs?: Notification_Memberleft_Title1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Memberleft_Title1Inputs, {
    locale?: "en" | "pt";
}, {}>;
