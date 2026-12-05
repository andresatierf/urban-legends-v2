/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Action_Reopen1Inputs */

const en_managemissions_action_reopen1 = /** @type {(inputs: Managemissions_Action_Reopen1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reopen`)
};

const pt_managemissions_action_reopen1 = /** @type {(inputs: Managemissions_Action_Reopen1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reabrir`)
};

/**
* | output |
* | --- |
* | "Reopen" |
*
* @param {Managemissions_Action_Reopen1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_action_reopen1 = /** @type {((inputs?: Managemissions_Action_Reopen1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Action_Reopen1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_action_reopen1(inputs)
	return en_managemissions_action_reopen1(inputs)
});
export { managemissions_action_reopen1 as "manageMissions.action.reopen" }