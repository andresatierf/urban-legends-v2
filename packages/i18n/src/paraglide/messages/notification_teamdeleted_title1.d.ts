export { notification_teamdeleted_title1 as "notification.teamDeleted.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Teamdeleted_Title1Inputs = {};
/**
* | output |
* | --- |
* | "Team deleted" |
*
* @param {Notification_Teamdeleted_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_teamdeleted_title1: ((inputs?: Notification_Teamdeleted_Title1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Teamdeleted_Title1Inputs, {
    locale?: "en" | "pt";
}, {}>;
