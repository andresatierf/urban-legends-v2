/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Nothingtoedit3Inputs */

const en_missionclaim_nothingtoedit3 = /** @type {(inputs: Missionclaim_Nothingtoedit3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`There is nothing for you to edit on this claim.`)
};

const pt_missionclaim_nothingtoedit3 = /** @type {(inputs: Missionclaim_Nothingtoedit3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Não tens nada para editar neste pedido.`)
};

/**
* | output |
* | --- |
* | "There is nothing for you to edit on this claim." |
*
* @param {Missionclaim_Nothingtoedit3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_nothingtoedit3 = /** @type {((inputs?: Missionclaim_Nothingtoedit3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Nothingtoedit3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_nothingtoedit3(inputs)
	return en_missionclaim_nothingtoedit3(inputs)
});
export { missionclaim_nothingtoedit3 as "missionClaim.nothingToEdit" }