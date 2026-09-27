/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_Fulfilparticipation1Inputs */

const en_shell_fulfilparticipation1 = /** @type {(inputs: Shell_Fulfilparticipation1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fulfil participation`)
};

const pt_shell_fulfilparticipation1 = /** @type {(inputs: Shell_Fulfilparticipation1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Completar participação`)
};

/**
* | output |
* | --- |
* | "Fulfil participation" |
*
* @param {Shell_Fulfilparticipation1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_fulfilparticipation1 = /** @type {((inputs?: Shell_Fulfilparticipation1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Fulfilparticipation1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_fulfilparticipation1(inputs)
	return en_shell_fulfilparticipation1(inputs)
});
export { shell_fulfilparticipation1 as "shell.fulfilParticipation" }