export { notification_entryapproved_body1 as "notification.entryApproved.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Entryapproved_Body1Inputs = {
    count: NonNullable<unknown>;
    points: NonNullable<unknown>;
    team: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "You earned {points} point for {team}." |
* | "other" | "You earned {points} points for {team}." |
*
* @param {Notification_Entryapproved_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_entryapproved_body1: ((inputs: Notification_Entryapproved_Body1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Entryapproved_Body1Inputs, {
    locale?: "en" | "pt";
}, {}>;
