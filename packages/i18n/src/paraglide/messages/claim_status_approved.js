/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claim_Status_ApprovedInputs */

const en_claim_status_approved = /** @type {(inputs: Claim_Status_ApprovedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Approved`)
};

const pt_claim_status_approved = /** @type {(inputs: Claim_Status_ApprovedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aprovado`)
};

/**
* | output |
* | --- |
* | "Approved" |
*
* @param {Claim_Status_ApprovedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_status_approved = /** @type {((inputs?: Claim_Status_ApprovedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_Status_ApprovedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_status_approved(inputs)
	return en_claim_status_approved(inputs)
});
export { claim_status_approved as "claim.status.approved" }