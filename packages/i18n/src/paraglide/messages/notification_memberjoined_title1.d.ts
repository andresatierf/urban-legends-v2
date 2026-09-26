export { notification_memberjoined_title1 as "notification.memberJoined.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Memberjoined_Title1Inputs = {};
/**
* | output |
* | --- |
* | "New teammate" |
*
* @param {Notification_Memberjoined_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_memberjoined_title1: ((inputs?: Notification_Memberjoined_Title1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Memberjoined_Title1Inputs, {
    locale?: "en" | "pt";
}, {}>;
