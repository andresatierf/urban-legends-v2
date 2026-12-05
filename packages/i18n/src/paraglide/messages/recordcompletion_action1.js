/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Recordcompletion_Action1Inputs */

const en_recordcompletion_action1 = /** @type {(inputs: Recordcompletion_Action1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Record completion`)
};

const pt_recordcompletion_action1 = /** @type {(inputs: Recordcompletion_Action1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registar conclusão`)
};

/**
* | output |
* | --- |
* | "Record completion" |
*
* @param {Recordcompletion_Action1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const recordcompletion_action1 = /** @type {((inputs?: Recordcompletion_Action1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Recordcompletion_Action1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_recordcompletion_action1(inputs)
	return en_recordcompletion_action1(inputs)
});
export { recordcompletion_action1 as "recordCompletion.action" }