/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claim_Status_WithdrawnInputs */

const en_claim_status_withdrawn = /** @type {(inputs: Claim_Status_WithdrawnInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Withdrawn`)
};

const pt_claim_status_withdrawn = /** @type {(inputs: Claim_Status_WithdrawnInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Retirado`)
};

/**
* | output |
* | --- |
* | "Withdrawn" |
*
* @param {Claim_Status_WithdrawnInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_status_withdrawn = /** @type {((inputs?: Claim_Status_WithdrawnInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_Status_WithdrawnInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_status_withdrawn(inputs)
	return en_claim_status_withdrawn(inputs)
});
export { claim_status_withdrawn as "claim.status.withdrawn" }