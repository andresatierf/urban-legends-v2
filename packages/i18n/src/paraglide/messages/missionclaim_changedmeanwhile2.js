/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Changedmeanwhile2Inputs */

const en_missionclaim_changedmeanwhile2 = /** @type {(inputs: Missionclaim_Changedmeanwhile2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This claim changed in the meantime. Check it and try again.`)
};

const pt_missionclaim_changedmeanwhile2 = /** @type {(inputs: Missionclaim_Changedmeanwhile2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Este pedido mudou entretanto. Verifica-o e tenta novamente.`)
};

/**
* | output |
* | --- |
* | "This claim changed in the meantime. Check it and try again." |
*
* @param {Missionclaim_Changedmeanwhile2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_changedmeanwhile2 = /** @type {((inputs?: Missionclaim_Changedmeanwhile2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Changedmeanwhile2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_changedmeanwhile2(inputs)
	return en_missionclaim_changedmeanwhile2(inputs)
});
export { missionclaim_changedmeanwhile2 as "missionClaim.changedMeanwhile" }