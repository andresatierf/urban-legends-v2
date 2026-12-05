export { entries_cameradenied1 as "entries.cameraDenied" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Cameradenied1Inputs = {};
/**
* | output |
* | --- |
* | "Allow camera access in Settings to take a photo." |
*
* @param {Entries_Cameradenied1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_cameradenied1: ((inputs?: Entries_Cameradenied1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Cameradenied1Inputs, {
    locale?: "en" | "pt";
}, {}>;
