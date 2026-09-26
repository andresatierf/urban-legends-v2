export { notification_captaincytransferred_title1 as "notification.captaincyTransferred.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Captaincytransferred_Title1Inputs = {};
/**
* | output |
* | --- |
* | "You're the captain" |
*
* @param {Notification_Captaincytransferred_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_captaincytransferred_title1: ((inputs?: Notification_Captaincytransferred_Title1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Captaincytransferred_Title1Inputs, {
    locale?: "en" | "pt";
}, {}>;
