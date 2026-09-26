export { notification_adjustmentposted_title1 as "notification.adjustmentPosted.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Adjustmentposted_Title1Inputs = {};
/**
* | output |
* | --- |
* | "Points adjusted" |
*
* @param {Notification_Adjustmentposted_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_adjustmentposted_title1: ((inputs?: Notification_Adjustmentposted_Title1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Adjustmentposted_Title1Inputs, {
    locale?: "en" | "pt";
}, {}>;
