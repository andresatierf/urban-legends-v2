export { notification_missionclaimapproved_body2 as "notification.missionClaimApproved.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Missionclaimapproved_Body2Inputs = {
    count: NonNullable<unknown>;
    points: NonNullable<unknown>;
    team: NonNullable<unknown>;
    mission: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{team} earned {points} point for {mission}." |
* | "other" | "{team} earned {points} points for {mission}." |
*
* @param {Notification_Missionclaimapproved_Body2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_missionclaimapproved_body2: ((inputs: Notification_Missionclaimapproved_Body2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Missionclaimapproved_Body2Inputs, {
    locale?: "en" | "pt";
}, {}>;
