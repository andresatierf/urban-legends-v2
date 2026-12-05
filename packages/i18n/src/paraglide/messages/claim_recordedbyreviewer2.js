/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claim_Recordedbyreviewer2Inputs */

const en_claim_recordedbyreviewer2 = /** @type {(inputs: Claim_Recordedbyreviewer2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Recorded by a reviewer`)
};

const pt_claim_recordedbyreviewer2 = /** @type {(inputs: Claim_Recordedbyreviewer2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registado por um revisor`)
};

/**
* | output |
* | --- |
* | "Recorded by a reviewer" |
*
* @param {Claim_Recordedbyreviewer2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_recordedbyreviewer2 = /** @type {((inputs?: Claim_Recordedbyreviewer2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_Recordedbyreviewer2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_recordedbyreviewer2(inputs)
	return en_claim_recordedbyreviewer2(inputs)
});
export { claim_recordedbyreviewer2 as "claim.recordedByReviewer" }