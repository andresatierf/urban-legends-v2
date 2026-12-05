/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ index: NonNullable<unknown> }} Missionclaim_Evidenceitem2Inputs */

const en_missionclaim_evidenceitem2 = /** @type {(inputs: Missionclaim_Evidenceitem2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Evidence ${i?.index}`)
};

const pt_missionclaim_evidenceitem2 = /** @type {(inputs: Missionclaim_Evidenceitem2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Prova ${i?.index}`)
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
const missionclaim_evidenceitem2 = /** @type {((inputs: Missionclaim_Evidenceitem2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Evidenceitem2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_evidenceitem2(inputs)
	return en_missionclaim_evidenceitem2(inputs)
});
export { missionclaim_evidenceitem2 as "missionClaim.evidenceItem" }