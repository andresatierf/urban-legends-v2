/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Lifecycle_Action_EndedInputs */

const en_lifecycle_action_ended = /** @type {(inputs: Lifecycle_Action_EndedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`End`)
};

const pt_lifecycle_action_ended = /** @type {(inputs: Lifecycle_Action_EndedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Terminar`)
};

/**
* | output |
* | --- |
* | "End" |
*
* @param {Lifecycle_Action_EndedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_action_ended = /** @type {((inputs?: Lifecycle_Action_EndedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_Action_EndedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_action_ended(inputs)
	return en_lifecycle_action_ended(inputs)
});
export { lifecycle_action_ended as "lifecycle.action.ended" }