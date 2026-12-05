/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claim_Withdrawbody1Inputs */

const en_claim_withdrawbody1 = /** @type {(inputs: Claim_Withdrawbody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The claim's evidence is deleted, and your team can claim the mission again.`)
};

const pt_claim_withdrawbody1 = /** @type {(inputs: Claim_Withdrawbody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As provas do pedido são eliminadas e a tua equipa pode voltar a reclamar a missão.`)
};

/**
* | output |
* | --- |
* | "The claim's evidence is deleted, and your team can claim the mission again." |
*
* @param {Claim_Withdrawbody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_withdrawbody1 = /** @type {((inputs?: Claim_Withdrawbody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_Withdrawbody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_withdrawbody1(inputs)
	return en_claim_withdrawbody1(inputs)
});
export { claim_withdrawbody1 as "claim.withdrawBody" }