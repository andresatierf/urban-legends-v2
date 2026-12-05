/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Action_Open1Inputs */

const en_managemissions_action_open1 = /** @type {(inputs: Managemissions_Action_Open1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Open`)
};

const pt_managemissions_action_open1 = /** @type {(inputs: Managemissions_Action_Open1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Abrir`)
};

/**
* | output |
* | --- |
* | "Open" |
*
* @param {Managemissions_Action_Open1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_action_open1 = /** @type {((inputs?: Managemissions_Action_Open1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Action_Open1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_action_open1(inputs)
	return en_managemissions_action_open1(inputs)
});
export { managemissions_action_open1 as "manageMissions.action.open" }