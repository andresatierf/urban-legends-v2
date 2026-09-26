export { notification_competitionended_title1 as "notification.competitionEnded.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Competitionended_Title1Inputs = {};
/**
* | output |
* | --- |
* | "Competition ended" |
*
* @param {Notification_Competitionended_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_competitionended_title1: ((inputs?: Notification_Competitionended_Title1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Competitionended_Title1Inputs, {
    locale?: "en" | "pt";
}, {}>;
