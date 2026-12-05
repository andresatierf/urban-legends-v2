/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ max: NonNullable<unknown> }} Missionclaim_Toomanyimages3Inputs */

const en_missionclaim_toomanyimages3 = /** @type {(inputs: Missionclaim_Toomanyimages3Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`A claim takes at most ${i?.max} images.`)
};

const pt_missionclaim_toomanyimages3 = /** @type {(inputs: Missionclaim_Toomanyimages3Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Um pedido leva no máximo ${i?.max} imagens.`)
};

/**
* | output |
* | --- |
* | "A claim takes at most {max} images." |
*
* @param {Missionclaim_Toomanyimages3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_toomanyimages3 = /** @type {((inputs: Missionclaim_Toomanyimages3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Toomanyimages3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_toomanyimages3(inputs)
	return en_missionclaim_toomanyimages3(inputs)
});
export { missionclaim_toomanyimages3 as "missionClaim.tooManyImages" }