/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Action_Remove1Inputs */

const en_managemissions_action_remove1 = /** @type {(inputs: Managemissions_Action_Remove1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Delete draft`)
};

const pt_managemissions_action_remove1 = /** @type {(inputs: Managemissions_Action_Remove1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Eliminar rascunho`)
};

/**
* | output |
* | --- |
* | "Delete draft" |
*
* @param {Managemissions_Action_Remove1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_action_remove1 = /** @type {((inputs?: Managemissions_Action_Remove1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Action_Remove1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_action_remove1(inputs)
	return en_managemissions_action_remove1(inputs)
});
export { managemissions_action_remove1 as "manageMissions.action.remove" }