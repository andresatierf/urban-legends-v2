/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claim_Status_PendingInputs */

const en_claim_status_pending = /** @type {(inputs: Claim_Status_PendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pending review`)
};

const pt_claim_status_pending = /** @type {(inputs: Claim_Status_PendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A aguardar revisão`)
};

/**
* | output |
* | --- |
* | "Pending review" |
*
* @param {Claim_Status_PendingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_status_pending = /** @type {((inputs?: Claim_Status_PendingInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_Status_PendingInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_status_pending(inputs)
	return en_claim_status_pending(inputs)
});
export { claim_status_pending as "claim.status.pending" }