export { notification_missionclaimrejected_body2 as "notification.missionClaimRejected.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Missionclaimrejected_Body2Inputs = {
    mission: NonNullable<unknown>;
    reason: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{mission}: {reason}" |
*
* @param {Notification_Missionclaimrejected_Body2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_missionclaimrejected_body2: ((inputs: Notification_Missionclaimrejected_Body2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Missionclaimrejected_Body2Inputs, {
    locale?: "en" | "pt";
}, {}>;
