export { pushpreferences_systemdenied2 as "pushPreferences.systemDenied" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Pushpreferences_Systemdenied2Inputs = {};
/**
* | output |
* | --- |
* | "Push notifications are off in your phone's system settings." |
*
* @param {Pushpreferences_Systemdenied2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const pushpreferences_systemdenied2: ((inputs?: Pushpreferences_Systemdenied2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Pushpreferences_Systemdenied2Inputs, {
    locale?: "en" | "pt";
}, {}>;
