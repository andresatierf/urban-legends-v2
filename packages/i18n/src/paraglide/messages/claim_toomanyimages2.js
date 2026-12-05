/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ max: NonNullable<unknown> }} Claim_Toomanyimages2Inputs */

const en_claim_toomanyimages2 = /** @type {(inputs: Claim_Toomanyimages2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Add at most ${i?.max} images.`)
};

const pt_claim_toomanyimages2 = /** @type {(inputs: Claim_Toomanyimages2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Adiciona no máximo ${i?.max} imagens.`)
};

/**
* | output |
* | --- |
* | "Add at most {max} images." |
*
* @param {Claim_Toomanyimages2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claim_toomanyimages2 = /** @type {((inputs: Claim_Toomanyimages2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claim_Toomanyimages2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claim_toomanyimages2(inputs)
	return en_claim_toomanyimages2(inputs)
});
export { claim_toomanyimages2 as "claim.tooManyImages" }