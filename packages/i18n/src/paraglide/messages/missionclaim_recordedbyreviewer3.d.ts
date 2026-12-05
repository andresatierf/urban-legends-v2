export { missionclaim_recordedbyreviewer3 as "missionClaim.recordedByReviewer" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Recordedbyreviewer3Inputs = {};
/**
* | output |
* | --- |
* | "Recorded by a reviewer" |
*
* @param {Missionclaim_Recordedbyreviewer3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_recordedbyreviewer3: ((inputs?: Missionclaim_Recordedbyreviewer3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Recordedbyreviewer3Inputs, {
    locale?: "en" | "pt";
}, {}>;
