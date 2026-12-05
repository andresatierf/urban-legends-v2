export { missionclaim_evidenceitem2 as "missionClaim.evidenceItem" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Evidenceitem2Inputs = {
    index: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Evidence {index}" |
*
* @param {Missionclaim_Evidenceitem2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_evidenceitem2: ((inputs: Missionclaim_Evidenceitem2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Evidenceitem2Inputs, {
    locale?: "en" | "pt";
}, {}>;
