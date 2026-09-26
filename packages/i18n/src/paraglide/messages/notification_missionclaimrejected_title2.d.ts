export { notification_missionclaimrejected_title2 as "notification.missionClaimRejected.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Missionclaimrejected_Title2Inputs = {};
/**
* | output |
* | --- |
* | "Mission claim rejected" |
*
* @param {Notification_Missionclaimrejected_Title2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_missionclaimrejected_title2: ((inputs?: Notification_Missionclaimrejected_Title2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Missionclaimrejected_Title2Inputs, {
    locale?: "en" | "pt";
}, {}>;
