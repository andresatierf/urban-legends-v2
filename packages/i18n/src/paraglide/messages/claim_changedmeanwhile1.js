/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claim_Changedmeanwhile1Inputs */

const en_claim_changedmeanwhile1 = /** @type {(inputs: Claim_Changedmeanwhile1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This claim changed in the meantime. Check it and try again.`)
};

const pt_claim_changedmeanwhile1 = /** @type {(inputs: Claim_Changedmeanwhile1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Este pedido mudou entretanto. Verifica-o e tenta de novo.`)
};

/**
* | output |
* | --- |
* | "This claim changed in the meantime. Check it and try again." |
*
* @param {Claim_Changedmeanwhile1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_changedmeanwhile1 = /** @type {((inputs?: Claim_Changedmeanwhile1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_Changedmeanwhile1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_changedmeanwhile1(inputs)
	return en_claim_changedmeanwhile1(inputs)
});
export { claim_changedmeanwhile1 as "claim.changedMeanwhile" }