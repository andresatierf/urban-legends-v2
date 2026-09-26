export { notification_competitionstarted_body1 as "notification.competitionStarted.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Competitionstarted_Body1Inputs = {
    competition: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{competition} has started." |
*
* @param {Notification_Competitionstarted_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_competitionstarted_body1: ((inputs: Notification_Competitionstarted_Body1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Competitionstarted_Body1Inputs, {
    locale?: "en" | "pt";
}, {}>;
