export { entry_cameradenied1 as "entry.cameraDenied" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Cameradenied1Inputs = {};
/**
* | output |
* | --- |
* | "Allow camera access in Settings to take a photo." |
*
* @param {Entry_Cameradenied1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_cameradenied1: ((inputs?: Entry_Cameradenied1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Cameradenied1Inputs, {
    locale?: "en" | "pt";
}, {}>;
