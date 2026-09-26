export { notification_competitionended_body1 as "notification.competitionEnded.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Competitionended_Body1Inputs = {
    count: NonNullable<unknown>;
    points: NonNullable<unknown>;
    team: NonNullable<unknown>;
    rank: NonNullable<unknown>;
    competition: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{team} finished #{rank} in {competition} with {points} point." |
* | "other" | "{team} finished #{rank} in {competition} with {points} points." |
*
* @param {Notification_Competitionended_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_competitionended_body1: ((inputs: Notification_Competitionended_Body1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Competitionended_Body1Inputs, {
    locale?: "en" | "pt";
}, {}>;
