export { notification_missionclaimapproved_title2 as "notification.missionClaimApproved.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Missionclaimapproved_Title2Inputs = {};
/**
* | output |
* | --- |
* | "Mission approved" |
*
* @param {Notification_Missionclaimapproved_Title2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_missionclaimapproved_title2: ((inputs?: Notification_Missionclaimapproved_Title2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Missionclaimapproved_Title2Inputs, {
    locale?: "en" | "pt";
}, {}>;
