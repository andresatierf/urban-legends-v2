export { notification_competitionstarted_title1 as "notification.competitionStarted.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Competitionstarted_Title1Inputs = {};
/**
* | output |
* | --- |
* | "Competition started" |
*
* @param {Notification_Competitionstarted_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_competitionstarted_title1: ((inputs?: Notification_Competitionstarted_Title1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Competitionstarted_Title1Inputs, {
    locale?: "en" | "pt";
}, {}>;
