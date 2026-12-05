/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Edittitle2Inputs */

const en_missionclaim_edittitle2 = /** @type {(inputs: Missionclaim_Edittitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Edit claim`)
};

const pt_missionclaim_edittitle2 = /** @type {(inputs: Missionclaim_Edittitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Editar pedido`)
};

/**
* | output |
* | --- |
* | "Edit claim" |
*
* @param {Missionclaim_Edittitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_edittitle2 = /** @type {((inputs?: Missionclaim_Edittitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Edittitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_edittitle2(inputs)
	return en_missionclaim_edittitle2(inputs)
});
export { missionclaim_edittitle2 as "missionClaim.editTitle" }