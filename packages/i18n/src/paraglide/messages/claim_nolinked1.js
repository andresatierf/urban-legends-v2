/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Claim_Nolinked1Inputs */

const en_claim_nolinked1 = /** @type {(inputs: Claim_Nolinked1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No entries linked.`)
};

const pt_claim_nolinked1 = /** @type {(inputs: Claim_Nolinked1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nenhum registo associado.`)
};

/**
* | output |
* | --- |
* | "No entries linked." |
*
* @param {Claim_Nolinked1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_nolinked1 = /** @type {((inputs?: Claim_Nolinked1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_Nolinked1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_nolinked1(inputs)
	return en_claim_nolinked1(inputs)
});
export { claim_nolinked1 as "claim.noLinked" }