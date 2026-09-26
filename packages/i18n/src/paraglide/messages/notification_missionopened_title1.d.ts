export { notification_missionopened_title1 as "notification.missionOpened.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Missionopened_Title1Inputs = {};
/**
* | output |
* | --- |
* | "New mission" |
*
* @param {Notification_Missionopened_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_missionopened_title1: ((inputs?: Notification_Missionopened_Title1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Missionopened_Title1Inputs, {
    locale?: "en" | "pt";
}, {}>;
