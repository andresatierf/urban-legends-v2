export { notification_adjustmentposted_body1 as "notification.adjustmentPosted.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Adjustmentposted_Body1Inputs = {
    count: NonNullable<unknown>;
    points: NonNullable<unknown>;
    team: NonNullable<unknown>;
    reason: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{points} point for {team}: {reason}" |
* | "other" | "{points} points for {team}: {reason}" |
*
* @param {Notification_Adjustmentposted_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_adjustmentposted_body1: ((inputs: Notification_Adjustmentposted_Body1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Adjustmentposted_Body1Inputs, {
    locale?: "en" | "pt";
}, {}>;
