/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Lifecycle_Action_ActiveInputs */

const en_lifecycle_action_active = /** @type {(inputs: Lifecycle_Action_ActiveInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Start`)
};

const pt_lifecycle_action_active = /** @type {(inputs: Lifecycle_Action_ActiveInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Começar`)
};

/**
* | output |
* | --- |
* | "Start" |
*
* @param {Lifecycle_Action_ActiveInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_action_active = /** @type {((inputs?: Lifecycle_Action_ActiveInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_Action_ActiveInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_action_active(inputs)
	return en_lifecycle_action_active(inputs)
});
export { lifecycle_action_active as "lifecycle.action.active" }