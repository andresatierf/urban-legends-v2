export { notification_missionopened_body1 as "notification.missionOpened.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Missionopened_Body1Inputs = {
    mission: NonNullable<unknown>;
    competition: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{mission} is open in {competition}." |
*
* @param {Notification_Missionopened_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_missionopened_body1: ((inputs: Notification_Missionopened_Body1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Missionopened_Body1Inputs, {
    locale?: "en" | "pt";
}, {}>;
