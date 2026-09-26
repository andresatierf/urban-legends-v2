/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_Comingsoon1Inputs */

const en_shell_comingsoon1 = /** @type {(inputs: Shell_Comingsoon1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This section is on its way.`)
};

const pt_shell_comingsoon1 = /** @type {(inputs: Shell_Comingsoon1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta secção está a caminho.`)
};

/**
* | output |
* | --- |
* | "This section is on its way." |
*
* @param {Shell_Comingsoon1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_comingsoon1 = /** @type {((inputs?: Shell_Comingsoon1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Comingsoon1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_comingsoon1(inputs)
	return en_shell_comingsoon1(inputs)
});
export { shell_comingsoon1 as "shell.comingSoon" }