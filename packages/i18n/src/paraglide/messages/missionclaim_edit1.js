/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Edit1Inputs */

const en_missionclaim_edit1 = /** @type {(inputs: Missionclaim_Edit1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Edit claim`)
};

const pt_missionclaim_edit1 = /** @type {(inputs: Missionclaim_Edit1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Editar pedido`)
};

/**
* | output |
* | --- |
* | "Edit claim" |
*
* @param {Missionclaim_Edit1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_edit1 = /** @type {((inputs?: Missionclaim_Edit1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Edit1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_edit1(inputs)
	return en_missionclaim_edit1(inputs)
});
export { missionclaim_edit1 as "missionClaim.edit" }